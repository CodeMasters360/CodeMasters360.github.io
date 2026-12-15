let questions = []; // نگهداری وضعیت تست‌ها
let timerInterval = null;
let secondsElapsed = 0;
let isTimerRunning = false;

// بارگذاری از حافظه مرورگر در شروع
window.onload = () => {
  loadFromStorage();
  registerSW();
  requestPersistentStorage();
};

function generateQuestions() {
  const start = parseInt(document.getElementById('start-num').value) || 1;
  const count = parseInt(document.getElementById('total-count').value) || 10;

  for (let i = 0; i < count; i++) {
    const qNum = start + i;
    if (!questions.some(q => q.num === qNum)) {
      questions.push({ num: qNum, userAns: 0, keyAns: 0 });
    }
  }
  questions.sort((a, b) => a.num - b.num);
  saveToStorage();
  renderTable();
}

function renderTable() {
  const tbody = document.getElementById('questions-body');
  tbody.innerHTML = '';

  questions.forEach(q => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${q.num}</strong></td>
      <td>${createBubbles(q.num, 'userAns', q.userAns)}</td>
      <td>${createBubbles(q.num, 'keyAns', q.keyAns, true)}</td>
      <td>
        <button class="btn btn-danger" style="padding: 4px 8px;" onclick="deleteQuestion(${q.num})">✕</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function createBubbles(qNum, field, currentVal, isKey = false) {
  let html = `<div class="bubble-group">`;
  for (let opt = 1; opt <= 4; opt++) {
    const activeClass = isKey 
      ? (currentVal === opt ? 'key-active' : '') 
      : (currentVal === opt ? 'active' : '');

    html += `<button type="button" class="bubble-btn ${activeClass}" 
             onclick="setOption(${qNum}, '${field}', ${opt})">${opt}</button>`;
  }
  html += `</div>`;
  return html;
}

function setOption(qNum, field, val) {
  const q = questions.find(item => item.num === qNum);
  if (q) {
    // اگر کلیک مجدد شد، بردارد (سفید شود)
    q[field] = q[field] === val ? 0 : val;
    saveToStorage();
    renderTable();
  }
}

function deleteQuestion(qNum) {
  questions = questions.filter(q => q.num !== qNum);
  saveToStorage();
  renderTable();
}

function clearAll() {
  if (confirm("آیا مایل به حذف تمام داده‌های پاسخ‌برگ هستید؟")) {
    questions = [];
    resetTimer();
    localStorage.removeItem('exam_data');
    renderTable();
    document.getElementById('result-box').classList.add('hidden');
  }
}

/* === منطق تایمر === */
function toggleTimer() {
  const btn = document.getElementById('btn-start');
  if (!isTimerRunning) {
    isTimerRunning = true;
    btn.textContent = "توقف موقت";
    btn.classList.replace('btn-primary', 'btn-secondary');
    timerInterval = setInterval(() => {
      secondsElapsed++;
      updateTimerDisplay();
    }, 1000);
  } else {
    isTimerRunning = false;
    btn.textContent = "ادامه";
    btn.classList.replace('btn-secondary', 'btn-primary');
    clearInterval(timerInterval);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  secondsElapsed = 0;
  updateTimerDisplay();
  const btn = document.getElementById('btn-start');
  btn.textContent = "شروع آزمون";
  btn.classList.replace('btn-secondary', 'btn-primary');
}

function updateTimerDisplay() {
  const h = String(Math.floor(secondsElapsed / 3600)).padStart(2, '0');
  const m = String(Math.floor((secondsElapsed % 3600) / 60)).padStart(2, '0');
  const s = String(secondsElapsed % 60).padStart(2, '0');
  document.getElementById('display-time').textContent = `${h}:${m}:${s}`;
}

/* === نتایج و کارنامه === */
function calculateResult() {
  if (questions.length === 0) {
    alert("ابتدا سوالات را ایجاد کنید.");
    return;
  }

  let correct = 0, wrong = 0, white = 0;

  questions.forEach(q => {
    if (q.userAns === 0) {
      white++;
    } else if (q.userAns === q.keyAns) {
      correct++;
    } else {
      wrong++;
    }
  });

  const total = questions.length;
  // درصد با کسر یک سوم نمره منفی
  const percent = (((correct * 3) - wrong) / (total * 3)) * 100;
  const rawPercent = (correct / total) * 100;
  const avgSec = total > 0 ? (secondsElapsed / total).toFixed(1) : 0;

  document.getElementById('res-total').textContent = total;
  document.getElementById('res-correct').textContent = correct;
  document.getElementById('res-wrong').textContent = wrong;
  document.getElementById('res-white').textContent = white;
  document.getElementById('res-percent').textContent = percent.toFixed(1) + '%';
  document.getElementById('res-raw-percent').textContent = rawPercent.toFixed(1) + '%';
  document.getElementById('res-time').textContent = document.getElementById('display-time').textContent;
  document.getElementById('res-avg-time').textContent = `${avgSec} ثانیه`;

  document.getElementById('result-box').classList.remove('hidden');
  document.getElementById('result-box').scrollIntoView({ behavior: 'smooth' });
}

/* ذخیره‌سازی محلی */
function saveToStorage() {
  localStorage.setItem('exam_data', JSON.stringify({ questions, secondsElapsed }));
}

function loadFromStorage() {
  const data = JSON.parse(localStorage.getItem('exam_data'));
  if (data) {
    questions = data.questions || [];
    secondsElapsed = data.secondsElapsed || 0;
    updateTimerDisplay();
    renderTable();
  }
}

/* === تنظیمات آفلاین PWA و عدم پاک شدن کش مرورگر === */
async function registerSW() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('sw.js');
    } catch (e) {
      console.error('Service worker registration failed:', e);
    }
  }
}

// جلوگیری از پاک‌شدن خودکار کش توسط مرورگر (Persistent Storage)
async function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    const isPersisted = await navigator.storage.persist();
    console.log(`حافظه دائمی فعال شد: ${isPersisted}`);
  }
}