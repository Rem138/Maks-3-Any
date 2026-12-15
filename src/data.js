// ============================================================================
// ШАБЛОН ДАННЫХ ИГРЫ «МАКСИМ ♥ АНЯ — 2026»
// Сюда позже просто подставим реальные фото, видео, голосовые и текст письма.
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

  // Бирка на подарке (поменяем местами, если подарок от Ани для Максима)
  giftTag: {
    to: 'Для Ани',
    from: 'от Максима',
  },

  year: 2026,
  titleSubtitle: 'ИГРА О НАШЕМ 2026',

  // Точное время открытия финального подарка: 01.01.2027 00:00 (локальное время)
  unlockDateISO: '2027-01-01T00:00:00',

  // В режиме прототипа оставляем кнопку «Предпросмотр финала», чтобы вы могли
  // посмотреть финал сейчас. Перед вручением подарка поставим false!
  allowPreviewUnlock: true,

  // Мини-плейлист (позже просто добавим пути к реальным mp3, например 'assets/audio/track1.mp3')
  // Пока url: null, играет уютная встроенная мелодия-шкатулка
  playlist: [
    { title: 'Наш трек #1', artist: 'Добавим позже', url: null },
    { title: 'Наш трек #2', artist: 'Добавим позже', url: null },
    { title: 'Новогодний вайб', artist: 'Добавим позже', url: null },
  ],

  // Секретные пасхалки на карте (при нажатии на котика, костёр или снеговика)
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

  // Вступительный диалог персонажей на карте
  introDialogue: 'Пойдём вспоминать наш 2026?',

  // Финальное письмо (позже заменим на ваш текст и голосовое)
  finale: {
    giftYearLabel: '2027',
    flyoverTitle: 'Весь наш 2026 — на одной карте',
    stats: {
      daysTogetherLabel: 'дней вместе',
      daysCount: 306, // с марта по 31 декабря (подкорректируем по точной дате знакомства!)
      monthsLabel: 'месяцев',
      storyLabel: 'история — наша',
    },
    letterTitle: 'С Новым 2027 годом!',
    letterVoice: {
      enabled: true,
      url: null, // позже: 'assets/audio/finale-voice.mp3'
      duration: '0:35',
    },
    letterText:
      'Здесь будет твоё личное новогоднее письмо.\n\n' +
      'Оно будет красиво печататься строка за строкой, будто написано от руки — а сверху можно будет включить голосовое сообщение.\n\n' +
      'Просто скинь мне текст позже, и я аккуратно вставлю его сюда ❤️',
    credits: [
      { role: 'В ГЛАВНЫХ РОЛЯХ', value: 'Максим и Аня' },
      { role: 'СЦЕНАРИЙ', value: 'Март — Декабрь 2026' },
      { role: 'ЛОКАЦИИ', value: 'все места, где мы были вместе' },
      { role: 'САУНДТРЕК', value: 'наш смех и любимые песни' },
      { role: 'ПРОДОЛЖЕНИЕ', value: 'в 2027 году...' },
    ],
  },
};

// Генератор симпатичных заглушек для прототипа (SVG data URL)
function makePlaceholderPhoto(emoji, title, bg1, bg2) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#g)"/>
      <circle cx="300" cy="245" r="115" fill="rgba(255,255,255,0.16)"/>
      <text x="300" y="275" font-size="112" text-anchor="middle">${emoji}</text>
      <text x="300" y="425" font-family="sans-serif" font-size="28" font-weight="700" fill="rgba(255,255,255,0.92)" text-anchor="middle">${title}</text>
      <text x="300" y="468" font-family="sans-serif" font-size="20" fill="rgba(255,255,255,0.68)" text-anchor="middle">Здесь будет ваше фото / видео</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ============================================================================
// 10 ГЛАВ: С МАРТА ПО ДЕКАБРЬ 2026
// Для каждого дня можно добавлять массив items: [{ type: 'image' | 'video', src, caption }]
// ============================================================================
export const CHAPTERS = [
  {
    id: 'mar',
    monthIndex: 2, // 0 = январь, 2 = март
    shortName: 'МАР',
    name: 'МАРТ',
    season: 'spring-early',
    signLabel: 'Знакомство',
    title: 'Начало нашего знакомства',
    note: 'Тот самый март, с которого всё началось ✨',
    dialogue: 'Помнишь, как мы познакомились?',
    voice: { enabled: true, url: null, duration: '0:14' },
    days: {
      7: [
        {
          type: 'image',
          src: makePlaceholderPhoto('✨', 'Первая встреча', '#3a4a7a', '#7c6599'),
          caption: 'День, с которого началась наша история. Здесь будет ваше первое фото!',
        },
        {
          type: 'image',
          src: makePlaceholderPhoto('☕', 'Первый кофе вместе', '#4b3b5c', '#9c6b86'),
          caption: 'А это второе фото в тот же день — можно листать стрелками или свайпом!',
        },
      ],
      19: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌷', 'Весенняя прогулка', '#52688f', '#89a3b2'),
          caption: 'Первые долгие прогулки и разговоры обо всём на свете.',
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
    signLabel: 'Прогулки',
    title: 'Первое тепло и смех',
    note: 'Становится теплее — и на улице, и рядом с тобой',
    dialogue: 'В апреле уже совсем весна!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      5: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌸', 'Апрельское фото', '#6b8e78', '#a8c69f'),
          caption: 'Один из тёплых апрельских дней, который точно останется в памяти.',
        },
      ],
      18: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🎬', 'Вечер вдвоём', '#3c4f65', '#6b8c9e'),
          caption: 'Сюда можно добавить фото или короткое видео.',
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
    signLabel: 'Закаты',
    title: 'Месяц цветения',
    note: 'Сирень, закаты и длинные вечера',
    dialogue: 'Май был таким красивым...',
    voice: { enabled: true, url: null, duration: '0:18' },
    days: {
      9: [
        {
          type: 'image',
          src: makePlaceholderPhoto('💐', 'Майские прогулки', '#5c8d6a', '#e295a5'),
          caption: 'Весь город в цветах, и мы гуляем до самой темноты.',
        },
      ],
      24: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌅', 'Красивый закат', '#c86d51', '#5a4a78'),
          caption: 'Тот самый закат в мае — добавим сюда ваш кадр!',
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
    signLabel: 'Наше лето',
    title: 'Начало нашего лета',
    note: 'Солнце, мороженое и белые ночи',
    dialogue: 'Ура, наконец-то лето!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      12: [
        {
          type: 'image',
          src: makePlaceholderPhoto('☀️', 'Летний день', '#2b7a78', '#77b28c'),
          caption: 'Первые по-настоящему жаркие дни лета 2026.',
        },
      ],
      27: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🍦', 'Сладкий момент', '#e07a5f', '#f2cc8f'),
          caption: 'Случайный кадр, от которого сразу тепло на душе.',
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
    signLabel: 'У воды',
    title: 'Самый жаркий месяц',
    note: 'Поездки, приключения и куча смешных кадров',
    dialogue: 'Июль — сплошные приключения!',
    voice: { enabled: true, url: null, duration: '0:12' },
    days: {
      8: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌊', 'У воды', '#1d6f8a', '#5db7c4'),
          caption: 'Летняя поездка или прогулка у воды.',
        },
      ],
      21: [
        {
          type: 'image',
          src: makePlaceholderPhoto('📸', 'Любимое фото', '#3d5a80', '#98c1d9'),
          caption: 'Место для одного из самых любимых июльских снимков.',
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
    signLabel: 'Звёзды',
    title: 'Тёплый август',
    note: 'Звёздные ночи и последние летние вечера',
    dialogue: 'Не хочется отпускать лето...',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      14: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌠', 'Звёздный вечер', '#242b4d', '#5c5482'),
          caption: 'Августовские вечера, когда не хотелось расходиться по домам.',
        },
      ],
      29: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌻', 'Проводы лета', '#b8860b', '#e6b85c'),
          caption: 'Финальный аккорд нашего лета 2026.',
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
    signLabel: 'Парк',
    title: 'Золотая осень',
    note: 'Тёплые кофты, какао и шуршащие листья',
    dialogue: 'Смотри, какие листья!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      10: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🍂', 'Осенний парк', '#b35c2e', '#d99b52'),
          caption: 'Начало уютной золотой осени.',
        },
      ],
      25: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🥧', 'Уютный вечер', '#7a4938', '#c48f65'),
          caption: 'Домашний уют и вкусности вдвоём.',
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
    signLabel: 'Уют дома',
    title: 'Уют под пледом',
    note: 'Дождь за окном, а рядом — самое тёплое место',
    dialogue: 'В октябре так уютно вместе',
    voice: { enabled: true, url: null, duration: '0:16' },
    days: {
      11: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🌧️', 'Осенний дождь', '#4a576b', '#8d99ae'),
          caption: 'Даже в пасмурный день рядом с тобой светло.',
        },
      ],
      28: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🕯️', 'Октябрьский вечер', '#5e3a4c', '#b56576'),
          caption: 'Ещё один тёплый момент из нашего октября.',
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
    title: 'Первый снег',
    note: 'Холодает, и уже чувствуется приближение зимы',
    dialogue: 'Кажется, скоро пойдёт снег!',
    voice: { enabled: false, url: null, duration: '0:00' },
    days: {
      15: [
        {
          type: 'image',
          src: makePlaceholderPhoto('❄️', 'Первый снежок', '#43556b', '#8fa5b8'),
          caption: 'Первые снежинки и тёплые объятия.',
        },
      ],
      26: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🧣', 'В шарфах', '#35495e', '#6c7a89'),
          caption: 'Греем друг другу руки на прогулке.',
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
    note: 'Гирлянды, мандарины и наш первый общий Новый год ✨',
    dialogue: 'Совсем скоро Новый год!',
    voice: { enabled: true, url: null, duration: '0:20' },
    days: {
      15: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🎄', 'Новогодняя ёлка', '#1e4d3b', '#3a7d5c'),
          caption: 'Огни, ёлки и предвкушение праздника.',
        },
      ],
      31: [
        {
          type: 'image',
          src: makePlaceholderPhoto('🎆', '31 декабря', '#1d2247', '#534378'),
          caption: 'Последний день 2026 года — спасибо, что ты есть в моей жизни!',
        },
      ],
    },
  },
];
