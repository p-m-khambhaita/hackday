/* Still Here — cache only this game's shell. Bump CACHE for every runtime release. */
const CACHE = 'stillhere-presence-v8';
const SHELL = ['./', 'index.html', 'book.html', 'css/presence.css', 'js/presence-world.js', 'js/presence-story.js', 'js/presence-demo.js', 'js/presence.js', 'css/game.css', 'css/experience.css', 'css/immersive.css', 'css/perspective.css', 'js/world.js', 'js/story.js', 'js/campaign.js', 'js/perspective.js',
  'js/soundscape.js', 'js/game.js', 'product.html', 'css/product.css', 'js/product.js', 'demo.html', 'css/demo.css', 'js/demo.js', 'README.md', 'AGENTS.md',
  'assets/cinematic/garden.png', 'assets/cinematic/book.png', 'assets/cinematic/kitchen.png', 'assets/cinematic/cafe.png', 'assets/cinematic/greenhouse.png', 'PRD.md', 'CONTEXT.md',
  'docs/product-design.md', 'docs/journeys.md', 'docs/story.md', 'docs/player-guide.md', 'docs/research.md', 'docs/art-direction.md', 'docs/qa.md', 'docs/demo-script.md',
  'manifest.webmanifest', 'icons/icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const ROOT = new URL('./', self.location.href);
const SHELL_URLS = new Set(SHELL.map(path => new URL(path, ROOT).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('stillhere-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if(event.request.mode === 'navigate' && url.search === '?demo=1')url.search='';
  if (!SHELL_URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(url.href, response.clone());
      return response;
    } catch (_) {
      const cached = await cache.match(url.href);
      if (cached) return cached;
      if (event.request.mode === 'navigate') return (await cache.match(new URL('index.html', ROOT).href)) || Response.error();
      return Response.error();
    }
  })());
});
