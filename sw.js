const CACHE_NAME = 'vanco-tutien-3d-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/config/data.js',
  './js/core/state.js',
  './js/core/stats.js',
  './js/systems/audio.js',
  './js/3d/scene3d.js',
  './js/systems/cultivation.js',
  './js/systems/combat.js',
  './js/systems/crafting.js',
  './js/ui/render.js',
  './js/main.js',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(c =>
      Promise.allSettled(APP_SHELL.map(url => c.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const res = await fetch(event.request);
      if (res.ok && new URL(event.request.url).origin === location.origin) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, res.clone());
      }
      return res;
    } catch {
      return (await caches.match('./index.html')) || Response.error();
    }
  })());
});
