'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const repository = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(repository, 'sw.js'), 'utf8');

// Model CacheStorage and service-worker events with built-in Response objects.
// No network, browser process, packages or server are needed for these checks.
function fixture(scope = '/hackday/') {
  const root = new URL(scope, 'https://stillhere.example');
  const listeners = new Map();
  const stores = new Map();
  const installs = [];
  const deleted = [];
  const fetched = [];
  let skipWaiting = 0;
  let claims = 0;
  let network = request => new Response('network:' + request.url, { status: 200 });

  const keyOf = request => new URL(typeof request === 'string' ? request : request.url, root).href;
  function open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name);
    return {
      async addAll(paths) {
        installs.push({ name, paths: Array.from(paths) });
        for (const relative of paths) {
          const file = relative === './' ? 'index.html' : relative;
          const body = fs.readFileSync(path.join(repository, file));
          const extension = path.extname(file);
          const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
          entries.set(keyOf(relative), new Response(body, { headers: { 'Content-Type': types[extension] || 'application/octet-stream' } }));
        }
      },
      async match(request) { return entries.get(keyOf(request))?.clone(); },
      async put(request, response) { entries.set(keyOf(request), response.clone()); }
    };
  }

  const self = {
    location: { href: new URL('sw.js', root).href },
    addEventListener(type, callback) { listeners.set(type, callback); },
    async skipWaiting() { skipWaiting++; },
    clients: { async claim() { claims++; } }
  };
  const context = vm.createContext({
    self, URL, Response,
    caches: {
      async open(name) { return open(name); },
      async keys() { return [...stores.keys()]; },
      async delete(name) { deleted.push(name); return stores.delete(name); }
    },
    async fetch(request) { fetched.push(request.url); return network(request); }
  });
  vm.runInContext(script, context, { filename: 'sw.js' });
  const cacheName = vm.runInContext('CACHE', context);
  const shell = Array.from(vm.runInContext('SHELL', context));

  async function lifecycle(type) {
    const promises = [];
    listeners.get(type)({ waitUntil(promise) { promises.push(promise); } });
    assert.equal(promises.length, 1, `${type} registers its completion with waitUntil`);
    await Promise.all(promises);
  }
  return {
    root, stores, installs, deleted, fetched, shell, cacheName,
    get skipWaiting() { return skipWaiting; },
    get claims() { return claims; },
    install: () => lifecycle('install'),
    activate: () => lifecycle('activate'),
    setNetwork(handler) { network = handler; },
    offline() { network = () => { throw new Error('Network unavailable'); }; },
    cache() { return stores.get(cacheName); },
    seedCache(name) { stores.set(name, new Map()); },
    remove(relative) { stores.get(cacheName)?.delete(keyOf(relative)); },
    async request(relative, { method = 'GET', mode = 'same-origin' } = {}) {
      let responsePromise;
      const request = { url: keyOf(relative), method, mode };
      listeners.get('fetch')({ request, respondWith(promise) {
        assert.equal(responsePromise, undefined, 'A fetch is handled only once');
        responsePromise = promise;
      } });
      return responsePromise === undefined ? { handled: false } : { handled: true, response: await responsePromise };
    }
  };
}

test('shell entries are existing relative files and cover the new runtime and install icons', async () => {
  const f = fixture();
  assert.match(f.cacheName, /^stillhere-/);
  assert.equal(new Set(f.shell).size, f.shell.length, 'The shell has no duplicate entries');
  for (const relative of f.shell) {
    assert.ok(!relative.startsWith('/') && !relative.includes('..') && !/^[a-z]+:/i.test(relative), `${relative} is safe for a project subpath`);
    const file = path.join(repository, relative === './' ? 'index.html' : relative);
    assert.ok(fs.statSync(file).isFile(), `${relative} exists`);
  }
  for (const required of ['./', 'index.html', 'css/game.css', 'js/world.js', 'js/story.js', 'js/soundscape.js', 'js/game.js', 'manifest.webmanifest']) {
    assert.ok(f.shell.includes(required), `${required} is included in the offline shell`);
  }
  const html = fs.readFileSync(path.join(repository, 'index.html'), 'utf8');
  const tags = html.match(/<(?:script|link)\b[^>]*>/g) || [];
  for (const tag of tags) {
    const source = tag.match(/(?:src|href)="([^"]+)"/)?.[1];
    if (source && !/^(?:https?:|data:|#)/.test(source)) assert.ok(f.shell.includes(source), `${source} referenced by the page is cached`);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(repository, 'manifest.webmanifest'), 'utf8'));
  for (const icon of manifest.icons) assert.ok(f.shell.includes(icon.src), `${icon.src} install icon is cached`);
  await f.install();
  assert.deepEqual(f.installs, [{ name: f.cacheName, paths: f.shell }]);
  assert.equal(f.cache().size, f.shell.length);
  assert.equal(f.skipWaiting, 1);
});

test('install resolves every asset inside the GitHub Pages /hackday/ scope', async () => {
  const f = fixture('/hackday/');
  await f.install();
  for (const key of f.cache().keys()) assert.ok(key.startsWith('https://stillhere.example/hackday/'), key);
  assert.ok(f.cache().has('https://stillhere.example/hackday/'));
  assert.ok(f.cache().has('https://stillhere.example/hackday/js/world.js'));
  assert.ok(!f.cache().has('https://stillhere.example/'));
  assert.ok(!f.cache().has('https://stillhere.example/js/world.js'));
  f.offline();
  const result = await f.request('js/world.js');
  assert.equal(result.handled, true);
  assert.match(result.response.headers.get('Content-Type'), /javascript/);
  assert.match(await result.response.text(), /window\.SHWorld/);
});

test('activation deletes only obsolete Still Here caches and preserves other applications', async () => {
  const f = fixture();
  f.seedCache('stillhere-v1');
  f.seedCache('stillhere-sunday-v0');
  f.seedCache(f.cacheName);
  f.seedCache('another-app-v4');
  f.seedCache('stillhere');
  f.seedCache('my-stillhere-notes');
  await f.activate();
  assert.deepEqual(f.deleted.sort(), ['stillhere-sunday-v0', 'stillhere-v1']);
  assert.ok(f.stores.has(f.cacheName));
  assert.ok(f.stores.has('another-app-v4'));
  assert.ok(f.stores.has('stillhere'));
  assert.ok(f.stores.has('my-stillhere-notes'));
  assert.equal(f.claims, 1);
});

test('external requests, other project paths, unknown assets and non-GET requests stay untouched', async () => {
  const f = fixture();
  await f.install();
  const cacheSize = f.cache().size;
  for (const url of ['https://www.cruse.org.uk/', 'https://cdn.example/js/world.js', '/another-project/index.html', '/', '/js/world.js', 'docs/unknown.md', 'js/missing.js']) {
    const result = await f.request(url, { mode: 'navigate' });
    assert.equal(result.handled, false, url);
  }
  for (const method of ['POST', 'PUT', 'DELETE', 'HEAD']) {
    assert.equal((await f.request('index.html', { method })).handled, false, method);
  }
  assert.equal(f.fetched.length, 0, 'Untouched requests are left to the browser, not fetched by this worker');
  assert.equal(f.cache().size, cacheSize);
});

test('successful network responses update the cache and become available offline', async () => {
  const f = fixture();
  await f.install();
  f.setNetwork(() => new Response('/* updated world */', { headers: { 'Content-Type': 'text/javascript' } }));
  const online = await f.request('js/world.js');
  assert.equal(online.handled, true);
  assert.equal(await online.response.text(), '/* updated world */');
  f.offline();
  const offline = await f.request('js/world.js');
  assert.equal(await offline.response.text(), '/* updated world */');
  assert.match(offline.response.headers.get('Content-Type'), /javascript/);
});

test('HTTP errors are returned as errors and do not poison the cached game', async () => {
  const f = fixture();
  await f.install();
  f.setNetwork(() => new Response('Temporarily unavailable', { status: 503 }));
  const failed = await f.request('js/world.js');
  assert.equal(failed.response.status, 503);
  f.offline();
  const offline = await f.request('js/world.js');
  assert.equal(offline.response.status, 200);
  assert.match(await offline.response.text(), /window\.SHWorld/);
});

for (const scope of ['/', '/hackday/']) {
  test(`offline navigation falls back to index.html within ${scope}`, async () => {
    const f = fixture(scope);
    await f.install();
    f.remove('./');
    f.offline();
    const result = await f.request('./', { mode: 'navigate' });
    assert.equal(result.handled, true);
    assert.equal(result.response.status, 200);
    assert.match(result.response.headers.get('Content-Type'), /text\/html/);
    assert.match(await result.response.text(), /<!doctype html>/i);
    f.remove('index.html');
    const unavailable = await f.request('./', { mode: 'navigate' });
    assert.equal(unavailable.response.type, 'error', 'A missing fallback is an explicit network error');
    assert.equal(unavailable.response.status, 0);
  });

  test(`offline demo navigation uses the canonical cached document within ${scope}`, async () => {
    const f = fixture(scope);
    await f.install();
    const initialSize = f.cache().size;
    f.offline();
    for (const relative of ['./?demo=1', 'index.html?demo=1']) {
      const result = await f.request(relative, { mode: 'navigate' });
      assert.equal(result.handled, true, relative);
      assert.equal(result.response.status, 200);
      assert.match(result.response.headers.get('Content-Type'), /text\/html/);
      assert.match(await result.response.text(), /js\/presence-demo\.js/, 'The cached active experience includes demo mode');
      assert.ok(!f.cache().has(new URL(relative, f.root).href), 'A query-specific cache entry is unnecessary');
    }
    assert.equal(f.cache().size, initialSize, 'Demo navigation reuses the existing shell');
    f.remove('./');
    const fallback = await f.request('./?demo=1', { mode: 'navigate' });
    assert.equal(fallback.response.status, 200);
    assert.match(await fallback.response.text(), /js\/presence-demo\.js/, 'The canonical index fallback also serves the demo link');
  });
}

test('online demo navigation preserves its query on the network but refreshes only the canonical cache key', async () => {
  const f = fixture('/hackday/');
  await f.install();
  const body = '<!doctype html><title>Updated demo-capable experience</title>';
  f.setNetwork(() => new Response(body, { headers: { 'Content-Type': 'text/html' } }));
  const online = await f.request('./?demo=1', { mode: 'navigate' });
  assert.equal(await online.response.text(), body);
  assert.equal(f.fetched.at(-1), 'https://stillhere.example/hackday/?demo=1');
  assert.ok(f.cache().has('https://stillhere.example/hackday/'));
  assert.ok(!f.cache().has('https://stillhere.example/hackday/?demo=1'));
  f.offline();
  for (const relative of ['./', './?demo=1']) {
    const result = await f.request(relative, { mode: 'navigate' });
    assert.equal(await result.response.text(), body, 'Both entry forms use the updated canonical document');
  }
  for (const relative of ['./?demo=2', './?demo=1&extra=1', '/other-project/?demo=1', 'https://elsewhere.example/?demo=1']) {
    assert.equal((await f.request(relative, { mode: 'navigate' })).handled, false, 'No broad query or scope normalization: ' + relative);
  }
  assert.equal((await f.request('./?demo=1')).handled, false, 'Only navigation requests receive demo normalization');
  assert.equal((await f.request('./?demo=1', { method: 'POST', mode: 'navigate' })).handled, false, 'Non-GET requests remain untouched');
});

test('an offline missing script never receives HTML as a fallback', async () => {
  const f = fixture('/hackday/');
  await f.install();
  f.offline();
  for (const file of ['js/world.js', 'js/game.js', 'css/game.css']) {
    f.remove(file);
    const result = await f.request(file);
    assert.equal(result.handled, true);
    assert.equal(result.response.type, 'error', `${file} returns a network error`);
    assert.equal(result.response.status, 0);
    assert.equal(result.response.headers.get('Content-Type'), null);
    assert.equal(await result.response.text(), '', `${file} never receives the HTML document`);
  }
  assert.equal((await f.request('js/not-in-shell.js')).handled, false, 'An unknown script is left to the browser');
});
