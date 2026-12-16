const CACHE_NAME = 'pasokh-barg-v2';
const ASSETS = [
  './',
  './index2.html',
  './style1.css',
  './app.js',
  './manifest.json'
];

// نصب و کش کردن فایل‌ها
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// پاکسازی کش‌های قدیمی در صورت تغییر نسخه
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// پاسخگویی حتی در حالت کامپیوتر کاملاً آفلاین
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => {
      return res || fetch(e.request).catch(() => caches.match('./index.html'));
    })
  );
});