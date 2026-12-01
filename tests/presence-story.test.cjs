'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/presence-story.js'), 'utf8'), context, { timeout: 1000 });
const { acts, tales, support } = context.window.SHPresenceStory;
const plain = (value, name) => {
  assert.equal(typeof value, 'string', name);
  assert.ok(value.trim(), `${name} cannot be empty`);
  assert.doesNotMatch(value, /<\/?[a-z][^>]*>/i, `${name} must be plain text`);
};
const words = text => text.trim().split(/\s+/).length;

test('the map presents six first-person tales across three deliberate acts', () => {
  assert.deepEqual(Array.from(tales, tale => tale.id), ['first', 'memory', 'hearing', 'sight', 'grief', 'still']);
  assert.deepEqual(Array.from(tales, tale => tale.act), [1, 1, 2, 2, 3, 3]);
  assert.equal(acts.length, 3);
  assert.equal(new Set(acts.map(act => act.id)).size, 3);
  for (const tale of tales) {
    for (const field of ['id', 'number', 'title', 'person', 'role', 'time', 'place', 'room', 'summary']) plain(tale[field], `${tale.id}.${field}`);
    assert.ok(acts.some(act => act.id === tale.act));
    assert.match(tale.role, /^You are /);
    assert.ok(tale.map.x > 0 && tale.map.x < 100 && tale.map.y > 0 && tale.map.y < 100);
  }
  assert.equal(tales[0].person, 'Nell');
  assert.equal(tales[1].person, 'Nell');
  assert.equal(tales[2].person, 'Sam');
  assert.equal(tales[3].person, 'Imani');
  assert.equal(tales[5].person, 'Sam', 'The final tale does not silently revive or replace a protagonist');
});

test('every task has a real room target and every prop is descriptive and in bounds', () => {
  const rooms = new Set(['kitchen', 'sitting', 'cafe', 'greenhouse', 'garden', 'street']);
  for (const tale of tales) {
    assert.ok(rooms.has(tale.room), `${tale.id} room`);
    const ids = new Set(tale.props.map(prop => prop.id));
    assert.equal(ids.size, tale.props.length, `${tale.id} prop ids`);
    assert.equal(new Set(tale.steps.map(step => step.id)).size, tale.steps.length, `${tale.id} step ids`);
    assert.ok(tale.steps.length >= 6 && tale.steps.length <= 10, `${tale.id} needs a bounded playable sequence`);
    for (const prop of tale.props) {
      plain(prop.label, `${tale.id}/${prop.id}.label`);
      plain(prop.description, `${tale.id}/${prop.id}.description`);
      for (const axis of ['x', 'z']) assert.ok(Number.isFinite(prop[axis]) && Math.abs(prop[axis]) <= 4, `${tale.id}/${prop.id}.${axis}`);
      for (const state of Object.values(prop.states || {})) {
        plain(state.label, `${tale.id}/${prop.id} changed label`);
        plain(state.description, `${tale.id}/${prop.id} changed description`);
      }
    }
    for (const step of tale.steps) {
      assert.ok(ids.has(step.target), `${tale.id}/${step.id} missing target ${step.target}`);
      plain(step.goal, `${tale.id}/${step.id}.goal`);
      plain(step.thought, `${tale.id}/${step.id}.thought`);
      assert.ok(words(step.goal) <= 16, 'The current objective must fit a compact game HUD');
      assert.ok(words(step.thought) <= 40, 'Inner voice should be a short beat, not a page');
    }
  }
});

test('every alternative changes a meaningful state and retains readable consequences', () => {
  for (const tale of tales) {
    const props = new Map(tale.props.map(prop => [prop.id, prop]));
    for (const step of tale.steps) {
      assert.ok(step.actions.length >= 2 && step.actions.length <= 3, `${tale.id}/${step.id} has an actual choice`);
      const results = new Set();
      for (const action of step.actions) {
        plain(action.label, `${tale.id}/${step.id} action`);
        plain(action.response, `${tale.id}/${step.id} response`);
        assert.ok(words(action.response) <= 65, 'Consequences remain short enough for paced captions');
        assert.ok(Object.keys(action.effects || {}).length, `${tale.id}/${step.id} must affect the room or story`);
        for (const [key, value] of Object.entries(action.effects)) {
          assert.ok(typeof value === 'string' || typeof value === 'boolean', 'Save data stays primitive');
          assert.doesNotMatch(key, /score|kindness|empathy|countdown/i, 'Do not score a character or response');
          const prop = props.get(key);
          if (prop && typeof value === 'string') assert.ok(prop.states[value], `${tale.id}/${step.id}: missing description for ${key}=${value}`);
        }
        if (action.next) assert.ok(tale.steps.some(candidate => candidate.id === action.next));
        results.add(JSON.stringify(action.effects));
      }
      assert.equal(results.size, step.actions.length, `${tale.id}/${step.id} alternatives have distinct results`);
    }
  }
});

test('all authored action paths reach an ending without an unavailable target or a cycle', () => {
  let completedPaths = 0;
  for (const tale of tales) {
    const explore = (index, flags, visits) => {
      if (index === tale.steps.length) { completedPaths++; return; }
      assert.ok(index >= 0 && index < tale.steps.length, 'A path remains within the tale');
      assert.ok(visits <= tale.steps.length * 2, `${tale.id} has a cycle`);
      const step = tale.steps[index], prop = tale.props.find(item => item.id === step.target);
      assert.ok(!prop.visibleWhen || Object.entries(prop.visibleWhen).every(([key, value]) => flags[key] === value), 'Next target must be visible');
      assert.ok(!prop.hideWhen || !Object.entries(prop.hideWhen).every(([key, value]) => flags[key] === value), 'Next target must not be hidden');
      for (const action of step.actions) {
        const next = action.next ? tale.steps.findIndex(candidate => candidate.id === action.next) : index + 1;
        explore(next, { ...flags, ...action.effects }, visits + 1);
      }
    };
    explore(0, {}, 0);
    for (const field of ['title', 'text', 'reflection']) plain(tale.ending[field], `${tale.id}.ending.${field}`);
  }
  assert.equal(completedPaths, 1792, 'Every branch combination across the current nine/eight-step tales is checked');
});

test('cinematics are complete manual beats using shipped assets, never timed tasks', () => {
  for (const tale of tales) {
    assert.equal(tale.opening.length, 3);
    assert.match(tale.opening[0].text, /^You are /, 'The opening names the role before control begins');
    for (const frame of [...tale.opening, ...tale.steps.flatMap(step => step.cinematic ? [step.cinematic] : [])]) {
      plain(frame.title, 'Cinematic title');
      plain(frame.text, 'Cinematic text');
      assert.ok(fs.existsSync(path.join(root, 'assets/cinematic', `${frame.art}.png`)), `Missing cinematic artwork ${frame.art}`);
      assert.ok(!Object.hasOwn(frame, 'duration'), 'No automatic narrative advance');
    }
    for (const step of tale.steps) {
      for (const key of ['timer', 'deadline', 'duration', 'penalty']) assert.ok(!Object.hasOwn(step, key), `${tale.id}/${step.id} must not demand timed performance`);
    }
  }
});

test('loneliness is concrete without making chosen solitude or disability a failure', () => {
  const first = tales[0], memory = tales[1], hearing = tales[2], sight = tales[3], still = tales[5];
  assert.match(first.role, /lives alone/);
  assert.match(JSON.stringify(first.steps), /cannot come|can’t make it/);
  assert.match(first.ending.text, /Nobody arrives/);
  assert.match(memory.steps.find(step => step.id === 'ask').cinematic.text, /voicemail/);
  assert.match(hearing.ending.text, /their responsibility/);
  assert.match(JSON.stringify(sight.steps), /quiet I often choose/);
  assert.match(still.ending.text, /not guaranteed/);
  assert.match(still.ending.reflection, /do not have to make a pledge/);
});

test('hearing keeps full captions and sight keeps explicit route information', () => {
  const hearing = tales.find(tale => tale.id === 'hearing');
  const menu = hearing.steps.find(step => step.id === 'menu');
  assert.match(menu.caption, /Tea or coffee\? The group finished ten minutes ago/);
  assert.match(menu.thought, /caught/);
  assert.ok(menu.actions.every(action => /whole|both|whole sentence|both parts|Tea or coffee|repeated/.test(action.response)));
  const sight = tales.find(tale => tale.id === 'sight');
  assert.match(sight.opening[2].text, /Descriptions remain complete/);
  assert.match(sight.props.find(prop => prop.id === 'door').states.described.description, /left.*three steps|three steps.*left/);
  assert.match(sight.ending.reflection, /does not reproduce blindness/);
});

test('death remains confined to an explicitly warned optional tale and is not disclosed by the final tale', () => {
  const grief = tales.find(tale => tale.id === 'grief'), still = tales.find(tale => tale.id === 'still');
  assert.equal(tales.filter(tale => tale.warning).length, 1);
  assert.match(grief.warning, /after Nell’s death/);
  assert.match(grief.warning, /leave at any point/);
  assert.match(grief.warning, /no stated cause/);
  assert.doesNotMatch(JSON.stringify(still), /Nell.*death|Nell.*died|after her death|her empty home|bereave/i);
  assert.match(grief.ending.reflection, /skip or stop/);
  assert.ok(grief.steps.every(step => step.actions.some(action => /leave|keep|pause|aside|off|standing|without|quiet/i.test(action.label))), 'Every grief object offers restraint or an alternative to performing a ritual');
});

test('support uses named public organisations and collects no personal responses', () => {
  const hosts = new Set(['www.ageuk.org.uk', 'www.alzheimers.org.uk', 'rnid.org.uk', 'www.rnib.org.uk', 'www.cruse.org.uk']);
  for (const source of support) {
    plain(source.title, 'Support title'); plain(source.description, 'Support description');
    const url = new URL(source.url);
    assert.equal(url.protocol, 'https:');
    assert.ok(hosts.has(url.hostname));
    assert.equal(url.search, '');
  }
  assert.doesNotMatch(JSON.stringify(tales), /\b(phone number|your diagnosis|your full name|enter your loss)\b/i);
});
