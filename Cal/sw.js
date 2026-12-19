// sw.js - Optimized for GitHub Pages offline functionality
const CACHE_NAME = 'calendar-gh-pages-v2.5';
const REPO_PATH = '/CodeMasters360.github.io/';

// Essential files required for the application to function offline
const urlsToCache = [
  REPO_PATH + 'calander2.html',
  REPO_PATH + 'style2.css',
  REPO_PATH + 'calendar-data.js',
  REPO_PATH + 'calendar-master-data.js',
  REPO_PATH + 'events.js',
  REPO_PATH + 'data-1405.js',
  REPO_PATH + 'data-1406.js',
  REPO_PATH + 'calendar-logic.js',
  REPO_PATH + 'app.js',
  REPO_PATH + 'manifest.json',
  REPO_PATH + 'favicon.ico'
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
            return caches.match(REPO_PATH + 'calander2.html');
          }
        });
    })
  );
});