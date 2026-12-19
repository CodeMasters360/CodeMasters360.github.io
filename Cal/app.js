// app.js

// 1. Register Service Worker for offline PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(reg => {
        console.log('[PWA] Service Worker registered successfully. Scope:', reg.scope);
      })
      .catch(err => {
        console.error('[PWA] Service Worker registration failed:', err);
      });
  });
}

// 2. Request Persistent Storage to prevent automatic cache clearance by the browser
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().then(persistent => {
    if (persistent) {
      console.log('[Storage] Persistent storage granted.');
    } else {
      console.log('[Storage] Persistent storage not granted; standard cache remains active.');
    }
  });
}