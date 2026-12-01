'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('product.html');

test('product guide contains all promised sections and a direct player-guide target', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, 'HTML IDs are unique');
  for (const id of ['player-guide', 'routes', 'help', 'promise', 'tales', 'story', 'access', 'interaction', 'direction', 'privacy', 'evidence', 'verification', 'documents']) {
    assert.ok(ids.includes(id), id);
    assert.match(html, new RegExp(`href="#${id}"`));
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), 'Anchor ' + match[1]);
});

test('product guide local assets and source links resolve inside the repository', () => {
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1];
    if (/^(?:https?:|#)/.test(value)) continue;
    assert.ok(!value.startsWith('/'), 'GitHub Pages paths must remain relative: ' + value);
    assert.ok(fs.existsSync(path.join(root, value.split(/[?#]/)[0])), value);
  }
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
});

test('full synopsis is a closed disclosure and search does not reveal its contents', () => {
  assert.match(html, /<details class="spoiler"><summary>Spoilers: full story and ending<\/summary>/);
  assert.doesNotMatch(html, /<details class="spoiler"[^>]*\bopen\b/);
  assert.match(read('js/product.js'), /!node\.closest\('\.spoiler'\)/);
});

test('guide includes labelled search, semantic navigation, image text and no tracking', () => {
  assert.match(html, /<nav aria-label="Guide contents">/);
  assert.match(html, /<label for="guide-search">/);
  assert.match(html, /id="search-status" role="status" aria-live="polite"/);
  for (const match of html.matchAll(/<img\b[^>]*>/g)) assert.match(match[0], /alt="[^"]+"/);
  const js = read('js/product.js');
  assert.doesNotMatch(js, /\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/);
  assert.match(read('css/product.css'), /@media print/);
  assert.match(read('css/product.css'), /prefers-reduced-motion/);
});

const context = { window: {} };
vm.runInNewContext(read('js/presence-story.js'), context);
const anthology = context.window.SHPresenceStory;

test('source docs preserve current tale titles, identities and evidence limits', () => {
  const story = read('docs/story.md');
  for (const tale of anthology.tales) {
    assert.ok(html.includes(tale.title), 'Product view: ' + tale.title);
    assert.ok(story.includes(tale.title), 'Story bible: ' + tale.title);
    assert.ok(story.includes(tale.person), 'Player identity: ' + tale.person);
  }
  assert.match(story, /Nell’s adult child/);
  assert.match(story, /Ruby is the player’s daughter/);
  for (const file of ['docs/product-design.md', 'docs/journeys.md', 'docs/player-guide.md']) assert.match(read(file), /planning target|design target/);
  assert.match(html, /not a validated intervention/);
  assert.match(read('PRD.md'), /PRD v4/);
});

test('published map, tale and act labels agree with the active anthology', () => {
  for (const act of anthology.acts) assert.ok(html.includes(act.title), 'Guide act: ' + act.title);
  const listedTitles = [...html.matchAll(/<h4>([^<]+)<\/h4>/g)].map(match => match[1]);
  assert.deepEqual(listedTitles, Array.from(anthology.tales, tale => tale.title), 'Product view follows actual anthology order');
  const playerRoute = [...read('docs/player-guide.md').matchAll(/^\d+\. \*\*([^*]+):\*\*/gm)].map(match => match[1]);
  assert.deepEqual(playerRoute, listedTitles, 'Recommended player route follows the map');
  assert.match(html, /Tales I and II are Nell; III is Sam; IV is Imani; the optional V is Nell’s adult child; VI returns to Sam/);
});

test('first-person guidance separates agency, loneliness and optional grief from simulation claims', () => {
  const guide = read('docs/player-guide.md');
  assert.match(guide, /not complete simulations/);
  assert.match(guide, /The final tale does not require that content and does not disclose its loss/);
  assert.match(guide, /including resumed visits/);
  assert.match(html, /chosen solitude/);
  assert.match(html, /not a claim that anybody is now fixed/);
  assert.match(read('PRD.md'), /No character exists to frighten the player/);
  assert.doesNotMatch(guide, /A moment as Nell|A moment as Sam|Return to the Sunday book|Take a shorter visit/);
});

test('player help uses the active director controls and covers recovery paths', () => {
  const guide = read('docs/player-guide.md');
  const ui = read('index.html') + read('js/presence.js');
  for (const label of ['Save and leave', 'Continue your story', 'Go to ', 'Mouse look', 'Objects', 'Map', 'Notebook', 'Skip to the plan', 'Enter full screen']) {
    assert.ok(ui.includes(label), 'Current UI: ' + label);
    assert.ok(guide.includes(label) || (label === 'Enter full screen' && guide.includes('Full screen')), 'Player guide: ' + label);
    assert.ok(html.includes(label), 'Product guide: ' + label);
  }
  for (const phrase of ['no nearby target', 'cannot hear anything', 'save seems missing']) assert.ok(guide.includes(phrase), phrase);
  assert.match(guide, /Q \/ E/);
  assert.match(guide, /Space/);
  assert.match(guide, /page itself does not scroll/);
  assert.match(guide, /internal scrolling/);
  assert.match(guide, /same story state, choices and consequences/);
});

test('the prominent demo link opens an explicitly started temporary presentation', () => {
  assert.match(html, /<a class="button light" href="\.\/\?demo=1">Watch the guided demo/);
  assert.match(html, /link opens a preview before the tour starts/);
  const ui = read('index.html') + read('js/presence.js');
  const guide = read('docs/player-guide.md');
  for (const label of ['Demo', 'Start the demo tour', 'Pause tour', 'Resume tour', 'Next highlight', 'Hide explanation', 'Show explanation', 'Exit demo', 'Replay tour']) {
    assert.ok(ui.includes(label), 'Implemented presentation control: ' + label);
    assert.ok(html.includes(label), 'Product presentation control: ' + label);
    assert.ok(guide.includes(label), 'Player presentation control: ' + label);
  }
  const context = { window: {} };
  vm.runInNewContext(read('js/presence-demo.js'), context);
  assert.equal(context.window.SHPresenceDemo.highlights.length, 8);
  assert.ok(context.window.SHPresenceDemo.highlights.every(item => item.tale !== 'grief'));
  assert.match(html, /always omits death-and-grief gameplay/);
  assert.match(guide, /Your story progress is unchanged/);
  assert.match(read('docs/journeys.md'), /A guided product presentation/);
  assert.match(read('PRD.md'), /ordinary play.*untimed|Normal play remains untimed/);
});

test('guidance describes directed tasks and optional mouse capture without requiring either visual route', () => {
  for (const source of [html, read('PRD.md'), read('docs/player-guide.md'), read('docs/product-design.md')]) {
    assert.match(source, /floor trail/);
    assert.match(source, /Go to \[object\]/);
    assert.match(source, /Mouse look/);
    assert.match(source, /Escape releases|Escape to release|Escape releases it/);
    assert.match(source, /Objects/);
    assert.doesNotMatch(source, /Walk &amp; look|\*\*Guide me\*\*/);
  }
  assert.match(read('docs/product-design.md'), /Physical-device mouse\/pointer-lock and touch review remain required/);
});
