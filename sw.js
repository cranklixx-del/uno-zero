const CACHE = 'uno-zero-app-v15';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png',
  './grand-slam.css', './grand-slam.js', './grand-slam-v2.css',
  './grand-slam-v3.css', './grand-slam-v3.js', './grand-slam-v4.css', './grand-slam-v4.js',
  './grand-slam-v5.css', './grand-slam-v5.js', './grand-slam-v6.css',
  './grand-slam-v7.css', './grand-slam-v7.js', './grand-slam-v8.css', './grand-slam-v8.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('uno-zero-app-') && key !== CACHE)
      .map(key => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request).then(cached => {
    if (cached) return cached;
    return fetch(event.request).then(response => {
      if (response.ok && new URL(event.request.url).origin === self.location.origin) {
        cache.put(event.request, response.clone());
      }
      return response;
    }).catch(() => cache.match('./index.html'));
  })));
});
