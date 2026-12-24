// Läuft auch ohne Netz: erst frisch aus dem Netz, sonst aus dem Speicher.
const SPEICHER = 'bier-1';
const DATEIEN = ['./', 'staedte.js', 'logo.png', 'manifest.webmanifest', 'icon-192.png',
  'shrikhand-latin-400-normal.woff2', 'shrikhand-latin-ext-400-normal.woff2',
  'sofia-sans-latin-700-normal.woff2', 'sofia-sans-latin-ext-700-normal.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('bier-') && n !== SPEICHER).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(SPEICHER).then((c) => c.put(e.request, kopie))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./')))
  );
});
