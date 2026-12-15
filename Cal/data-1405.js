// data-1405.js - داده‌های دقیق سال ۱۴۰۵

(function() {
  // اگر متغیر قبلی masterData1405 در دسترس بود از آن استفاده می‌شود
  const masterData1405 = window.masterData1405 || {};
  const holidays1405 = window.publicHolidays || new Set();
  const events1405 = window.events || {};

  window.YearRegistry = window.YearRegistry || {};
  window.YearRegistry[1405] = {
    masterData: masterData1405,
    holidays: holidays1405,
    events: events1405
  };
})();