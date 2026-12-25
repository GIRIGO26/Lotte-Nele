// Läuft auch ohne Netz: erst frisch aus dem Netz, sonst aus dem Speicher.
const SPEICHER = 'bier-6';
const DATEIEN = ['./', 'staedte.js', 'bart.png', 'heiligenschein.png', 'dolde.png', 'bier-4.webmanifest', 'hopfen-192.png',
  'kreide.jpg', 'libre-franklin-latin-300-normal.woff2',
  'libre-franklin-latin-500-normal.woff2', 'libre-franklin-latin-ext-500-normal.woff2',
  'libre-franklin-latin-800-normal.woff2', 'libre-franklin-latin-ext-800-normal.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('bier-') && n !== SPEICHER).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(SPEICHER).then((c) => c.put(e.request, kopie))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./')))
  );
});
