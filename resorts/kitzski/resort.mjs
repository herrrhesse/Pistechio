// Everything specific to KitzSki, the ski area of Kitzbühel and Kirchberg, that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.

// OpenStreetMap also has the neighbours inside this box: the SkiWelt in the west (with the Ki-West gondola), St. Johann and Oberndorf in
// the north, and the Wildkogel in the south-west. This is the edge of KitzSki, from Kirchberg and the Kitzbüheler Horn down to Mittersill.
const inKitzSki = ({ minlon, maxlon, minlat, maxlat }) => {
  const x = (minlon + maxlon) / 2, y = (minlat + maxlat) / 2;
  return y > 47.28 && y < 47.48 && x > (y > 47.34 ? 12.3 : 12.335) && !(y > 47.47 && x < 12.39);
};

const NEIGHBOURS = /^Ki-West/; // the run beside the Ki-West gondola, which belongs to the SkiWelt
// Never groomed, and without a number on the official map, so the app would show them as ordinary runs:
// the ways on from 25b and 26a into Kirchberg, and Bichlalm-Süd, which that map does not have at all.
// The last one is a freeride line without a name between 27b and 30, which is not on that map either.
const LEAVE_OUT = new Set([1551211793, 325191973, 510780097, 1577194172, 1551211794, 548403609, 364620631, 510433891]);

export default {
  name: 'Kitzbühel – Kirchberg',
  bbox: [12.285, 47.27, 12.48, 47.49], // west, south, east, north
  season: '2026-27',
  grades: { novice: 'blue', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black' }, // Austria has no green
  links: [['kitzski.at', 'https://www.kitzski.at/en/']],
  patrol: [[{ en: 'Mountain rescue', zh: '山地救援' }, '140', '140']], // the resort gives this number, and none of its own
  emergency: '112',
  villages: [['Kitzbühel', 12.3911, 47.4464], ['Kirchberg', 12.3144, 47.4476], ['Aschau', 12.3105, 47.3824], ['Jochberg', 12.4180, 47.3805], ['Hollersbach', 12.4195, 47.2752]],

  // ── tidying the OpenStreetMap data ──
  skip: (w) => !w.bounds || !inKitzSki(w.bounds) || NEIGHBOURS.test(w.tags.name ?? '') || LEAVE_OUT.has(w.id) || w.tags['piste:type'] === 'skitour' || /^(goods|station|explosive)$/.test(w.tags.aerialway ?? ''),
  unlisted: /^(Schatzer|Sun Kid Aschau|Sun Kid Resterhöhe|SunKid|Mini Streif|Rasmusleiten|Marchenwald|Starthaus|Ganslernhang|Waldehang|Skimovie Strecke|Kaser)$/, // practice slopes, a race slope, a film track and short cuts: drawn as thin links

  liftNames: { 'B6 Förderband / magic carpet (summer / winter)': 'Streiteckmulde', Trattalmulde: 'Trattalmmulde', 'Mini Streif': 'Ministreif' }, // as the resort calls them

  // ── lift hours: the resort's own table, read on the date below, for the part of the winter that lasts until the end of January. It gives each lift one closing time.
  // It also says that the Hahnenkammbahn, Fleckalmbahn and Hornbahn I carry people down until 17:00. The plans do not count on that. ──
  hoursAsOf: '2026-12-31', status: 'https://www.kitzski.at/en/ski-area-tirol/timetables-operating-times.html',
  hours: {
    // A Hahnenkamm, B Fleckalm and Ehrenbachhöhe, C Steinbergkogel
    hahnenkammbahn: '8:30–16:00', mocking: '9:00–16:00', rasmusleiten: '9:00–16:00', ministreif: '8:30–16:00', ganslern: '8:30–16:00', starthaus: '8:45–16:15', marchenwald: '9:00–16:15', walde: '8:45–16:15',
    fleckalmbahn: '8:30–16:00', maierlbahn: '8:30–16:00', ochsalm: '8:45–16:00', sonnenrast: '8:45–16:15', ehrenbachhohe: '8:45–16:15', streiteckmulde: '8:45–16:15', steinbergkogel: '8:45–15:45', jufen: '8:45–15:45',
    // D Pengelstein, E Gaisberg
    'pengelstein-i': '8:30–15:45', 'pengelstein-ii': '8:45–15:45', brunn: '9:00–16:00', silberstube: '9:00–16:00', kasereck: '9:00–15:45', hieslegg: '9:00–15:45', usterkar: '9:00–15:45', hochsaukaser: '9:00–15:45', '3s-bahn': '9:00–15:45',
    'ubungslift-aschau': '9:00–15:45', 'sun-kid-aschau': '9:00–15:45', gaisberg: '9:00–15:30', schatzerlift: '9:15–15:30',
    // F Jochberg, G Resterhöhe
    wagstattbahn: '8:30–16:00', hausleiten: '8:30–15:45', talsen: '9:00–16:00', 'barenbadkogel-i': '9:00–15:45', 'barenbadkogel-ii': '9:00–15:45', gauxjoch: '9:00–15:45', trattenbach: '9:00–15:30',
    resterhohe: '8:30–16:00', 'pass-thurn': '9:00–16:00', 'sun-kid': '9:30–15:00', resterkogel: '8:45–16:10', hanglalm: '8:45–16:00', hartkaser: '9:00–16:00', zweitausender: '9:00–15:45', 'panoramabahn-kitzbuheler-alpen-i': '8:30–15:45', 'panoramabahn-kitzbuheler-alpen-ii': '8:30–16:00',
    // H Kitzbüheler Horn and Bichlalm
    'hornbahn-i': '8:30–16:00', 'hornbahn-ii': '8:30–16:00', horngipfelbahn: '8:40–16:00', raintal: '8:45–15:40', brunelle: '8:45–16:00', alpenhaus: '8:45–16:00', hornkopfl: '8:45–16:00', eggl: '8:45–15:45', 'sun-kid-horn': '8:45–15:45', trattalmmulde: '8:45–15:45', bichlalmlift: '9:00–16:00',
  },
  lastLifts: [['Jochberg', ['trattenbach']], ['Kitzbühel', ['3s-bahn']], ['Kitzbühel', ['hahnenkammbahn']], ['Kirchberg', ['fleckalmbahn']], ['Hollersbach', ['panoramabahn-kitzbuheler-alpen-i']]], // from the far end of the area back to the villages

  // ── "ski it all" ──
  bothWays: ['3s-bahn'],
  days: [
    { title: 'Kitzbüheler Horn', start: 'hornbahn-i', sectors: ['horn'] },
    { title: 'Bichlalm', start: 'bichlalmlift', sectors: ['bichlalm'] },
    { title: 'Gaisberg', start: 'gaisberg', sectors: ['gaisberg'] },
    { title: 'Pass Thurn & Mittersill', start: 'panoramabahn-kitzbuheler-alpen-i', sectors: ['resterhoehe'] },
    { title: 'Jochberg & Bärenbadkogel', start: 'wagstattbahn', sectors: ['jochberg'] },
    { title: 'Kirchberg: Pengelstein', start: 'pengelstein-i', sectors: ['pengelstein'] },
    { title: 'Kirchberg: Fleckalm & Steinbergkogel', start: 'fleckalmbahn', sectors: ['ehrenbachhoehe', 'steinbergkogel'] },
    { title: 'Kitzbühel: Hahnenkamm & Streif', start: 'hahnenkammbahn', sectors: ['hahnenkamm'] },
  ],

  // ── wording that only fits this resort ──
  text: {
    en: { ungroomed: 'A ski route, not a piste: do not count on grooming or patrols. For experienced skiers, and only when it is open.', extrasNote: 'Ski routes in the same area, for experienced skiers when they are open.', dashed: 'Dashed lines are ski routes.' },
    zh: { ungroomed: '这是滑雪路线（Skiroute），不是雪道：不要指望有压雪或巡逻。只适合有经验的人，并且只在开放时去滑。', extrasNote: '同一区域的滑雪路线，适合有经验的人在开放时去滑。', dashed: '虚线是滑雪路线（Skiroute）。' },
  },
  advice: {
    en: [
      'Hahnenkamm, Pengelstein, Jochberg and Pass Thurn are joined by lifts and pistes. The Kitzbüheler Horn, the Bichlalm and the Gaisberg stand apart, each with its own lift from the valley. On 31 December 2026 the chairs at Bichlalm and Gaisberg were running for walkers, not for skiers.',
      'The way back from Pass Thurn to Jochberg and Kitzbühel needs the Trattenbach chair, which closes first, at 15:30. The 3S Bahn from Jochberg to Pengelstein closes at 15:45. If you miss one, take the bus along the valley.',
      'The pistes are strictly closed after the last lift. They are then groomed with winches, and the steel cables are a danger to life.',
      'The valleys lie low, at about 800 m, so in mild weather the ends of the valley runs get soft first. Snow Magazine calls the Resterhöhe, above Pass Thurn, the most snow-sure part.',
    ],
    zh: [
      'Hahnenkamm、Pengelstein、Jochberg 和 Pass Thurn 有缆车和雪道相连。Kitzbüheler Horn、Bichlalm 和 Gaisberg 各自独立，都有自己的缆车从山谷上去。2026 年 12 月 31 日，Bichlalm 和 Gaisberg 的缆车只载步行游客，不开放滑雪。',
      '从 Pass Thurn 回 Jochberg 和 Kitzbühel 要坐 Trattenbach 吊椅缆车，它最早关，15:30 就停。从 Jochberg 去 Pengelstein 的 3S Bahn 15:45 关。没赶上的话，坐山谷里的公交车回去。',
      '末班缆车之后，雪道严格关闭。这时压雪车会用绞盘作业，钢缆会危及生命。',
      '山谷很低，海拔约 800 米，天气暖和时，通到山谷的雪道末段最先变软。Snow Magazine 说，Pass Thurn 上方的 Resterhöhe 是雪况最有保障的一片。',
    ],
  },
  credits: {
    en: 'Lift times: KitzSki. Route advice also draws on kitzbuehel.com, skiresort.com and Snow Magazine. The figures of the Streif race course are those of hahnenkamm.com.',
    zh: '缆车时间来自 KitzSki。路线建议还参考了 kitzbuehel.com、skiresort.com 和 Snow Magazine。Streif 赛道的数据来自 hahnenkamm.com。',
  },
};
