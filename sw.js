const CACHE = 'vanco-tutien-3d-v12';
const SHELL = [
  './', './index.html', './manifest.json', './style.css', './tailwind.css', './three.min.js',
  './data.js', './mods.js', './state.js', './stats.js', './audio.js', './scene3d.js', './world.js',
  './cultivation.js', './combat.js', './crafting.js', './render.js', './studio.js', './main.js',
  './icon-192.png', './icon-512.png'
];
const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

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
