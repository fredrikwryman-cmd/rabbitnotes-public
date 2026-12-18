/* RN-PWA: service worker för appen på hemskärmen.
   Sparar BARA sidans skal: tre startsidor och statiska filer (/assets/ och /landing/).
   Rör aldrig /api/, läs- eller återkallelselänkar (/n, /r), statistiksidan eller något med frågesträng.
   Anteckningar och nycklar finns bara i länkens #-del och når aldrig hit. */
const CACHE = 'rn-shell-v2';
const PAGES = new Set(['/', '/create', '/en/']);
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.search || url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    if (!PAGES.has(url.pathname)) return;
    // Nätet först, så att sidan alltid är aktuell. Utan nät visas den sparade kopian.
    event.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
      return res;
    }).catch(() => caches.match(url.pathname).then(hit => hit || Response.error())));
    return;
  }
  // /assets/ har filnamn med hash från bygget och ändras aldrig: sparad kopia först.
  // /landing/ har fasta filnamn som ändras vid publicering: nätet först, sparad kopia bara utan nät.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (url.pathname.startsWith('/landing/') && !url.pathname.startsWith('/landing/stats')) {
    event.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || Response.error())));
  }
});
