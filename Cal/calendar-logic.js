// calendar-logic.js (نسخه نهایی با تشخیص دقیق ماه جاری و بازگشایی خودکار روی ماه امروز)

window.YearRegistry = window.YearRegistry || {};

const PersianCalendar = {
    currentYear: 1405,
    currentMonth: 1,
    availableYears: [1404, 1405, 1406], // سال‌های فعال در برنامه
    MOBILE_BREAKPOINT: 400,

    // تبدیل ارقام فارسی و عربی به انگلیسی جهت جلوگیری از خطای NaN
    toEnglishDigits: function(str) {
        if (!str) return '1';
        return String(str)
            .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
            .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
    },

    // استخراج دقیق تاریخ امروز بدون وابستگی و خطای کاراکتر
    getTodayJalali: function() {
        const today = new Date();

        // ۱. تلاش اول: استفاده از موتور الگوریتمی دقیق calendar-converter (در صورت وجود)
        if (typeof CalendarConverter !== 'undefined' && CalendarConverter.jalaali) {
            try {
                const j = CalendarConverter.jalaali.toJalaali(
                    today.getFullYear(),
                    today.getMonth() + 1,
                    today.getDate()
                );
                if (j && j.jm >= 1 && j.jm <= 12) {
                    return j;
                }
            } catch (err) {}
        }

        // ۲. تلاش دوم: استفاده از هسته تقویم شمسی مرورگر همراه با پاکسازی ارقام
        try {
            const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
                year: 'numeric',
                month: 'numeric',
                day: 'numeric'
            }).formatToParts(today);

            let jy = 1405, jm = 1, jd = 1;
            for (const part of parts) {
                const cleanVal = parseInt(this.toEnglishDigits(part.value), 10);
                if (!isNaN(cleanVal)) {
                    if (part.type === 'year') jy = cleanVal;
                    if (part.type === 'month') jm = cleanVal;
                    if (part.type === 'day') jd = cleanVal;
                }
            }
            if (jm >= 1 && jm <= 12) {
                return { jy, jm, jd };
            }
        } catch (e) {}

        // ۳. در صورت بروز هرگونه خطا بر اساس ماه میلادی جاری تقریب می‌زند
        const gMonth = today.getMonth() + 1; // 1 to 12
        // نگاشت تقریبی ماه‌های میلادی به شمسی
        const approxJm = (gMonth >= 4 && gMonth <= 12) ? (gMonth - 2) : (gMonth + 10);
        return { jy: 1405, jm: approxJm, jd: 1 };
    },

    init: function () {
        // ۱. دریافت دقیق تاریخ امروز
        const todayJ = this.getTodayJalali();

        // ۲. تنظیم ماه بازگشایی دقیقاً روی ماه کنونی امروز
        this.currentMonth = todayJ.jm;

        // ۳. تنظیم سال: اگر سال امروز در دیتابیس بود همان سال، وگرنه سال ۱۴۰۵
        if (this.availableYears.includes(todayJ.jy)) {
            this.currentYear = todayJ.jy;
        } else {
            this.currentYear = 1405; // سال ۱۴۰۵ اما با ماه جاری امروز
        }

        this.populateYearSelector();
        this.populateMonthSelector();

        // اتصال رویدادهای کلیک و تغییر
        const prevBtn = document.getElementById('prev-month');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.changeMonth(-1));
        }

        const nextBtn = document.getElementById('next-month');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.changeMonth(1));
        }
        
        const gotoTodayBtn = document.getElementById('goto-today');
        if (gotoTodayBtn) {
            gotoTodayBtn.addEventListener('click', () => this.gotoToday());
        }

        const monthSelector = document.getElementById('month-selector');
        if (monthSelector) {
            monthSelector.addEventListener('change', (e) => this.selectMonth(e));
        }

        const yearSelector = document.getElementById('year-selector');
        if (yearSelector) {
            yearSelector.addEventListener('change', (e) => this.selectYear(e));
        }

        // بارگذاری دیتای سال و باز کردن فوری ماه کنونی
        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });

        window.addEventListener('resize', () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

    // بارگذاری فایل سال به صورت ماژولار (Lazy Load)
    loadYearData: function (year, callback) {
        if (window.YearRegistry && window.YearRegistry[year]) {
            if (callback) callback();
            return;
        }

        const script = document.createElement('script');
        script.src = `./data-${year}.js`;
        script.onload = () => {
            console.log(`داده‌های سال ${year} با موفقیت لود شد.`);
            if (callback) callback();
        };
        script.onerror = () => {
            console.warn(`فایل data-${year}.js یافت نشد.`);
            if (callback) callback();
        };
        document.head.appendChild(script);
    },

    populateYearSelector: function() {
        const selector = document.getElementById('year-selector');
        if (!selector) return;
        selector.innerHTML = '';
        this.availableYears.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            selector.appendChild(option);
        });
        selector.value = this.currentYear;
    },

    populateMonthSelector: function() {
        const selector = document.getElementById('month-selector');
        if (!selector) return;
        selector.innerHTML = '';
        CalendarData.JALALI_MONTHS.forEach((monthName, index) => {
            const option = document.createElement('option');
            option.value = index + 1;
            option.textContent = monthName;
            selector.appendChild(option);
        });
        selector.value = this.currentMonth;
    },

    selectYear: function(event) {
        this.currentYear = parseInt(event.target.value, 10);
        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

    selectMonth: function(event) {
        this.currentMonth = parseInt(event.target.value, 10);
        this.renderCalendar(this.currentYear, this.currentMonth);
    },

    // دکمه بازگشت به «امروز»
    gotoToday: function() {
        const todayJ = this.getTodayJalali();

        this.currentMonth = todayJ.jm; // رفتن مستقیم به ماه کنونی
        if (this.availableYears.includes(todayJ.jy)) {
            this.currentYear = todayJ.jy;
        } else {
            this.currentYear = 1405;
        }

        const yearSelector = document.getElementById('year-selector');
        if (yearSelector) yearSelector.value = this.currentYear;
        
        const monthSelector = document.getElementById('month-selector');
        if (monthSelector) monthSelector.value = this.currentMonth;

        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

    // جابجایی ماه قبل و بعد
    changeMonth: function (direction) {
        this.currentMonth += direction;
        
        let yearChanged = false;
        if (this.currentMonth > 12) {
            this.currentMonth = 1;
            this.currentYear++;
            yearChanged = true;
        } else if (this.currentMonth < 1) {
            this.currentMonth = 12;
            this.currentYear--;
            yearChanged = true;
        }

        const yearSelector = document.getElementById('year-selector');
        if (yearSelector) yearSelector.value = this.currentYear;

        const monthSelector = document.getElementById('month-selector');
        if (monthSelector) monthSelector.value = this.currentMonth;

        if (yearChanged) {
            this.loadYearData(this.currentYear, () => {
                this.renderCalendar(this.currentYear, this.currentMonth);
            });
        } else {
            this.renderCalendar(this.currentYear, this.currentMonth);
        }
    },

    padZero: (num) => (num < 10 ? '0' + num : String(num)),

    // تابع رندر جدول تقویم
    renderCalendar: function (year, month) {
        const gridEl = document.getElementById('calendar-grid');
        const eventsEl = document.getElementById('events-container');
        const monthSelector = document.getElementById('month-selector');
        const yearSelector = document.getElementById('year-selector');
        const subtitleDisplay = document.getElementById('subtitle-display');

        if (!gridEl) return;

        gridEl.style.opacity = 0;
        if (eventsEl) eventsEl.style.opacity = 0;

        setTimeout(() => {
            if (monthSelector) monthSelector.value = month;
            if (yearSelector) yearSelector.value = year;

            const yearDataObj = window.YearRegistry[year];
            if (!yearDataObj) {
                gridEl.innerHTML = `<p style='text-align:center; padding:20px;'>در حال بارگذاری اطلاعات سال ${year}...</p>`;
                gridEl.style.opacity = 1;
                return;
            }

            const currentMasterData = yearDataObj.masterData;
            const currentHolidays = yearDataObj.holidays;
            const currentEvents = yearDataObj.events;

            const daysKeys = Object.keys(currentMasterData).filter(k => k.startsWith(`${year}-${this.padZero(month)}`));
            const daysInMonth = daysKeys.length;

            if (daysInMonth === 0) {
                gridEl.innerHTML = `<p style='text-align:center; padding:20px;'>اطلاعات این ماه در سال ${year} موجود نیست.</p>`;
                if (eventsEl) eventsEl.innerHTML = "";
                if (subtitleDisplay) subtitleDisplay.textContent = "";
                gridEl.style.opacity = 1;
                return;
            }

            // اطلاعات ابتدا و انتهای ماه برای زیرنویس تقویم
            const startOfMonthKey = `${year}-${this.padZero(month)}-01`;
            const endOfMonthKey = `${year}-${this.padZero(month)}-${this.padZero(daysInMonth)}`;
            const startOfMonthData = currentMasterData[startOfMonthKey];
            const endOfMonthData = currentMasterData[endOfMonthKey];
            
            const [startGy, startGm] = startOfMonthData.g.split('-').map(Number);
            const [endGy, endGm] = endOfMonthData.g.split('-').map(Number);
            const [startHy, startHm] = startOfMonthData.h.split('-').map(Number);
            const [endHy, endHm] = endOfMonthData.h.split('-').map(Number);
            
            const gregorianMonthNameStart = CalendarData.GREGORIAN_MONTHS[startGm - 1];
            const gregorianMonthNameEnd = CalendarData.GREGORIAN_MONTHS[endGm - 1];
            const gregorianSubtitle = (gregorianMonthNameStart === gregorianMonthNameEnd)
                ? `${gregorianMonthNameStart} ${startGy}` 
                : `${gregorianMonthNameStart} - ${gregorianMonthNameEnd} ${startGy === endGy ? startGy : `${startGy} - ${endGy}`}`;
            
            const hijriMonthNameStart = CalendarData.HIJRI_MONTHS[startHm - 1];
            const hijriMonthNameEnd = CalendarData.HIJRI_MONTHS[endHm - 1];
            const hijriSubtitle = (hijriMonthNameStart === hijriMonthNameEnd)
                ? `${hijriMonthNameStart} ${startHy}` 
                : `${hijriMonthNameStart} - ${hijriMonthNameEnd} ${startHy === endHy ? startHy : `${startHy} - ${endHy}`}`;
            
            if (subtitleDisplay) {
                subtitleDisplay.textContent = `${gregorianSubtitle} | ${hijriSubtitle}`;
            }

            // محاسبه خانه‌های خالی روزهای ابتدای هفته
            const firstDayDate = new Date(startOfMonthData.g);
            const firstDayOfWeek = firstDayDate.getDay();
            const emptyCellsAtStart = (firstDayOfWeek + 1) % 7; // شنبه = ۰

            let tableHtml = `<table>
                <thead>
                    <tr>
                        <th><div class="weekday-modern">شنبه</div><div class="weekday-ancient">کیوان شید</div></th>
                        <th><div class="weekday-modern">یک‌شنبه</div><div class="weekday-ancient">مهرشید</div></th>
                        <th><div class="weekday-modern">دوشنبه</div><div class="weekday-ancient">مهشید</div></th>
                        <th><div class="weekday-modern">سه‌شنبه</div><div class="weekday-ancient">بهرام شید</div></th>
                        <th><div class="weekday-modern">چهارشنبه</div><div class="weekday-ancient">تیرشید</div></th>
                        <th><div class="weekday-modern">پنج‌شنبه</div><div class="weekday-ancient">اورمزد شید</div></th>
                        <th><div class="weekday-modern">آدینه</div><div class="weekday-ancient">ناهیدشید</div></th>
                    </tr>
                </thead>
                <tbody>`;

            let row = "<tr>";
            for (let i = 0; i < emptyCellsAtStart; i++) { row += "<td></td>"; }

            let monthEvents = [];

            // کلید تاریخ روز جاری سیستم جهت هایلایت شدن
            const todayJ = this.getTodayJalali();
            const todayKey = `${todayJ.jy}-${this.padZero(todayJ.jm)}-${this.padZero(todayJ.jd)}`;

            // رسم روزهای ماه
            for (let day = 1; day <= daysInMonth; day++) {
                const key = `${year}-${this.padZero(month)}-${this.padZero(day)}`;
                const dayData = currentMasterData[key];
                if (!dayData) continue;

                const [gy, gm, gd] = dayData.g.split('-').map(Number);
                const [hy, hm, hd] = dayData.h.split('-').map(Number);

                let miladiStr;
                let hijriStr;
                let hijriDateClass = 'date-info';

                if (window.innerWidth <= this.MOBILE_BREAKPOINT) {
                    miladiStr = `${this.padZero(gm)}-${this.padZero(gd)}`;
                    const hijriMonthName = CalendarData.HIJRI_MONTHS[hm - 1];
                    hijriStr = `${hd} ${hijriMonthName}`;
                    hijriDateClass = 'date-info date-info-hijri-mobile';
                } else {
                    miladiStr = `${dayData.g} (${CalendarData.GREGORIAN_MONTHS[gm - 1].substring(0, 3)})`;
                    hijriStr = `${hy}/${this.padZero(hm)}/${this.padZero(hd)} (${CalendarData.HIJRI_MONTHS[hm - 1]})`;
                }
                
                const dayOfWeek = new Date(dayData.g).getDay();
                const isHoliday = currentHolidays && currentHolidays.has(key);

                let classes = "";
                if (dayOfWeek === 5 && !isHoliday) classes += "friday ";
                if (isHoliday) classes += "holiday ";
                if (key === todayKey) classes += "today "; // روز جاری هایلایت می‌شود

                if (currentEvents && currentEvents[key]) {
                    monthEvents.push({ day: day, text: currentEvents[key].join(' | '), isHoliday: isHoliday });
                }

                row += `<td class="${classes.trim()}">
                            <div class="cell-content">
                                <div class="day-number">${day}</div>
                                <div class="date-info-container">
                                    <div class="date-info">${miladiStr}</div>
                                    <div class="${hijriDateClass}">${hijriStr}</div>
                                </div>
                            </div>
                        </td>`;

                if (dayOfWeek === 5) {
                    tableHtml += row + "</tr>";
                    row = "<tr>";
                }
            }

            // بستن خانه‌های خالی انتهای هفته
            if (row !== "<tr>") {
                const lastDayDate = new Date(endOfMonthData.g);
                const lastDayOfWeek = lastDayDate.getDay();
                const remainingCells = (5 - lastDayOfWeek + 7) % 7;
                for (let i = 0; i < remainingCells; i++) { row += "<td></td>"; }
                tableHtml += row + "</tr>";
            }
            
            tableHtml += `</tbody></table>`;
            gridEl.innerHTML = tableHtml;

            // لیست مناسبت‌های ماه
            if (eventsEl) {
                let eventsHtml = '<h3>مناسبت‌های ماه</h3>';
                if (monthEvents.length > 0) {
                    eventsHtml += '<ul>';
                    monthEvents.sort((a,b) => a.day - b.day);
                    monthEvents.forEach(event => {
                        const holidayClass = event.isHoliday ? ' class="holiday-event"' : '';
                        eventsHtml += `<li${holidayClass}><strong>روز ${event.day}:</strong> ${event.text}</li>`;
                    });
                    eventsHtml += '</ul>';
                } else {
                    eventsHtml += '<p>مناسبتی برای این ماه ثبت نشده است.</p>';
                }
                eventsEl.innerHTML = eventsHtml;
                eventsEl.style.opacity = 1;
            }
            
            gridEl.style.opacity = 1;

        }, 120);
    }
};

document.addEventListener('DOMContentLoaded', () => PersianCalendar.init());