// Everything specific to Les 3 Vallées that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.

import thorens from '../val-thorens/resort.mjs'; // its lift names and hours are the same here

// The ridges between the valleys, from south to north: [longitude, latitude].
const BELLEVILLE = [[6.576, 45.3197], [6.572, 45.3385], [6.5665, 45.354], [6.5575, 45.3645], [6.551, 45.374], [6.536, 45.393], [6.52, 45.41], [6.52, 45.465]]; // west of it Les Menuires, east of it Méribel
const SAULIRE = [[6.62, 45.3197], [6.619, 45.36], [6.6122, 45.3722], [6.6093, 45.379], [6.6097, 45.3813], [6.6099, 45.3833], [6.604, 45.397], [6.6025, 45.4085], [6.595, 45.42], [6.585, 45.433], [6.575, 45.465]]; // west of it Méribel, east of it Courchevel
const THORENS = [[6.5375, 45.3035], [6.5455, 45.3035], [6.5485, 45.3105], [6.5745, 45.3105], [6.576, 45.3197], [6.62, 45.3197]]; // north of it Les Menuires and Méribel, south of it Val Thorens and Orelle

// On OpenStreetMap, but neither on the resorts' map nor in their list of pistes.
const NOT_OFFICIAL = /^(Turcs|Jockeys|Sainte-Agathe|Creux Noirs|Marmottons|Triton|Liberty Ride)$/;
// Racing areas, which the map marks as reserved, and parts of the snow parks.
const NOT_A_SKI_LIFT = /^(Super-Bissorte|Funiculaire des Tremplins de Courchevel|La Croisette|Brelin|TPS VCS|Piou Piou)$/;
const RESERVED = /^(Stade Courchevel 1850|Stade Epicea|Stade de compétition|Boardercross|Speedy Run|Bumpy Run|BK Park|Fun Slope|Combes)$/;

const nameOf = (w) => w.tags['piste:name'] ?? w.tags.name ?? '';

export default {
  name: 'Les 3 Vallées',
  bbox: [6.48, 45.19, 6.69, 45.46], // west, south, east, north
  relief: 'ign',
  season: '2026-27',
  official: { // the four live lists added up
    total: 362, green: 58, blue: 142, red: 124, black: 38, lifts: 158,
    rest: { en: 'Most of the others are the upper and lower halves of one piste, counted separately, or snow parks, racing courses and beginner areas.', zh: '其余大多是同一条雪道的上半段和下半段分开计数，或者是雪地公园、比赛场地和初学者区。' },
  },
  links: [['les3vallees.com', 'https://www.les3vallees.com/en']],
  // from the official walking map of October 2026; the numbers of the Belleville valley and Mottaret are also on spvb.fr and meribel.net
  patrol: [
    ['Courchevel, La Tania', '04 79 08 99 00', '+33479089900'], ['Méribel', '04 79 08 69 98', '+33479086998'], ['Méribel-Mottaret', '04 79 00 88 60', '+33479008860'],
    ['Les Menuires, Saint-Martin', '04 79 00 64 47', '+33479006447'], ['Val Thorens', '04 79 00 01 80', '+33479000180'], ['Orelle', '04 79 56 88 01', '+33479568801'],
  ],
  emergency: '112',
  bearing: 180, // looking south, the same way round as the printed map
  villages: [
    ['Courchevel 1850', 6.6345, 45.4153], ['Courchevel Moriond', 6.6535, 45.4168], ['Courchevel Village', 6.6428, 45.4245], ['Le Praz', 6.6215, 45.4325], ['La Tania', 6.5965, 45.4325],
    ['Méribel', 6.5655, 45.3968], ['Mottaret', 6.5805, 45.3735], ['Brides-les-Bains', 6.5665, 45.4525],
    ['Saint-Martin', 6.5045, 45.3795], ['Les Menuires', 6.538, 45.3235], ['Val Thorens', 6.5805, 45.2978], ['Orelle', 6.5463, 45.2077],
  ],
  peaksAbove: 2650,

  // ── tidying the OpenStreetMap data ──
  valleys: {
    thorens: [...THORENS, [6.64, 45.3], [6.64, 45.19], [6.49, 45.19], [6.49, 45.27], [6.52, 45.28]],
    menuires: [...THORENS.slice(0, 5), ...BELLEVILLE.slice(1), [6.475, 45.465], [6.475, 45.27], [6.49, 45.27], [6.52, 45.28]],
    meribel: [...BELLEVILLE, ...SAULIRE.slice().reverse()],
    courchevel: [...SAULIRE, [6.68, 45.465], [6.68, 45.44], [6.675, 45.42], [6.675, 45.345]],
  },
  unlisted: /^(Trolles|Troïka|Plan du Bouquet|Roys|Access UCPA|Jardin d'Enfants|Boulevard des Coqs|Chemin Facile|Variante|Chandon|Easy-way Brigues|Forêt-Dou|Bleue|Linotte|Accès UCPA|Boulevard 2 Ours|Néves|Lou|Grangettes|Loze Ouest|Easy Way Lac bleu|Boulevard du Lac|Piou Piou|Carabosse|Friendly Natural Park)$/, // links and beginner strips
  liftNames: { ...thorens.liftNames, 'TKD Gros Murger': 'Gros Murger', Télécorde: 'Télécorde du Lac Bleu', Plattieres: 'Plattières', 'Mures Rouges': 'Mûres Rouges', Epicea: 'Epicéa', 'Saint Martin 1': 'Saint-Martin 1', 'Saint Martin Express': 'Saint-Martin Express' },
  skip: (w) => w.tags['piste:difficulty'] === 'freeride' || (/^(downhill|connection)$/.test(w.tags['piste:type'] ?? '') && (NOT_OFFICIAL.test(nameOf(w)) || RESERVED.test(nameOf(w)))) || (w.tags.aerialway && (!w.tags.name || /^(zip_line|goods|station)$/.test(w.tags.aerialway) || NOT_A_SKI_LIFT.test(w.tags.name))) || (w.tags.railway === 'funicular' && !w.tags.name) || NOT_A_SKI_LIFT.test(w.tags.name ?? ''),

  // ── lift hours: read from the live status pages of the four lift companies on the date below; they change during the winter ──
  hoursAsOf: '2026-12-31', status: 'https://www.les3vallees.com/en/live/lifts-and-trails-opening',
  hours: {
    ...thorens.hours,
    // Les Menuires and Saint-Martin
    becca: '9:15–16:25', bettex: '8:45–16:30', 'biolley-1': '9:00–16:50', 'biolley-2': '9:00–16:50', bruyeres: '9:00–16:30', 'bruyeres-1': '9:05–16:20', 'bruyeres-2': '9:10–16:25', croisette: '8:55–16:45',
    doron: '9:00–16:40', granges: '9:15–16:25', 'jardin-d-enfants': '9:00–16:50', masse: '9:30–16:20', menuires: '9:00–16:40', 'mont-de-la-chambre': '9:10–16:25', pelvoux: '9:00–16:40', plans: '9:00–16:30',
    'pointe-de-la-masse': '9:05–16:05', preyerand: '8:00–23:00', 'preyerand-magic-carpet': '9:00–16:45', reberty: '9:00–16:35', 'reberty-magic-carpet': '9:00–16:30', 'roc-1': '9:00–16:30', 'roc-2': '9:15–16:25',
    'saint-martin-1': '9:00–16:30', 'saint-martin-express': '9:10–16:30', stade: '9:00–16:40', 'sunny-express': '9:05–16:25', teppes: '9:30–16:25', tortollet: '9:00–16:45', village: '8:55–16:45',
    // Méribel
    adret: '9:05–16:30', aigle: '8:45–16:50', altiport: '9:00–16:30', arolles: '9:20–16:30', arpasson: '9:05–16:20', bouquetin: '9:15–16:30', caves: '9:05–16:20', chalets: '7:20–23:30', chatelet: '9:10–16:20',
    cherferie: '9:05–16:20', 'combes-1': '9:00–16:35', 'combes-2': '9:00–16:35', 'cote-brune': '9:25–16:15', cotes: '9:00–16:50', 'dent-de-burgin': '9:05–16:30', 'doron-magic-carpet': '8:45–16:35',
    fontany: '9:05–16:20', golf: '9:00–16:30', inuits: '9:05–16:20', legends: '9:00–16:25', loze: '9:05–16:35', 'mont-vallon': '9:30–16:05', morel: '8:55–16:20', 'mures-rouges': '9:30–16:20', 'olympe-1': '7:45–17:30',
    'olympe-2': '7:55–17:30', olympic: '9:05–16:15', 'pas-du-lac-1': '9:00–16:20', 'pas-du-lac-2': '9:15–16:30', 'plan-des-mains': '9:20–16:25', plattieres: '9:00–16:20', 'rhodos-1': '9:00–16:50', 'rhodos-2': '9:00–16:50',
    'roc-de-tougne': '9:10–16:30', 'saulire-1': '9:00–16:20', 'saulire-2': '9:05–16:25', 'stade-drag-lift': '9:05–16:30', 'table-verte': '9:20–16:45', 'tougnete-1': '9:00–16:30', 'tougnete-2': '9:05–16:35',
    // Courchevel
    'aiguille-du-fruit': '9:05–16:35', 'altiport-drag-lift': '9:00–16:40', ariondaz: '9:00–16:25', bellecote: '9:00–16:40', belvedere: '9:00–16:45', biollay: '9:10–16:35', 'bouc-blanc': '9:10–16:30',
    chanrossa: '9:30–16:10', chapelets: '9:10–16:25', chenus: '9:00–16:25', cospillot: '9:05–16:40', 'dou-des-lanches': '9:10–16:30', epicea: '9:00–16:45', etoiles: '9:00–16:40', ferme: '9:00–16:40',
    foret: '9:05–16:25', 'grandes-combes': '9:00–16:30', 'granges-drag-lift': '9:00–16:40', grangettes: '7:30–23:30', 'gros-murger': '9:10–16:40', 'jardin-alpin': '8:35–19:10', 'la-tania': '9:00–16:40',
    'loze-a': '9:00–16:35', 'loze-b': '9:00–16:35', marmottes: '9:30–16:25', mickey: '9:00–16:50', 'ours-brun': '9:00–16:40', 'petit-moriond': '9:00–16:35', 'petite-bosse': '9:00–16:25', plantrey: '9:10–16:35',
    pralong: '9:00–16:35', praz: '7:30–23:30', 'pyramides-1': '9:10–16:20', 'pyramides-2': '9:10–16:20', 'roc-merlet': '9:20–16:10', 'roc-mugnier': '9:10–16:35', 'rocher-de-l-ombre': '9:00–16:35',
    roys: '9:00–16:40', saulire: '9:10–16:30', signal: '9:10–16:25', sources: '9:00–16:35', 'stade-tania': '9:05–16:30', suisses: '9:20–16:30', 'telecorde-du-lac-bleu': '9:10–16:30', tovets: '9:00–16:40',
    verdons: '9:00–16:25', vizelle: '9:15–16:20',
  },
  lastLifts: [ // the ones that decide whether you get home: [where to, lifts]
    ['Courchevel', ['saulire-2']], ['Courchevel', ['pas-du-lac-1']], ['Courchevel', ['loze']], // from Méribel, from Mottaret, over the Col de la Loze
    ['Méribel', ['vizelle', 'saulire']], ['Méribel', ['dou-des-lanches']], ['Méribel', ['saint-martin-express']], ['Méribel', ['3-vallees-chair']], // from Courchevel (two), Saint-Martin, Val Thorens
    ['Les Menuires', ['cote-brune']], ['Les Menuires', ['tougnete-1']], ['Saint-Martin', ['tougnete-1']], ['Saint-Martin', ['roc-2']], // from Mottaret, from Méribel, from Les Menuires
    ['Val Thorens', ['cote-brune']], ['Val Thorens', ['mont-de-la-chambre']], ['Val Thorens', ['rosael', 'orelle-caron']], ['Orelle', ['grand-fond']], // from Méribel, Les Menuires, Orelle
  ],

  // ── "ski it all" ──
  avoidLifts: [...thorens.avoidLifts, 'pyramides-2', 'loze-b', 'rocher-de-l-ombre'], // the second of two lifts side by side
  days: [ // a piste belongs to the day that names it, otherwise to the day that has its sector
    { title: 'Saulire & Verdons', start: 'verdons', sectors: ['saulire'] },
    { title: 'Creux, Pralong & Chanrossa', start: 'verdons', sectors: ['creux'] },
    { title: 'Chenus & Col de la Loze', start: 'chenus', sectors: ['loze'] },
    { title: 'Le Praz, Village & La Tania', start: 'praz', sectors: ['praz'] },
    { title: 'Moriond: Signal & Pyramides', start: 'ariondaz', pistes: ['pyramides', 'montagnes-russes', 'plan-mugnier', 'lac-ariondaz', 'roc-merlet', 'roc-mugnier', 'grandes-bosses', 'easy-way', 'ariondaz', 'signal', 'indiens', 'gravelles', 'plan-du-vah', 'mousserons', 'cepes'] },
    { title: 'Moriond: Chapelets & Granges', start: 'ariondaz', sectors: ['moriond'] },
    { title: 'Saulire & Burgin', start: 'saulire-1', sectors: ['burgin'] },
    { title: 'Altiport & Pic Bleu', start: 'rhodos-1', sectors: ['altiport'] },
    { title: 'Roc de Fer & Cherferie', start: 'legends', pistes: ['roc-de-fer', 'choucas', 'gypaete', 'gelinotte', 'face', 'daguet', 'raffort', 'villages', 'buse', 'escargot', 'grive', 'eterlou-meribel', 'bosses-meribel'] },
    { title: 'Tougnète & Combes', start: 'tougnete-1', sectors: ['tougnete'], pistes: ['coqs-meribel', 'pouillard', 'perdrix', 'combe-du-laitelet', 'julie', 'fouine', 'bartavelle', 'truite', 'little-himalaya'] },
    { title: 'Mottaret & Mont Vallon', start: 'plattieres', sectors: ['mottaret', 'vallon'] },
    { title: 'Saint-Martin', start: 'saint-martin-1', sectors: ['martin'] },
    { title: '3 Marches & Bettex', start: 'roc-1', sectors: ['marches'] },
    { title: 'Mont de la Chambre & Bruyères', start: 'bruyeres-1', sectors: ['bruyeres'] },
    { title: 'La Masse', start: 'pointe-de-la-masse', sectors: ['masse'] },
    ...thorens.days,
  ],

  // ── wording that only fits this resort ──
  advice: {
    en: [
      'You need a ski pass for all of Les 3 Vallées. A pass for one valley is not enough on the other side of the ridge.',
      'Going from one valley to the next and back takes most of a day. Allow at least an hour for each way between Courchevel and Val Thorens, and more in the holidays.',
      'Before you cross a ridge, look up the lift that brings you home and when it closes. If you miss it, the way back is a long and expensive taxi ride through the valley.',
      'Orelle: take the Grand Fond funitel by 16:00 (16:30 from 6 February 2027). After that, no lift goes back.',
      'Val Thorens and Orelle also have a smaller card of their own. Pistes you tick there are not ticked here.',
    ],
    zh: [
      '你需要 Les 3 Vallées 的全区雪票。只买一座山谷的雪票，翻过山脊就不能用了。',
      '从一座山谷滑到另一座再回来，差不多要一整天。Courchevel 和 Val Thorens 之间，单程至少留出 1 小时，假期还要更久。',
      '翻过山脊之前，先查好回程要坐哪条缆车、几点停。错过了就只能坐出租车从谷底绕回来，又远又贵。',
      'Orelle：请在 16:00 之前坐上 Grand Fond 缆车（2027 年 2 月 6 日起为 16:30）。之后就没有缆车回去了。',
      'Val Thorens 和 Orelle 还有一张单独的小卡片。在那边勾选的雪道，这里不会自动勾选。',
    ],
  },
  credits: {
    en: 'Route advice draws on published guides by Les 3 Vallées, Méribel, Les Menuires, SeeCourchevel, Courchevel.vip, Chalet Céleste, Monsguide and Snowcarbon.',
    zh: '路线建议参考了 Les 3 Vallées、Méribel、Les Menuires、SeeCourchevel、Courchevel.vip、Chalet Céleste、Monsguide 和 Snowcarbon 发布的指南。',
  },
};
