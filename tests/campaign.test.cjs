'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const context = { window: {} };
for (const file of ['story.js', 'campaign.js', 'world.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context, { filename: file, timeout: 1000 });
}
const campaign = context.window.SHCampaign;
const { chapters, nodes, journal } = campaign;
const allNodes = { ...context.window.SHStory.nodes, ...nodes };
const allJournal = { ...context.window.SHStory.journal, ...journal };
const rooms = context.window.SHWorld.rooms;

function walk(entryIds, accept = () => true) {
  const visited = new Set();
  const effects = new Set();
  const exits = [];
  const pending = [...entryIds];
  while (pending.length) {
    const id = pending.pop();
    if (visited.has(id)) continue;
    assert.ok(allNodes[id], `Missing node: ${id}`);
    visited.add(id);
    for (const choice of allNodes[id].choices) {
      if (!accept(choice)) continue;
      for (const flag of choice.effects || []) effects.add(flag);
      if (choice.next) pending.push(choice.next);
      if (choice.close) exits.push(choice);
    }
  }
  return { visited, effects, exits };
}

test('the campaign has six ordered tales and three deliberate acts', () => {
  assert.deepEqual(Array.from(chapters, chapter => chapter.id), ['first', 'memory', 'hearing', 'sight', 'grief', 'still']);
  assert.equal(new Set(chapters.map(chapter => chapter.act)).size, 3);
  assert.equal(chapters[0].act, chapters[1].act);
  assert.equal(chapters[2].act, chapters[3].act);
  assert.equal(chapters[4].act, chapters[5].act);
  assert.equal(chapters[0].act, 'Act I · The familiar starts to change');
  assert.equal(chapters[2].act, 'Act II · A place in the world');
  assert.equal(chapters[4].act, 'Act III · What stays');
  for (const chapter of chapters) {
    for (const field of ['id', 'title', 'tale', 'act', 'subtitle', 'summary', 'bridge', 'completeFlag']) {
      assert.equal(typeof chapter[field], 'string', `${chapter.id}.${field}`);
      assert.ok(chapter[field].trim(), `${chapter.id}.${field} is empty`);
    }
    assert.ok(chapter.rooms.includes(chapter.room));
    assert.ok(chapter.objectives.length, `${chapter.id} lacks an objective`);
    assert.equal(new Set(chapter.objectives.map(objective => objective.flag)).size, chapter.objectives.length);
  }
});

test('every tale supplies player-paced textual cutscene information', () => {
  for (const chapter of chapters) {
    assert.equal(chapter.cutscene.length, 3, `${chapter.id} cutscene frame count`);
    for (const frame of chapter.cutscene) {
      for (const field of ['title', 'text', 'description']) {
        assert.equal(typeof frame[field], 'string');
        assert.ok(frame[field].trim());
        assert.doesNotMatch(frame[field], /<\/?[a-z][^>]*>/i);
      }
      assert.ok(!Object.hasOwn(frame, 'duration'), 'Story advance must not depend on a timed frame');
    }
  }
});

test('world locations, objects and navigation goals resolve to shipped room data', () => {
  for (const chapter of chapters) {
    const objectIds = new Set();
    for (const roomId of chapter.rooms) {
      assert.ok(rooms[roomId], `${chapter.id} uses missing room ${roomId}`);
      for (const object of rooms[roomId].objects) objectIds.add(object.id);
    }
    for (const objective of chapter.objectives) {
      assert.ok(chapter.rooms.includes(objective.room), `${chapter.id}: objective room outside route`);
      assert.ok(rooms[objective.room].objects.some(object => object.id === objective.object), `${chapter.id}: missing goal ${objective.object}`);
    }
    if (chapter.id === 'first') continue; // Uses the original first-Sunday interpreter.
    for (const id of objectIds) assert.ok(chapter.entries[id], `${chapter.id} has no contextual entry for ${id}`);
    for (const id of Object.keys(chapter.entries)) assert.ok(objectIds.has(id), `${chapter.id} maps an object outside its rooms: ${id}`);
  }
});

test('each tale’s advertised rooms form a connected walking route', () => {
  for (const chapter of chapters) {
    const visited = new Set();
    const pending = [chapter.room];
    while (pending.length) {
      const room = pending.pop();
      if (visited.has(room)) continue;
      visited.add(room);
      for (const exit of rooms[room].exits) {
        if (chapter.rooms.includes(exit.to)) pending.push(exit.to);
      }
    }
    assert.equal(visited.size, chapter.rooms.length, `${chapter.id} contains an inaccessible walking location`);
  }
});

test('campaign nodes have plain copy, valid choices and documented boolean effects', () => {
  const seenStoryIds = new Set(Object.keys(context.window.SHStory.nodes));
  for (const [id, node] of Object.entries(nodes)) {
    assert.ok(!seenStoryIds.has(id), `Campaign overwrites first-Sunday node ${id}`);
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    assert.ok(node.speaker.trim() && node.title.trim());
    assert.ok(Array.isArray(node.body) && node.body.length);
    for (const paragraph of node.body) {
      assert.equal(typeof paragraph, 'string');
      assert.ok(paragraph.trim());
      assert.doesNotMatch(paragraph, /<\/?[a-z][^>]*>/i);
    }
    assert.ok(Array.isArray(node.choices) && node.choices.length);
    assert.equal(new Set(node.choices.map(choice => choice.text)).size, node.choices.length);
    for (const choice of node.choices) {
      assert.equal(typeof choice.text, 'string');
      assert.ok(choice.text.trim());
      assert.notEqual(Boolean(choice.next), Boolean(choice.close), `${id}: choice must advance OR close`);
      if (choice.next) assert.ok(allNodes[choice.next], `${id}: missing ${choice.next}`);
      if (Object.hasOwn(choice, 'close')) assert.equal(choice.close, true);
      for (const flag of choice.effects || []) {
        assert.match(flag, /^[a-z][a-zA-Z0-9]*$/);
        assert.ok(allJournal[flag], `${id}: undocumented effect ${flag}`);
      }
    }
  }
});

test('every campaign node and journal entry is reachable', () => {
  const entryIds = chapters.slice(1).flatMap(chapter => Object.values(chapter.entries).flatMap(value => [value.start, value.done, value.blocked].filter(Boolean)));
  const result = walk(entryIds);
  assert.deepEqual([...result.visited].sort(), Object.keys(nodes).sort());
  for (const [flag, value] of Object.entries(journal)) {
    assert.ok(result.effects.has(flag), `Journal flag ${flag} cannot be reached`);
    assert.ok(value.title.trim() && value.text.trim());
  }
});

test('every conversation can be left, including repairs and repeated entries', () => {
  for (const id of Object.keys(nodes)) {
    assert.ok(walk([id]).exits.length, `No exit from ${id}`);
  }
});

test('each goal can be completed from its mapped object without entering another tale', () => {
  for (const chapter of chapters.slice(1)) {
    for (const objective of chapter.objectives) {
      const mapped = chapter.entries[objective.object];
      const route = walk([mapped.start]);
      assert.ok(route.effects.has(objective.flag), `${chapter.id}: ${objective.object} cannot complete ${objective.flag}`);
      const prefix = chapter.id === 'grief' ? 'griefc_' : `${chapter.id}_`;
      assert.ok([...route.visited].every(id => id.startsWith(prefix)), `${chapter.id} unexpectedly enters a different tale`);
    }
  }
});

test('final gates require exactly their preparatory goals and never require themselves', () => {
  for (const chapter of chapters.slice(1)) {
    const finale = chapter.objectives.find(objective => objective.flag === chapter.completeFlag);
    assert.ok(finale);
    const mapped = chapter.entries[finale.object];
    if (chapter.id === 'grief') {
      assert.ok(!mapped.requires, 'Grief must not have preparatory requirements');
      continue;
    }
    assert.deepEqual(Array.from(mapped.requires).sort(), Array.from(chapter.objectives.filter(objective => objective.flag !== chapter.completeFlag), objective => objective.flag).sort());
    assert.ok(mapped.blocked && nodes[mapped.blocked]);
    assert.ok(!walk([mapped.blocked]).effects.has(chapter.completeFlag), `${chapter.id}: blocked branch completes tale`);
    assert.equal(mapped.flag, chapter.completeFlag);
    assert.ok(mapped.done && nodes[mapped.done]);
  }
});

test('grief offers immediate departure from every node without requiring a ritual', () => {
  const grief = chapters.find(chapter => chapter.id === 'grief');
  assert.equal(grief.objectives.length, 1);
  assert.ok(grief.contentNote.includes('Nell has died'));
  for (const [id, node] of Object.entries(nodes).filter(([id]) => id.startsWith('griefc_'))) {
    assert.ok(node.choices.some(choice => choice.close && choice.effects?.length === 1 && choice.effects[0] === 'griefComplete'), `${id} lacks immediate departure`);
  }
  for (const id of Object.values(grief.entries).map(mapped => mapped.start)) {
    const route = walk([id], choice => !(choice.effects || []).some(flag => flag !== 'griefComplete'));
    assert.ok(route.effects.has('griefComplete'));
    assert.equal(route.effects.size, 1);
  }
});

test('the finale does not disclose the optional loss or require a pledge', () => {
  const still = chapters.find(chapter => chapter.id === 'still');
  const route = walk(Object.values(still.entries).map(value => value.start));
  const text = JSON.stringify(still) + [...route.visited].map(id => JSON.stringify(nodes[id])).join(' ');
  assert.doesNotMatch(text, /Nell(?:’s|'s) death|Nell has died|Nell died|funeral|bereave/i);
  assert.ok(![...route.effects].some(flag => flag.startsWith('grief')));
  assert.ok(nodes.still_table.choices.some(choice => choice.text.includes('without choosing a takeaway') && choice.effects.includes('stillComplete')));
  assert.ok(walk(['still_moment_blank']).effects.has('stillMoment'));
});

test('memory allows stopping the recipe and repairs both testing and repeated-question responses', () => {
  assert.ok(walk(['memory_rest']).effects.has('memoryRecipe'));
  assert.ok(walk(['memory_quiz']).effects.has('memoryRecipe'));
  assert.ok(walk(['memory_invitation_repair']).effects.has('memoryInvitation'));
  assert.ok(walk(['memory_takeover']).effects.has('memoryChoice'));
  assert.ok(nodes.memory_rest.body.join(' ').includes('no lost point'));
});

test('the story states the family, shared project and passage of time explicitly', () => {
  const first = context.window.SHStory.nodes.nell_intro.body.join(' ');
  assert.match(first, /Nell is your mum/);
  assert.match(first, /your daughter Ruby/);
  assert.match(first, /Our Sundays/);
  assert.match(chapters[1].subtitle, /Six months after/);
  assert.match(chapters[2].subtitle, /One week after Nell’s later visit/);
  assert.match(chapters[3].subtitle, /Two weeks after Nell’s later visit/);
  assert.match(nodes.hearing_notice.body.join(' '), /Saturday after next/, 'The swap must follow the garden preparation, not happen the day before it');
});

test('the first hesitation remains Nell-led and does not become a diagnosis or quiz', () => {
  const firstMoment = context.window.SHStory.nodes.cake_intro;
  assert.match(firstMoment.body.join(' '), /Give me a second/);
  assert.match(firstMoment.body.join(' '), /not discovered an explanation/);
  assert.doesNotMatch(firstMoment.body.join(' '), /Nell has dementia|Nell has been diagnosed|early stage/i);
  assert.ok(firstMoment.choices.every(choice => !/remember|prove|test/i.test(choice.text)));
});

test('early invitations and later garden details respect the revised chronology', () => {
  const firstInvitation = ['transfer_intro', 'transfer_repeat', 'transfer_ask', 'transfer_done', 'transfer_again']
    .map(id => context.window.SHStory.nodes[id].body.join(' ')).join(' ');
  assert.doesNotMatch(firstInvitation, /café|plant swap/);
  assert.match(nodes.memory_invitation_write.body.join(' '), /next Sunday at three, at the neighbourhood café/);
  const memoryText = Object.entries(nodes).filter(([id]) => id.startsWith('memory_')).map(([, node]) => node.body.join(' ')).join(' ');
  assert.doesNotMatch(memoryText, /Ruby.*tomato|tomato.*Ruby/i, 'The tomato is introduced in the later garden tale');
});

test('character perspectives are optional and explicitly return to the adult-child role', () => {
  for (const id of ['first', 'memory', 'hearing', 'sight']) {
    const chapter = chapters.find(value => value.id === id);
    const opening = chapter.cutscene.map(frame => frame.text).join(' ');
    assert.match(opening, /A moment as (Nell|Sam|Imani)/);
    assert.match(opening, /Return to the Sunday book/);
    assert.match(opening, /adult.child/);
  }
  assert.match(chapters.find(value => value.id === 'hearing').cutscene.map(frame => frame.text).join(' '), /not further stages of Nell’s dementia/);
});
