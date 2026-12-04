/* Offline cache. Đổi VERSION mỗi khi cập nhật nội dung để iPhone tải bản mới. */
const VERSION = 'ktsh-2026-12-04c';
importScripts('episodes/index.js');
const ASSETS = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'episodes/index.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'fonts/lexend-latin-600-normal.woff2', 'fonts/lexend-latin-700-normal.woff2', 'fonts/lexend-vietnamese-600-normal.woff2', 'fonts/lexend-vietnamese-700-normal.woff2',
  ...EPISODE_FILES.map(f => 'episodes/' + f), ...(self.EPISODE_ASSETS || [])];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && !res.redirected && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : undefined)));
});
