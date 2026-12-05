const CACHE = 'vanco-tutien-3d-v3';
const SHELL = [
  './', './index.html', './manifest.json', './css/style.css', './css/tailwind.css', './lib/three.min.js',
  './js/config/data.js', './js/core/mods.js', './js/core/state.js', './js/core/stats.js',
  './js/systems/audio.js', './js/3d/scene3d.js', './js/systems/cultivation.js', './js/systems/combat.js',
  './js/systems/crafting.js', './js/ui/render.js', './js/ui/studio.js', './js/main.js',
  './icon-192.png', './icon-512.png'
];
const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ưu tiên mạng (luôn nhận bản mới), mất mạng thì dùng bản đã lưu.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (!same && !CDN_HOSTS.includes(url.hostname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req)) || (same ? await cache.match('./index.html') : Response.error());
    }
  })());
});
