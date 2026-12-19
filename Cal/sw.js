// sw.js - Optimized for GitHub Pages offline functionality
const CACHE_NAME = 'calendar-gh-pages-v1';

// Essential files required for the application to function offline
const urlsToCache = [
  'calander2.html',
  'style2.css',
  'calendar-data.js',
  'calendar-master-data.js',
  'events.js',
  'data-1405.js',
  'data-1406.js',
  'calendar-logic.js',
  'app.js',
  'manifest.json',
  'favicon.ico'
];

// Install Event: Pre-cache critical application assets
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // Cache assets sequentially to prevent failure if an individual file is missing
      for (const url of urlsToCache) {
        try {
          await cache.add(url);
        } catch (error) {
          console.warn(`[ServiceWorker] Failed to cache: ${url}`, error);
        }
      }
    })
  );
});

// Activate Event: Clean up legacy caches and take immediate control
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Cache-First strategy with dynamic network caching fallback
self.addEventListener('fetch', event => {
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then(networkResponse => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          // Cache newly requested assets dynamically (e.g., fonts, icons)
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          // Serve main HTML page if offline navigation fails
          if (event.request.mode === 'navigate') {
            return caches.match('calander2.html');
          }
        });
    })
  );
});