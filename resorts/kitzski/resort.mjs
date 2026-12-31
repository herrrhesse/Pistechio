// Everything specific to KitzSki, the ski area of Kitzbühel and Kirchberg, that is not a piste (catalogue.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required. To do: routes.mjs, zh.mjs and lift hours.

// OpenStreetMap also has the neighbours inside this box: the SkiWelt in the west (with the Ki-West gondola), St. Johann and Oberndorf in
// the north, and the Wildkogel in the south-west. This is the edge of KitzSki, from Kirchberg and the Kitzbüheler Horn down to Mittersill.
const inKitzSki = ({ minlon, maxlon, minlat, maxlat }) => {
  const x = (minlon + maxlon) / 2, y = (minlat + maxlat) / 2;
  return y > 47.28 && y < 47.48 && x > (y > 47.34 ? 12.3 : 12.335) && !(y > 47.47 && x < 12.39);
};

const NEIGHBOURS = /^Ki-West/; // the run beside the Ki-West gondola, which belongs to the SkiWelt
// Never groomed, and without a number on the official map, so the app would show them as ordinary runs:
// the ways on from 25b and 26a into Kirchberg, and Bichlalm-Süd, which that map does not have at all.
const LEAVE_OUT = new Set([1551211793, 325191973, 510780097, 1577194172, 1551211794, 548403609, 364620631]);

export default {
  name: 'Kitzbühel – Kirchberg',
  bbox: [12.285, 47.27, 12.48, 47.49], // west, south, east, north
  grades: { novice: 'blue', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black' }, // Austria has no green
  links: [['kitzski.at', 'https://www.kitzski.at/en/']],
  emergency: '112',
  villages: [['Kitzbühel', 12.3911, 47.4464], ['Kirchberg', 12.3144, 47.4476], ['Aschau', 12.3105, 47.3824], ['Jochberg', 12.4180, 47.3805], ['Hollersbach', 12.4195, 47.2752]],

  // ── tidying the OpenStreetMap data ──
  skip: (w) => !w.bounds || !inKitzSki(w.bounds) || NEIGHBOURS.test(w.tags.name ?? '') || LEAVE_OUT.has(w.id) || w.tags['piste:type'] === 'skitour' || /^(goods|station|explosive)$/.test(w.tags.aerialway ?? ''),
  unlisted: /^(Schatzer|Sun Kid Aschau|Sun Kid Resterhöhe|SunKid|Mini Streif|Rasmusleiten|Marchenwald|Starthaus|Ganslernhang|Waldehang|Skimovie Strecke|Kaser)$/, // practice slopes, a race slope, a film track and short cuts: drawn as thin links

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
};
