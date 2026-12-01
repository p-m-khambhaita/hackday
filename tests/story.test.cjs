'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Execute the shipped data without a browser, package install or content mocks.
const context = { window: {} };
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '..', 'js', 'story.js'), 'utf8'),
  context,
  { filename: 'js/story.js', timeout: 1000 }
);
const { nodes, journal } = context.window.SHStory;

const sundayEntries = [
  'nell_intro', 'nell_again', 'cake_intro', 'cake_again', 'mugs_intro',
  'mugs_again', 'radio_intro', 'radio_again', 'imani_intro', 'imani_again',
  'flowers_intro', 'flowers_again', 'bench', 'photo', 'record', 'sam_intro',
  'sam_again', 'table_not_ready', 'table_ready', 'transfer_intro', 'transfer_again'
];
const griefEntries = ['grief_intro', 'grief_mug', 'grief_bench', 'grief_sam', 'grief_end'];
const requiredFlags = [
  'metNell', 'metImani', 'metSam', 'cake', 'mugs', 'flowers', 'quiet',
  'samIncluded', 'teaReady', 'transferDone', 'benchRest', 'photoFound',
  'recordFound', 'griefMugOut', 'griefMugAway', 'griefCompany', 'griefQuiet',
  'griefComplete'
];

function walk(entries, acceptChoice = () => true) {
  const visited = new Set();
  const flags = new Set();
  const pending = [...entries];
  const exits = [];
  while (pending.length) {
    const id = pending.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    assert.ok(nodes[id], `Missing node ${id}`);
    for (const choice of nodes[id].choices) {
      if (!acceptChoice(choice, id)) continue;
      for (const flag of choice.effects || []) flags.add(flag);
      if (choice.next) pending.push(choice.next);
      if (choice.close) exits.push({ id, choice });
    }
  }
  return { visited, flags, exits };
}

function hasEffect(choice, effect) {
  return (choice.effects || []).includes(effect);
}

test('all room and chapter entry points are present', () => {
  for (const id of [...sundayEntries, ...griefEntries]) {
    assert.ok(Object.hasOwn(nodes, id), `The engine cannot open ${id}`);
  }
});

test('dialogue has plain text, valid choices and declared boolean effect names', () => {
  for (const [id, node] of Object.entries(nodes)) {
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    for (const key of ['speaker', 'title']) {
      assert.equal(typeof node[key], 'string', `${id}.${key}`);
      assert.ok(node[key].trim(), `${id}.${key} is empty`);
    }
    assert.ok(Array.isArray(node.body) && node.body.length, `${id}.body`);
    for (const paragraph of node.body) {
      assert.equal(typeof paragraph, 'string', `${id} paragraph must be text`);
      assert.ok(paragraph.trim(), `${id} has an empty paragraph`);
      assert.doesNotMatch(paragraph, /<\/?[a-z][^>]*>/i, `${id} contains HTML`);
    }
    assert.ok(Array.isArray(node.choices) && node.choices.length, `${id} has no choices`);
    const labels = new Set();
    for (const choice of node.choices) {
      assert.equal(typeof choice.text, 'string', `${id} choice text`);
      assert.ok(choice.text.trim(), `${id} has an empty choice`);
      assert.ok(!labels.has(choice.text), `${id} has duplicate choice labels`);
      labels.add(choice.text);
      assert.notEqual(Boolean(choice.next), Boolean(choice.close), `${id} choice must advance OR close`);
      if (choice.next) {
        assert.equal(typeof choice.next, 'string');
        assert.ok(Object.hasOwn(nodes, choice.next), `${id} points to missing ${choice.next}`);
      }
      if (Object.hasOwn(choice, 'close')) assert.equal(choice.close, true);
      if (Object.hasOwn(choice, 'effects')) {
        assert.ok(Array.isArray(choice.effects), `${id} effects must be an array`);
        assert.equal(new Set(choice.effects).size, choice.effects.length, `${id} repeats an effect`);
        for (const flag of choice.effects) {
          assert.equal(typeof flag, 'string');
          assert.match(flag, /^[a-z][a-zA-Z0-9]*$/);
          assert.ok(requiredFlags.includes(flag), `${id} uses an undeclared effect ${flag}`);
        }
      }
    }
  }
});

test('every authored node and journal discovery is reachable from engine entries', () => {
  const { visited, flags } = walk([...sundayEntries, ...griefEntries]);
  assert.deepEqual([...visited].sort(), Object.keys(nodes).sort(), 'Orphaned dialogue');
  assert.deepEqual([...flags].sort(), requiredFlags.slice().sort(), 'Unreachable progression flag');
  assert.deepEqual(Object.keys(journal).sort(), [...flags].sort(), 'Effect/journal mismatch');
  for (const [flag, entry] of Object.entries(journal)) {
    for (const key of ['title', 'text']) {
      assert.equal(typeof entry[key], 'string', `journal.${flag}.${key}`);
      assert.ok(entry[key].trim());
    }
  }
});

test('every conversation can end, including branches with repair loops', () => {
  for (const id of Object.keys(nodes)) {
    assert.ok(walk([id]).exits.length, `${id} traps the player in dialogue`);
  }
});

test('each preparation, inclusion scene and chapter endpoint has a completion route', () => {
  const stages = {
    nell_intro: 'metNell',
    imani_intro: 'metImani',
    cake_intro: 'cake',
    mugs_intro: 'mugs',
    flowers_intro: 'flowers',
    radio_intro: 'quiet',
    sam_intro: 'samIncluded',
    table_ready: 'teaReady',
    transfer_intro: 'transferDone',
    grief_intro: 'griefComplete'
  };
  for (const [entry, flag] of Object.entries(stages)) {
    assert.ok(walk([entry]).flags.has(flag), `${entry} cannot complete ${flag}`);
  }
});

test('hearing access can succeed without a sensory adjustment and dismissal allows repair', () => {
  const withoutQuiet = walk(['sam_intro'], choice => !hasEffect(choice, 'quiet'));
  assert.ok(withoutQuiet.flags.has('samIncluded'), 'Inclusion must not require audio changes');
  for (const entry of ['sam_dismiss', 'sam_repair', 'sam_preference', 'sam_quiet']) {
    assert.ok(walk([entry]).flags.has('samIncluded'), `${entry} cannot reach inclusion`);
  }
  assert.ok(nodes.sam_dismiss.choices.some(choice => choice.close), 'A player can pause the repair conversation');
  assert.ok(!nodes.sam_dismiss.choices.some(choice => hasEffect(choice, 'samIncluded')), 'Dismissal alone must not complete inclusion');
  for (const entry of ['sam_intro', 'sam_dismiss', 'sam_again']) {
    assert.ok(!walk([entry]).flags.has('teaReady'), 'Talking to Sam must not finish preparations');
  }
});

test('the later conversation offers repair and records completion only at its end', () => {
  for (const entry of ['transfer_repeat', 'transfer_ask', 'transfer_rush', 'transfer_repair']) {
    assert.ok(walk([entry]).flags.has('transferDone'), `${entry} has no completed invitation route`);
  }
  const effects = [];
  for (const [id, node] of Object.entries(nodes)) {
    for (const choice of node.choices) {
      if (hasEffect(choice, 'transferDone')) effects.push({ id, choice });
    }
  }
  assert.equal(effects.length, 1);
  assert.equal(effects[0].id, 'transfer_done');
  assert.equal(effects[0].choice.close, true);
});

test('ordinary Sunday routes never require or enter the optional grief chapter', () => {
  const sunday = walk(sundayEntries);
  assert.ok(![...sunday.visited].some(id => id.startsWith('grief_')));
  assert.ok(![...sunday.flags].some(flag => flag.startsWith('grief')));
  const grief = walk(['grief_intro']);
  assert.ok([...grief.visited].every(id => id.startsWith('grief_')));
  assert.ok([...grief.flags].every(flag => flag.startsWith('grief')));
});

test('both mug and both company choices can finish without selecting their opposite', () => {
  const alternatives = [
    ['griefMugOut', 'griefMugAway', 'grief_mug_out'],
    ['griefMugAway', 'griefMugOut', 'grief_mug_away'],
    ['griefCompany', 'griefQuiet', 'grief_company'],
    ['griefQuiet', 'griefCompany', 'grief_quiet']
  ];
  for (const [chosen, opposite, response] of alternatives) {
    const route = walk(['grief_intro'], choice => !hasEffect(choice, opposite));
    assert.ok(route.flags.has(chosen), `${chosen} is inaccessible without ${opposite}`);
    assert.ok(!route.flags.has(opposite));
    assert.ok(route.visited.has(response));
    assert.ok(walk([response], choice => !hasEffect(choice, opposite)).flags.has('griefComplete'), `${response} cannot finish independently`);
  }
});

test('the grief glimpse can finish without any ritual or company choice', () => {
  const route = walk(['grief_intro'], choice => !(choice.effects || []).some(flag => flag !== 'griefComplete'));
  assert.ok(route.flags.has('griefComplete'));
  assert.equal(route.flags.size, 1);
  assert.ok(nodes.grief_mug.choices.some(choice => !choice.effects && choice.next === 'grief_intro'), 'The mug choice can be declined');
});
