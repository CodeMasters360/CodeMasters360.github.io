// data-1405.js - داده‌های دقیق سال ۱۴۰۵ با خواندن مستقیم از calendar-master-data.js و events.js

(function() {
  // خواندن مستقیم از اسکوپ گلوبال (جایی که const ها تعریف شده‌اند)
  const mData = (typeof masterData1405 !== 'undefined') ? masterData1405 : (window.masterData1405 || {});
  const hDays = (typeof publicHolidays !== 'undefined') ? publicHolidays : (window.publicHolidays || new Set());
  const evts  = (typeof events !== 'undefined') ? events : (window.events || {});

  window.YearRegistry = window.YearRegistry || {};
  window.YearRegistry[1405] = {
    masterData: mData,
    holidays: hDays,
    events: evts
  };
})();