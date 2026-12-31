// What only holds for Chamonix: four separate areas checked against the Compagnie du Mont-Blanc maps, runs that share a name across areas, and six days.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/chamonix/data/guide.json', import.meta.url))), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), L = Object.fromEntries(g.lifts.map((l) => [l.id, l]));

test('every mapped run of the four official maps, in its colour', () => {
  const groomed = (c) => g.pistes.filter((p) => !p.ungroomed && p.grade === c).length;
  assert.deepEqual(['green', 'blue', 'red', 'black'].map(groomed), [9, 35, 43, 16]);
  assert.deepEqual(g.pistes.filter((p) => p.ungroomed).map((p) => p.id), ['pylones-grands-montets']);
  assert.ok(g.pistes.every((p) => p.official));
  assert.deepEqual(g.meta.unmapped.map((p) => p.name).sort(), ['Les Écuries', 'Mini Vormaine', 'Mont Blanc', 'Prarion', 'Stade Géant']);
  // colours where the official maps disagree with OpenStreetMap
  assert.equal(P.stade.grade, 'red'); assert.equal(P['les-alpages'].grade, 'red'); assert.equal(P.bechat.grade, 'blue');
  assert.equal(P['mur-des-epines-inferieur'].grade, 'red'); assert.equal(P['croix-de-lognan'].grade, 'green');
});
test('runs that share a name across areas stay apart and keep their own colours', () => {
  assert.deepEqual([P['blanchots-brevent'].sector, P['blanchots-brevent'].grade], ['brevent', 'blue']);
  assert.deepEqual([P['blanchots-grands-montets'].sector, P['blanchots-grands-montets'].grade], ['gmontets', 'black']);
  assert.deepEqual([P['chamois-les-houches'].sector, P['chamois-les-houches'].grade], ['prarion', 'blue']);
  assert.deepEqual([P['chamois-grands-montets'].sector, P['chamois-grands-montets'].grade], ['gmontets', 'black']);
  assert.deepEqual([P['pylones-flegere'].sector, P['pylones-flegere'].grade], ['flegere', 'red']);
  assert.deepEqual([P['pylones-grands-montets'].sector, P['pylones-grands-montets'].grade], ['gmontets', 'black']);
});
test('nothing from neighbouring valleys, glacier freeride or unreached summit runs slipped in', () => {
  assert.deepEqual(g.freeride, []);
  for (const x of [...g.pistes, ...g.lifts]) assert.doesNotMatch(x.name, /Point de vue|Vallée Blanche|Megève|Saint-Gervais|Plaine-Joux|Flaine|Châtelard/i);
  const near = (v, want) => assert.ok(Math.abs(v - want) <= 25, `${v} vs ${want}`);
  near(L.bochard.top, 2765); near(L.index.top, 2385); near(L.bellevue.top, 1800); near(L.charamillon.top, 1850); near(L.flegere.top, 1894);
});
test('six days ski every groomed run once', () => {
  assert.equal(g.tour.length, 6); assert.deepEqual(g.unlinked, []);
  assert.deepEqual(g.tour.flatMap((d) => d.stops.map((s) => s.piste)).sort(), g.pistes.filter((p) => !p.ungroomed).map((p) => p.id).sort());
  assert.deepEqual(g.tour.flatMap((d) => d.optional), ['pylones-grands-montets']);
  for (const d of g.tour) { assert.ok(d.minutes < 390, `${d.title}: ${d.minutes} min`); for (const s of d.steps) assert.ok(!P[s.piste]?.ungroomed, `${d.title} relies on ${s.piste}`); }
});
test('no copy of the official maps', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/chamonix/maps', import.meta.url)), false); });
