```javascript
// DIZIBU Service Worker — Network-First App Shell (v3)
const CACHE_NAME = 'dizibu-shell-v3';
const SHELL_ASSETS = ['./', './index.html', './manifest.json'];
const API_PREFIXES = ['/health', '/keys', '/auth/', '/social', '/catalog', '/rooms/', '/youtube', '/playlist', '/ai'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.includes('googleapis.com')) return;
  if (API_PREFIXES.some((p) => url.pathname.startsWith(p))) return;

  // Network-first: her zaman en güncel index.html'i getir, internet yoksa önbellekten aç
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && url.origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
```
