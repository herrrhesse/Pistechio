// What only holds for KitzSki: the numbers on its official map, where one name often covers several runs, and its ski routes.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/kitzski/data/guide.json', import.meta.url))), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), number = (p) => /^\d+[a-z]?(?= )/.exec(p.name)?.[0];
const numbers = (f) => g.pistes.filter((p) => number(p) && f(p)).map(number).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).join(' ');

test('every numbered run of the official map, in its colour', () => {
  const groomed = (c) => numbers((p) => !p.ungroomed && p.grade === c);
  assert.equal(groomed('blue'), '2a 3 15 16 16a 18 20 21 25 25b 26 26a 27 27a 28 28a 29 29a 30 31 36 37 50 64 64a 66 67 70b 71b 72 72b 72c 73 73a 76');
  assert.equal(groomed('red'), '1 4 12 13 14 19 21 22 24 25a 27b 32 32a 40 41 60 61 62 65 67a 68 68a 70 70a 71 71a 72a 74 74a 75 77');
  assert.equal(groomed('black'), '2 4a 11 11a 16b 17 21a 21b 23 27c 38 38a 42 43 55 63 75a'); assert.equal(groomed('green'), '');
  assert.equal(numbers((p) => p.ungroomed), '5 6 21 33 34 35 39 51 52 56 62a 69 70c 75b 90', 'ski routes');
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
test('no copy of the official map', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/kitzski/maps', import.meta.url)), false); });
