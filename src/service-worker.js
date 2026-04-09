// PWA Service Worker for offline support
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('doc-tracker-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/src/App.jsx',
        '/src/index.css'
      ]);
    }),
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    }),
  );
});

