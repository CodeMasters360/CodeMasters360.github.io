// sw.js

const CACHE_NAME = 'persian-calendar-cache-v13';
const urlsToCache = [
  'calander2.html',
  'style2.css',
  'calendar-data.js',
  'calendar-converter.js',
  'calendar-logic.js',
  'calendar-master-data.js',
  'events.js',
  'Vazirmatn-Regular.ttf',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'favicon.ico'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});