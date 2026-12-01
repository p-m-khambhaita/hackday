'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'js/perspective.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/perspective.css'), 'utf8');

// A narrow native-dialog double checks public controls and callbacks. Browser
// layout, native focus trapping and assistive-technology behaviour need QA too.
function fixture(callbacks = {}) {
  const document = { activeElement: null };
  class Element {
    constructor(tag) {
      this.tagName = tag; this.children = []; this.dataset = {}; this.attributes = {};
      this.listeners = new Map(); this.parentElement = null; this.open = false;
      this.disabled = false; this.hidden = false; this.content = '';
    }
    set textContent(value) { this.content = String(value); this.children = []; }
    get textContent() { return this.content + this.children.map(child => child.textContent).join(' '); }
    get isConnected() {
      let item = this;
      while (item) { if (item === document.body) return true; item = item.parentElement; }
      return false;
    }
    append(...children) { children.forEach(child => { child.parentElement = this; this.children.push(child); }); }
    replaceChildren(...children) {
      this.children.forEach(child => { child.parentElement = null; }); this.children = []; this.content = ''; this.append(...children);
    }
    setAttribute(key, value) { this.attributes[key] = String(value); }
    getAttribute(key) { return this.attributes[key] ?? null; }
    addEventListener(type, callback) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(callback);
    }
    dispatch(type) {
      const event = { type, target: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      for (const listener of this.listeners.get(type) || []) listener(event);
      return event;
    }
    focus() { document.activeElement = this; }
    showModal() { assert.equal(this.isConnected, true); this.open = true; }
    close() { if (!this.open) return; this.open = false; this.dispatch('close'); }
    querySelector(selector) { return descendants(this).find(item => selector[0] === '#' ? item.id === selector.slice(1) : item.tagName === selector) || null; }
    closest(selector) { let item = this; while (item) { if (item.tagName === selector) return item; item = item.parentElement; } return null; }
    remove() { this.parentElement.children = this.parentElement.children.filter(item => item !== this); this.parentElement = null; }
  }
  function descendants(item) { return item.children.flatMap(child => [child, ...descendants(child)]); }
  document.body = new Element('body'); document.createElement = tag => new Element(tag);
  document.querySelector = selector => descendants(document.body).find(item => selector === 'dialog[open]' ? item.tagName === 'dialog' && item.open : item.tagName === selector) || null;
  const launcher = new Element('button'); document.body.append(launcher); launcher.focus();
  const window = { location: { hash: '' } };
  const calls = { finish: [], close: [], note: 0, plan: 0 };
  vm.runInNewContext(script, { window, document }, { filename: 'perspective.js' });
  const controller = window.SHPerspective.create({
    onFinish: id => calls.finish.push(id),
    onClose: (id, result) => { calls.close.push({ id, completed: result.completed }); callbacks.onClose?.(); },
    onContentNote: () => calls.note++, onPlan: () => calls.plan++
  });
  const dialog = document.body.querySelector('#perspective-dialog');
  return {
    controller, document, dialog, calls, launcher, api: window.SHPerspective,
    all: () => descendants(dialog),
    click(text) {
      const button = descendants(dialog).find(item => item.tagName === 'button' && item.textContent === text);
      assert.ok(button, `Button is available: ${text}`); assert.equal(button.disabled, false); button.dispatch('click');
    },
    choose(index) {
      const actions = descendants(dialog).filter(item => item.className === 'perspective-action');
      assert.equal(actions.length, 2); assert.equal(actions[index].disabled, false); actions[index].dispatch('click');
    },
    props() { return Object.fromEntries(descendants(dialog).filter(item => item.dataset.prop).map(item => [item.dataset.prop, item.textContent])); },
    cancel() { const event = dialog.dispatch('cancel'); if (!event.defaultPrevented) dialog.close(); return event; }
  };
}

test('the four fictional moments require explicit consent and identify the temporary role', () => {
  const f = fixture();
  for (const [id, person] of [['first', 'Nell'], ['memory', 'Nell'], ['hearing', 'Sam'], ['sight', 'Imani']]) {
    assert.equal(f.controller.isAvailable(id), true); assert.equal(f.api.isAvailable(id), true);
    assert.equal(f.controller.open(id), true);
    assert.equal(f.dialog.dataset.phase, 'consent');
    assert.match(f.dialog.textContent, new RegExp(`For this scene, you play ${person}`));
    assert.match(f.dialog.textContent, /One fictional moment, not an entire condition/);
    assert.equal(f.document.activeElement.id, 'perspective-title');
    assert.equal(f.all().filter(item => item.className === 'perspective-action').length, 0);
    f.click('Leave this moment');
    assert.equal(f.controller.isOpen(), false);
    assert.equal(f.document.activeElement, f.launcher);
  }
  for (const id of ['grief', 'still', 'unknown', '__proto__']) {
    assert.equal(f.controller.isAvailable(id), false); assert.equal(f.controller.open(id), false);
  }
  assert.equal(f.calls.finish.length, 0);
  assert.equal(f.calls.close.length, 4);
});

test('every combination of choices changes scene props and reaches a reflection without a score', () => {
  const f = fixture();
  for (const id of ['first', 'memory', 'hearing', 'sight']) {
    for (let route = 0; route < 32; route++) {
      f.controller.open(id); f.click('Play this moment');
      for (let stage = 0; stage < 5; stage++) {
        const before = f.props();
        assert.equal(f.dialog.dataset.phase, 'task');
        assert.match(f.dialog.textContent, new RegExp(`step ${stage + 1} of 5`));
        const current = f.all().find(item => item.getAttribute('aria-current') === 'step');
        assert.equal(current.textContent, String(stage + 1));
        f.choose((route >> stage) & 1);
        assert.notDeepEqual(f.props(), before, `${id} stage ${stage + 1} must change a tangible prop`);
        assert.equal(f.document.activeElement.textContent, 'What changed');
        assert.ok(f.all().filter(item => item.className === 'perspective-action').every(item => item.disabled), 'One action per step; double clicks cannot advance');
        f.click(stage === 4 ? 'Reflect on this moment' : 'Continue the moment');
      }
      assert.equal(f.dialog.dataset.phase, 'reflection');
      assert.match(f.dialog.textContent, /return to your role as Nell’s adult child/);
      assert.equal(f.calls.finish.length, ['first', 'memory', 'hearing', 'sight'].indexOf(id) * 32 + route);
      f.click('Return to the Sunday book');
      assert.equal(f.calls.finish.at(-1), id);
      assert.deepEqual(f.calls.close.at(-1), { id, completed: true });
      assert.equal(f.controller.isOpen(), false);
    }
  }
  assert.equal(f.calls.finish.length, 128);
});

test('escape and leaving are safe at every stage and never count as completion', () => {
  for (const id of ['first', 'memory', 'hearing', 'sight']) {
    for (let stage = 0; stage <= 5; stage++) {
      const f = fixture(); f.controller.open(id); f.click('Play this moment');
      for (let step = 0; step < stage; step++) { f.choose(0); f.click(step === 4 ? 'Reflect on this moment' : 'Continue the moment'); }
      if (stage % 2) f.click('Leave this moment'); else assert.equal(f.cancel().defaultPrevented, true);
      assert.equal(f.controller.isOpen(), false); assert.equal(f.calls.finish.length, 0);
      assert.deepEqual(f.calls.close, [{ id, completed: false }]);
      f.dialog.dispatch('close'); assert.equal(f.calls.close.length, 1, 'Close callback fires once even with a delayed native close event');
      assert.equal(f.document.activeElement, f.launcher);
    }
  }
});

test('reopening starts a fresh local scene and stale close events cannot dismiss it', () => {
  const f = fixture(); f.controller.open('first'); const original = f.props();
  f.click('Play this moment'); f.choose(0); assert.notDeepEqual(f.props(), original);
  f.controller.close(); f.controller.open('first');
  assert.equal(f.dialog.dataset.phase, 'consent'); assert.deepEqual(f.props(), original);
  f.dialog.dispatch('close'); assert.equal(f.controller.isOpen(), true); assert.equal(f.calls.close.length, 1);
  f.controller.open('sight'); assert.equal(f.calls.close.length, 2); assert.equal(f.dialog.dataset.scene, 'sight');
});

test('content-note and direct-plan callbacks remain available before, during and after tasks', () => {
  const f = fixture(); f.controller.open('hearing');
  function safety() {
    const phase = f.dialog.dataset.phase;
    f.click('Content note'); f.click('Skip to the plan');
    assert.equal(f.controller.isOpen(), true, 'The host can put a support dialog above the paused scene');
    assert.equal(f.dialog.dataset.phase, phase);
  }
  safety(); f.click('Play this moment');
  for (let step = 0; step < 5; step++) { safety(); f.choose(1); safety(); f.click(step === 4 ? 'Reflect on this moment' : 'Continue the moment'); }
  safety(); assert.equal(f.calls.note, 12); assert.equal(f.calls.plan, 12);
});

test('hearing information and sight route descriptions remain fully available in text', () => {
  const f = fixture(); f.controller.open('hearing'); f.click('Play this moment');
  assert.match(f.dialog.textContent, /Full player caption.*Saturday after next at two, here in the café/);
  assert.match(f.dialog.textContent, /Sam caught the place and day, not the time/);
  f.choose(0); f.click('Continue the moment');
  assert.match(f.dialog.textContent, /No audio is required/);
  f.controller.open('sight'); f.click('Play this moment');
  assert.match(f.dialog.textContent, /centre path runs beside the left potting bench/);
  assert.match(f.dialog.textContent, /stack of pots currently interrupts/);
  assert.match(f.dialog.textContent, /raised triangle for basil, a raised circle for mint/);
});

test('pausing a task is an authored valid outcome, with no timers, input interception or sensory sabotage', () => {
  const f = fixture(); f.controller.open('memory'); f.click('Play this moment');
  for (let step = 0; step < 5; step++) { f.choose(1); f.click(step === 4 ? 'Reflect on this moment' : 'Continue the moment'); }
  assert.match(f.dialog.textContent, /You chose to stop/); f.click('Return to the Sunday book');
  assert.deepEqual(f.calls.finish, ['memory']);
  assert.doesNotMatch(script, /setTimeout|setInterval|requestAnimationFrame|keydown|localStorage|AudioContext/);
  assert.match(css, /prefers-reduced-motion/); assert.match(css, /html\[data-motion=reduced\]/);
  assert.match(css, /html\[data-contrast=true\]/); assert.match(css, /:focus-visible/);
  assert.match(css, /max-width:390px/);
});

test('destroy closes and removes the mounted interface and prevents further opens', () => {
  const f = fixture(); f.controller.open('sight'); f.controller.destroy();
  assert.equal(f.dialog.isConnected, false); assert.equal(f.controller.isOpen(), false);
  assert.equal(f.calls.close.length, 1); assert.equal(f.controller.open('first'), false);
  f.controller.destroy(); assert.equal(f.calls.close.length, 1);
});

test('closing a moment never steals focus from a newer modal or restores into a closed launcher dialog', () => {
  const f = fixture(); f.controller.open('first');
  const nextDialog = f.document.createElement('dialog');
  const nextTitle = f.document.createElement('h2'); nextTitle.textContent = 'The next tale';
  nextDialog.append(nextTitle); f.document.body.append(nextDialog); nextDialog.showModal(); nextTitle.focus();
  f.controller.close();
  assert.equal(f.document.activeElement, nextTitle, 'A newer cinematic keeps its focus');
  nextDialog.close();

  const launcherDialog = f.document.createElement('dialog');
  const oldLauncher = f.document.createElement('button'); launcherDialog.append(oldLauncher);
  f.document.body.append(launcherDialog); launcherDialog.showModal(); oldLauncher.focus();
  f.controller.open('memory'); launcherDialog.close();
  f.launcher.focus(); f.controller.close();
  assert.equal(f.document.activeElement, f.launcher, 'A closed opening is not a valid focus destination');
});

test('the host can return focus to the room heading instead of the moment launcher', () => {
  let roomTitle;
  const f = fixture({ onClose: () => roomTitle.focus() });
  roomTitle = f.document.createElement('h2'); roomTitle.textContent = 'Nell’s kitchen';
  f.document.body.append(roomTitle);
  f.controller.open('first'); f.click('Leave this moment');
  assert.equal(f.document.activeElement, roomTitle, 'The host’s room transition keeps its explicit focus destination');
  assert.equal(f.calls.close.length, 1);
});
