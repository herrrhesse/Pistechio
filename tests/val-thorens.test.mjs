// What only holds for Val Thorens – Orelle: the numbers printed on its official map, and its own way home.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText, hoursOf } from '../js/journey.js';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/val-thorens/data/guide.json', import.meta.url))), L = Object.fromEntries(g.lifts.map((l) => [l.id, l])), official = g.pistes.filter((p) => p.official);

test('the pistes on the official map are here, apart from two beginner and event strips', () => {
  const count = (c) => official.filter((p) => p.grade === c).length; assert.deepEqual(['green', 'blue', 'red', 'black'].map(count), [11, 34, 26, 8]); assert.deepEqual(g.meta.unmapped.map((p) => p.name), ['Espace Débutant', 'Stade Chloé Trespeuch']); assert.equal(g.lifts.length, 30);
});
test('nothing of Les Menuires or Méribel slipped in', () => { for (const x of [...g.pistes, ...g.lifts]) assert.doesNotMatch(x.name, /Bruyères|Mont de la Chambre|4 Vents|Bouquet|Lance|Masse|Tougnète/); });
test('altitudes agree with the ones printed on the official map', () => {
  const near = (id, end, want) => assert.ok(Math.abs(L[id][end] - want) <= 30, `${id} ${end}: ${L[id][end]} vs ${want}`);
  near('cime-caron', 'top', 3200); near('thorens', 'top', 3002); near('grand-fond', 'top', 3000); near('bouchet', 'top', 3230); near('boismint', 'top', 2640); near('orelle', 'top', 2350); near('orelle', 'bottom', 900); near('3-vallees-chair', 'top', 2850);
});
test('twelve routes and four days that ski every groomed piste', () => {
  assert.equal(g.routes.length, 12); assert.equal(g.must.length, 8); assert.equal(g.tour.length, 4); assert.deepEqual(g.unlinked, []); for (const d of g.tour) assert.ok(d.minutes < 390, d.title);
  assert.equal(g.tour.flatMap((d) => d.stops).length, 76); assert.equal(g.tour.flatMap((d) => d.optional).length, 3);
});
test('the start named on a route is its first lift, and the two one-day routes start on different sides', () => {
  for (const r of g.routes) { const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`); } assert.deepEqual(g.routes.filter((r) => r.pick).map((r) => r.base).sort(), ['Orelle', 'Val Thorens']);
});
test('every route and day can be done between the first and the last lift', () => {
  assert.ok(g.lifts.every((l) => l.hours), 'every lift has hours'); for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 17 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
});
test('routes from Orelle end in Orelle, and the last lift home from Val Thorens is Grand Fond', () => {
  for (const r of g.routes.filter((r) => r.base === 'Orelle')) assert.equal(r.steps.at(-1).lift, 'orelle', r.id);
  assert.deepEqual(g.resort.lastLifts[0], ['Orelle', ['grand-fond']]); assert.equal(hoursOf(L['grand-fond'])[1], 16 * 60); for (const [to, ids] of g.resort.lastLifts) for (const id of ids) assert.ok(L[id].hours, `${to} ${id}`);
});
test('no copy of the official map: its owner does not allow it', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/val-thorens/maps', import.meta.url)), false); });
