// What only holds for KitzSki: the numbers on its official map, where one name often covers several runs, and its ski routes.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText, hoursOf } from '../js/journey.js';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/kitzski/data/guide.json', import.meta.url))), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), L = Object.fromEntries(g.lifts.map((l) => [l.id, l])), number = (p) => /^\d+[a-z]?(?= )/.exec(p.name)?.[0];
const numbers = (f) => g.pistes.filter((p) => number(p) && f(p)).map(number).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).join(' ');

test('every numbered run of the official map, in its colour', () => {
  const groomed = (c) => numbers((p) => !p.ungroomed && p.grade === c);
  assert.equal(groomed('blue'), '2a 3 15 16 16a 18 20 21 25 25b 26 26a 27 27a 28 28a 29 29a 30 31 36 37 50 64 64a 66 67 70b 71b 72 72b 72c 73 73a 76');
  assert.equal(groomed('red'), '1 4 12 13 14 19 21 22 24 25a 27b 32 32a 40 41 60 61 62 65 67a 68 68a 70 70a 71 71a 72a 74 74a 75 77');
  assert.equal(groomed('black'), '2 4a 11 11a 16b 17 21a 21b 23 27c 38 38a 42 43 55 63 75a'); assert.equal(groomed('green'), '');
  assert.equal(numbers((p) => p.ungroomed), '5 6 21 33 34 35 39 51 52 56 62a 69 70c 75 90', 'ski routes');
  assert.deepEqual(g.pistes.filter((p) => !number(p)).map((p) => p.id).sort(), ['trattalmmulde', 'verbindung-hausleiten', 'verbindung-rasmusleiten', 'verbindung-resterhohe']);
  assert.ok(g.pistes.every((p) => p.official)); assert.deepEqual(g.meta.unmapped, []);
});
test('runs that share a name but not a number are apart: 16 Streiteck starts at Pengelstein, 16a at the Steinbergkogel', () => {
  const lift = (id) => g.lifts.find((l) => l.id === id), far = (a, b) => Math.hypot((a[0] - b[0]) * 75349, (a[1] - b[1]) * 111319), nearest = (p, at) => Math.min(...p.lines.flat().map((q) => far(q, at)));
  const top = lift('steinbergkogel').line.at(-1), a = P['16-streiteck'], b = P['16a-streiteck']; assert.ok(nearest(b, top) < 50 && nearest(a, top) > 300); assert.ok(a.len > 2800 && b.len < 1000);
});
test('eight days ski every groomed run once', () => {
  assert.equal(g.tour.length, 8); assert.deepEqual(g.unlinked, []); assert.deepEqual(g.tour.flatMap((d) => d.stops.map((s) => s.piste)).sort(), g.pistes.filter((p) => !p.ungroomed).map((p) => p.id).sort());
  assert.deepEqual(g.tour.flatMap((d) => d.optional).sort(), g.pistes.filter((p) => p.ungroomed).map((p) => p.id).sort(), 'ski routes are extras');
  for (const d of g.tour) for (const s of d.steps) assert.ok(!P[s.piste]?.ungroomed, `${d.title} relies on ${s.piste}`);
});
test('68 and 32 fork halfway: their length and heights are those of the whole run', () => { for (const [id, len, bottom] of [['68-trattenbach', 2200, 1530], ['32-hieslegg', 1900, 1480]]) assert.ok(P[id].len > len && P[id].bottom < bottom, `${id}: ${P[id].len} m down to ${P[id].bottom}`); });
test('eleven routes and eight descents, every one possible between the first and the last lift', () => {
  assert.equal(g.routes.length, 11); assert.equal(g.must.length, 8); assert.deepEqual(g.routes.filter((r) => r.pick).map((r) => r.id), ['grand-tour', 'streif', 'resterhohe']);
  for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 16.5 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
  for (const r of g.routes) { const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`); assert.ok(l.hours, l.id); for (const s of r.steps) if (s.lift) assert.ok(L[s.lift].hours, `${r.id}: ${s.lift} has no hours`); }
  assert.equal(g.lifts.filter((l) => !l.hours).length, 4, 'only magic carpets without a name'); assert.ok(g.lifts.filter((l) => !l.hours).every((l) => l.name === 'Magic carpet'));
});
test('a route or descent that skis a ski route says so, and the others stay off them', () => {
  for (const [r, z] of [...g.routes.map((r) => [r, g.i18n.zh.routes[r.id]]), ...g.must.map((m) => [m, g.i18n.zh.must[m.id]])]) { const wild = (r.steps?.map((s) => s.piste) ?? r.pistes).filter((id) => P[id]?.ungroomed), says = (w) => [w.pitch, w.why, ...(w.tips ?? [])].join(' '); assert.equal(wild.length > 0, /not groomed or patrolled/.test(says(r)), r.id); assert.equal(wild.length > 0, /不压雪、不巡逻/.test(says(z)), r.id); }
});
test('the way back from the far end: Trattenbach closes before the 3S Bahn', () => { assert.deepEqual(['trattenbach', '3s-bahn'].map((id) => clockText(hoursOf(L[id], true)[1])), ['15:30', '15:45']); assert.deepEqual(g.resort.patrol, [[{ en: 'Mountain rescue', zh: '山地救援' }, '140', '140']]); });
test('no unofficial off-piste line is shown', () => assert.deepEqual(g.freeride, []));
test('no copy of the official map', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/kitzski/maps', import.meta.url)), false); });
