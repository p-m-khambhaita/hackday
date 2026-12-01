'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('demo.html'), js = read('js/demo.js'), script = read('docs/demo-script.md'), sw = read('sw.js');

test('the deck presents the five required parts, in order, with the product opened at its address', () => {
  const headings = [...html.matchAll(/<h2 id="h\d">([^<]+)<\/h2>/g)].map(m => m[1]);
  assert.deepEqual(headings, ['Who it’s for, and the problem it solves.', 'The live product.', 'What I did myself.', 'One thing I learned.', 'The next improvement.']);
  assert.match(html, /<iframe id="product"[^>]+src=".\/\?demo=1"/);
  assert.match(html, /href="https:\/\/p-m-khambhaita\.github\.io\/hackday\/"[^>]*target="_blank"[^>]*rel="noopener"/);
  assert.equal((html.match(/<section class="slide/g) || []).length, 6, 'Cover plus five sections');
});

test('every script option covers the cover and all five sections, and the live cues point at real tour highlights', () => {
  const options = script.split(/^## /m).slice(1);
  assert.equal(options.length, 4);
  const highlights = (read('js/presence-demo.js').match(/\{id:'/g) || []).length;
  for (const option of options) {
    const sections = [...option.matchAll(/^### (?:(\d) · )?(.+)$/gm)].map(m => m[1] || 'cover');
    assert.deepEqual(sections, ['cover', '1', '2', '3', '4', '5'], option.split('\n')[0]);
    for (const cue of option.matchAll(/^- Demo (\d): /gm)) assert.ok(Number(cue[1]) >= 1 && Number(cue[1]) <= highlights, 'Cue within the tour');
  }
  assert.doesNotMatch(script, /\b\d+\s?%|\bstudies show\b/i, 'No invented statistics');
  assert.match(script, /\[edit/, 'Personal claims are flagged for the presenter to confirm');
});

test('every document in the reader exists and is cached for offline use; the deck files are cached too', () => {
  const docs = [...js.matchAll(/\['([\w./-]+\.md)', '/g)].map(m => m[1]);
  assert.ok(docs.length >= 10);
  for (const file of docs) { assert.ok(fs.existsSync(path.join(root, file)), file + ' exists'); assert.ok(sw.includes("'" + file + "'"), file + ' is in the offline shell'); }
  for (const file of ['demo.html', 'css/demo.css', 'js/demo.js']) { assert.ok(fs.existsSync(path.join(root, file))); assert.ok(sw.includes("'" + file + "'"), file + ' is cached'); }
});

test('deck keyboard shortcuts leave editing and form fields alone and need no timers beyond the tour watcher', () => {
  assert.match(js, /isContentEditable \|\| \/\^\(INPUT\|SELECT\|TEXTAREA\)\$\//);
  assert.match(js, /clearInterval\(poll\)/);
  assert.deepEqual([...js.matchAll(/innerHTML = (\w+)/g)].map(m => m[1]).filter(v => !['html', 'clean', 'defaults', 'md'].includes(v)), [], 'Only sanitised, authored or rendered-document markup is injected');
  assert.match(js, /replace\(\/"\/g, '&quot;'\)/, 'Link URLs cannot break out of their attribute');
  assert.doesNotMatch(js, /eval\(|document\.write/);
});
