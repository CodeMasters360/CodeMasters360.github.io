// app.js

// ۱. ثبت سرویس ورکر برای آفلاین شدن
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => {
        console.log('سرویس‌ورکر با موفقیت ثبت شد:', reg.scope);
      })
      .catch(err => {
        console.error('خطا در ثبت سرویس‌ورکر:', err);
      });
  });
}

// ۲. درخواست ذخیره‌سازی دائمی (Persistent Storage)
// این بخش مانع از پاک شدن کش توسط سیستم‌عامل یا مرورگر می‌شود
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().then(persistent => {
    if (persistent) {
      console.log('ذخیره‌سازی دائمی تایید شد. اطلاعات هرگز پاک نخواهند شد.');
    } else {
      console.log('ذخیره‌سازی دائمی فعال نشد، اما کش فعال است.');
    }
  });
}