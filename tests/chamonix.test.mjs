// What only holds for Chamonix: four separate areas checked against the Compagnie du Mont-Blanc maps, runs that share a name across areas, and six days.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText, hoursOf } from '../js/journey.js';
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
  for (const l of g.lifts) assert.doesNotMatch(l.name, /^(TPH|TSD|TC|TK|TS|Télécabine) /, 'the kind of lift is shown beside its name');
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
test('names as printed, and runs that fork are as long as the whole run', () => { assert.equal(P['les-creches'].name, 'Les Crèches'); assert.ok(P.arve.len > 1200 && P.arve.bottom < 1870, `Arve: ${P.arve.len} m down to ${P.arve.bottom}`); });
test('twelve routes and eight descents, every one possible between the first and the last lift', () => {
  assert.equal(g.routes.length, 12); assert.equal(g.must.length, 8); assert.deepEqual(g.routes.filter((r) => r.pick).map((r) => r.id), ['balcony', 'les-grands-montets', 'balme', 'kandahar']);
  for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 16.5 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
  for (const r of g.routes) { const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`); assert.ok(l.hours, l.id); for (const s of r.steps) if (s.lift) assert.ok(L[s.lift].hours, `${r.id}: ${s.lift} has no hours`); }
});
test('the winter timetable: last ride up, last ride down, and the number of the rescue service', () => {
  const both = (id) => [hoursOf(L[id])[1], hoursOf(L[id], true)[1]].map(clockText); assert.deepEqual(both('planpraz'), ['16:15', '16:45']); assert.deepEqual(both('flegere'), ['16:30', '16:45']); assert.deepEqual(both('lognan'), ['16:15', '16:45']); assert.deepEqual(both('charamillon'), ['16:15', '16:30']); assert.deepEqual(both('bellevue'), ['16:15', '16:30']);
  assert.deepEqual(g.resort.patrol.map((p) => p[2]), ['+33450540473']); assert.equal(g.resort.lastLifts.length, 6);
});
test('no copy of the official maps', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/chamonix/maps', import.meta.url)), false); });
