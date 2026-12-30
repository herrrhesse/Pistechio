// Everything specific to Tignes – Val d'Isère that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.
export default {
  name: "Tignes – Val d'Isère", main: true,
  bbox: [6.80, 45.375, 7.12, 45.54], // west, south, east, north
  osmBox: [6.80, 45.37, 7.08, 45.53],
  relief: 'ign',
  season: '2026-27',
  official: { total: 160, green: 23, blue: 67, red: 41, black: 29, lifts: 71 },
  map: {
    image: 'maps/official-panorama-2026-27.webp', lines: 'maps/paper.json', file: 'maps/official-piste-map-2026-27.pdf',
    source: 'https://public.tignes.net/TIGNES.NET/BROCHURES/PLAN_DES_PISTES.pdf', // paper.mjs counts the lines of this file
    pdf: 'https://www.valdisere.com/app/uploads/valdisere/2026/10/TI-x-VI-PlanDesPistes-RECTO-2026-v02.pdf', // the same map; this site allows links, tignes.net asks for permission first
    credit: "Tignes / Val d'Isère",
  },
  bearing: 180, // looking south, the same way round as the printed map
  links: [['tignes.net', 'https://www.tignes.net'], ['valdisere.com', 'https://www.valdisere.com']],
  patrol: [['Tignes', '04 79 06 32 00', '+33479063200'], ["Val d'Isère", '04 79 06 02 10', '+33479060210']],
  emergency: '112',
  villages: [
    ["Val d'Isère", 6.9795, 45.4485], ['La Daille', 6.9655, 45.4597], ['Le Fornet', 7.0125, 45.4512], ['Tignes le Lac', 6.9055, 45.4688], ['Val Claret', 6.9005, 45.4553],
    ['Le Lavachet', 6.9125, 45.4725], ['Tignes 1800', 6.9255, 45.4985], ['Les Brévières', 6.9215, 45.5075], ['Le Laisinant', 6.9945, 45.4482],
  ],
  peaksAbove: 2600,

  // ── tidying the OpenStreetMap data ──
  skip: (w) => w.bounds.maxlat <= 45.395 // Bonneval-sur-Arc, a different resort
    || (w.tags.name === 'Termignon' && w.tags['piste:type']) // summer-skiing link, its lifts do not run in winter
    || (w.tags.aerialway && !w.tags.name)
    || (!w.tags['piste:type'] && /^(Champagny$|Rosolin|Termignon|Brévières$|Snowtubing)/.test(w.tags.name ?? '')), // lifts not running for skiers on the 2026-27 map
  unlisted: /non répertoriée/, // names that are only a note, so the run is drawn as a link
  liftNames: {
    'TCD10 des Boisses': 'Boisses', 'TCD8 des Brévières': 'Brévières', 'TSD6 Bollin': 'Bollin', 'TSD6 Tichot': 'Tichot', 'TSD6 Grattalu': 'Grattalu', 'TSD6 Chaudannes': 'Chaudannes',
    'TS Fontaine': 'Fontaine Froide', 'TSF3 Col des Vés': 'Col des Vés', 'TKD1 Chardonnet': 'Chardonnet', 'TKD1 Col du Palet': 'Col du Palet', 'TSD6 Aiguille Rouge': 'Aiguille Rouge',
    'TSD6 Marais': 'Marais', 'TKE Grande Parei': 'Grande Parei', 'Funiculaire Perce-Neige': 'Perce-Neige', 'Bellevarde Express': 'Bellevarde Express',
  },
  trimLift: / Express$/,

  // ── lift hours: read from the resort's live status page on the date below; they change during the winter ──
  hoursAsOf: '2026-12-30', status: 'https://en.tignes.net/skiing/ski-area/lifts-and-pistes-live-opening',
  hours: {
    '3000': '9:30–16:00', 'aiguille-percee': '9:15–16:15', 'aiguille-rouge': '9:05–16:30', almes: '9:00–16:40', 'bellevarde-express': '9:00–16:30', boisses: '9:00–16:30',
    bollin: '9:00–16:40', borsat: '9:10–16:30', brevieres: '9:00–16:40', cascade: '9:20–16:00', cema: '9:20–16:15', chardonnet: '9:00–16:30',
    chaudannes: '9:00–16:30', 'col-des-ves': '9:30–15:45', 'col-du-palet': '9:10–16:15', 'combe-folle': '9:15–16:30', cugnai: '9:30–16:00', daille: '9:00–16:30',
    datcha: '9:10–16:35', 'fontaine-froide': '9:00–16:45', fornet: '9:00–16:30', fresse: '9:15–16:15', funival: '8:50–16:30', glacier: '9:10–16:15',
    'grand-huit': '9:15–16:10', 'grand-pre': '9:10–16:15', 'grande-motte': '9:30–15:30', grattalu: '9:10–16:15', laisinant: '9:00–16:15', lanche: '9:00–16:45',
    lanches: '9:15–16:15', lavachet: '9:00–16:40', legettaz: '9:00–16:30', leissieres: '9:15–16:15', loyes: '9:10–16:25', madeleine: '9:10–16:25',
    manchet: '9:30–16:15', marais: '9:25–16:15', marmottes: '9:00–16:45', merles: '9:10–16:20', 'mont-blanc': '9:10–16:15', montet: '9:30–16:00',
    olympique: '9:00–16:30', palafour: '9:00–16:30', paquis: '9:00–16:30', 'pays-desert': '9:45–16:10', 'perce-neige': '9:00–16:00', pyramides: '9:05–16:15',
    rogoney: '9:30–17:10', rosset: '9:00–16:40', 'savonnette-1': '9:15–16:45', 'savonnette-2': '9:15–16:45', 'signal-1': '9:15–16:15', 'signal-2': '9:15–16:15',
    slalom: '9:00–16:15', 'snow-park': '9:00–16:15', solaise: '9:00–16:30', tichot: '9:00–16:30', tommeuses: '9:15–16:30', toviere: '9:00–16:30',
    tufs: '9:00–16:30', 'vallon-de-l-iseran': '9:05–16:15', vanoise: '9:45–16:00', village: '8:50–17:00',
  },
  lastLifts: [ // the ones that decide whether you get home: [where to, lifts]
    ["Val d'Isère", ['fresse']], ["Val d'Isère", ['tufs', 'toviere', 'paquis']], ['Tignes', ['borsat', 'tommeuses']], ['', ['leissieres']], ['', ['grande-motte']], ['', ['perce-neige', 'cascade']],
  ],

  // ── "ski it all" ──
  bothWays: ['leissieres'], // up-and-over chair
  avoidLifts: ['slalom', 'snow-park', 'legettaz', '3000'], // race, park and expert drags: never needed
  days: [ // a piste belongs to the day that names it, otherwise to the day that has its sector
    { title: 'Solaise', start: 'solaise', sectors: ['solaise'] },
    { title: 'Le Fornet & Pissaillas', start: 'fornet', sectors: ['fornet'] },
    { title: 'Bellevarde', start: 'olympique', sectors: ['bellevarde'] },
    { title: 'La Daille & Tovière', start: 'daille', sectors: ['toviere'], pistes: ['orange', 'ok', 'piste-g', 'raye', 'les-gamelles', 'criterium', 'diebold', 'lanches', 'edelweiss', 'tines', 'mouton'] },
    { title: 'Grande Motte & Col du Palet', start: 'perce-neige', sectors: ['motte', 'palet'] },
    { title: 'Palafour & Les Brévières', start: 'palafour', sectors: ['palafour', 'brevieres'] },
  ],

  // ── wording that only fits this resort; `text` replaces entries of js/i18n.js ──
  text: {
    en: { ungroomed: 'Naturide: marked, secured and patrolled, but never groomed.', extrasNote: 'Naturides in the same area, for when they are open and the snow is good.', dashed: 'Dashed black lines are naturides.' },
    zh: { ungroomed: 'Naturide（自然雪道）：有标识、有安全防护、有巡逻，但从不压雪。', extrasNote: '同一区域的 Naturide，适合在开放且雪况好的时候去滑。', dashed: '黑色虚线是 Naturide。' },
  },
  advice: {
    en: [
      'Clock symbols on the paper map mark the last lifts home between the two resorts. Look up the times each morning.',
      'Blues here can ski like reds elsewhere, and valley runs are the hardest and busiest at closing time. Riding a gondola down is normal.',
    ],
    zh: [
      '纸质图上的时钟符号标出了两个雪场之间返程的末班缆车。请每天早上查好时间。',
      '这里的蓝道可能相当于别处的红道。通往山谷的雪道在收车前后最难滑，人也最多。乘厢式缆车下山很正常。',
    ],
  },
  credits: {
    en: 'Route advice draws on published guides by the Telegraph, Ski Solutions, Inghams, New Generation and SeeTignes.',
    zh: '路线建议参考了 Telegraph、Ski Solutions、Inghams、New Generation 和 SeeTignes 发布的指南。',
  },
};
