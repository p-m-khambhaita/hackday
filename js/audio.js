/* Still Here — ambient sound, generated in the browser (no audio files).
   Off by default. Starts only after a user gesture. */
window.SND = (() => {
  let ac = null, master, windFilter, drones = [], on = false, current = 'note';

  const MOODS = {
    note:   [110.0, 164.8],
    tale:   [73.4, 110.0],
    dusk:   [130.8, 196.0],
    night:  [98.0, 146.8],
    ash:    [87.3, 130.8],
    letter: [110.0, 164.8],
    dawn:   [146.8, 220.0]
  };

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);

    // wind: looped noise through a slowly moving band-pass filter
    const buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const noise = ac.createBufferSource(); noise.buffer = buf; noise.loop = true;
    windFilter = ac.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 500; windFilter.Q.value = 0.6;
    const windGain = ac.createGain(); windGain.gain.value = 0.35;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ac.createGain(); lfoGain.gain.value = 300;
    lfo.connect(lfoGain).connect(windFilter.frequency);
    noise.connect(windFilter).connect(windGain).connect(master);
    noise.start(); lfo.start();

    // drone: two soft sines through a low-pass
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(master);
    MOODS.note.forEach(f => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ac.createGain(); g.gain.value = 0.05;
      o.connect(g).connect(lp); o.start(); drones.push(o);
    });
    return true;
  }

  function setOn(v) {
    on = v;
    if (on && !ac && !init()) return;
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime, 0.6);
    if (on) mood(current);
  }

  function mood(name) {
    current = name;
    if (!ac || !on) return;
    const f = MOODS[name] || MOODS.note;
    drones.forEach((o, i) => o.frequency.setTargetAtTime(f[i], ac.currentTime, 1.5));
    windFilter.Q.setTargetAtTime(name === 'ash' ? 1.4 : 0.6, ac.currentTime, 1);
  }

  function tone(freqs, { dur = 2, vol = 0.12, type = 'sine', attack = 0.01 } = {}) {
    if (!ac || !on) return;
    const t = ac.currentTime;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = f;
      const g = ac.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol / (i + 1), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.1);
    });
  }

  return {
    setOn, mood,
    isOn: () => on,
    chime: () => tone([880, 1318.5, 1760], { dur: 2.2, vol: 0.09 }),
    gong:  () => tone([98, 196, 293.7, 415], { dur: 5, vol: 0.18, attack: 0.02 }),
    thud:  () => tone([55, 82], { dur: 1.2, vol: 0.35, type: 'triangle' }),
    tick:  () => tone([1200], { dur: 0.08, vol: 0.05, type: 'square' })
  };
})();
