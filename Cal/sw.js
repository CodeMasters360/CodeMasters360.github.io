// sw.js (نسخه نهایی فوق امن و کاملاً آفلاین)

const CACHE_NAME = 'persian-calendar-1405-v1';

// لیست تمام فایل‌هایی که باید یکبار برای همیشه آفلاین شوند
const urlsToCache = [
  './',
  './calander2.html',
  './style2.css',
  './calendar-data.js',
  './calendar-converter.js',
  './calendar-master-data.js',
  './events.js',
  './calendar-logic.js',
  './app.js',
  './manifest.json',
  './Vazirmatn-Regular.ttf',
  './icon-192.png',
  './icon-512.png',
  './favicon.ico'
];

// مرحله نصب: دانلود و کش کردن فوری تمام فایل‌ها
self.addEventListener('install', event => {
  self.skipWaiting(); // سرویس ورکر فوراً فعال شود
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// مرحله فعال‌سازی: پاکسازی نسخه‌های قدیمی
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// استراتژی Cache-First: همیشه اول از حافظه آفلاین بخواند
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse; // بازگشت آنی از کش بدون نیاز به اینترنت
      }
      // اگر در کش نبود، از شبکه دریافت و کش کند
      return fetch(event.request).then(networkResponse => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        // اگر آفلاین بود و صفحه اصلی را خواست
        if (event.request.mode === 'navigate') {
          return caches.match('./calander2.html');
        }
      });
    })
  );
});