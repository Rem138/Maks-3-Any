// ============================================================================
// ДАННЫЕ ИГРЫ «МАКСИМ ♥ АНЯ — 2026» (РЕАЛЬНЫЕ ФОТО, ВИДЕО И ПОЦЕЛУЙ 03.04)
// ============================================================================

export const GAME_CONFIG = {
  couple: {
    partner1: {
      name: 'Максим',
      shortName: 'Макс',
      // Чёрные объёмные кудрявые волосы, неформальный all-black стиль
      hairColor: '#111116',
      hairHighlight: '#2b2b36',
      hairStyle: 'curly-voluminous',
      outfitStyle: 'alt-hoodie',
      skinColor: '#f5d2b8',
      shirtColor: '#16161d',
      shirtAccent: '#2c2c38',
      pantsColor: '#121218',
      shoeColor: '#0b0b0f',
      metalColor: '#c9d1de',
    },
    partner2: {
      name: 'Аня',
      shortName: 'Аня',
      // Чёрные прямые волосы по лопатки, неформальный all-black стиль
      hairColor: '#101015',
      hairHighlight: '#292935',
      hairStyle: 'straight-long',
      outfitStyle: 'alt-coat',
      skinColor: '#f8d8c0',
      shirtColor: '#17161e',
      shirtAccent: '#2d2a38',
      pantsColor: '#111117',
      shoeColor: '#0b0b0f',
      metalColor: '#d4dbe8',
    },
  },

  giftTag: {
    to: 'Для Ани',
    from: 'от Максима',
  },

  year: 2026,
  titleSubtitle: 'ИГРА О НАШЕМ 2026',

  // Точное время открытия финального подарка: 01.01.2027 00:00 (без предпросмотра!)
  unlockDateISO: '2027-01-01T00:00:00',
  allowPreviewUnlock: false,

  playlist: [
    { title: 'Наш трек #1', artist: 'Добавим позже', url: null },
    { title: 'Наш трек #2', artist: 'Добавим позже', url: null },
    { title: 'Новогодний вайб', artist: 'Добавим позже', url: null },
  ],

  easterEggs: {
    cat: [
      'Мурр~ вы самые классные 🖤',
      'Кот одобряет ваш стиль!',
      'Погладь меня ещё раз ✨',
    ],
    campfire: [
      'Греемся у костра 🔥',
      'Самое тёплое место — рядом с тобой',
      'Искорки на удачу в 2027 ✨',
    ],
    snowman: [
      'Холодно? Скорее обнимитесь! ☃️',
      'С наступающим 2027 годом!',
      'Снеговик передаёт привет ❄️',
    ],
  },

  introDialogue: 'Пойдём вспоминать наш 2026? ❤️',

  finale: {
    giftYearLabel: '2027',
    flyoverTitle: 'Весь наш 2026 — на одной карте',
    stats: {
      daysTogetherLabel: 'дней вместе',
      daysCount: 306,
      monthsLabel: 'месяцев',
      storyLabel: 'история — наша',
    },
    letterTitle: 'С Новым 2027 годом! ❤️',
    letterVoice: {
      enabled: false,
      url: null,
      duration: '0:35',
    },
    letterText: 'Я тебя люблю',
    afterwordText: `а если серьёзно, иногда я вспоминаю нашу первую прогулку, когда мы впервые поцеловались. тогда я даже подумать не мог, что буду отмечать новый год вместе с тобой и твоими родителями.тогда мне казалось, что наши отношения продлятся максимум месяц, а потом мы будем стараться не общаться в школе, но вышло совсем наоборот, с тобой я научился больше идти на уступки, обращать внимание на детали и лучше понимать людей в целом, во многом я понял это именно благодаря тебе.
я часто думаю о нашем будущем, о том, как мы будем жить вместе, заведём котёнка, которого ты так хотела и как ты заполнишь весь дом своими игрушками, а ещё как мы будем просыпаться и не целоваться, потому что у нас ещё не чищены зуби.
в этом году у нас были и хорошие и плохие периоды, я хочу чтобы дедушка мороз исполнил моё желание и в новом году мы ссорились гораздо меньше
я рад, что тогда мы поцеловались, что наши отношения не закончились через месяц и что сегодня я могу встретить новый год с тобой. ты для меня самый близкий человек и моя семья анют, люблю тебя`,
    credits: [
      { role: 'В ГЛАВНЫХ РОЛЯХ', value: 'Максим и Аня' },
      { role: 'СЦЕНАРИЙ', value: 'Март — Декабрь 2026' },
      { role: 'ГЛАВНАЯ ДАТА', value: '03.04.2026 💋' },
      { role: 'ЛОКАЦИИ', value: 'все места, где мы были вместе' },
      { role: 'ПРОДОЛЖЕНИЕ', value: 'в 2027 году...' },
    ],
  },
};

function makeCardSvg(emoji, title, subtitle, bg1, bg2) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g)"/>
      <circle cx="300" cy="235" r="115" fill="rgba(255,255,255,0.14)"/>
      <text x="300" y="268" font-size="110" text-anchor="middle">${emoji}</text>
      <text x="300" y="420" font-family="sans-serif" font-size="30" font-weight="700" fill="rgba(255,255,255,0.95)" text-anchor="middle">${title}</text>
      <text x="300" y="465" font-family="sans-serif" font-size="21" fill="rgba(255,255,255,0.75)" text-anchor="middle">${subtitle}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ============================================================================
// 10 ГЛАВ: МАРТ — ДЕКАБРЬ 2026 (ВСЕ РЕАЛЬНЫЕ ФОТО И ВИДЕО)
// ============================================================================
export const CHAPTERS = [
  {
    id: 'mar',
    monthIndex: 2,
    shortName: 'МАР',
    name: 'МАРТ',
    season: 'spring-early',
    signLabel: '1-е общение',
    title: 'Наше первое общение',
    note: 'Тот самый скрин из марта — с него всё и началось ✨',
    dialogue: 'Помнишь наше самое первое общение?',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      15: [
        {
          type: 'image',
          src: 'assets/media/2026-03_01.jpg',
          caption: 'всё началось с того, как ты меня ненавидела, а в итоге мы друг друга полюбили',
        },
      ],
    },
  },
  {
    id: 'apr',
    monthIndex: 3,
    shortName: 'АПР',
    name: 'АПРЕЛЬ',
    season: 'spring',
    signLabel: '03.04 💋',
    title: 'Первая прогулка и первый поцелуй',
    note: 'Апрель, который навсегда в сердце — особенно 03.04 💋',
    dialogue: '03.04 — наш первый поцелуй ❤️',
    hasKissScene: true,
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      1: [
        {
          type: 'image',
          src: 'assets/media/2026-04_walk1.jpeg',
          caption: 'Наша первая прогулка в апреле — гуляли и совсем не хотелось расходиться 🌸',
        },
        {
          type: 'video',
          src: 'assets/media/2026-04_walk2.mp4',
          caption: 'Тот самый вечер нашей первой прогулки 🎬',
        },
      ],
      3: [
        {
          type: 'image',
          src: 'assets/media/2026-04-03_01.jpg',
          caption: '03.04.2026 — наш первый поцелуй 💋 День, который я никогда не забуду ❤️',
          specialKiss: true,
        },
        {
          type: 'video',
          src: 'assets/media/2026-04-03_02.mp4',
          caption: 'тут мы смешные',
          specialKiss: true,
        },
      ],
    },
  },
  {
    id: 'may',
    monthIndex: 4,
    shortName: 'МАЙ',
    name: 'МАЙ',
    season: 'spring-bloom',
    signLabel: 'Дача 🌿',
    title: 'Поездка на дачу и тёплый май',
    note: 'Дача, весна и наши майские видосики 🌿',
    dialogue: 'Помнишь поездку на дачу в мае?',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      10: [
        {
          type: 'image',
          src: 'assets/media/2026-05_01.jpg',
          caption: 'моя любимая фотка с тобой',
        },
      ],
      20: [
        {
          type: 'video',
          src: 'assets/media/2026-05_02.mp4',
          caption: 'Просто тёплый май и мы 🎬',
        },
        {
          type: 'video',
          src: 'assets/media/2026-05_03.mp4',
          caption: 'тут мы очень нишевые',
        },
      ],
    },
  },
  {
    id: 'jun',
    monthIndex: 5,
    shortName: 'ИЮН',
    name: 'ИЮНЬ',
    season: 'summer',
    signLabel: '6–7 дней',
    title: 'Скучали, пока ты уезжала',
    note: 'В июне ты уезжала — успели поймать всего 6–7 дней вместе, зато каких!',
    dialogue: 'В июне виделись всего 6–7 дней, но как скучали!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      12: [
        {
          type: 'image',
          src: 'assets/media/2026-06_01.jpg',
          caption: 'В июне ты уезжала, и у нас было всего 6–7 дней вместе — но каждый из них был на вес золота ☀️',
        },
      ],
    },
  },
  {
    id: 'jul',
    monthIndex: 6,
    shortName: 'ИЮЛ',
    name: 'ИЮЛЬ',
    season: 'summer',
    signLabel: 'Наше лето',
    title: 'Совместные летние моменты',
    note: 'Жаркий июль и время, проведённое вдвоём ☀️',
    dialogue: 'Июль — наши любимые летние моменты!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      8: [
        {
          type: 'image',
          src: 'assets/media/2026-07_01.jpg',
          caption: 'Наши тёплые совместные моменты в июле ☀️',
        },
        {
          type: 'image',
          src: 'assets/media/2026-07_02.jpg',
          caption: 'Обожаю пересматривать эти летние кадры ✨',
        },
      ],
      19: [
        {
          type: 'video',
          src: 'assets/media/2026-07_03.mp4',
          caption: 'Живой кусочек нашего июля 🎬',
        },
      ],
    },
  },
  {
    id: 'aug',
    monthIndex: 7,
    shortName: 'АВГ',
    name: 'АВГУСТ',
    season: 'summer-late',
    signLabel: 'С мамой 💛',
    title: 'Знакомство с мамой',
    note: 'Важный и очень тёплый август 💛',
    dialogue: 'В августе было знакомство с мамой!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      14: [
        {
          type: 'image',
          src: 'assets/media/2026-08_01.jpg',
          caption: 'мы с тобой в острове мечты',
        },
        {
          type: 'video',
          src: 'assets/media/2026-08_02.mp4',
          caption: 'знакомство с моей матушкой',
        },
      ],
    },
  },
  {
    id: 'sep',
    monthIndex: 8,
    shortName: 'СЕН',
    name: 'СЕНТЯБРЬ',
    season: 'autumn',
    signLabel: 'Осень 🍂',
    title: 'Тёплая осень вдвоём',
    note: 'Пусть каждая наша осень будет такой же уютной и счастливой 🍂',
    dialogue: 'Пусть рядом всегда будет так же тепло 🍂',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      15: [
        {
          type: 'video',
          src: 'assets/media/2026-09_01.mp4',
          caption: 'усатые хрюграф и масик',
        },
      ],
    },
  },
  {
    id: 'oct',
    monthIndex: 9,
    shortName: 'ОКТ',
    name: 'ОКТЯБРЬ',
    season: 'autumn',
    signLabel: 'Уют 🕯️',
    title: 'Самый уютный октябрь',
    note: 'Тепло, объятия и моменты, которые хочется беречь 🕯️',
    dialogue: 'В октябре так уютно рядом с тобой',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      11: [
        {
          type: 'image',
          src: 'assets/media/2026-10_01.jpg',
          caption: 'полгода',
        },
      ],
      24: [
        {
          type: 'image',
          src: 'assets/media/2026-10_02.jpg',
          caption: 'Спасибо за каждый наш вечер, смех и взгляд — пусть таких моментов будет бесконечное множество ❤️',
        },
      ],
    },
  },
  {
    id: 'nov',
    monthIndex: 10,
    shortName: 'НОЯ',
    name: 'НОЯБРЬ',
    season: 'autumn-late',
    signLabel: '1-й снег',
    title: 'Навстречу зиме',
    note: 'Когда холодает, держаться за руки ещё приятнее ❄️',
    dialogue: 'Совсем скоро наш первый общий Новый год!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      14: [
        {
          type: 'image',
          src: 'assets/media/2026-11_01.jpg',
          caption: 'одно лицо',
        },
      ],
      26: [
        {
          type: 'image',
          src: 'assets/media/2026-11_02.jpg',
          caption: 'а вот тут мы пришли к твоим братьям и сёстрам',
        },
      ],
    },
  },
  {
    id: 'dec',
    monthIndex: 11,
    shortName: 'ДЕК',
    name: 'ДЕКАБРЬ',
    season: 'winter',
    signLabel: 'Новый год',
    title: 'Предновогоднее чудо',
    note: 'Гирлянды, снег и наш первый общий Новый год 🎄',
    dialogue: 'А дальше — сердце из ёлок и главный подарок! 🎄',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      31: [
        {
          type: 'image',
          src: makeCardSvg('🎄', 'С наступающим 2027!', 'Спасибо за этот невероятный год ❤️', '#241b38', '#4f355c'),
          caption: 'может декабрь и был сложным, но я всё равно люблю тебя',
        },
      ],
    },
  },
];
