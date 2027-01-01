const CACHE = 'vanco-tutien-3d-v47-v43';
const SHELL = [
  './', './index.html', './manifest.json', './style.css', './tailwind.css', './three.min.js',
  './thuymac.js', './data.js', './mods.js', './state.js', './stats.js', './audio.js', './scene3d.js',
  './planet.js', './world.js', './world_planet.js', './world_fly.js', './world_map.js', './world_events.js', './world_npc.js',
  './cultivation.js', './combat.js', './crafting.js',
  './action.js', './chieu.js', './ng.js', './hud5.js', './hud6.js', './hud7.js', './v38.js', './v39.js', './v40.js', './ai_assistant.js', './ai_skills.js', './ai_agent.js', './render.js', './render_tabs.js', './studio.js', './realism.js', './realism2.js', './ui2.js', './upgrade15.js', './upgrade16.js', './photo.js', './photo2.js', './hd18.js', './sky19.js', './scenery21.js', './book21.js', './bookx22.js', './bookx24.js', './color10.js', './vatlieu27.js', './xianxia28.js', './main.js', './blox.css', './life20.js', './life24.js', './lab23.js', './lab24.js', './lab24b.js', './bookx24b.js', './thinghiem25.js', './blox.js',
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

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const isCdn = CDN_HOSTS.includes(url.hostname);
  if (!same && !isCdn) return;

  // CDN cố định phiên bản: Cache-First để mở game online nhanh hơn
  if (isCdn) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      } catch (err) {
        return Response.error();
      }
    })());
    return;
  }

  // Tài nguyên nội bộ: Network-First để luôn nhận bản cập nhật mới
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req)) || (await cache.match('./index.html'));
    }
  })());
});
