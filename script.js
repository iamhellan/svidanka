// === Настройка падающих сердечек на Canvas ===
const canvas = document.getElementById('hearts');
const ctx = canvas.getContext('2d', { alpha: true });
let particles = [];

const SYMBOLS = ['💖', '💗', '💓', '✨', '💋', '🌹'];
const COLORS = ['#ff007b', '#ff66b2', '#9d00ff', '#ff0055', '#00ffff'];
let PARTICLE_COUNT = Math.min(60, window.innerWidth / 15);

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  PARTICLE_COUNT = Math.min(60, window.innerWidth / 15);
  if (particles.length < PARTICLE_COUNT) {
    createParticles(PARTICLE_COUNT - particles.length);
  }
}
window.addEventListener('resize', resize);

function createParticles(count = PARTICLE_COUNT) {
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(Math.random() * 3);
    const depthScale = 1 + layer * 0.4;
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: (Math.random() * 0.4 + 0.3) * depthScale,
      size: (Math.random() * 12 + 14) * depthScale,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      glow: 6 + layer * 2
    });
  }
}
resize();
createParticles();

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.vx !== undefined && p.vy !== undefined) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      if (p.y > canvas.height + 50 || p.x < -50 || p.x > canvas.width + 50) {
        particles.splice(i, 1);
        continue;
      }
    } else {
      p.y += p.speed;
      if (p.y > canvas.height + 50) {
        p.y = -50;
        p.x = Math.random() * canvas.width;
      }
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.font = `${p.size}px Arial`;
    if (p.vx === undefined && p.glow) {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.glow;
    }
    ctx.fillStyle = p.color;
    ctx.fillText(p.symbol, 0, 0);
    ctx.restore();
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// === ВЗРЫВ СЕРДЕЧЕК ИЗ-ПОД НИЖНЕЙ ПАНЕЛИ ПО ВСЕЙ ШИРИНЕ ===
function triggerBottomWallExplosion() {
  const count = 50;
  const startY = canvas.height + 20;

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: startY,
      size: Math.random() * 16 + 14,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: -(Math.random() * 6 + 7)
    });
  }
}

// === Интерактивная логика кнопок ===
const yesBtn = document.getElementById('yesButton');
const noBtn = document.getElementById('noButton');
const container = document.getElementById('inviteBox');
const actionButtons = document.getElementById('actionButtons');
const secretDetails = document.getElementById('secretDetails');
const mainText = document.getElementById('mainText');
const mainTitle = document.getElementById('mainTitle');

const noTexts = [
  "Возможно 😜",
  "А если подумать? 🤔",
  "Даже ради вкусняшек? 🍰",
  "Попробуй поймай! 🏃‍♀️",
  "Я вообще-то уже всё спланировал! 🗺️",
  "Просто нажми «ДА» 😉"
];

let textIndex = 0;
let escapeCount = 0;
let yesScale = 1.0;
let jumpStep = 0;

function handleEscape() {
  escapeCount++;
  yesScale += 0.12;
  yesBtn.style.transform = `scale(${yesScale})`;

  if (escapeCount === 2) {
    mainTitle.textContent = "Хм, вредность активирована? 👀";
    mainText.textContent = "Но я ведь знаю, что ты хочешь пойти. Сдавайся!";
  } else if (escapeCount === 4) {
    mainTitle.textContent = "Нарушаем правила романтики! 👮‍♂️";
    mainText.textContent = "Попытка отказать зафиксирована. Штраф — один поцелуй!";
    mainTitle.style.color = "#ff4a74";
  } else if (escapeCount >= 7) {
    noBtn.style.display = 'none';
    mainTitle.textContent = "Любовь победила! 🏆";
    mainText.textContent = "Кнопка отказов не выдержала напора чувств и самоликвидировалась!";
    return;
  }

  // Обновляем текст, чтобы кнопка пересчитала свои адаптивные размеры
  noBtn.textContent = noTexts[textIndex];
  textIndex = (textIndex + 1) % noTexts.length;

  // Измеряем точные размеры элементов в текущий момент
  const cardWidth = container.offsetWidth;
  const cardHeight = container.offsetHeight;
  const btnWidth = noBtn.offsetWidth;
  const btnHeight = noBtn.offsetHeight;

  const gap = 35; // Идеальная дистанция от краев карточки

  // Исправленные математические формулы для исключения наложений в точках 3 и 5:
  const stepPositions = [
    // Точка 1: Справа
    { left: `${cardWidth + gap}px`, top: `${(cardHeight - btnHeight) / 2}px` },

    // Точка 2: Справа-снизу
    { left: `${cardWidth + gap / 2}px`, top: `${cardHeight - btnHeight}px` },

    // Точка 3: Сверху (Теперь высота кнопки ВЫЧИТАЕТСЯ, она никогда не залезет на карточку)
    { left: `${(cardWidth - btnWidth) / 2}px`, top: `-${btnHeight + gap}px` },

    // Точка 4: Слева
    { left: `-${btnWidth + gap}px`, top: `${(cardHeight - btnHeight) / 2}px` },

    // Точка 5: Сверху-справа (Учли высоту кнопки, выталкивает полностью вверх)
    { left: `${cardWidth - btnWidth / 2}px`, top: `-${btnHeight + gap}px` },

    // Точка 6: Снизу
    { left: `${(cardWidth - btnWidth) / 2}px`, top: `${cardHeight + gap}px` }
  ];

  const currentPos = stepPositions[jumpStep];

  // Убираем внешние деформации, выставляем чистые вычисленные координаты
  noBtn.style.transform = 'none';
  noBtn.style.left = currentPos.left;
  noBtn.style.top = currentPos.top;

  jumpStep = (jumpStep + 1) % stepPositions.length;
}

noBtn.addEventListener('mouseenter', handleEscape);
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); handleEscape(); });

yesBtn.addEventListener('click', () => {
  mainTitle.textContent = "Прекрасный выбор! 🥰";
  mainTitle.style.color = "#ff9ebb";
  mainText.style.display = 'none';
  actionButtons.style.display = 'none';
  secretDetails.style.display = 'block';
  if (noBtn) noBtn.style.display = 'none';

  triggerBottomWallExplosion();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const dateInput = document.getElementById('dateInput');
  dateInput.min = new Date().toISOString().split('T')[0];
  dateInput.value = tomorrowStr;

  setupCountdown();
});

// === СИНТЕСАТОР ЗВУКА ДЛЯ КАЗИНО 🎵 ===
function playCasinoSound(isWin) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (!isWin) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.08);
    } else {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + index * 0.1);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + index * 0.1 + 0.4);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + index * 0.1);
        osc.stop(ctx.currentTime + index * 0.1 + 0.4);
      });
    }
  } catch (e) { console.log("Audio Error"); }
}

// === ЛОГИКА ИГРОВОГО АВТОМАТА 🎰 ===
const SECRET_CODE = '30102020';
let isBonusUnlocked = false;

document.getElementById('checkPromoBtn').addEventListener('click', () => {
  const input = document.getElementById('promoInput').value.trim();
  const errorMsg = document.getElementById('promoError');
  const questBox = document.getElementById('questBox');
  const casinoMachine = document.getElementById('casinoMachine');
  const bonusSuccess = document.getElementById('bonusSuccess');

  if (input === SECRET_CODE) {
    isBonusUnlocked = true;
    errorMsg.style.display = 'none';
    questBox.style.display = 'none';
    casinoMachine.style.display = 'block';

    const slot1 = document.getElementById('slot1');
    const slot2 = document.getElementById('slot2');
    const slot3 = document.getElementById('slot3');

    const casinoIcons = ['🍒', '🍋', '🍇', '💎', '7️⃣', '🌟'];
    let counter = 0;

    const spinInterval = setInterval(() => {
      slot1.textContent = casinoIcons[Math.floor(Math.random() * casinoIcons.length)];
      slot2.textContent = casinoIcons[Math.floor(Math.random() * casinoIcons.length)];
      slot3.textContent = casinoIcons[Math.floor(Math.random() * casinoIcons.length)];
      playCasinoSound(false);
      counter++;

      if (counter > 15) {
        clearInterval(spinInterval);
        slot1.textContent = '7️⃣';
        slot2.textContent = '7️⃣';
        slot3.textContent = '7️⃣';
        playCasinoSound(true);
        bonusSuccess.style.display = 'block';
      }
    }, 90);

  } else {
    errorMsg.style.display = 'block';
  }
});

// Интерактивный таймер
let countdownInterval;
const dateInput = document.getElementById('dateInput');
const timeInput = document.getElementById('timeInput');
const timerDisplay = document.getElementById('timer');
const countdownLabel = document.getElementById('countdownLabel');

function updateTimer() {
  if (!dateInput.value) {
    timerDisplay.textContent = "Укажи дату... 🗓️";
    return;
  }

  const [year, month, day] = dateInput.value.split('-');
  const [hours, minutes] = timeInput.value.split(':');

  const targetDate = new Date(year, month - 1, day, hours, minutes, 0).getTime();
  const now = new Date().getTime();
  const diff = targetDate - now;

  if (diff <= 0) {
    timerDisplay.textContent = "Время встречать солнышко! 🥰🎉";
    countdownLabel.textContent = "✨ Момент настал:";
    return;
  }

  countdownLabel.textContent = "⏳ До нашей встречи осталось:";
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);

  const daysStr = d < 10 ? '0' + d : d;
  const hoursStr = h < 10 ? '0' + h : h;
  const minsStr = m < 10 ? '0' + m : m;
  const secsStr = s < 10 ? '0' + s : s;

  timerDisplay.textContent = `${daysStr}д ${hoursStr}ч ${minsStr}м ${secsStr}с`;
}

function handleFieldChange(inputElement) {
  const containerBox = inputElement.closest('.input-container-box');
  if (containerBox) {
    containerBox.classList.add('fixed-value');
  }
  inputElement.blur();
  updateTimer();
}

dateInput.addEventListener('change', () => handleFieldChange(dateInput));
timeInput.addEventListener('change', () => handleFieldChange(timeInput));

document.getElementById('dateWrapper').addEventListener('click', () => {
  dateInput.showPicker?.() || dateInput.focus();
});

document.getElementById('timeWrapper').addEventListener('click', () => {
  timeInput.showPicker?.() || timeInput.focus();
});

function setupCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  updateTimer();
  countdownInterval = setInterval(updateTimer, 1000);
}

// Копирование плана
document.getElementById('sendResultBtn').addEventListener('click', () => {
  const location = document.getElementById('locationSelect').value;
  const chosenDate = document.getElementById('dateInput').value;
  const chosenTime = document.getElementById('timeInput').value;

  let formattedDate = chosenDate;
  if (chosenDate) {
    const parts = chosenDate.split('-');
    formattedDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
  }

  let bonusText = "Не разблокирован 🔒";
  if (isBonusUnlocked) {
    bonusText = document.getElementById('unlockedBonusText').textContent;
  }

  const textToCopy = `План идеального свидания утвержден! 🚀\n📍 Место: Мы пойдем ${location}\n📅 Дата: ${formattedDate || 'Не выбрана'}\n🕒 Время: ${chosenTime || '18:00'}\n🎁 Секретный бонус: ${bonusText}\nТаймер запущен, очень жду! 🥰`;

  navigator.clipboard.writeText(textToCopy).then(() => {
    const btn = document.getElementById('sendResultBtn');
    const originalText = btn.textContent;

    btn.textContent = "План скопирован! Отправляй мне 📑💖";
    btn.style.background = "linear-gradient(90deg, #00ff66, #00ffff)";

    triggerBottomWallExplosion();

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = "linear-gradient(90deg, #00ffff, #9d00ff)";
    }, 3000);
  }).catch(err => {
    alert("Не удалось скопировать, сделай скриншот экрана! 😉");
  });
});