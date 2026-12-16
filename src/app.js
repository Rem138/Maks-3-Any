import { GAME_CONFIG, CHAPTERS } from './data.js';
import { PixelWorld } from './world.js';
import { SoundManager, VoicePlayer } from './audio.js';
import { PixelFireworks } from './fireworks.js';

// ============================================================================
// УТИЛИТЫ ДАТ И ВОСПОМИНАНИЙ
// ============================================================================
const MONTH_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];
const WEEKDAYS_FULL = [
  'воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота',
];

function formatRuDate(year, monthIndex, day) {
  const d = new Date(year, monthIndex, day);
  return `${day} ${MONTH_GENITIVE[monthIndex]}, ${WEEKDAYS_FULL[d.getDay()]}`;
}

function getAllMemories() {
  const list = [];
  for (const ch of CHAPTERS) {
    for (const [dayStr, items] of Object.entries(ch.days)) {
      for (const item of items) {
        list.push({
          chapterId: ch.id,
          monthIndex: ch.monthIndex,
          day: Number(dayStr),
          ...item,
        });
      }
    }
  }
  return list;
}

// ============================================================================
// ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
// ============================================================================
const allMemories = getAllMemories();
const allPhotos = allMemories.filter((m) => m.type === 'image');
const viewedDays = new Set(); // key: `${chapterId}-${day}`
let aprilKissPlayed = false;
const likedMemories = new Set(JSON.parse(localStorage.getItem('pixel-year-likes') || '[]'));
const sound = new SoundManager(GAME_CONFIG.playlist);
const fireworks = new PixelFireworks(document.getElementById('fireworks-canvas'));

// DOM refs
const screens = {
  gift: document.getElementById('screen-gift'),
  title: document.getElementById('screen-title'),
  map: document.getElementById('screen-map'),
  finale: document.getElementById('screen-finale'),
};

const modals = {
  calendar: document.getElementById('modal-calendar'),
  memory: document.getElementById('modal-memory'),
  lock: document.getElementById('modal-lock'),
};

// Populate static config labels
document.getElementById('gift-tag-to').textContent = GAME_CONFIG.giftTag.to;
document.getElementById('gift-tag-from').textContent = GAME_CONFIG.giftTag.from;
document.getElementById('title-subtitle').textContent = GAME_CONFIG.titleSubtitle;
document.getElementById('hud-couple-label').textContent = `${GAME_CONFIG.couple.partner1.name} • ${GAME_CONFIG.couple.partner2.name}`;
document.getElementById('title-meta').textContent =
  `загружено ${allMemories.length} воспоминаний • ${CHAPTERS.length} глав`;

// Voice players
const calVoicePlayer = new VoicePlayer(
  document.getElementById('cal-voice-bar'),
  document.getElementById('cal-voice-play'),
  document.getElementById('cal-voice-wave'),
  document.getElementById('cal-voice-time')
);

const letterVoicePlayer = new VoicePlayer(
  document.getElementById('letter-voice-bar'),
  document.getElementById('letter-voice-play'),
  document.getElementById('letter-voice-wave'),
  document.getElementById('letter-voice-time')
);

// World canvas
const canvas = document.getElementById('world-canvas');
let activeChapterIdx = 0;
let activeMemoryDay = null;
let activeMemoryItemIdx = 0;
let bannerTimer = null;
let countdownTimer = null;
let letterTypingTimer = null;

const world = new PixelWorld(canvas, GAME_CONFIG, CHAPTERS, {
  onArriveStop: (stopIdx) => {
    updateMapHud();
    if (stopIdx >= 1 && stopIdx <= CHAPTERS.length) {
      const ch = CHAPTERS[stopIdx - 1];
      showChapterBanner(stopIdx - 1);
      // Automatically play the special 03.04 first kiss animation the first time arriving in April!
      if (ch.hasKissScene && !aprilKissPlayed) {
        aprilKissPlayed = true;
        setTimeout(() => {
          sound.playKissChime();
          world.triggerKissScene();
        }, 700);
      }
    }
  },
  onOpenChapter: (chIdx) => openCalendarModal(chIdx),
  onOpenFinale: () => tryOpenFinale(),
  onFlyoverTick: (progress) => handleFlyoverTick(progress),
  onEasterEgg: (type) => sound.playEasterEgg(type),
});
world.start();

// ============================================================================
// ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// ============================================================================
function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('screen--active', key === name);
  });
}

// ============================================================================
// ЭКРАН 1: ПОДАРОК
// ============================================================================
const giftBtn = document.getElementById('gift-box-btn');
const pixelGift = document.getElementById('pixel-gift');
const giftRays = document.getElementById('gift-rays');
const giftHint = document.getElementById('gift-hint');

let giftOpened = false;
giftBtn.addEventListener('click', () => {
  if (giftOpened) return;
  giftOpened = true;
  sound.playGiftOpen();
  sound.startMusic();
  giftHint.textContent = 'открываем...';
  pixelGift.classList.add('pixel-gift--opening');
  giftRays.classList.add('gift-rays--burst');

  setTimeout(() => {
    pixelGift.classList.add('pixel-gift--opened');
  }, 360);

  setTimeout(() => {
    world.setMode('title');
    showScreen('title');
  }, 1050);
});

// ============================================================================
// ЭКРАН 2: ГЛАВНЫЙ ЭКРАН
// ============================================================================
const btnSoundTitle = document.getElementById('btn-sound-title');
const btnSoundMap = document.getElementById('btn-sound-map');
const btnMusicToggle = document.getElementById('btn-music-toggle');
const btnMusicNext = document.getElementById('btn-music-next');
const miniPlayerTitle = document.getElementById('mini-player-title');

function syncSoundButtons() {
  btnSoundTitle.textContent = sound.enabled ? '🔊 ЗВУК: ВКЛ' : '🔇 ЗВУК: ВЫКЛ';
  btnSoundMap.textContent = sound.enabled ? '🔊' : '🔇';
  btnMusicToggle.textContent = sound.musicPlaying ? '❚❚' : '▶';
  const track = sound.getCurrentTrack();
  miniPlayerTitle.textContent = track ? track.title : 'Музыка';
}

sound.onTrackChange(() => syncSoundButtons());
syncSoundButtons();

btnSoundTitle.addEventListener('click', () => {
  sound.toggle();
  syncSoundButtons();
});
btnSoundMap.addEventListener('click', () => {
  sound.toggle();
  syncSoundButtons();
});
btnMusicToggle.addEventListener('click', () => {
  sound.toggleMusic();
  syncSoundButtons();
});
btnMusicNext.addEventListener('click', () => {
  sound.playClick();
  sound.nextTrack();
  syncSoundButtons();
});

document.getElementById('btn-start').addEventListener('click', () => {
  sound.playClick();
  world.setMode('map');
  showScreen('map');
  buildHudChapters();
  updateMapHud();
  // Auto-collapse progress drawer on small screens so map stays wide open
  if (window.innerWidth < 680) {
    document.getElementById('hud-progress').classList.add('hud-progress--collapsed');
  }
});

// ============================================================================
// ЭКРАН 3: HUD КАРТЫ
// ============================================================================
const hudProgress = document.getElementById('hud-progress');
const hudMonthsGrid = document.getElementById('hud-months-grid');
const hudChaptersCount = document.getElementById('hud-chapters-count');
const btnPrevStop = document.getElementById('btn-prev-stop');
const btnKissScene = document.getElementById('btn-kiss-scene');
const btnOpenChest = document.getElementById('btn-open-chest');
const btnNextStop = document.getElementById('btn-next-stop');
const chapterBanner = document.getElementById('chapter-banner');

document.getElementById('hud-progress-toggle').addEventListener('click', () => {
  sound.playClick();
  hudProgress.classList.toggle('hud-progress--collapsed');
});

function buildHudChapters() {
  hudMonthsGrid.innerHTML = '';
  CHAPTERS.forEach((ch, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'hud-month-chip';
    chip.textContent = ch.shortName;
    chip.dataset.idx = idx;
    chip.addEventListener('click', () => {
      sound.playClick();
      world.goToStop(idx + 1, false);
      updateMapHud();
      if (window.innerWidth < 680) {
        hudProgress.classList.add('hud-progress--collapsed');
      }
    });
    hudMonthsGrid.appendChild(chip);
  });
}

function updateMapHud() {
  const stop = world.currentStop;
  const totalChapters = CHAPTERS.length;

  // Update chips
  let doneCount = 0;
  Array.from(hudMonthsGrid.children).forEach((chip, idx) => {
    const isDone = world.completedChapters.has(idx);
    if (isDone) doneCount++;
    chip.classList.toggle('hud-month-chip--done', isDone);
    chip.classList.toggle('hud-month-chip--current', stop === idx + 1);
  });
  hudChaptersCount.textContent = `${doneCount}/${totalChapters}`;

  // Bottom navigation buttons
  btnPrevStop.hidden = stop <= 0;
  const currentCh = stop >= 1 && stop <= totalChapters ? CHAPTERS[stop - 1] : null;
  btnKissScene.hidden = !(currentCh && currentCh.hasKissScene);

  if (stop === 0) {
    btnOpenChest.hidden = true;
    btnNextStop.hidden = false;
    btnNextStop.textContent = `▶ В ПУТЬ: ${CHAPTERS[0].name}`;
  } else if (stop >= 1 && stop <= totalChapters) {
    const ch = CHAPTERS[stop - 1];
    btnOpenChest.hidden = false;
    btnOpenChest.textContent = `📦 ОТКРЫТЬ ${ch.name}`;
    btnNextStop.hidden = false;
    if (stop < totalChapters) {
      btnNextStop.textContent = `ДАЛЬШЕ: ${CHAPTERS[stop].name} ▶`;
    } else {
      btnNextStop.textContent = '🎁 К ФИНАЛУ ▶';
    }
  } else {
    btnOpenChest.hidden = false;
    btnOpenChest.textContent = '🎁 ОТКРЫТЬ ПОСЛЕДНИЙ ПОДАРОК';
    btnNextStop.hidden = true;
  }
}

function showChapterBanner(chIdx) {
  const ch = CHAPTERS[chIdx];
  document.getElementById('chapter-banner-num').textContent = `ГЛАВА ${chIdx + 1}`;
  document.getElementById('chapter-banner-month').textContent = ch.name;
  document.getElementById('chapter-banner-sub').textContent = ch.title;

  chapterBanner.classList.add('chapter-banner--show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    chapterBanner.classList.remove('chapter-banner--show');
  }, 2400);
}

btnPrevStop.addEventListener('click', () => {
  sound.playClick();
  world.goToStop(world.currentStop - 1, false);
  updateMapHud();
});

btnKissScene.addEventListener('click', () => {
  sound.playKissChime();
  world.triggerKissScene();
});

btnNextStop.addEventListener('click', () => {
  sound.playClick();
  world.goToStop(world.currentStop + 1, false);
  updateMapHud();
});

btnOpenChest.addEventListener('click', () => {
  const stop = world.currentStop;
  if (stop >= 1 && stop <= CHAPTERS.length) {
    openCalendarModal(stop - 1);
  } else if (stop === CHAPTERS.length + 1) {
    tryOpenFinale();
  }
});

document.getElementById('btn-overview').addEventListener('click', () => {
  sound.playClick();
  hudProgress.classList.toggle('hud-progress--collapsed');
});

// ============================================================================
// МОДАЛКА: КАЛЕНДАРЬ МЕСЯЦА
// ============================================================================
function openCalendarModal(chIdx) {
  activeChapterIdx = chIdx;
  const ch = CHAPTERS[chIdx];
  sound.playChestOpen();

  document.getElementById('cal-month-title').textContent = ch.name;
  document.getElementById('cal-year').textContent = GAME_CONFIG.year;
  document.getElementById('cal-note').textContent = ch.note;

  calVoicePlayer.load(ch.voice);
  renderCalendarGrid(ch);

  modals.calendar.hidden = false;
}

function renderCalendarGrid(ch) {
  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  const year = GAME_CONFIG.year;
  const firstDay = new Date(year, ch.monthIndex, 1);
  const daysInMonth = new Date(year, ch.monthIndex + 1, 0).getDate();
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;

  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-cell cal-cell--empty';
    grid.appendChild(empty);
  }

  const memoryDays = Object.keys(ch.days).map(Number);
  let viewedInMonth = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const items = ch.days[day];
    const cell = document.createElement(items ? 'button' : 'div');
    if (items) cell.type = 'button';
    const isKissDay = items && items.some((it) => it.specialKiss);
    cell.className = 'cal-cell' + (items ? ' cal-cell--has-memory' : '') + (isKissDay ? ' cal-cell--kiss' : '');

    const numRow = document.createElement('div');
    numRow.className = 'cal-cell__num';
    numRow.innerHTML = `<span>${day}</span>${isKissDay ? '<span>💋</span>' : items ? '<span class="cal-cell__dot"></span>' : ''}`;
    cell.appendChild(numRow);

    if (items && items.length > 0) {
      const firstImg = items.find((it) => it.type === 'image');
      if (firstImg) {
        const thumb = document.createElement('img');
        thumb.className = 'cal-cell__thumb';
        thumb.src = firstImg.src;
        thumb.alt = `${day} ${MONTH_GENITIVE[ch.monthIndex]}`;
        cell.appendChild(thumb);
      } else {
        const vThumb = document.createElement('div');
        vThumb.className = 'cal-cell__video-thumb';
        vThumb.textContent = '▶ ВИДЕО';
        cell.appendChild(vThumb);
      }

      const isViewed = viewedDays.has(`${ch.id}-${day}`);
      if (isViewed) {
        viewedInMonth++;
        const badge = document.createElement('span');
        badge.className = 'cal-cell__badge';
        badge.textContent = 'ПРОСМОТРЕНО';
        cell.appendChild(badge);
      }

      cell.addEventListener('click', () => openMemoryModal(ch, day));
    }

    grid.appendChild(cell);
  }

  document.getElementById('cal-viewed-stat').textContent =
    `Просмотрено: ${viewedInMonth} из ${memoryDays.length}`;

  if (memoryDays.length > 0 && viewedInMonth === memoryDays.length) {
    world.markChapterDone(activeChapterIdx);
    updateMapHud();
  }
}

document.getElementById('btn-cal-to-map').addEventListener('click', () => {
  closeModal('calendar');
});

// ============================================================================
// МОДАЛКА: ПОЛАРОИД-КАРТОЧКА ВОСПОМИНАНИЯ
// ============================================================================
const polaroidMedia = document.getElementById('polaroid-media');
const polaroidCaption = document.getElementById('polaroid-caption');
const polaroidDate = document.getElementById('polaroid-date');
const polaroidCounter = document.getElementById('polaroid-counter');
const polaroidNav = document.getElementById('polaroid-nav');
const polaroidNavHint = document.getElementById('polaroid-nav-hint');
const btnPolaroidHeart = document.getElementById('btn-polaroid-heart');
const polaroidHeartIcon = document.getElementById('polaroid-heart-icon');

function getActiveMemoryKey() {
  if (!activeMemoryDay) return '';
  return `${activeMemoryDay.ch.id}-${activeMemoryDay.day}-${activeMemoryItemIdx}`;
}

function spawnHeartBurst(originEl) {
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const icons = ['❤️', '💖', '✨', '🖤', '💗'];
  for (let i = 0; i < 11; i++) {
    const el = document.createElement('span');
    el.className = 'floating-heart';
    el.textContent = icons[i % icons.length];
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
    el.style.setProperty('--dy', `${-60 - Math.random() * 85}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 980);
  }
}

btnPolaroidHeart.addEventListener('click', () => {
  const key = getActiveMemoryKey();
  if (!key) return;
  if (likedMemories.has(key)) {
    likedMemories.delete(key);
    sound.playClick();
  } else {
    likedMemories.add(key);
    sound.playHeartPop();
    spawnHeartBurst(btnPolaroidHeart);
  }
  localStorage.setItem('pixel-year-likes', JSON.stringify([...likedMemories]));
  updatePolaroidHeartUI();
});

function updatePolaroidHeartUI() {
  const liked = likedMemories.has(getActiveMemoryKey());
  polaroidHeartIcon.textContent = liked ? '❤️' : '🤍';
  btnPolaroidHeart.classList.toggle('polaroid-heart-btn--liked', liked);
}

function openMemoryModal(ch, day) {
  activeMemoryDay = { ch, day };
  activeMemoryItemIdx = 0;
  viewedDays.add(`${ch.id}-${day}`);
  renderMemoryItem();
  modals.memory.hidden = false;
  sound.playPageFlip();
}

function renderMemoryItem() {
  if (!activeMemoryDay) return;
  const { ch, day } = activeMemoryDay;
  const items = ch.days[day];
  const item = items[activeMemoryItemIdx];

  polaroidMedia.classList.remove('polaroid-media--circle');
  polaroidMedia.innerHTML = '';
  if (item.type === 'video') {
    const vid = document.createElement('video');
    vid.src = item.src;
    vid.controls = true;
    vid.playsInline = true;
    vid.preload = 'metadata';
    vid.addEventListener('play', () => sound.suspendForMedia());
    vid.addEventListener('pause', () => sound.resumeAfterMedia());
    vid.addEventListener('ended', () => sound.resumeAfterMedia());
    vid.addEventListener('loadedmetadata', () => {
      if (vid.videoWidth && vid.videoHeight && Math.abs(vid.videoWidth - vid.videoHeight) < 40) {
        polaroidMedia.classList.add('polaroid-media--circle');
      }
    });
    polaroidMedia.appendChild(vid);
  } else {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.caption || '';
    polaroidMedia.appendChild(img);
  }

  polaroidCaption.textContent = item.caption || '';
  polaroidDate.textContent = formatRuDate(GAME_CONFIG.year, ch.monthIndex, day);
  polaroidCounter.textContent = items.length > 1 ? `${activeMemoryItemIdx + 1}/${items.length}` : '';
  updatePolaroidHeartUI();

  if (items.length > 1) {
    polaroidNav.hidden = false;
    const remaining = items.length - 1 - activeMemoryItemIdx;
    polaroidNavHint.textContent =
      remaining > 0 ? `ещё ${remaining} в этот день — листай ▶` : 'последний кадр этого дня';
  } else {
    polaroidNav.hidden = true;
  }
}

document.getElementById('btn-mem-prev').addEventListener('click', () => {
  if (!activeMemoryDay) return;
  const len = activeMemoryDay.ch.days[activeMemoryDay.day].length;
  activeMemoryItemIdx = (activeMemoryItemIdx - 1 + len) % len;
  sound.playPageFlip();
  renderMemoryItem();
});

document.getElementById('btn-mem-next').addEventListener('click', () => {
  if (!activeMemoryDay) return;
  const len = activeMemoryDay.ch.days[activeMemoryDay.day].length;
  activeMemoryItemIdx = (activeMemoryItemIdx + 1) % len;
  sound.playPageFlip();
  renderMemoryItem();
});

// Touch swipe on Polaroid card for mobile
let touchStartX = 0;
const polaroidCard = document.getElementById('polaroid-card');
polaroidCard.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });
polaroidCard.addEventListener('touchend', (e) => {
  if (!activeMemoryDay) return;
  const items = activeMemoryDay.ch.days[activeMemoryDay.day];
  if (items.length <= 1) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 45) {
    activeMemoryItemIdx = (activeMemoryItemIdx + (dx < 0 ? 1 : -1) + items.length) % items.length;
    sound.playPageFlip();
    renderMemoryItem();
  }
}, { passive: true });

// Close modals
function closeModal(name) {
  sound.playClick();
  modals[name].hidden = true;
  if (name === 'calendar') {
    calVoicePlayer.stop();
  } else if (name === 'memory') {
    // Pause any playing video & resume music
    const v = polaroidMedia.querySelector('video');
    if (v) v.pause();
    sound.resumeAfterMedia();
    renderCalendarGrid(CHAPTERS[activeChapterIdx]);
  } else if (name === 'lock') {
    clearInterval(countdownTimer);
  }
}

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', () => closeModal(el.dataset.closeModal));
});

// ============================================================================
// ФИНАЛ И ТАЙМЕР ДО 01.01.2027 00:00
// ============================================================================
const lockCountdownEl = document.getElementById('lock-countdown');
const btnPreviewUnlock = document.getElementById('btn-preview-unlock');

function isFinaleUnlocked() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('preview') === '1') return true;
  const unlockAt = new Date(GAME_CONFIG.unlockDateISO).getTime();
  return Date.now() >= unlockAt;
}

function updateCountdownText() {
  const unlockAt = new Date(GAME_CONFIG.unlockDateISO).getTime();
  const diff = Math.max(0, unlockAt - Date.now());
  if (diff === 0) {
    closeModal('lock');
    startFinaleSequence();
    return;
  }
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  lockCountdownEl.textContent = `${days} ДН ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function tryOpenFinale() {
  sound.playGiftOpen();
  if (isFinaleUnlocked()) {
    startFinaleSequence();
  } else {
    updateCountdownText();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdownText, 1000);
    btnPreviewUnlock.hidden = !GAME_CONFIG.allowPreviewUnlock;
    modals.lock.hidden = false;
  }
}

btnPreviewUnlock.addEventListener('click', () => {
  closeModal('lock');
  startFinaleSequence();
});

// ============================================================================
// ПОСЛЕДОВАТЕЛЬНОСТЬ ФИНАЛА (5 ЭТАПОВ)
// ============================================================================
const finaleStages = {
  flyover: document.getElementById('finale-flyover'),
  heart: document.getElementById('finale-heart'),
  stats: document.getElementById('finale-stats'),
  letter: document.getElementById('finale-letter'),
  credits: document.getElementById('finale-credits'),
};

function showFinaleStage(stageName) {
  Object.entries(finaleStages).forEach(([k, el]) => {
    el.hidden = k !== stageName;
  });
}

function startFinaleSequence() {
  showScreen('finale');
  fireworks.start();
  startFlyoverStage();
}

// Stage 1: Map Flyover
const flyoverPolaroid = document.getElementById('flyover-polaroid');
let lastFlyoverIdx = -1;

function startFlyoverStage() {
  document.getElementById('flyover-title').textContent = GAME_CONFIG.finale.flyoverTitle;
  lastFlyoverIdx = -1;
  flyoverPolaroid.hidden = true;
  showFinaleStage('flyover');
  world.setMode('flyover');
}

function handleFlyoverTick(progress) {
  if (allPhotos.length === 0) return;
  const idx = Math.min(allPhotos.length - 1, Math.floor(progress * allPhotos.length));
  if (idx !== lastFlyoverIdx) {
    lastFlyoverIdx = idx;
    const mem = allPhotos[idx];
    flyoverPolaroid.innerHTML = `<img src="${mem.src}" alt="" />`;
    flyoverPolaroid.hidden = false;
    flyoverPolaroid.style.transform = `rotate(${(idx % 2 === 0 ? -4 : 4)}deg)`;
  }
}

document.getElementById('btn-flyover-next').addEventListener('click', () => {
  sound.playClick();
  startHeartStage();
});

// Stage 2: Heart Photo Collage
function startHeartStage() {
  showFinaleStage('heart');
  const container = document.getElementById('heart-container');
  container.innerHTML = '';

  const pointsCount = 24;
  for (let i = 0; i < pointsCount; i++) {
    const t = (i / pointsCount) * Math.PI * 2;
    // Parametric heart equation
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const leftPct = 50 + hx * 2.55;
    const topPct = 48 + hy * 2.55;

    const mem = allPhotos[i % allPhotos.length];
    const src = mem.src;

    const card = document.createElement('div');
    card.className = 'heart-photo';
    card.style.left = `${leftPct}%`;
    card.style.top = `${topPct}%`;
    card.style.setProperty('--rot', `${((i * 17) % 18) - 9}deg`);
    card.innerHTML = `<img src="${src}" alt="" />`;
    container.appendChild(card);

    setTimeout(() => card.classList.add('heart-photo--in'), 70 * i);
  }
}

document.getElementById('btn-heart-next').addEventListener('click', () => {
  sound.playClick();
  startStatsStage();
});

// Stage 3: Year Stats
function startStatsStage() {
  showFinaleStage('stats');
  const grid = document.getElementById('stats-grid');
  grid.innerHTML = '';

  const items = [
    { num: GAME_CONFIG.finale.stats.daysCount, label: GAME_CONFIG.finale.stats.daysTogetherLabel },
    { num: allMemories.length, label: 'воспоминаний' },
    { num: CHAPTERS.length, label: GAME_CONFIG.finale.stats.monthsLabel },
    { num: 1, label: GAME_CONFIG.finale.stats.storyLabel },
  ];

  items.forEach((it, idx) => {
    const div = document.createElement('div');
    div.className = 'stat-item';
    div.innerHTML = `<div class="stat-item__num">${it.num}</div><div class="stat-item__label">${it.label}</div>`;
    grid.appendChild(div);
    setTimeout(() => div.classList.add('stat-item--in'), 260 * idx);
  });
}

document.getElementById('btn-stats-next').addEventListener('click', () => {
  sound.playClick();
  startLetterStage();
});

// Stage 4: Personal Letter
function startLetterStage() {
  showFinaleStage('letter');
  document.getElementById('letter-title').textContent = GAME_CONFIG.finale.letterTitle;
  letterVoicePlayer.load(GAME_CONFIG.finale.letterVoice);

  const textEl = document.getElementById('letter-text');
  textEl.textContent = '';
  const fullText = GAME_CONFIG.finale.letterText;
  let pos = 0;
  clearInterval(letterTypingTimer);
  letterTypingTimer = setInterval(() => {
    pos += 2;
    textEl.textContent = fullText.slice(0, pos);
    if (pos >= fullText.length) {
      clearInterval(letterTypingTimer);
    }
  }, 30);
}

document.getElementById('btn-letter-next').addEventListener('click', () => {
  sound.playClick();
  letterVoicePlayer.stop();
  clearInterval(letterTypingTimer);
  startCreditsStage();
});

// Stage 5: Credits
function startCreditsStage() {
  showFinaleStage('credits');
  const box = document.getElementById('credits-box');
  box.innerHTML = '';

  GAME_CONFIG.finale.credits.forEach((c, idx) => {
    const row = document.createElement('div');
    row.className = 'credit-row';
    row.innerHTML = `<div class="credit-row__role">${c.role}</div><div class="credit-row__value">${c.value}</div>`;
    box.appendChild(row);
    setTimeout(() => row.classList.add('credit-row--in'), 320 * idx);
  });
}

document.getElementById('btn-replay').addEventListener('click', () => {
  sound.playClick();
  fireworks.stop();
  world.setMode('map');
  showScreen('map');
  updateMapHud();
});

// Keyboard shortcuts on desktop
window.addEventListener('keydown', (e) => {
  if (!modals.memory.hidden) {
    if (e.key === 'Escape') closeModal('memory');
    if (e.key === 'ArrowRight') document.getElementById('btn-mem-next').click();
    if (e.key === 'ArrowLeft') document.getElementById('btn-mem-prev').click();
    return;
  }
  if (!modals.calendar.hidden) {
    if (e.key === 'Escape') closeModal('calendar');
    return;
  }
  if (!modals.lock.hidden) {
    if (e.key === 'Escape') closeModal('lock');
    return;
  }
  if (screens.map.classList.contains('screen--active')) {
    if (e.key === 'ArrowRight') btnNextStop.click();
    if (e.key === 'ArrowLeft' && !btnPrevStop.hidden) btnPrevStop.click();
    if (e.key === 'Enter' && !btnOpenChest.hidden) btnOpenChest.click();
  }
});
