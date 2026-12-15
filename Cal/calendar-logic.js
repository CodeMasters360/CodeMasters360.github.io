// calendar-logic.js (پشتیبانی از چند سال و لود ماژولار)

window.YearRegistry = window.YearRegistry || {};

const PersianCalendar = {
    currentYear: 1405,
    currentMonth: 1,
    availableYears: [1405, 1406],
    MOBILE_BREAKPOINT: 400,

    init: function () {
        this.populateYearSelector();
        this.populateMonthSelector();

        document.getElementById('prev-month').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('next-month').addEventListener('click', () => this.changeMonth(1));
        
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

        // بارگذاری سال اولیه
        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });

        window.addEventListener('resize', () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

    // بارگذاری ماژولار فایل داده‌های سال در صورت عدم وجود
    loadYearData: function (year, callback) {
        if (window.YearRegistry[year]) {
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
            alert(`فایل داده‌های سال ${year} (data-${year}.js) یافت نشد.`);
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
    },

    selectYear: function(event) {
        const targetYear = parseInt(event.target.value, 10);
        this.currentYear = targetYear;
        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

    selectMonth: function(event) {
        this.currentMonth = parseInt(event.target.value, 10);
        this.renderCalendar(this.currentYear, this.currentMonth);
    },

    gotoToday: function() {
        // بازگشت به آذر ۱۴۰۵ (صفحه نمونه تقویم) یا فروردین سال فعال
        this.currentYear = 1405;
        this.currentMonth = 9;
        const yearSelector = document.getElementById('year-selector');
        if (yearSelector) yearSelector.value = this.currentYear;

        this.loadYearData(this.currentYear, () => {
            this.renderCalendar(this.currentYear, this.currentMonth);
        });
    },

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

        if (yearChanged) {
            this.loadYearData(this.currentYear, () => {
                this.renderCalendar(this.currentYear, this.currentMonth);
            });
        } else {
            this.renderCalendar(this.currentYear, this.currentMonth);
        }
    },

    padZero: (num) => (num < 10 ? '0' + num : String(num)),

    renderCalendar: function (year, month) {
        const gridEl = document.getElementById('calendar-grid');
        const eventsEl = document.getElementById('events-container');
        const monthSelector = document.getElementById('month-selector');
        const yearSelector = document.getElementById('year-selector');
        const subtitleDisplay = document.getElementById('subtitle-display');

        gridEl.style.opacity = 0;
        eventsEl.style.opacity = 0;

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
                gridEl.innerHTML = `<p style='text-align:center; padding:20px;'>اطلاعات سال ${year} موجود نیست.</p>`;
                eventsEl.innerHTML = "";
                if (subtitleDisplay) subtitleDisplay.textContent = "";
                gridEl.style.opacity = 1;
                return;
            }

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
            const gregorianSubtitle = gregorianMonthNameStart === gregorianMonthNameEnd 
                ? `${gregorianMonthNameStart} ${startGy}` 
                : `${gregorianMonthNameStart} - ${gregorianMonthNameEnd} ${startGy === endGy ? startGy : `${startGy} - ${endGy}`}`;
            
            const hijriMonthNameStart = CalendarData.HIJRI_MONTHS[startHm - 1];
            const hijriMonthNameEnd = CalendarData.HIJRI_MONTHS[endHm - 1];
            const hijriSubtitle = hijriMonthNameStart === hijriMonthNameEnd 
                ? `${hijriMonthNameStart} ${startHy}` 
                : `${hijriMonthNameStart} - ${hijriMonthNameEnd} ${startHy === endHy ? startHy : `${startHy} - ${endHy}`}`;
            
            if (subtitleDisplay) {
                subtitleDisplay.textContent = `${gregorianSubtitle} | ${hijriSubtitle}`;
            }

            const firstDayDate = new Date(startOfMonthData.g);
            const firstDayOfWeek = firstDayDate.getDay();
            const emptyCellsAtStart = (firstDayOfWeek + 1) % 7;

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

            if (row !== "<tr>") {
                const lastDayDate = new Date(endOfMonthData.g);
                const lastDayOfWeek = lastDayDate.getDay();
                const remainingCells = (5 - lastDayOfWeek + 7) % 7;
                for (let i = 0; i < remainingCells; i++) { row += "<td></td>"; }
                tableHtml += row + "</tr>";
            }
            
            tableHtml += `</tbody></table>`;
            gridEl.innerHTML = tableHtml;

            // لیست مناسبت‌ها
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
            
            gridEl.style.opacity = 1;
            eventsEl.style.opacity = 1;

        }, 150);
    }
};

document.addEventListener('DOMContentLoaded', () => PersianCalendar.init());