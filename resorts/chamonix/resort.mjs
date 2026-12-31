// Everything specific to Chamonix that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.

// OpenStreetMap also has the neighbours inside this box: Saint-Gervais and Megève in the west, Plaine-Joux, the Grand Massif and Sixt in
// the north-west, and the funicular at Le Châtelard over the Swiss border. Only the ski areas of the Chamonix valley belong here:
// Les Houches (with the Saint-Gervais side of Prarion), Brévent – Flégère, Les Grands Montets, Balme – Vallorcine and the village slopes.
const inValley = ({ minlon, maxlon, minlat, maxlat }) => {
  const x = (minlon + maxlon) / 2, y = (minlat + maxlat) / 2;
  return x > 6.725 && y < 46.055 && !(x < 6.82 && y > 45.91);
};
const NO_LIFT_THERE = /^Point de vue/; // from the top of Les Grands Montets, which no lift reaches until the new cable car opens
const LEAVE_OUT = new Set([
  1110838534, // the Floria drag lift, drawn a second time
  463223841, // called Verte 2000 and marked as a beginners' slope, but its lower half is about 40% steep
]);
const NOT_A_SKI_LIFT = /^(Ligne de service|Téléphérique d'Alpage|Panoramic Mont Blanc)/; // works lines, and a summer lift over the glacier

export default {
  name: 'Chamonix',
  bbox: [6.715, 45.862, 6.995, 46.057], // west, south, east, north
  season: '2026-27',
  official: { total: 143 }, // the resort's live list counts 143 slopes in these areas (44, 21, 24, 21, 27 and 6) without naming them. Its printed maps name fewer
  relief: 'ign',
  bearing: 210, // looking up at Mont Blanc. The valley is long and narrow: across it, an upright screen cuts off both ends
  links: [['montblancnaturalresort.com', 'https://www.montblancnaturalresort.com/en']],
  patrol: [['Compagnie du Mont-Blanc', '04 50 54 04 73', '+33450540473']], // montblancnaturalresort.com/en/page/security
  emergency: '112',
  villages: [['Les Houches', 6.7991, 45.8915], ['Chamonix-Mont-Blanc', 6.8700, 45.9231], ['Les Praz', 6.8866, 45.9405], ['Argentière', 6.9299, 45.9838], ['Le Tour', 6.9459, 46.0027], ['Vallorcine', 6.9325, 46.0340]],

  // ── tidying the OpenStreetMap data ──
  // Freeride lines are left out: here they are unmarked high-mountain runs over glaciers, such as the Vallée Blanche.
  skip: (w) => !w.bounds || !inValley(w.bounds) || w.tags['piste:difficulty'] === 'freeride' || w.tags['piste:type'] === 'skitour' || /^(goods|station|pylon|construction)$/.test(w.tags.aerialway ?? '') || NOT_A_SKI_LIFT.test(w.tags.name ?? '') || NO_LIFT_THERE.test(w.tags.name ?? '') || LEAVE_OUT.has(w.id),
  unlisted: /^(Blatière|Grépon|Planards|Stade de slalom|Savoy|Samaran|Le Tourchet|Chosalets|Baby aux Chosalets|Forêt aux Chosalets|La Pierre à Ric|Retour Planpraz|Bochard|Vormaine 3)$/, // drawn as thin links: practice slopes in the villages, each with a lift of its own; the last metres of Pierre à Ric; and short connectors

  trimLift: /^(TPH|TSD|TC|TK|TS) (?=\S)|^Télécabine de /, // the kind of lift is shown beside the name

  // ── lift hours. Two official sources, read on the date below:
  // - The winter timetable gives, for each area, the first ride, the last ride up and the last ride down. It covers the gondolas, Brévent, Index and Autannes.
  //   Used here are its times from 12 December to 5 February. After that every area stays open 15 to 30 minutes longer.
  // - For all other lifts the closing time is the one on the live page. That page also has opening times, but those were of one stormy day. So outside
  //   Les Houches, which was open, each lift gets the first ride of its area. ──
  hoursAsOf: '2026-12-31', status: 'https://www.montblancnaturalresort.com/en/info-live',
  hours: {
    // Les Houches
    bellevue: '8:45–16:15', prarion: '8:45–16:15', melezes: '9:00–16:20', crozat: '9:00–16:15', ecole: '9:00–16:25', kandahar: '9:00–16:30', 'maison-neuve': '9:00–16:15', 'schuss-des-dames': '9:00–16:30', 'voza-prarion': '9:00–16:30',
    'grands-bois': '9:00–16:30', 'mont-blanc': '9:00–16:30', plancerts: '9:00–16:15', 'tapis-ecole': '9:00–16:25', 'col-de-voza': '9:00–16:30',
    // Brévent and Flégère
    planpraz: '8:50–16:15', brevent: '8:50–16:00', 'altitude-2000': '8:50–16:30', parsa: '8:50–16:30', charlanon: '8:50–16:20', sources: '8:50–16:15', 'col-cornu': '8:50–16:15', 'liaison-brevent-flegere': '8:50–16:15',
    flegere: '8:50–16:30', index: '8:50–16:00', floria: '8:50–16:00', evettes: '8:50–16:20', chavanne: '8:50–16:15', trappe: '8:50–16:15',
    // Les Grands Montets
    lognan: '9:00–16:15', 'plan-joran': '9:00–16:15', bochard: '9:00–15:50', 'la-herse': '9:00–16:00', 'retour-pendant': '9:00–16:15', tabe: '9:00–16:15', marmotton: '9:00–16:00', 'petit-marmottons': '9:00–16:00',
    // Balme, Vallorcine and La Vormaine
    charamillon: '9:00–16:15', autannes: '9:00–16:00', vallorcine: '9:00–16:15', 'tete-de-balme': '9:00–16:15', aiguillette: '9:00–16:15', arve: '9:00–16:15', 'col-de-balme': '9:00–16:15', 'plan-des-reines': '9:00–16:15', posettes: '9:00–16:15',
    minivor: '9:00–16:30', 'vormaine-1': '9:00–16:30', 'vormaine-2': '9:00–16:30', 'vormaine-3': '9:00–16:30',
    // slopes in the villages
    savoy: '9:00–16:45', 'savoy-magic-carpet': '9:00–16:45', samaran: '9:00–16:45', planards: '9:00–16:30', baby: '9:00–16:30', grepon: '9:00–16:30',
  },
  hoursDown: { bellevue: '8:45–16:30', prarion: '8:45–16:30', planpraz: '8:50–16:45', brevent: '8:50–16:30', flegere: '8:50–16:45', index: '8:50–16:15', lognan: '9:00–16:45', 'plan-joran': '9:00–16:30', charamillon: '9:00–16:30', autannes: '9:00–16:15', vallorcine: '9:00–16:30' },
  lastLifts: [['Les Houches', ['bellevue', 'prarion']], ['Chamonix', ['planpraz']], ['Les Praz', ['flegere']], ['Argentière', ['lognan']], ['Le Tour', ['charamillon']], ['Vallorcine', ['vallorcine']]], // riding down

  // ── "ski it all": the areas are not joined by lifts or pistes, only by bus and train, so each day stays in one ──
  bothWays: ['liaison-brevent-flegere'],
  days: [
    { title: 'Les Houches: Bellevue & Col de Voza', start: 'bellevue', sectors: ['bellevue'] },
    { title: 'Les Houches: Prarion & Kandahar', start: 'prarion', sectors: ['prarion'] },
    { title: 'Brévent', start: 'planpraz', sectors: ['brevent'] },
    { title: 'Flégère', start: 'flegere', sectors: ['flegere'] },
    { title: 'Les Grands Montets', start: 'plan-joran', sectors: ['gmontets'] },
    { title: 'Balme & Vallorcine', start: 'charamillon', sectors: ['balme', 'vormaine'] },
  ],

  // ── wording that only fits this resort ──
  text: {
    en: { ungroomed: 'Marked as ungroomed in OpenStreetMap. The printed map does not say so, and the resort’s live page shows only what was groomed today.', extrasNote: 'An ungroomed piste in the same area, for when it is open and the snow is good.' },
    zh: { ungroomed: 'OpenStreetMap 标为不压雪。官方纸质图上没有说明，雪场的实时页面只显示当天压了哪些雪道。', extrasNote: '同一区域的不压雪雪道，适合在开放且雪况好的时候去滑。' },
  },
  advice: {
    en: [
      'Four separate ski areas lie along the valley. Only Brévent and Flégère are linked by a lift. Between the others you take the bus or the train, so choose one area for the day.',
      'The lift times here are those of the winter timetable until 5 February. High lifts often open later than the first gondola, and after a snowfall much later: on 31 December 2026 the resort’s live page gave 10:45 for Index, not 8:50.',
      'No lift has gone to the top of Les Grands Montets since a fire in 2018. The highest lift there now is the Bochard gondola.',
      'Beyond the marked pistes this is high mountain with glaciers and crevasses. Leave the pistes only with a guide, or if you know glaciers yourself.',
    ],
    zh: [
      '山谷里有四个互不相连的雪区，只有 Brévent 和 Flégère 之间有缆车。其他雪区之间要坐公交车或火车，所以一天选一个雪区就好。',
      '这里的缆车时间取自 2 月 5 日前的冬季时刻表。高处的缆车常常比第一段缆车晚开，下雪后会晚很多：2026 年 12 月 31 日，雪场实时页面上 Index 的开放时间是 10:45，而不是 8:50。',
      '2018 年火灾之后，一直没有缆车通到 Les Grands Montets 的山顶。那里现在最高的缆车是 Bochard 厢式缆车。',
      '有标识的雪道之外是有冰川和冰裂缝的高山。只有跟着向导，或者自己熟悉冰川，才可以离开雪道。',
    ],
  },
  credits: {
    en: 'Lift times and the rescue number: Compagnie du Mont-Blanc. Route advice also draws on the piste guides of SeeChamonix, Chamonix.net and The Telegraph.',
    zh: '缆车时间和救援电话来自 Compagnie du Mont-Blanc。路线建议还参考了 SeeChamonix、Chamonix.net 和 The Telegraph 的雪道指南。',
  },
};
