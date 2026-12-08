const CACHE = 'rouparia-historico-v2';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll([
        './',
        './index.html',
        './manifest.json'
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', e => {
  if (
    e.request.method !== 'GET' ||
    new URL(e.request.url).origin !== self.location.origin
  ) return;

  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(CACHE)
          .then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(async () => {
      return await caches.match(e.request, {
        cacheName: CACHE
      }) || (
        e.request.mode === 'navigate'
          ? await caches.match('./index.html', {
              cacheName: CACHE
            })
          : Response.error()
      );
    })
  );
});
