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
      const event = { type, target: this, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.propagationStopped = true; }, ...properties };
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
      if (attribute[1] === 'open' ? !element.open : element.getAttribute(attribute[1]) === null) return false;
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
      this.style = {};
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
    getAttribute(key) {
      if (key.startsWith('data-')) return this.dataset[key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] ?? null;
      return this.attributes[key] ?? null;
    }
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
    focus() { document.activeElement = this; this.dispatch('focus'); }
    click() {
      if (this.disabled) return;
      this.focus();
      this.dispatch('click', { detail: 0 });
    }
    showModal() { this.open = true; document.modalStack.push(this); }
    close() {
      if (this.open) {
        this.open = false;
        document.modalStack = document.modalStack.filter(dialog => dialog !== this);
        this.dispatch('close');
      }
    }
    setPointerCapture() {}
    remove() {
      if (!this.parentElement) return;
      this.parentElement.children = this.parentElement.children.filter(child => child !== this);
      this.parentElement = null;
    }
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
  document.modalStack = [];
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

function fixture({ storage = new Map(), canvasUnavailable = false, storageUnavailable = false, hash = '', perspectives = false } = {}) {
  const { document, EventTarget } = makeDocument(read('book.html'));
  const window = new EventTarget();
  window.print = () => { window.printed = true; };
  const timerCallbacks = new Map();
  let timerId = 0;
  let worldCallbacks;
  const world = {
    room: 'kitchen', player: null, flags: {}, paused: false, inputs: {}, roomChanges: [],
    setInput(direction, value) { this.inputs[direction] = !this.paused && value; },
    setPaused(value) { this.paused = value; },
    setReducedMotion(value) { this.reducedMotion = value; },
    setRoom(room, player) {
      this.room = room; this.player = { ...(player || roomData[room].spawn) };
      this.roomChanges.push({ room, player: this.player, flags: { ...this.flags } });
    },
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
  vm.runInContext(read('js/campaign.js'), context);
  vm.runInContext(read('js/world.js'), context);
  const roomData = window.SHWorld.rooms;
  context.SHStory = window.SHStory;
  context.SHCampaign = window.SHCampaign;
  context.SHWorld = {
    rooms: roomData,
    objectsFor: window.SHWorld.objectsFor,
    create(canvas, callbacks) {
      if (canvasUnavailable) throw new Error('Canvas context unavailable');
      worldCallbacks = callbacks;
      return world;
    }
  };
  context.SHSound = { create: () => sound };
  if (perspectives) vm.runInContext(read('js/perspective.js'), context);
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
    campaign: window.SHCampaign, nodes: { ...window.SHStory.nodes, ...window.SHCampaign.nodes },
    saved: () => JSON.parse(storage.get(SAVE)),
    async cancel(id) {
      const target = element(id), event = target.dispatch('cancel');
      if (!event.defaultPrevented) target.close();
      await settle();
      return event;
    },
    async begin(roomView = true, opening = true) {
      await click(roomView ? 'begin-room-button' : 'begin-button');
      if (opening) for (let safety = 0; element('cinema-dialog').open && safety < 10; safety++) await click('cinema-next');
    },
    async opening() {
      for (let safety = 0; element('cinema-dialog').open && safety < 10; safety++) await click('cinema-next');
    },
    async chapter(id, consent = true) {
      await click('contents-button');
      await click(element('chapter-list').children.find(button => button.dataset?.chapter === id));
      if (id === 'grief' && consent) await click('grief-enter');
      if (id !== 'grief' || consent) for (let safety = 0; element('cinema-dialog').open && safety < 10; safety++) await click('cinema-next');
    },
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
    async momentChoice(label) {
      const button = element('perspective-dialog').querySelectorAll('button').find(choice => choice.textContent === label);
      assert.ok(button, 'Expected perspective action: ' + label);
      await click(button);
    },
    async finishMoment() {
      await this.momentChoice('Play this moment');
      for (let safety = 0; element('perspective-dialog').dataset.phase === 'task' && safety < 10; safety++) {
        const action = element('perspective-dialog').querySelector('.perspective-actions').querySelector('button');
        await click(action);
        const advance = element('perspective-dialog').querySelectorAll('button').find(button => ['Continue the moment', 'Reflect on this moment'].includes(button.textContent));
        await click(advance);
      }
      assert.equal(element('perspective-dialog').dataset.phase, 'reflection');
      await this.momentChoice('Return to the Sunday book');
    },
    async hide(value) { document.hidden = value; document.dispatch('visibilitychange'); await settle(); }
  };
}

// Find an authored route, then replay every choice through real UI handlers.
// No controller state or completion flags are injected by these journey tests.
function routeToEffect(nodes, start, flag) {
  const pending = [{ id: start, found: false, choices: [] }], visited = new Set();
  for (let index = 0; index < pending.length; index++) {
    const item = pending[index], key = `${item.id}:${item.found}`;
    if (visited.has(key)) continue;
    visited.add(key);
    assert.ok(nodes[item.id], 'Expected authored story node: ' + item.id);
    for (const choice of nodes[item.id].choices) {
      const found = item.found || (choice.effects || []).includes(flag);
      const choices = [...item.choices, choice.text];
      if (found && choice.close) return choices;
      if (choice.next) pending.push({ id: choice.next, found, choices });
    }
  }
  assert.fail(`No closing route from ${start} earns ${flag}`);
}

async function completeObjective(f, item, objective) {
  await f.visit(objective.room);
  await f.interact(objective.object);
  const first = { cake: 'cake_intro', mugs: 'mugs_intro', flowers: 'flowers_intro',
    samIncluded: 'sam_intro', teaReady: 'table_ready', transferDone: 'transfer_intro' };
  const start = item.id === 'first' ? first[objective.flag] : item.entries[objective.object].start;
  for (const choice of routeToEffect(f.nodes, start, objective.flag)) await f.choose(choice);
  assert.equal(f.saved().flags[objective.flag], true, `${item.id}: ${objective.flag} is persisted by its authored UI route`);
  assert.equal(f.element('story-dialog').open, false);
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
  assert.equal(f.element('ending-card').hidden, true, 'The first tale includes its transfer invitation before completion');
  await f.interact('sam');
  assert.equal(f.element('story-title').textContent, 'Next time');
  await f.choose('Ask how Sam would like the details shared');
  await f.choose('Make sure everyone can add to the plan');
  await f.choose('Keep the invitation for next Sunday');
  assert.equal(f.element('ending-card').hidden, false);
  assert.ok(f.saved().completed.includes('first'));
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

test('the grief tale requires confirmation and resumes its own persisted location', async () => {
  const f = fixture();
  await f.begin();
  await f.visit('sitting');
  f.world.player = { x: 310, y: 520 };
  await f.chapter('grief', false);
  assert.equal(f.element('grief-dialog').open, true);
  assert.equal(f.saved().chapter, 'first', 'The warning alone does not enter sensitive content');
  assert.equal(f.world.flags.grief, false);
  await f.click('grief-enter');
  assert.equal(f.element('cinema-dialog').open, true);
  assert.equal(f.saved().chapter, 'grief');
  await f.opening();
  assert.equal(f.world.flags.grief, true);
  assert.ok(!f.element('room-items').children.some(button => button.dataset?.object === 'nell'));
  await f.visit('garden');
  f.world.player = { x: 550, y: 490 };
  await f.hide(true);
  assert.equal(f.saved().room, 'garden');
  assert.deepEqual(f.saved().player, { x: 550, y: 490 });

  const restored = fixture({ storage: new Map(f.storage) });
  await restored.begin();
  assert.equal(restored.element('grief-dialog').open, true, 'Resuming a saved grief visit asks again');
  assert.equal(restored.world.paused, true);
  await restored.click('grief-enter');
  assert.equal(restored.element('cinema-dialog').open, false, 'A seen opening is not forced on resume');
  assert.equal(restored.world.room, 'garden');
  assert.deepEqual(restored.world.player, { x: 550, y: 490 });
  assert.equal(restored.saved().chapter, 'grief');
  assert.equal(restored.world.flags.grief, true);

  await f.hide(false);
  await f.click('return-sunday');
  assert.equal(f.element('bridge-dialog').open, true);
  await f.click('bridge-continue');
  assert.equal(f.saved().chapter, 'still');
  assert.ok(f.saved().skipped.includes('grief'));
  assert.equal(f.world.flags.grief, false);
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
  assert.match(f.element('journal-entries').textContent, /The recipe’s margin/);
});

test('a v1 Sunday migrates to the first tale without losing recognised discoveries or settings', async () => {
  const previous = { version: 1, started: true, room: 'garden', player: { x: 480, y: 530 },
    flags: { cake: true, mugs: true, inventedSecret: true, flowers: 'true' }, takeaway: 1 };
  const storage = new Map([[SAVE, JSON.stringify(previous)], [PREFS, JSON.stringify({ view: 'room', motion: true, text: 'larger' })]]);
  const f = fixture({ storage });
  assert.equal(f.world.room, 'garden');
  assert.equal(f.world.flags.cake, true);
  assert.equal(f.world.flags.inventedSecret, undefined);
  assert.equal(f.world.flags.flowers, undefined);
  assert.equal(f.document.documentElement.dataset.motion, 'reduced');
  await f.begin();
  assert.equal(f.saved().version, 2);
  assert.equal(f.saved().chapter, 'first');
  assert.equal(f.saved().takeaway, 1);
  assert.deepEqual(f.saved().completed, []);
  assert.deepEqual(f.saved().moments, []);
  assert.deepEqual(f.saved().momentsSeen, []);
  assert.ok(f.saved().seen.includes('first'));
  assert.equal(f.saved().flags.mugs, true);
  assert.equal(f.saved().room, 'garden');
});

test('v2 save validation removes invalid chapters, duplicate markers and inaccessible room locations', async () => {
  const raw = { version: 2, started: true, chapter: 'hearing', room: 'greenhouse', player: { x: 100, y: 100 },
    flags: { hearingPreference: true, hearingMenu: false }, completed: ['first', 'first', 'madeup'],
    skipped: ['sight', null, 'madeup'], seen: ['hearing', 'hearing'], route: 'short', takeaway: 88 };
  const f = fixture({ storage: new Map([[SAVE, JSON.stringify(raw)]]) });
  await f.begin();
  assert.equal(f.saved().chapter, 'hearing');
  assert.equal(f.saved().room, 'street');
  assert.notDeepEqual(f.saved().player, raw.player);
  assert.deepEqual(f.saved().completed, ['first']);
  assert.deepEqual(f.saved().skipped, ['sight']);
  assert.deepEqual(f.saved().seen, ['hearing']);
  assert.equal(f.saved().route, 'short');
  assert.equal(f.saved().takeaway, 3);
  assert.equal(f.saved().flags.hearingPreference, true);
  assert.equal(f.saved().flags.hearingMenu, undefined);
});

test('openings advance only by choice, pause, replay and skip preserve essential context', async () => {
  const f = fixture();
  await f.begin(true, false);
  assert.equal(f.element('cinema-dialog').open, true);
  assert.equal(f.world.paused, true);
  const title = f.element('cinema-title').textContent;
  assert.match(f.element('cinema-count').textContent, /1 of 3/);
  assert.equal(f.element('cinema-back').disabled, true);
  await f.hide(true); await f.hide(false);
  assert.equal(f.element('cinema-title').textContent, title, 'Backgrounding never advances a frame');
  await f.click('cinema-pause');
  assert.equal(f.element('cinema-pause').getAttribute('aria-pressed'), 'true');
  assert.equal(f.element('cinema-title').textContent, title);
  await f.click('cinema-next');
  assert.match(f.element('cinema-count').textContent, /2 of 3/);
  await f.click('cinema-back');
  assert.equal(f.element('cinema-title').textContent, title);
  await f.click('cinema-skip');
  assert.equal(f.element('cinema-dialog').open, false);
  assert.equal(f.element('bridge-dialog').open, true);
  assert.match(f.element('bridge-text').textContent, /Ruby/);
  assert.ok(f.saved().seen.includes('first'));
  await f.click('bridge-continue');
  assert.equal(f.document.activeElement, f.element('room-title'));
  assert.equal(f.world.paused, false);
  await f.click('contents-button');
  await f.click('replay-opening');
  assert.equal(f.element('cinema-dialog').open, true);
  assert.equal(f.element('cinema-title').textContent, title);
  const cancel = f.element('cinema-dialog').dispatch('cancel');
  assert.equal(cancel.defaultPrevented, true);
  assert.equal(f.element('bridge-dialog').open, true, 'Escape supplies the same context as Skip opening');
});

test('the plan, content note and settings remain available from an opening', async () => {
  const f = fixture();
  await f.begin(true, false);
  await f.click('cinema-note');
  assert.equal(f.element('note-dialog').open, true);
  f.element('note-dialog').close();
  await f.click('cinema-settings');
  assert.equal(f.element('settings-dialog').open, true);
  f.element('settings-dialog').close();
  await f.click('cinema-plan');
  assert.equal(f.element('journal-dialog').open, true);
  assert.equal(f.document.activeElement, f.element('journal-title'));
  assert.match(f.element('print-plan').textContent, /support/);
  f.element('journal-dialog').close();
  assert.equal(f.element('cinema-dialog').open, true);
  assert.equal(f.world.paused, true, 'Closing a nested panel does not unpause the opening');
});

test('supporting dialogs retain direct content-note and plan routes', async () => {
  const f = fixture();
  await f.begin();
  for (const id of ['contents-dialog', 'help-dialog', 'bridge-dialog', 'grief-dialog', 'settings-dialog', 'reset-dialog', 'note-dialog']) {
    const footer = f.element(id).querySelector('.dialog-safety');
    assert.ok(footer, `${id} has a safety footer`);
    assert.ok(footer.children.some(button => button.textContent === 'Skip to the plan'), `${id} retains the plan`);
    if (id !== 'note-dialog') assert.ok(footer.children.some(button => button.textContent === 'Content note'), `${id} retains the note`);
  }
  await f.click('contents-button');
  const footer = f.element('contents-dialog').querySelector('.dialog-safety');
  await f.click(footer.children.find(button => button.textContent === 'Content note'));
  assert.equal(f.element('note-dialog').open, true);
  await f.click(f.element('note-dialog').querySelector('.dialog-safety').children.find(button => button.textContent === 'Skip to the plan'));
  assert.equal(f.element('journal-dialog').open, true);
  assert.equal(f.world.paused, true);
  assert.equal(f.saved().chapter, 'first');
});

test('unseen saved grief openings require renewed consent without resetting the saved location', async () => {
  const raw = { version: 2, started: true, chapter: 'grief', room: 'sitting', player: { x: 600, y: 500 },
    flags: {}, completed: ['first'], skipped: [], seen: ['first'], route: 'full' };
  const f = fixture({ storage: new Map([[SAVE, JSON.stringify(raw)]]) });
  await f.begin();
  assert.equal(f.element('grief-dialog').open, true);
  assert.equal(f.element('cinema-dialog').open, false);
  assert.deepEqual(f.saved().player, { x: 600, y: 500 });
  await f.click('grief-enter');
  assert.equal(f.element('cinema-dialog').open, true);
  await f.opening();
  assert.equal(f.saved().room, 'sitting');
  assert.deepEqual(f.saved().player, { x: 600, y: 500 });
  assert.equal(f.world.paused, false);
  assert.ok(f.saved().seen.includes('grief'));
});

function savedGrief() {
  return new Map([[SAVE, JSON.stringify({ version: 2, started: true, chapter: 'grief', room: 'garden',
    player: { x: 550, y: 490 }, flags: {}, completed: [], skipped: [], seen: ['grief'], route: 'full' })]]);
}

test('declining resumed grief and cancelling its skip bridge never reveals the sensitive world', async () => {
  const f = fixture({ storage: savedGrief() });
  await f.begin();
  assert.equal(f.element('welcome-dialog').open, true, 'A safe title screen stays under the warning');
  assert.equal(f.element('grief-dialog').open, true);
  await f.cancel('grief-dialog');
  assert.equal(f.document.modalStack.at(-1), f.element('welcome-dialog'));
  assert.equal(f.world.paused, true);
  const titleCancel = await f.cancel('welcome-dialog');
  assert.equal(titleCancel.defaultPrevented, true, 'Escape cannot dismiss the safe title into grief');
  await f.begin();
  await f.click('grief-skip');
  assert.equal(f.element('bridge-dialog').open, true);
  assert.equal(f.element('grief-dialog').open, true, 'The warning remains behind a cancellable bridge');
  await f.cancel('bridge-dialog');
  assert.equal(f.document.modalStack.at(-1), f.element('grief-dialog'));
  assert.equal(f.world.paused, true);
  await f.cancel('grief-dialog');
  assert.equal(f.document.modalStack.at(-1), f.element('welcome-dialog'));
  await f.begin();
  await f.click('grief-enter');
  assert.equal(f.element('welcome-dialog').open, false);
  assert.equal(f.world.paused, false, 'Only explicit acceptance returns to the saved world');
  assert.deepEqual(f.saved().player, { x: 550, y: 490 });
});

test('saved grief support-only routes return to a safe title without implied consent', async () => {
  for (const hash of ['', '#plan']) {
    const f = fixture({ storage: savedGrief(), hash });
    if (!hash) await f.click('welcome-plan');
    assert.equal(f.element('journal-dialog').open, true);
    assert.equal(f.element('welcome-dialog').open, true);
    await f.cancel('journal-dialog');
    assert.equal(f.document.modalStack.at(-1), f.element('welcome-dialog'));
    assert.equal(f.world.paused, true);
    assert.equal(f.element('cinema-dialog').open, false);
  }
});

test('replaying a saved grief opening from title contents still asks for consent', async () => {
  const f = fixture({ storage: savedGrief() });
  await f.click('welcome-contents');
  await f.click('replay-opening');
  assert.equal(f.element('grief-dialog').open, true);
  assert.equal(f.element('cinema-dialog').open, false, 'Replay does not display loss text before confirmation');
  assert.equal(f.world.paused, true);
  await f.click('grief-enter');
  assert.equal(f.element('cinema-dialog').open, true, 'Accepting consent fulfils the requested replay');
  assert.equal(f.element('contents-dialog').open, false);
  assert.equal(f.element('welcome-dialog').open, false);
  await f.opening();
  assert.equal(f.world.paused, false);
  assert.deepEqual(f.saved().player, { x: 550, y: 490 }, 'Replay does not reset the saved room position');
});

test('saving and leaving a consented grief tale renews consent before continuing or replaying', async () => {
  const f = fixture({ storage: savedGrief() });
  await f.begin();
  await f.click('grief-enter');
  assert.equal(f.world.paused, false);
  await f.click('exit-button');
  assert.equal(f.element('welcome-dialog').open, true);
  await f.click('welcome-contents');
  await f.click('replay-opening');
  assert.equal(f.element('grief-dialog').open, true);
  assert.equal(f.element('cinema-dialog').open, false);
  await f.cancel('grief-dialog');
  await f.cancel('contents-dialog');
  assert.equal(f.document.modalStack.at(-1), f.element('welcome-dialog'));
  await f.begin();
  assert.equal(f.element('grief-dialog').open, true);
  await f.click('grief-enter');
  assert.equal(f.world.paused, false);
  assert.deepEqual(f.saved().player, { x: 550, y: 490 });
});

test('safety routes bring an already-open panel above newer modal dialogs', async () => {
  const f = fixture();
  await f.begin();
  await f.click('content-button');
  const notePlan = f.element('note-dialog').querySelector('.dialog-safety').children.find(button => button.textContent === 'Skip to the plan');
  await f.click(notePlan);
  await f.click('journal-grief');
  const griefNote = f.element('grief-dialog').querySelector('.dialog-safety').children.find(button => button.textContent === 'Content note');
  await f.click(griefNote);
  assert.equal(f.document.modalStack.at(-1), f.element('note-dialog'), 'An old note is raised instead of remaining inert behind grief');
  await f.click(notePlan);
  assert.equal(f.document.modalStack.at(-1), f.element('journal-dialog'), 'An old journal is also raised when requested');
  assert.equal(f.world.paused, true);
  assert.equal(f.saved().chapter, 'first');
});

test('saved environment flags are supplied before validating the restored walking position', async () => {
  for (const [chapter, room, flag, player] of [
    ['sight', 'greenhouse', 'sightPots', { x: 386, y: 410 }],
    ['grief', 'kitchen', null, { x: 617, y: 319 }]
  ]) {
    const state = { version: 2, started: true, chapter, room, player,
      flags: flag ? { [flag]: true } : {}, completed: [], skipped: [], seen: [chapter], route: 'full' };
    const f = fixture({ storage: new Map([[SAVE, JSON.stringify(state)]]) });
    const restoration = f.world.roomChanges[0];
    assert.equal(restoration.room, room);
    assert.deepEqual(restoration.player, player);
    assert.equal(restoration.flags.chapter, chapter);
    assert.equal(restoration.flags.grief, chapter === 'grief');
    if (flag) assert.equal(restoration.flags[flag], true, 'Collision validation receives the saved adjusted environment');
  }
});

test('contents allow direct revisits while refusing rooms outside the current tale', async () => {
  const f = fixture();
  await f.begin();
  await f.chapter('hearing');
  assert.equal(f.saved().chapter, 'hearing');
  assert.equal(f.world.room, 'street');
  assert.deepEqual(Array.from(f.world.flags.availableRooms), ['street', 'cafe', 'sitting']);
  assert.equal(f.document.querySelectorAll('[data-room]').find(button => button.dataset.room === 'greenhouse').hidden, true);
  await f.interact('exit:greenhouse', true);
  assert.equal(f.world.room, 'street', 'Invalid walking exits cannot bypass chapter room limits');
  await f.visit('cafe');
  assert.ok(f.element('room-items').children.some(button => button.dataset?.object === 'samcafe'));
  await f.chapter('first');
  assert.equal(f.saved().chapter, 'first');
  assert.equal(f.world.room, 'kitchen');
  await f.click('contents-button');
  const current = f.element('chapter-list').children.find(button => button.dataset?.chapter === 'first');
  assert.equal(current.getAttribute('aria-current'), 'step');
  assert.match(f.element('chapter-list').textContent, /Tale VI/);
});

test('help and hints lead to the next unfinished invitation without completing it', async () => {
  const f = fixture();
  await f.begin();
  await f.visit('garden');
  await f.click('help-button');
  assert.match(f.element('help-tale').textContent, /Tale I/);
  assert.match(f.element('help-next').textContent, /cake/i);
  await f.click('help-next-place');
  assert.equal(f.element('help-dialog').open, false);
  assert.equal(f.world.room, 'kitchen');
  assert.equal(f.document.activeElement.dataset.object, 'cake');
  assert.equal(f.saved().flags.cake, undefined);
  await f.click('hint-button');
  assert.equal(f.element('hint-text').hidden, false);
  assert.equal(f.element('hint-go').hidden, false);
  assert.match(f.element('hint-text').textContent, /kitchen/);
});

test('skipping grief never enters its world and leaves the final tale available', async () => {
  const f = fixture();
  await f.begin();
  await f.chapter('grief', false);
  await f.click('grief-skip');
  assert.equal(f.element('bridge-dialog').open, true);
  assert.equal(f.world.flags.grief, false);
  await f.click('bridge-continue');
  assert.equal(f.saved().chapter, 'still');
  assert.ok(f.saved().skipped.includes('grief'));
  assert.ok(!f.saved().seen.includes('grief'));
  assert.ok(!f.saved().completed.includes('grief'));
  assert.equal(f.world.flags.grief, false);
  await f.opening();
  assert.doesNotMatch(f.element('journey-context').textContent, /Nell.{0,15}(?:died|death)/i);
  await f.click('contents-button');
  assert.match(f.element('chapter-list').children.find(button => button.dataset?.chapter === 'grief').textContent, /Skipped/);
});

test('the shorter route goes from the first tale to the ending without implying other tales were completed', async () => {
  const f = fixture();
  await f.begin();
  await f.click('contents-button');
  await f.click('short-route');
  assert.equal(f.saved().route, 'short');
  assert.match(f.element('route-status').textContent, /Shorter visit/);
  f.element('contents-dialog').close();
  // The route selection itself is persistent. Skip keeps the beginning optional.
  await f.click('contents-button');
  await f.click('skip-chapter');
  assert.match(f.element('bridge-text').textContent, /shorter visit/);
  assert.doesNotMatch(f.element('bridge-text').textContent, /Next Sunday.*café/);
  await f.click('bridge-continue');
  await f.opening();
  assert.equal(f.saved().chapter, 'still');
  assert.ok(f.saved().skipped.includes('first'));
  assert.deepEqual(f.saved().completed, []);
  assert.ok(!f.saved().seen.includes('grief'));
  const restored = fixture({ storage: new Map(f.storage) });
  await restored.begin();
  assert.equal(restored.saved().route, 'short');
  assert.equal(restored.saved().chapter, 'still');
});

test('agreed environment changes update the equivalent room labels without leaving the room', async () => {
  const f = fixture();
  await f.begin();
  for (const [chapterId, flag, object, expected] of [
    ['hearing', 'hearingMenu', 'menu', /readable menu/],
    ['sight', 'sightPots', 'pots', /back in their place/],
    ['sight', 'sightLabels', 'seeds', /clear seed labels/]
  ]) {
    await f.chapter(chapterId);
    const item = f.campaign.chapters.find(c => c.id === chapterId);
    await completeObjective(f, item, item.objectives.find(o => o.flag === flag));
    assert.match(f.element('room-items').children.find(button => button.dataset?.object === object).textContent, expected);
    assert.equal(f.world.flags[flag], true, 'The world and room route share the same agreed change');
  }
});

test('grief choices can change without accumulating contradictory mug or company states', async () => {
  const f = fixture();
  await f.begin();
  await f.chapter('grief');
  for (const [room, object, node, flag, opposite] of [
    ['kitchen', 'mugs', 'griefc_mug', 'griefMugOut', 'griefMugAway'],
    ['kitchen', 'mugs', 'griefc_mug', 'griefMugAway', 'griefMugOut'],
    ['sitting', 'sam', 'griefc_sam', 'griefCompany', 'griefQuiet'],
    ['sitting', 'sam', 'griefc_sam', 'griefQuiet', 'griefCompany']
  ]) {
    await f.visit(room);
    await f.interact(object);
    for (const choice of routeToEffect(f.nodes, node, flag)) await f.choose(choice);
    assert.equal(f.saved().flags[flag], true);
    assert.equal(f.saved().flags[opposite], undefined);
    assert.equal(f.world.flags[flag], true);
    assert.equal(f.saved().chapter, 'grief', 'An optional choice does not require leaving the tale');
  }
  assert.equal(f.saved().flags.griefComplete, undefined, 'No ritual is treated as completing grief');
});

test('later shared activities remain available without falsely completing unmet preparations', async () => {
  const f = fixture();
  await f.begin();
  for (const [chapterId, room, object, expected] of [
    ['hearing', 'cafe', 'cafetable', 'hearing_wait'],
    ['sight', 'greenhouse', 'imanigreen', 'sight_imani'],
    ['memory', 'sitting', 'table', 'memory_wait'],
    ['still', 'sitting', 'table', 'still_wait']
  ]) {
    await f.chapter(chapterId);
    await f.visit(room);
    await f.interact(object);
    assert.equal(f.element('story-title').textContent, f.nodes[expected].title);
    const item = f.campaign.chapters.find(c => c.id === chapterId);
    assert.equal(f.saved().flags[item.completeFlag], undefined);
    assert.equal(f.element('ending-card').hidden, true);
    await f.click('story-close');
    assert.equal(f.world.paused, false);
  }
});

test('the plan is directly usable without beginning or sharing private progress', async () => {
  const f = fixture({ hash: '#plan' });
  assert.equal(f.element('welcome-dialog').open, false);
  assert.equal(f.element('journal-dialog').open, true);
  assert.match(f.element('journal-entries').textContent, /without playing/);
  assert.match(f.element('print-plan').textContent, /reflection, not medical, legal or financial advice/);
  assert.ok(f.element('print-plan').querySelectorAll('a').every(link => /^https:/.test(link.getAttribute('href'))));
  await f.click('print-button');
  assert.equal(f.window.printed, true);
  assert.equal(f.storage.has(SAVE), false, 'Reading and printing support need not start or save a story');
});

test('the full six-tale journey reaches the ending through authored room choices', async () => {
  const f = fixture();
  await f.begin();
  for (const item of f.campaign.chapters) {
    assert.equal(f.saved().chapter, item.id);
    for (const objective of item.objectives) await completeObjective(f, item, objective);
    assert.ok(f.saved().completed.includes(item.id));
    if (item.id === 'grief') {
      assert.equal(f.saved().chapter, 'still', 'Leave this tale now exits sensitive content immediately');
      assert.equal(f.world.flags.grief, false);
      await f.opening();
      continue;
    }
    assert.equal(f.element('ending-card').hidden, false, `${item.id} exposes its onward route`);
    if (item.id === 'still') break;
    await f.click('next-chapter');
    if (f.element('grief-dialog').open) {
      assert.equal(f.saved().chapter, 'sight', 'The warning does not jump into the grief tale');
      await f.click('grief-enter');
    }
    await f.opening();
  }
  assert.deepEqual(f.saved().completed, ['first', 'memory', 'hearing', 'sight', 'grief', 'still']);
  assert.deepEqual(f.saved().skipped, []);
  await f.click('next-chapter');
  assert.equal(f.element('journal-dialog').open, true);
  assert.ok(f.element('journal-entries').children.length >= 20, 'The final plan contains discoveries across the complete journey');
  assert.match(f.element('print-plan').textContent, /Sunday/);
});

test('walking markers expose the same labelled interactions and progression as room view', async () => {
  const f = fixture();
  await f.begin(false);
  const markers = () => f.element('world-markers').children;
  assert.deepEqual(markers().map(marker => marker.dataset.marker), f.element('room-items').children.map(button => button.dataset.object));
  for (const marker of markers()) {
    const label = f.element('room-items').children.find(button => button.dataset.object === marker.dataset.marker).textContent;
    assert.equal(marker.getAttribute('aria-label'), 'Interact: ' + label);
    const position = marker.getAttribute('style').match(/left:([\d.]+)%;top:([\d.]+)%/);
    assert.ok(position && position.slice(1).every(value => Number(value) >= 0 && Number(value) <= 100));
  }
  assert.ok(markers().find(marker => marker.dataset.marker === 'cake').className.includes('is-objective'));
  await f.click(markers().find(marker => marker.dataset.marker === 'cake'));
  await f.choose('Hold the plate while Nell adds the icing');
  await f.choose('Set the cake on the table');
  assert.equal(f.saved().flags.cake, true);
  assert.ok(markers().find(marker => marker.dataset.marker === 'mugs').className.includes('is-objective'));
  await f.click('room-view-button');
  await f.interact('cake');
  assert.equal(f.element('story-title').textContent, 'An excellent amount of icing');
});

test('marker visibility is a saved preference and pause blocks marker interactions', async () => {
  const f = fixture();
  await f.begin(false);
  assert.equal(f.element('world-markers').hidden, false);
  assert.equal(f.element('markers-toggle').getAttribute('aria-pressed'), 'true');
  await f.click('markers-toggle');
  assert.equal(f.element('world-markers').hidden, true);
  assert.equal(JSON.parse(f.storage.get(PREFS)).markers, false);
  const restored = fixture({ storage: new Map(f.storage) });
  await restored.begin(false);
  assert.equal(restored.element('world-markers').hidden, true);
  await restored.click('markers-toggle');
  await restored.click('pause-button');
  await restored.click(restored.element('world-markers').children.find(marker => marker.dataset.marker === 'mugs'));
  assert.equal(restored.element('story-dialog').open, false);
  assert.equal(restored.saved().flags.mugs, undefined);
});

test('the next-moment guide navigates and focuses without completing an objective', async () => {
  const f = fixture();
  await f.begin(false);
  await f.visit('garden');
  await f.click('markers-toggle');
  await f.click('guide-go');
  assert.equal(f.saved().room, 'kitchen');
  assert.equal(f.document.activeElement.dataset.marker, 'cake');
  assert.equal(f.element('world-markers').hidden, false, 'Following a walking guide exposes its target');
  assert.equal(f.element('story-dialog').open, false, 'Focusing is not activation');
  assert.equal(f.saved().flags.cake, undefined);
  await f.click('room-view-button');
  await f.click('guide-go');
  assert.equal(f.document.activeElement.dataset.object, 'cake');
  assert.match(f.element('guide-objective').textContent, /Finish the cake/);
  assert.match(f.element('guide-location').textContent, /Nell’s kitchen/);
});

test('the guide action accurately names its destination after direct room navigation', async () => {
  const f = fixture();
  await f.begin(false);
  assert.equal(f.element('guide-go').textContent, 'Focus the next interaction');
  await f.visit('garden');
  assert.equal(f.element('guide-go').textContent, 'Go to Nell’s kitchen');
  await f.visit('kitchen');
  assert.equal(f.element('guide-go').textContent, 'Focus the next interaction');
});

test('first-person consent is optional, pauses play, and does not complete the main story', async () => {
  const f = fixture({ perspectives: true });
  await f.begin(false);
  assert.equal(f.element('perspective-dialog').open, true);
  assert.equal(f.element('perspective-dialog').dataset.phase, 'consent');
  assert.match(f.element('perspective-dialog').textContent, /For this scene, you play Nell/);
  assert.equal(f.world.paused, true);
  assert.equal(f.sound.paused, true);
  assert.deepEqual(f.saved().momentsSeen, ['first']);
  assert.deepEqual(f.saved().moments, []);
  assert.deepEqual(f.saved().flags, {});
  await f.momentChoice('Leave this moment');
  assert.equal(f.element('perspective-dialog').open, false);
  assert.equal(f.world.paused, false);
  assert.deepEqual(f.saved().moments, []);
  assert.equal(f.saved().chapter, 'first');
  assert.equal(f.element('perspective-launch').hidden, false);
  await f.interact('mugs');
  assert.equal(f.element('story-title').textContent, 'The blue mug');
});

test('playing a complete character moment records only its own completion and can be replayed', async () => {
  const f = fixture({ perspectives: true });
  await f.begin();
  await f.finishMoment();
  assert.equal(f.element('perspective-dialog').open, false);
  assert.equal(f.world.paused, false);
  assert.equal(f.sound.paused, false);
  assert.deepEqual(f.saved().moments, ['first']);
  assert.deepEqual(f.saved().flags, {}, 'A character moment is not a shortcut through the tale’s objective gates');
  assert.deepEqual(f.saved().completed, []);
  assert.equal(f.element('ending-card').hidden, true);
  assert.match(f.element('perspective-launch').textContent, /^Replay: A moment as Nell/);
  await f.click('perspective-launch');
  assert.equal(f.element('perspective-dialog').dataset.phase, 'consent', 'A replay begins with consent, not a saved partial task');
  await f.finishMoment();
  assert.deepEqual(f.saved().moments, ['first']);
  assert.equal(f.document.activeElement.id, 'room-title', 'Replay returns focus to the adult-child room context');
});

test('a skipped opening supplies its bridge before offering a moment, and replays do not auto-offer', async () => {
  const f = fixture({ perspectives: true });
  await f.begin(true, false);
  await f.click('cinema-skip');
  assert.equal(f.element('bridge-dialog').open, true);
  assert.equal(f.element('perspective-dialog').open, false);
  assert.deepEqual(f.saved().momentsSeen, []);
  await f.click('bridge-continue');
  assert.equal(f.element('perspective-dialog').open, true);
  await f.momentChoice('Leave this moment');
  await f.click('contents-button');
  await f.click('replay-opening');
  await f.opening();
  assert.equal(f.element('perspective-dialog').open, false);
  assert.deepEqual(f.saved().momentsSeen, ['first']);
  const resumed = fixture({ storage: new Map(f.storage), perspectives: true });
  await resumed.begin();
  assert.equal(resumed.element('perspective-dialog').open, false, 'Resuming the seen opening does not reopen declined consent');
  await resumed.click('perspective-launch');
  assert.equal(resumed.element('perspective-dialog').dataset.phase, 'consent');
});

test('each supported tale offers its own character moment while grief and the finale do not', async () => {
  const f = fixture({ perspectives: true });
  await f.begin();
  await f.momentChoice('Leave this moment');
  for (const [id, person] of [['memory', 'Nell'], ['hearing', 'Sam'], ['sight', 'Imani']]) {
    await f.chapter(id);
    assert.equal(f.element('perspective-dialog').dataset.scene, id);
    assert.match(f.element('perspective-dialog').textContent, new RegExp('For this scene, you play ' + person));
    await f.finishMoment();
    assert.ok(f.saved().moments.includes(id));
    assert.deepEqual(f.saved().flags, {});
    assert.equal(f.saved().chapter, id);
  }
  await f.chapter('grief');
  assert.equal(f.element('perspective-launch').hidden, true);
  assert.equal(f.element('perspective-dialog').open, false);
  await f.chapter('still');
  assert.equal(f.element('perspective-launch').hidden, true);
  assert.equal(f.element('perspective-dialog').open, false);
});

test('the moment retains direct content-note and plan routes without losing its task', async () => {
  const f = fixture({ perspectives: true });
  await f.begin();
  await f.momentChoice('Play this moment');
  const title = f.element('perspective-dialog').querySelector('h2').textContent;
  await f.momentChoice('Content note');
  assert.equal(f.document.modalStack.at(-1).id, 'note-dialog');
  assert.equal(f.world.paused, true);
  f.element('note-dialog').close();
  await settle();
  assert.equal(f.element('perspective-dialog').open, true);
  assert.equal(f.element('perspective-dialog').querySelector('h2').textContent, title);
  await f.momentChoice('Skip to the plan');
  assert.equal(f.document.modalStack.at(-1).id, 'journal-dialog');
  f.element('journal-dialog').close();
  await settle();
  assert.equal(f.world.paused, true);
  assert.equal(f.element('perspective-dialog').querySelector('h2').textContent, title);
  await f.momentChoice('Leave this moment');
  assert.equal(f.world.paused, false);
  assert.deepEqual(f.saved().moments, []);
});

test('an unfinished moment exits by Escape without a completion mark and respects explicit pause', async () => {
  const f = fixture({ perspectives: true });
  await f.begin();
  await f.momentChoice('Leave this moment');
  await f.click('pause-button');
  await f.click('perspective-launch');
  await f.momentChoice('Play this moment');
  const action = f.element('perspective-dialog').querySelector('.perspective-actions').querySelector('button');
  await f.click(action);
  const cancelled = await f.cancel('perspective-dialog');
  assert.equal(cancelled.defaultPrevented, true);
  assert.equal(f.element('perspective-dialog').open, false);
  assert.equal(f.world.paused, true, 'Leaving a moment does not cancel a manual pause');
  assert.equal(f.sound.paused, true);
  assert.deepEqual(f.saved().moments, []);
  assert.deepEqual(f.saved().flags, {});
  await f.click('pause-button');
  assert.equal(f.world.paused, false);
  await f.click('perspective-launch');
  assert.equal(f.element('perspective-dialog').dataset.phase, 'consent');
});

test('saved moment markers are deduplicated and unavailable canvas still permits character play', async () => {
  const raw = { version: 2, started: true, chapter: 'memory', room: 'kitchen', flags: {},
    seen: ['memory'], moments: ['first', 'first', 'unknown'], momentsSeen: ['first', 'memory', 'memory', null] };
  const f = fixture({ storage: new Map([[SAVE, JSON.stringify(raw)]]), perspectives: true, canvasUnavailable: true });
  await f.begin();
  assert.deepEqual(f.saved().moments, ['first']);
  assert.deepEqual(f.saved().momentsSeen, ['first', 'memory']);
  assert.equal(f.document.documentElement.dataset.view, 'room');
  assert.equal(f.element('perspective-dialog').open, false);
  await f.click('perspective-launch');
  await f.finishMoment();
  assert.deepEqual(f.saved().moments, ['first', 'memory']);
  assert.deepEqual(f.saved().flags, {});
  assert.equal(f.saved().player, null);
  assert.equal(f.element('perspective-dialog').open, false);
});
