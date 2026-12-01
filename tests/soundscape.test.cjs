'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'js', 'soundscape.js'), 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));

// Model the Web Audio lifecycle without sound hardware, packages or real timers.
// Context transitions resolve asynchronously so rapid-toggle tests cover races.
function fixture({ supported = true, constructorFails = false, resumeFails = false } = {}) {
  const contexts = [];
  const sources = [];
  const gains = [];
  const timers = new Map();
  const listeners = new Map();
  let timerId = 0;
  let rejectResume = resumeFails;

  function parameter() {
    return {
      value: 0,
      cancelScheduledValues() {},
      setTargetAtTime(value) { this.value = value; },
      setValueAtTime(value) { this.value = value; },
      linearRampToValueAtTime(value) { this.value = value; },
      exponentialRampToValueAtTime(value) { this.value = value; }
    };
  }

  function node() {
    return {
      connections: [],
      disconnected: false,
      gain: parameter(),
      frequency: parameter(),
      Q: parameter(),
      pan: parameter(),
      connect(target) { this.connections.push(target); },
      disconnect() { this.disconnected = true; this.connections = []; }
    };
  }

  function source() {
    const value = {
      ...node(),
      started: false,
      stopped: false,
      scheduledStop: null,
      onended: null,
      start() { this.started = true; },
      stop(time) {
        if (typeof time === 'number') this.scheduledStop = time;
        else this.stopped = true;
      }
    };
    sources.push(value);
    return value;
  }

  class AudioContext {
    constructor() {
      if (constructorFails) throw new Error('Audio hardware is unavailable');
      this.state = 'suspended';
      this.sampleRate = 1000;
      this.currentTime = 0;
      this.destination = node();
      contexts.push(this);
    }

    createGain() { const gain = node(); gains.push(gain); return gain; }
    createBiquadFilter() { return node(); }
    createStereoPanner() { return node(); }
    createOscillator() { return source(); }
    createBufferSource() { return source(); }
    createBuffer(channels, length) {
      const samples = new Float32Array(length);
      return { getChannelData() { return samples; } };
    }

    async resume() {
      await Promise.resolve();
      if (rejectResume) throw new Error('Playback requires another user gesture');
      this.state = 'running';
    }

    async suspend() { await Promise.resolve(); this.state = 'suspended'; }
    async close() { await Promise.resolve(); this.state = 'closed'; }
  }

  const document = {
    hidden: false,
    addEventListener(event, callback) { listeners.set(event, callback); },
    removeEventListener(event) { listeners.delete(event); }
  };
  const window = {
    setTimeout(callback) { const id = ++timerId; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  if (supported) window.AudioContext = AudioContext;
  vm.runInNewContext(script, { window, document });
  const sound = window.SHSound.create();

  return {
    sound, contexts, sources, gains, timers, listeners,
    allowResume() { rejectResume = false; },
    async setHidden(value) {
      document.hidden = value;
      listeners.get('visibilitychange')?.();
      await settle();
    }
  };
}

test('sound is opt-in: creating it, changing settings and unpausing never starts audio', async t => {
  const f = fixture();
  t.after(() => f.sound.destroy());
  assert.equal(f.sound.getStatus().available, true);
  assert.equal(f.sound.getStatus().mode, 'off');
  assert.equal(f.sound.getStatus().running, false);

  f.sound.setRoom('garden');
  f.sound.setLevels({ music: 0.3, ambience: 0.2, effects: 0 });
  f.sound.setMono(true);
  f.sound.setQuiet(true);
  f.sound.setPaused(true);
  f.sound.setPaused(false);
  f.sound.chime();
  await f.setHidden(true);
  await f.setHidden(false);
  await f.sound.setMode('off');

  assert.equal(f.contexts.length, 0);
  assert.equal(f.sources.length, 0);
  assert.equal(f.timers.size, 0);
});

test('pause and resume freeze playback without duplicating sources or schedulers', async t => {
  const f = fixture();
  t.after(() => f.sound.destroy());
  await f.sound.setMode('calm');
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.timers.size, 1);
  const originalSources = f.sources.length;
  assert.ok(originalSources > 0);

  f.sound.setPaused(true);
  await settle();
  assert.equal(f.contexts[0].state, 'suspended');
  assert.equal(f.sound.getStatus().running, false);
  assert.equal(f.timers.size, 0);
  assert.ok(f.sources.every(source => !source.stopped), 'Paused audio remains frozen for resumption');

  f.sound.setPaused(false);
  await settle();
  assert.equal(f.contexts[0].state, 'running');
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.sources.length, originalSources);
  assert.equal(f.timers.size, 1);

  await f.sound.setMode('immersive');
  await f.sound.setMode('custom');
  assert.equal(f.contexts.length, 1);
  assert.equal(f.sources.length, originalSources);
  assert.equal(f.timers.size, 1);
});

test('backgrounding pauses sound, and returning respects an explicit pause', async t => {
  const f = fixture();
  t.after(() => f.sound.destroy());
  await f.sound.setMode('immersive');
  await f.setHidden(true);
  assert.equal(f.contexts[0].state, 'suspended');
  assert.equal(f.timers.size, 0);
  await f.setHidden(false);
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.timers.size, 1);

  f.sound.setPaused(true);
  await settle();
  await f.setHidden(true);
  await f.setHidden(false);
  assert.equal(f.contexts[0].state, 'suspended');
  assert.equal(f.sound.getStatus().running, false);
  assert.equal(f.timers.size, 0);
});

test('off stops and disconnects every source, allows restart, and destroy releases resources', async () => {
  const f = fixture();
  await f.sound.setMode('immersive');
  f.sound.chime();
  const beforeOff = [...f.sources];
  await f.sound.setMode('off');
  assert.equal(f.contexts[0].state, 'suspended');
  assert.equal(f.timers.size, 0);
  assert.ok(beforeOff.every(source => source.stopped && source.disconnected));
  assert.equal(f.sound.getStatus().running, false);

  await f.sound.setMode('calm');
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.contexts.length, 1);
  assert.ok(f.sources.length > beforeOff.length);

  f.sound.destroy();
  f.sound.destroy();
  await settle();
  assert.equal(f.contexts[0].state, 'closed');
  assert.ok(f.sources.every(source => source.stopped && source.disconnected));
  assert.equal(f.listeners.size, 0);
  assert.equal(f.timers.size, 0);
  assert.equal(f.sound.getStatus().available, false);
  await f.sound.setMode('immersive');
  assert.equal(f.contexts.length, 1);
  assert.equal(f.sound.getStatus().running, false);
});

test('rapid sound toggles settle at the last requested mode without a background scheduler', async t => {
  const f = fixture();
  t.after(() => f.sound.destroy());
  const play = f.sound.setMode('calm');
  const stop = f.sound.setMode('off');
  await Promise.all([play, stop]);
  await settle();
  assert.equal(f.contexts[0].state, 'suspended');
  assert.equal(f.sound.getStatus().mode, 'off');
  assert.equal(f.sound.getStatus().running, false);
  assert.equal(f.timers.size, 0);
  assert.ok(f.sources.every(source => source.stopped));

  const turnOff = f.sound.setMode('off');
  const turnOn = f.sound.setMode('immersive');
  await Promise.all([turnOff, turnOn]);
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.timers.size, 1);
});

test('missing or unavailable Web Audio leaves every control usable and silent', async () => {
  for (const options of [{ supported: false }, { constructorFails: true }]) {
    const f = fixture(options);
    await f.sound.setMode('immersive');
    f.sound.setRoom('sitting');
    f.sound.setLevels({ music: 0.5 });
    f.sound.setQuiet(true);
    f.sound.setMono(true);
    f.sound.setPaused(true);
    f.sound.setPaused(false);
    f.sound.chime();
    await settle();
    assert.equal(f.sound.getStatus().available, false);
    assert.equal(f.sound.getStatus().running, false);
    assert.equal(f.timers.size, 0);
    assert.equal(f.sources.length, 0);
    f.sound.destroy();
    assert.equal(f.listeners.size, 0);
  }
});

test('a blocked resume fails quietly and can be retried with a later user choice', async t => {
  const f = fixture({ resumeFails: true });
  t.after(() => f.sound.destroy());
  await f.sound.setMode('calm');
  assert.equal(f.sound.getStatus().available, true);
  assert.equal(f.sound.getStatus().running, false);
  assert.equal(f.timers.size, 0);
  assert.equal(f.sources.length, 0);
  f.allowResume();
  await f.sound.setMode('calm');
  assert.equal(f.sound.getStatus().running, true);
  assert.equal(f.timers.size, 1);
});

test('chime throttling limits stacking, quiet ducks the mix, and mono downmixes output', async t => {
  const f = fixture();
  t.after(() => f.sound.destroy());
  f.sound.setMono(true);
  await f.sound.setMode('custom');
  const master = f.gains[0];
  assert.equal(master.channelCount, 1);
  assert.equal(master.channelCountMode, 'explicit');
  f.sound.setMono(false);
  assert.equal(master.channelCount, 2);

  f.sound.chime();
  const afterChime = f.sources.length;
  f.sound.chime();
  assert.equal(f.sources.length, afterChime);
  f.contexts[0].currentTime += 1;
  f.sound.chime();
  assert.ok(f.sources.length > afterChime);

  // The three independently connected buses are the master input gains.
  const buses = f.gains.filter(gain => gain.connections.includes(master));
  assert.equal(buses.length, 3);
  const normalLevels = buses.map(bus => bus.gain.value);
  f.sound.setQuiet(true);
  buses.forEach((bus, index) => assert.ok(bus.gain.value < normalLevels[index]));
  f.sound.setQuiet(false);
  buses.forEach((bus, index) => assert.equal(bus.gain.value, normalLevels[index]));
  f.sound.setLevels({ music: 0, ambience: 0, effects: 0 });
  assert.ok(buses.every(bus => bus.gain.value === 0));
});
