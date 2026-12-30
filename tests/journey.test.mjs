// Routes as journeys: timetable, steepness, and keeping your place from position fixes. No browser needed.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { journey, pointAt, timetable, follower, nearest, steepness, bySteepness, clockText, minutesOf, REST } from '../js/journey.js';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/tignes-valdisere/data/guide.json', import.meta.url))), trips = [...g.routes, ...g.tour.map((d) => ({ ...d, id: d.title }))];
const M = 1 / 111319.49, step = (o, from, to, min) => ({ ...o, line: [[0, from * M], [0, to * M]], len: Math.abs(to - from), min }); // straight along a meridian at the equator, in metres

test('a point along the line, and its step', () => {
  const j = journey([step({ lift: 'a' }, 0, 1000, 10), step({ piste: 'p' }, 1000, 0, 5), step({ lift: 'a' }, 0, 1000, 10), step({ lift: 'b' }, 1000, 1500, 5)]);
  assert.ok(Math.abs(j.length - 3500) < 0.1); assert.equal(j.minutes, 30); assert.deepEqual(j.laps, [[0, 1], [2, 3]], 'two lifts in a row are one lap');
  for (const [m, i, share, y] of [[0, 0, 0, 0], [500, 0, 0.5, 500], [1250, 1, 0.25, 750], [3500, 3, 1, 1500]]) { const q = pointAt(j, m); assert.equal(q[2], i, `${m} m`); assert.ok(Math.abs(q[3] - share) < 1e-6 && Math.abs(q[1] / M - y) < 0.01, `${m} m: ${q}`); }
});
test('the clock waits for lifts to open, stops for lunch on a long day only, and says which lift is missed', () => {
  const lap = (n) => Array.from({ length: n }, () => [step({ lift: 'a' }, 0, 1000, 10), step({ piste: 'p' }, 1000, 0, 10)]).flat(), L = { a: { hours: '9:15–16:30' } };
  const short = timetable(journey(lap(2)), L, 540); assert.equal(short.laps[0].t, 555, 'opens at 9:15'); assert.ok(!short.laps.some((l) => l.lunch)); assert.ok(Math.abs(short.end - 555 - 40 * REST) < 1e-6);
  const long = timetable(journey(lap(15)), L, 540); assert.equal(long.laps.filter((l) => l.lunch).length, 1); assert.ok(long.laps.find((l) => l.lunch).t >= 735 + 45); assert.equal(long.late.size, 0);
  const late = timetable(journey(lap(15)), L, 720); assert.ok(late.late.size > 0 && [...late.late].every((i) => i % 2 === 0)); assert.equal(timetable(journey(lap(1)), {}, 540).late.size, 0, 'no hours known, no warning');
  assert.equal(clockText(542), '9:00'); assert.equal(clockText(598), '10:00'); assert.equal(minutesOf('16:30'), 990);
});
test('steepness digits, and a line cut where they change', () => {
  assert.equal(steepness([100, 90, 70, 40, 0, -50], 500), '01234'); const parts = bySteepness([[0, 0], [0, 400 * M]], '0022', 111319.49);
  assert.deepEqual(parts.map(([k]) => k), [0, 2]); assert.ok(Math.abs(parts[0][1].at(-1)[1] / M - 200) < 0.01); assert.deepEqual(parts[0][1].at(-1), parts[1][1][0]);
  for (const p of g.pistes) p.lines.forEach((l, i) => { const cut = bySteepness(l, p.steep[i], 78000); assert.deepEqual([cut[0][1][0], cut.at(-1)[1].at(-1)].flat().map((v) => v.toFixed(5)), [l[0], l.at(-1)].flat().map((v) => v.toFixed(5)), p.id); });
});

// Ski a route on paper: a fix every so many seconds, up to 15 m off, at the pace of the guide times `pace`.
const random = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function ski(r, { pace = 1, noise = 15, from = 0, seed = 7, wait = 3, every = 10 } = {}) {
  const j = journey(r.steps), f = follower(j), rnd = random(seed), out = { wrong: 0, back: 0, off: 0, n: 0, last: -1, steps: j.steps.length }; let t = 1e9, prev = -1;
  for (let i = from; i < j.S.length; i++) { const s = j.S[i], secs = s.min * 60 * pace; for (let k = 0; k < secs; k += every) {
    const queue = s.b > s.a && r.steps[i].lift && secs > 240 ? wait * 60 : 0, m = s.a + (s.b - s.a) * Math.max(0, (k - queue) / (secs - queue)), q = pointAt(j, m), a = rnd() * 6.283, d = rnd() * noise, got = f.fix({ p: [q[0] + (Math.cos(a) * d) / j.kx, q[1] + Math.sin(a) * d * M], acc: 12, t }); t += every * 1000; out.n++;
    if (got.step == null) { out.off++; continue; } if (got.step < prev) out.back++; prev = got.step; if (Math.abs(got.step - i) > 1) out.wrong++; out.last = got.step;
  } }
  return out;
}
for (const [pace, every] of [[0.7, 12], [1, 8], [1.6, 20]]) test(`following your position keeps the right step on every route and day, at ${pace} of the planned time, a fix every ${every} s`, () => {
  for (const r of trips) { const o = ski(r, { pace, every }); assert.ok(o.wrong / o.n < 0.01 && o.off / o.n < 0.01 && o.back <= r.steps.length / 4 && o.last >= o.steps - 2, `${r.id}: ${JSON.stringify(o)}`); }
});
test('a fix every second, and a phone that wakes up every four minutes, both keep the place', () => {
  const o = ski(g.routes.find((r) => r.id === 'solaise-first-turns'), { every: 1 }); assert.ok(o.wrong / o.n < 0.01 && o.last === o.steps - 1, JSON.stringify(o));
  for (const r of trips) { const s = ski(r, { every: 240 }); assert.ok(s.wrong / s.n < 0.12, `${r.id}: ${JSON.stringify(s)}`); }
});
test('starting in the middle of a route finds the place', () => {
  for (const r of trips.filter((r) => r.steps.length > 6)) { const from = r.steps.findIndex((s, i) => i > 2 && s.lift), o = ski(r, { from, every: 20 }); assert.ok(o.last >= o.steps - 2, `${r.id} from ${from}: ${JSON.stringify(o)}`); }
});
test('far from the route it says how far, and one odd fix does not move the step', () => {
  const r = g.routes.find((x) => x.id === 'one-day-val'), j = journey(r.steps), f = follower(j), at = (m) => pointAt(j, m).slice(0, 2);
  for (let m = 0, t = 0; m < 1500; m += 25, t += 6000) f.fix({ p: at(m), acc: 10, t }); const here = f.fix({ p: at(1500), acc: 10, t: 360000 }).step;
  const far = f.fix({ p: [at(1500)[0] + 0.05, at(1500)[1] + 0.05], acc: 10, t: 366000 }); assert.equal(far.step, undefined); assert.ok(far.off > 300, far.off);
  assert.notEqual(f.fix({ p: at(j.S.at(-1).a + 400), acc: 10, t: 372000 }).step, j.S.length - 1); assert.equal(f.fix({ p: at(1530), acc: 10, t: 378000 }).step, here);
  f.jump(5); const s = j.S[5]; assert.equal(f.fix({ p: at((s.a + s.b) / 2), acc: 10, t: 400000 }).step, 5, 'a step chosen by hand is the new start');
});
test('nearest point of a line', () => { const n = nearest([[0, 0], [0, 100 * M]], [30 * M, 40 * M], 111319.49); assert.ok(Math.abs(n.d - 30) < 0.01 && Math.abs(n.m - 40) < 0.01); });
