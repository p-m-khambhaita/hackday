'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const SAVE = 'stillhere.sunday.v1';
const PREFS = 'stillhere.access.v1';
const settle = () => new Promise(resolve => setImmediate(resolve));

// A small DOM double for controller integration. It uses the real page, story
// and room data. Rendering, browser focus behaviour and assistive technology
// still need browser tests; this checks state changes through public UI events.
function makeDocument(html) {
  let document;

  class EventTarget {
    constructor() { this.listeners = new Map(); }
    addEventListener(type, callback) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(callback);
    }
    dispatch(type, properties = {}) {
      const event = { type, target: this, preventDefault() { this.defaultPrevented = true; }, ...properties };
      for (const callback of this.listeners.get(type) || []) callback(event);
      return event;
    }
  }

  class Text {
    constructor(text) { this.textContent = text; this.parentElement = null; }
    cloneNode() { return new Text(this.textContent); }
  }

  function matches(element, selector) {
    if (!(element instanceof Element)) return false;
    const attribute = selector.match(/\[([\w-]+)(?:="([^"]*)")?\]$/);
    if (attribute) {
      if (attribute[1] === 'open' ? !element.open : !(attribute[1] in element.attributes)) return false;
      if (attribute[2] !== undefined && element.getAttribute(attribute[1]) !== attribute[2]) return false;
      selector = selector.slice(0, attribute.index);
    }
    if (!selector) return true;
    if (selector.startsWith('#')) return element.id === selector.slice(1);
    if (selector.startsWith('.')) return element.className.split(/\s+/).includes(selector.slice(1));
    return element.tagName.toLowerCase() === selector.toLowerCase();
  }

  function select(scope, selector) {
    const parts = selector.trim().split(/\s+/);
    let parents = [scope];
    for (const part of parts) {
      const found = [];
      function walk(node) {
        for (const child of node.children || []) {
          if (matches(child, part)) found.push(child);
          walk(child);
        }
      }
      parents.forEach(walk);
      parents = [...new Set(found)];
    }
    return parents;
  }

  class Element extends EventTarget {
    constructor(tagName) {
      super();
      this.tagName = tagName.toUpperCase();
      this.attributes = {};
      this.dataset = {};
      this.children = [];
      this.parentElement = null;
      this.hidden = false;
      this.disabled = false;
      this.checked = false;
      this.open = false;
      this.value = '';
      this.type = '';
      this.name = '';
      this.id = '';
      this.className = '';
      this.classList = { toggle: (name, force) => {
        const classes = new Set(this.className.split(/\s+/).filter(Boolean));
        const enabled = force === undefined ? !classes.has(name) : force;
        if (enabled) classes.add(name); else classes.delete(name);
        this.className = [...classes].join(' ');
      } };
    }
    get textContent() { return this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this.replaceChildren(new Text(String(value))); }
    get isConnected() {
      let parent = this;
      while (parent) { if (parent === document) return true; parent = parent.parentElement; }
      return false;
    }
    setAttribute(key, value) {
      this.attributes[key] = String(value);
      if (['id', 'name', 'type', 'value'].includes(key)) this[key] = String(value);
      if (key === 'class') this.className = String(value);
      if (key === 'hidden') this.hidden = true;
      if (key === 'disabled') this.disabled = true;
      if (key.startsWith('data-')) this.dataset[key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = String(value);
    }
    getAttribute(key) { return this.attributes[key] ?? null; }
    removeAttribute(key) { delete this.attributes[key]; }
    append(...children) {
      for (let child of children) {
        if (typeof child === 'string') child = new Text(child);
        child.parentElement = this;
        this.children.push(child);
      }
    }
    replaceChildren(...children) {
      this.children.forEach(child => { child.parentElement = null; });
      this.children = [];
      this.append(...children);
    }
    querySelectorAll(selector) { return select(this, selector); }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    closest(selector) {
      let candidate = this;
      while (candidate) { if (matches(candidate, selector)) return candidate; candidate = candidate.parentElement; }
      return null;
    }
    focus() { document.activeElement = this; }
    click() {
      if (this.disabled) return;
      this.focus();
      this.dispatch('click', { detail: 0 });
    }
    showModal() { this.open = true; }
    close() { if (this.open) { this.open = false; this.dispatch('close'); } }
    setPointerCapture() {}
    cloneNode(deep) {
      const copy = new Element(this.tagName);
      for (const [key, value] of Object.entries(this.attributes)) copy.setAttribute(key, value);
      if (deep) this.children.forEach(child => copy.append(child.cloneNode(true)));
      return copy;
    }
  }

  document = new Element('document');
  document.createElement = tag => new Element(tag);
  document.createTextNode = text => new Text(text);
  document.getElementById = id => document.querySelector('#' + id);
  document.hidden = false;
  const stack = [document];
  const voidTags = new Set(['meta', 'link', 'input', 'br', 'hr', 'img']);
  for (const token of html.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-z][^>]*>|[^<]+/gi) || []) {
    if (token.startsWith('<!')) continue;
    if (token.startsWith('</')) { stack.pop(); continue; }
    if (!token.startsWith('<')) { stack.at(-1).append(token); continue; }
    const tag = token.match(/^<([\w-]+)/)[1].toLowerCase();
    const element = new Element(tag);
    const attributes = token.slice(tag.length + 1, -1);
    for (const match of attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) element.setAttribute(match[1], match[2] || '');
    stack.at(-1).append(element);
    if (!voidTags.has(tag)) stack.push(element);
  }
  document.documentElement = document.querySelector('html');
  document.body = document.querySelector('body');
  document.activeElement = document.body;
  for (const form of document.querySelectorAll('form')) {
    const controls = Object.fromEntries(form.querySelectorAll('[name]').map(control => [control.name, control]));
    form.elements = { ...controls, namedItem: name => controls[name] || null };
  }
  return { document, EventTarget };
}

function fixture({ storage = new Map(), canvasUnavailable = false, storageUnavailable = false, hash = '' } = {}) {
  const { document, EventTarget } = makeDocument(read('index.html'));
  const window = new EventTarget();
  const timerCallbacks = new Map();
  let timerId = 0;
  let worldCallbacks;
  const world = {
    room: 'kitchen', player: null, flags: {}, paused: false, inputs: {},
    setInput(direction, value) { this.inputs[direction] = !this.paused && value; },
    setPaused(value) { this.paused = value; },
    setReducedMotion(value) { this.reducedMotion = value; },
    setRoom(room, player) { this.room = room; this.player = { ...(player || roomData[room].spawn) }; },
    setFlags(flags) { this.flags = { ...flags }; },
    getPlayer() { return { ...this.player }; },
    step() {}, interact() {}, destroy() {}
  };
  const sound = {
    mode: 'off', paused: false, activations: 0, chimes: 0,
    async setMode(mode) { this.mode = mode; this.activations += 1; },
    setRoom(room) { this.room = room; },
    setPaused(value) { this.paused = value; },
    setQuiet(value) { this.quiet = value; },
    setLevels(value) { this.levels = value; },
    setMono(value) { this.mono = value; },
    chime() { this.chimes += 1; }, destroy() {},
    getStatus() { return { available: true, mode: this.mode, running: this.mode !== 'off' && !this.paused }; }
  };
  const localStorage = {
    getItem(key) { if (storageUnavailable) throw new Error('Storage denied'); return storage.get(key) ?? null; },
    setItem(key, value) { if (storageUnavailable) throw new Error('Storage denied'); storage.set(key, value); }
  };
  const context = vm.createContext({
    window, document, localStorage, navigator: {}, URL,
    location: { hash, href: 'https://example.test/hackday/' + hash },
    performance: { now: () => 1000 }, matchMedia: () => ({ matches: false }),
    setTimeout: callback => { const id = ++timerId; timerCallbacks.set(id, callback); return id; },
    clearTimeout: id => timerCallbacks.delete(id),
    setInterval: callback => { const id = ++timerId; timerCallbacks.set(id, callback); return id; },
    clearInterval: id => timerCallbacks.delete(id)
  });
  vm.runInContext(read('js/story.js'), context);
  vm.runInContext(read('js/world.js'), context);
  const roomData = window.SHWorld.rooms;
  context.SHStory = window.SHStory;
  context.SHWorld = {
    rooms: roomData,
    create(canvas, callbacks) {
      if (canvasUnavailable) throw new Error('Canvas context unavailable');
      worldCallbacks = callbacks;
      return world;
    }
  };
  context.SHSound = { create: () => sound };
  vm.runInContext(read('js/game.js'), context);

  const element = id => {
    const found = document.getElementById(id);
    assert.ok(found, 'Expected page element: ' + id);
    return found;
  };
  async function click(target) {
    if (typeof target === 'string') target = element(target);
    assert.ok(target, 'Expected a clickable element');
    target.click();
    await settle();
  }
  return {
    document, window, world, sound, storage, element, click,
    saved: () => JSON.parse(storage.get(SAVE)),
    async begin(roomView = true) { await click(roomView ? 'begin-room-button' : 'begin-button'); },
    async visit(room) { await click(document.querySelectorAll('[data-room]').find(button => button.dataset.room === room)); },
    async interact(id, viaWorld = false) {
      if (viaWorld) { worldCallbacks.onInteract(id); await settle(); }
      else await click(element('room-items').children.find(button => button.dataset?.object === id));
    },
    async choose(label) {
      const button = element('story-choices').children.find(choice => choice.textContent === label);
      assert.ok(button, 'Expected story choice: ' + label + '; found: ' + element('story-choices').textContent);
      await click(button);
    },
    async hide(value) { document.hidden = value; document.dispatch('visibilitychange'); await settle(); }
  };
}

test('the complete Sunday, conversation repair and later invitation update one shared story', async () => {
  const f = fixture();
  await f.begin();
  await f.interact('nell');
  await f.choose('Get to know the house');
  await f.interact('cake');
  await f.choose('Hold the plate while Nell adds the icing');
  await f.choose('Set the cake on the table');
  await f.interact('mugs');
  await f.choose('Set Nell’s blue mug by the window');
  await f.choose('Leave the mugs ready');
  await f.visit('garden');
  await f.interact('flowers');
  await f.choose('Hold the vase while Imani arranges the stems');
  await f.choose('Carry the arrangement to the table');
  await f.visit('sitting');
  await f.interact('table');
  assert.equal(f.element('story-title').textContent, 'Before we sit down');
  await f.choose('Return to the preparations');
  await f.interact('sam');
  await f.choose('Say, “It doesn’t matter, just a joke”');
  assert.equal(f.saved().flags.samIncluded, undefined);
  await f.choose('Say sorry and offer to repeat it');
  await f.choose('Face Sam and repeat the joke');
  await f.choose('Give Sam space to add something');
  await f.choose('Make room for Sam’s biscuits');
  await f.interact('table');
  await f.choose('Sit down for Sunday tea');
  assert.equal(f.element('ending-card').hidden, false);
  await f.interact('sam');
  assert.equal(f.element('story-title').textContent, 'Next time');
  await f.choose('Ask how Sam would like the details shared');
  await f.choose('Make sure everyone can add to the plan');
  await f.choose('Keep the invitation for next Sunday');
  for (const flag of ['cake', 'mugs', 'flowers', 'samIncluded', 'teaReady', 'transferDone']) assert.equal(f.saved().flags[flag], true, flag);
  assert.equal(f.element('story-dialog').open, false);
  await f.click('journal-button');
  assert.match(f.element('journal-entries').textContent, /Include people in the planning/);
});

test('walking and room view share discoveries, journal state and restored progress', async () => {
  const f = fixture();
  await f.begin(false);
  await f.interact('mugs', true);
  await f.choose('Set Nell’s blue mug by the window');
  await f.choose('Leave the mugs ready');
  await f.click('room-view-button');
  assert.equal(f.document.documentElement.dataset.view, 'room');
  await f.interact('mugs');
  assert.equal(f.element('story-title').textContent, 'A familiar place');
  await f.choose('Continue exploring');
  await f.click('world-view-button');
  assert.equal(f.world.flags.mugs, true);
  assert.equal(f.saved().flags.mugs, true);

  const restored = fixture({ storage: new Map(f.storage) });
  await restored.begin();
  await restored.interact('mugs');
  assert.equal(restored.element('story-title').textContent, 'A familiar place');
});

test('grief choices and background saves preserve the exact first-Sunday return location', async () => {
  const f = fixture();
  await f.begin();
  await f.visit('sitting');
  // Move after the last checkpoint: the preview must capture the latest position.
  f.world.player = { x: 310, y: 520 };
  await f.click('journal-button');
  await f.click('journal-grief');
  await f.click('grief-enter');
  assert.match(f.element('chapter-label').textContent, /later Sunday/i);
  await f.choose('Look at Nell’s blue mug');
  await f.choose('Put the mug on the table');
  assert.equal(f.saved().flags.griefMugOut, true);
  assert.equal(f.saved().room, 'sitting');
  assert.deepEqual(f.saved().player, { x: 310, y: 520 });
  await f.click('story-close');
  await f.visit('garden');
  f.world.player = { x: 550, y: 490 };
  await f.hide(true);
  assert.equal(f.saved().room, 'sitting');
  assert.deepEqual(f.saved().player, { x: 310, y: 520 });

  const restored = fixture({ storage: new Map(f.storage) });
  await restored.begin();
  assert.equal(restored.world.room, 'sitting');
  assert.deepEqual(restored.world.player, { x: 310, y: 520 });
  assert.equal(restored.element('chapter-label').textContent, 'The first Sunday');
  assert.equal(restored.world.flags.griefMugOut, true);

  await f.hide(false);
  await f.click('return-sunday');
  assert.equal(f.world.room, 'sitting');
  assert.deepEqual(f.world.player, { x: 310, y: 520 });
});

test('malformed persisted settings fall back to usable keys instead of crashing startup', async () => {
  const storage = new Map([[PREFS, JSON.stringify({ keyUp: 2, keyLeft: 'a', keyDown: 's', keyRight: 'd', keyInteract: 'e', audio: 'invalid', text: 'invalid' })]]);
  const f = fixture({ storage });
  await f.begin(false);
  assert.equal(f.element('settings-form').elements.keyUp.value, 'w');
  assert.equal(f.element('settings-form').elements.audio.value, 'off');
  f.element('world-surface').dispatch('keydown', { key: 'w' });
  assert.equal(f.world.inputs.up, true);
  f.window.dispatch('keyup', { key: 'w' });
  assert.equal(f.world.inputs.up, false);
});

test('unavailable canvas retains room navigation and the complete story interaction path', async () => {
  const f = fixture({ canvasUnavailable: true });
  assert.equal(f.document.documentElement.dataset.view, 'room');
  assert.equal(f.element('world-view-button').disabled, true);
  assert.equal(f.element('settings-form').elements.view.querySelector('option[value="world"]').disabled, true);
  await f.begin();
  await f.interact('mugs');
  await f.choose('Set Nell’s blue mug by the window');
  await f.choose('Leave the mugs ready');
  assert.equal(f.saved().flags.mugs, true);
  assert.equal(f.saved().player, null);
  await f.visit('garden');
  assert.equal(f.saved().room, 'garden');
  await f.interact('imani');
  assert.equal(f.element('story-title').textContent, 'The garden has a plan');
});

test('manual pause, modal pause and backgrounding agree across movement and audio', async () => {
  const f = fixture();
  assert.equal(f.sound.activations, 0, 'Page load does not activate saved audio');
  await f.begin(false);
  assert.equal(f.world.paused, false);
  await f.click('pause-button');
  assert.equal(f.world.paused, true);
  assert.equal(f.sound.paused, true);
  await f.interact('mugs', true);
  assert.equal(f.element('story-dialog').open, false, 'Paused interactions do not advance the story');
  await f.click('settings-button');
  f.element('settings-dialog').close();
  assert.equal(f.world.paused, true, 'Closing settings preserves an explicit pause');
  await f.click('pause-button');
  assert.equal(f.world.paused, false);
  await f.hide(true);
  assert.equal(f.world.paused, true);
  assert.equal(f.sound.paused, true);
  await f.hide(false);
  assert.equal(f.world.paused, false);
  await f.interact('mugs', true);
  assert.equal(f.sound.paused, true);
  await f.click('story-close');
  assert.equal(f.sound.paused, false);
});

test('storage failure keeps play available and reports that progress cannot be saved', async () => {
  const f = fixture({ storageUnavailable: true });
  await f.begin();
  await f.interact('cake');
  await f.choose('Spread the icing while Nell supervises');
  await f.choose('Set the cake on the table');
  assert.equal(f.world.flags.cake, true);
  assert.match(f.element('save-status').textContent, /Saving unavailable/);
  await f.click('plan-button');
  assert.equal(f.element('journal-dialog').open, true);
  assert.match(f.element('journal-entries').textContent, /Something made together/);
});
