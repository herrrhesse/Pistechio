// Everything specific to Val Thorens – Orelle that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.

// OpenStreetMap draws Les 3 Vallées as one piece. This is the edge of the Val Thorens – Orelle map: [longitude, the latitude where it ends].
const EDGE = [[6.5375, 45.3035], [6.5455, 45.3035], [6.5485, 45.3105], [6.5745, 45.3105], [6.576, 45.3197], [6.62, 45.3197]];
const inside = ({ minlon, maxlon, minlat, maxlat }) => {
  const x = (minlon + maxlon) / 2, y = (minlat + maxlat) / 2, i = EDGE.findIndex(([lon]) => lon > x); if (i < 1) return false;
  const [a, b] = [EDGE[i - 1], EDGE[i]]; return y < a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const NEIGHBOURS = /^(Triton|Boulevard de la Lance|Lac de la Chambre|Mont de la Chambre|Plan du Bouquet|Paturages|Alpage|4 Vents|Bruyères( [12])?|Le Lac de Lou par la Masse)$/; // Les Menuires and Méribel
const NOT_A_PISTE = /^Access UCPA$/; // a flat connector of 80 m

export default {
  name: 'Val Thorens – Orelle',
  bbox: [6.49, 45.19, 6.69, 45.36], // west, south, east, north
  relief: 'ign',
  season: '2026-27',
  official: { total: 84, green: 12, blue: 35, red: 29, black: 8, lifts: 29 },
  bearing: 145, // looking south-east, the same way round as the printed map
  links: [['valthorens.com', 'https://www.valthorens.com'], ['orelle.net', 'https://www.orelle.net']],
  emergency: '112',
  villages: [['Val Thorens', 6.5805, 45.2978], ['Plan Bouchet', 6.5712, 45.2462], ['Orelle', 6.5463, 45.2077]],
  peaksAbove: 2900,

  // ── tidying the OpenStreetMap data ──
  skip: (w) => !w.bounds || !inside(w.bounds) || NEIGHBOURS.test(w.tags['piste:name'] ?? w.tags.name ?? '') || NOT_A_PISTE.test(w.tags.name ?? '') || (w.tags.aerialway && (!w.tags.name || /^(zip_line|goods)$/.test(w.tags.aerialway) || w.tags.name === 'Super-Bissorte')),
  liftNames: {
    'Funitel Péclet': 'Péclet', 'Funitel 3 Vallées': '3 Vallées funitel', '3 Vallées': '3 Vallées chair', "Télécabine d'Orelle": 'Orelle', "Télécabine d'Orelle-Caron": 'Orelle-Caron',
  },

  // ── lift hours: read from the resort's live status page on the date below; they change during the winter ──
  hoursAsOf: '2026-12-31', status: 'https://www.les3vallees.com/en/live/lifts-and-trails-opening/val-thorens',
  hours: {
    '3-vallees-chair': '9:15–16:30', '3-vallees-funitel': '9:15–16:30', boismint: '9:05–16:10', bouchet: '9:30–16:10', cairn: '9:15–16:35', campagnols: '8:30–16:55', caron: '9:15–15:50', cascades: '9:00–16:30',
    'castor-pollux': '8:45–16:55', 'cime-caron': '9:30–15:45', 'deux-lacs': '9:00–16:30', 'face-nord': '9:30–16:10', 'grand-fond': '9:30–16:00', 'lac-blanc': '9:00–16:30', marmottons: '9:20–16:10', moraine: '9:15–16:20',
    moutiere: '9:05–16:20', musaraigne: '8:30–16:55', orelle: '9:00–16:30', 'orelle-caron': '9:30–15:45', peclet: '9:15–16:15', peyron: '9:20–16:10', pionniers: '9:00–16:30', 'plan-de-l-eau': '9:20–16:10',
    'plateau-1': '9:15–16:30', 'plateau-2': '9:15–16:30', 'plein-sud': '9:00–16:45', portette: '9:15–16:20', rosael: '9:20–16:10', thorens: '9:30–16:10',
  },
  lastLifts: [ // the ones that decide whether you get home: [where to, lifts]
    ['Orelle', ['grand-fond']], ['Val Thorens', ['rosael', 'orelle-caron']], ['Val Thorens', ['cairn']], ['Val Thorens', ['plan-de-l-eau']],
  ],

  // ── "ski it all" ──
  avoidLifts: ['plateau-2'], // runs beside Plateau 1
  days: [ // a piste belongs to the day that names it, otherwise to the day that has its sector
    { title: 'Plein Sud & Col de la Chambre', start: 'pionniers', sectors: ['village', 'chambre'] },
    { title: 'Péclet & Moraine', start: 'cascades', sectors: ['peclet', 'thorens'] },
    { title: 'Cime Caron & Boismint', start: 'deux-lacs', sectors: ['caron'], pistes: ['lagopede'] },
    { title: 'Grand Fond & Orelle', start: 'deux-lacs', sectors: ['fond', 'orelle'] },
  ],

  // ── wording that only fits this resort ──
  advice: {
    en: [
      'Val Thorens and Orelle lie on two sides of a ridge. If you sleep in Orelle, take the Grand Fond funitel by 16:00 (16:30 from 6 February 2027). After that, no lift goes back.',
      'The pistes are all above the tree line. In cloud or falling snow it is hard to see the ground anywhere, so stay on the low, short runs near the village.',
    ],
    zh: [
      'Val Thorens 和 Orelle 分在山脊两侧。住在 Orelle 的话，请在 16:00 之前坐上 Grand Fond 缆车（2027 年 2 月 6 日起为 16:30）。之后就没有缆车回去了。',
      '所有雪道都在林线以上。阴天或下雪时，到处都很难看清雪面，请留在村子附近又低又短的雪道上。',
    ],
  },
  credits: {
    en: 'Route advice draws on published guides by Les 3 Vallées, Snowcarbon and Pocket Wanderings.',
    zh: '路线建议参考了 Les 3 Vallées、Snowcarbon 和 Pocket Wanderings 发布的指南。',
  },
};
