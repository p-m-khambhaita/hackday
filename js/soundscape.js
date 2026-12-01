/* Still Here — opt-in, procedural room sound. No files, speech or network.
   A conservative mix is a creative choice, not a safe listening-volume claim. */
(() => {
  'use strict';

  const MODES = new Set(['off', 'calm', 'immersive', 'custom']);
  const ROOMS = {
    kitchen: { chord: [130.81, 164.81, 196], colour: 360, air: 0.035 },
    garden: { chord: [146.83, 196, 246.94], colour: 580, air: 0.085 },
    sitting: { chord: [110, 146.83, 196], colour: 250, air: 0.028 },
    street: { chord: [123.47, 164.81, 220], colour: 470, air: 0.06 },
    cafe: { chord: [130.81, 174.61, 220], colour: 410, air: 0.05 },
    greenhouse: { chord: [146.83, 185, 246.94], colour: 620, air: 0.07 }
  };
  const PROFILES = {
    calm: { music: 0.65, ambience: 0.35, effects: 0.6 },
    immersive: { music: 0.46, ambience: 0.55, effects: 0.6 },
    custom: { music: 0.55, ambience: 0.5, effects: 0.6 }
  };
  const clamp = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;

  function create() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let available = Boolean(AudioContext);
    let context = null;
    let master = null;
    let buses = null;
    let noise = null;
    let bedFilter = null;
    let bedGain = null;
    let chord = [];
    let mode = 'off';
    let room = 'kitchen';
    let paused = false;
    let quiet = false;
    let mono = false;
    let destroyed = false;
    let started = false;
    let active = false;
    let timer = null;
    let revision = 0;
    let lastChime = -Infinity;
    let levels = { music: 0.7, ambience: 0.65, effects: 0.5 };
    const voices = new Map();

    const shouldRun = () => !destroyed && started && mode !== 'off' && !paused && !document.hidden;
    const running = () => shouldRun() && context && context.state === 'running';

    function smooth(parameter, value, seconds = 0.35) {
      if (!context || !parameter) return;
      const time = context.currentTime;
      parameter.cancelScheduledValues(time);
      parameter.setTargetAtTime(value, time, seconds);
    }

    function init() {
      if (context) return true;
      if (!available || destroyed) return false;
      try {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0;
        master.channelCountMode = 'explicit';
        master.channelCount = mono ? 1 : 2;
        master.channelInterpretation = 'speakers';
        master.connect(context.destination);
        buses = {};
        ['music', 'ambience', 'effects'].forEach(name => {
          buses[name] = context.createGain();
          buses[name].gain.value = 0;
          buses[name].connect(master);
        });

        // A long, smoothed noise loop avoids sharp white-noise edges.
        noise = context.createBuffer(1, Math.floor(context.sampleRate * 5), context.sampleRate);
        const samples = noise.getChannelData(0);
        let previous = 0;
        for (let i = 0; i < samples.length; i += 1) {
          previous = (previous + 0.025 * (Math.random() * 2 - 1)) / 1.025;
          samples[i] = previous * 3;
        }
        // Match the loop seam so the atmosphere has no periodic click.
        const seam = Math.min(512, samples.length / 2);
        for (let i = 0; i < seam; i += 1) {
          const mix = (i + 1) / seam;
          samples[samples.length - seam + i] = samples[samples.length - seam + i] * (1 - mix) + samples[0] * mix;
        }
        return true;
      } catch (_) {
        available = false;
        if (context) {
          try { Promise.resolve(context.close()).catch(() => {}); } catch (_) { /* Unsupported audio remains silent. */ }
        }
        context = null;
        return false;
      }
    }

    function track(source, nodes) {
      const clean = () => {
        if (!voices.has(source)) return;
        voices.delete(source);
        source.onended = null;
        [source, ...nodes].forEach(node => {
          try { node.disconnect(); } catch (_) { /* Already disconnected. */ }
        });
      };
      voices.set(source, clean);
      source.onended = clean;
      return source;
    }

    function connectPan(source, bus, pan = 0) {
      if (!context.createStereoPanner) {
        source.connect(bus);
        return [];
      }
      const panner = context.createStereoPanner();
      panner.pan.value = pan;
      source.connect(panner);
      panner.connect(bus);
      return [panner];
    }

    function stopVoices() {
      voices.forEach((clean, source) => {
        try { source.stop(); } catch (_) { /* A short note may already have ended. */ }
        clean();
      });
      chord = [];
      bedFilter = null;
      bedGain = null;
      active = false;
    }

    function stopTimer() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    }

    function updateMix() {
      if (!context || !buses) return;
      const profile = PROFILES[mode] || PROFILES.calm;
      Object.keys(buses).forEach(name => {
        // Quiet is an environmental adjustment, independent of user volume.
        const duck = quiet ? (name === 'music' ? 0.45 : 0.22) : 1;
        smooth(buses[name].gain, levels[name] * profile[name] * duck);
      });
      smooth(master.gain, shouldRun() ? 0.28 : 0, 0.3);
      if (bedGain) smooth(bedGain.gain, ROOMS[room].air, 1.2);
      if (bedFilter) smooth(bedFilter.frequency, ROOMS[room].colour, 1.4);
      chord.forEach((oscillator, index) => smooth(oscillator.frequency, ROOMS[room].chord[index], 1.4));
    }

    function startBed() {
      if (active) return;
      active = true;
      ROOMS[room].chord.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const gain = context.createGain();
        gain.gain.value = 0.065 / (1 + index * 0.2);
        oscillator.connect(gain);
        const pan = connectPan(gain, buses.music, (index - 1) * 0.2);
        track(oscillator, [gain, ...pan]);
        oscillator.start();
        chord.push(oscillator);
      });

      const air = context.createBufferSource();
      air.buffer = noise;
      air.loop = true;
      bedFilter = context.createBiquadFilter();
      bedFilter.type = 'lowpass';
      bedFilter.frequency.value = ROOMS[room].colour;
      bedFilter.Q.value = 0.3;
      bedGain = context.createGain();
      bedGain.gain.value = ROOMS[room].air;
      air.connect(bedFilter);
      bedFilter.connect(bedGain);
      bedGain.connect(buses.ambience);
      track(air, [bedFilter, bedGain]);
      air.start();
    }

    function note(frequency, duration, volume, bus = 'music', delay = 0, pan = 0) {
      if (!running()) return;
      const time = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(volume, time + Math.min(0.18, duration / 3));
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      oscillator.connect(gain);
      const pans = connectPan(gain, buses[bus], pan);
      track(oscillator, [gain, ...pans]);
      oscillator.start(time);
      oscillator.stop(time + duration + 0.05);
    }

    function bird() {
      const time = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const frequency = 1050 + Math.random() * 350;
      oscillator.frequency.setValueAtTime(frequency, time);
      oscillator.frequency.linearRampToValueAtTime(frequency * 1.18, time + 0.25);
      oscillator.frequency.linearRampToValueAtTime(frequency * 0.92, time + 0.6);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.025, time + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
      oscillator.connect(gain);
      const pans = connectPan(gain, buses.ambience, (Math.random() - 0.5) * 0.8);
      track(oscillator, [gain, ...pans]);
      oscillator.start();
      oscillator.stop(time + 0.85);
    }

    function roomDetail() {
      if (['garden', 'greenhouse', 'street'].includes(room)) {
        bird();
        return;
      }
      // Quiet kettle steam / fire texture: a soft wash, never a whistle or bang.
      const time = context.currentTime;
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = room === 'kitchen' ? 950 : 320;
      filter.Q.value = 0.5;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.15, time + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 3.5);
      source.connect(filter);
      filter.connect(gain);
      const pans = connectPan(gain, buses.ambience, room === 'kitchen' ? 0.25 : -0.25);
      track(source, [filter, gain, ...pans]);
      source.start();
      source.stop(time + 3.6);
    }

    function schedule() {
      stopTimer();
      if (!running()) return;
      const calm = mode === 'calm';
      timer = window.setTimeout(() => {
        timer = null;
        if (!running()) return;
        if (!quiet && !calm && Math.random() > 0.45) {
          roomDetail();
        } else {
          const scale = [261.63, 293.66, 329.63, 392, 440];
          const frequency = scale[Math.floor(Math.random() * scale.length)];
          note(frequency, 3.8, 0.048, 'music', 0, -0.2);
          if (!calm && !quiet) note(frequency * 1.5, 3, 0.022, 'music', 0.7, 0.2);
        }
        schedule();
      }, (calm ? 15000 : 8500) + Math.random() * 7000);
    }

    async function reconcile() {
      const request = ++revision;
      stopTimer();
      if (!context) return;
      if (!shouldRun()) {
        if (mode === 'off') stopVoices();
        updateMix();
        // Queue the command even during a pending resume; rapid toggles must win.
        try { await context.suspend(); } catch (_) { /* Silent fallback. */ }
        return;
      }
      try {
        // Called directly from a user gesture when sound is first selected.
        await context.resume();
        if (destroyed || request !== revision || !shouldRun() || context.state !== 'running') return;
        startBed();
        updateMix();
        schedule();
      } catch (_) {
        // An autoplay policy or unavailable output never blocks the story.
        stopTimer();
      }
    }

    function onVisibility() { void reconcile(); }
    document.addEventListener('visibilitychange', onVisibility);

    return {
      async setMode(value) {
        if (destroyed) return;
        mode = MODES.has(value) ? value : 'off';
        if (mode !== 'off') {
          started = true;
          if (!init()) return;
        }
        await reconcile();
      },
      setRoom(value) {
        if (!Object.prototype.hasOwnProperty.call(ROOMS, value)) return;
        room = value;
        updateMix();
      },
      setPaused(value) {
        paused = Boolean(value);
        void reconcile();
      },
      setQuiet(value) {
        quiet = Boolean(value);
        updateMix();
      },
      setLevels(values) {
        if (!values || typeof values !== 'object') return;
        Object.keys(levels).forEach(name => { levels[name] = clamp(values[name], levels[name]); });
        updateMix();
      },
      setMono(value) {
        mono = Boolean(value);
        if (master) master.channelCount = mono ? 1 : 2;
      },
      chime() {
        if (!running() || context.currentTime - lastChime < 0.7) return;
        lastChime = context.currentTime;
        note(392, 1.6, 0.06, 'effects', 0, -0.1);
        note(523.25, 1.4, 0.035, 'effects', 0.14, 0.1);
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        revision += 1;
        mode = 'off';
        stopTimer();
        stopVoices();
        document.removeEventListener('visibilitychange', onVisibility);
        if (context) {
          try { Promise.resolve(context.close()).catch(() => {}); } catch (_) { /* Nothing left to play. */ }
        }
      },
      getStatus() {
        return { available: available && !destroyed, mode, running: Boolean(running()) };
      }
    };
  }

  window.SHSound = { create };
})();
