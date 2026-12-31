// Everything specific to Chamonix that is not a piste (catalogue.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required. To do: routes.mjs, zh.mjs and lift hours.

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
  relief: 'ign',
  bearing: 210, // looking up at Mont Blanc. The valley is long and narrow: across it, an upright screen cuts off both ends
  links: [['montblancnaturalresort.com', 'https://www.montblancnaturalresort.com/en']],
  emergency: '112',
  villages: [['Les Houches', 6.7991, 45.8915], ['Chamonix-Mont-Blanc', 6.8700, 45.9231], ['Les Praz', 6.8866, 45.9405], ['Argentière', 6.9299, 45.9838], ['Le Tour', 6.9459, 46.0027], ['Vallorcine', 6.9325, 46.0340]],

  // ── tidying the OpenStreetMap data ──
  // Freeride lines are left out: here they are unmarked high-mountain runs over glaciers, such as the Vallée Blanche.
  skip: (w) => !w.bounds || !inValley(w.bounds) || w.tags['piste:difficulty'] === 'freeride' || w.tags['piste:type'] === 'skitour' || /^(goods|station|pylon|construction)$/.test(w.tags.aerialway ?? '') || NOT_A_SKI_LIFT.test(w.tags.name ?? '') || NO_LIFT_THERE.test(w.tags.name ?? '') || LEAVE_OUT.has(w.id),
  unlisted: /^(Blatière|Grépon|Planards|Stade de slalom|Savoy|Samaran|Le Tourchet|Chosalets|Baby aux Chosalets|Forêt aux Chosalets|La Pierre à Ric|Retour Planpraz|Bochard|Vormaine 3)$/, // drawn as thin links: practice slopes in the villages, each with a lift of its own; the last metres of Pierre à Ric; and short connectors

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
};
