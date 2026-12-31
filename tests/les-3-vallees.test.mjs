// What only holds for Les 3 Vallées: four valleys on one map, names that exist in several of them, and routes that cross the ridges.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText, hoursOf } from '../js/journey.js';
const read = (id) => JSON.parse(fs.readFileSync(new URL(`../resorts/${id}/data/guide.json`, import.meta.url)));
const g = read('les-3-vallees'), V = read('val-thorens'), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), L = Object.fromEntries(g.lifts.map((l) => [l.id, l]));
const middle = (line) => { const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };

test('every piste of the official lists that has a line, in its official colour', () => {
  assert.deepEqual(['green', 'blue', 'red', 'black'].map((c) => g.pistes.filter((p) => p.grade === c).length), [40, 135, 106, 36]);
  assert.ok(g.pistes.every((p) => p.official)); assert.deepEqual(g.meta.unmapped.map((p) => p.name).sort(), ['Espace Débutant', 'Liberty Ride Masse', 'Sapins', 'Stade Chloé Trespeuch']);
  // colours where the official list disagrees with OpenStreetMap or with older guides
  for (const [id, c] of [['jerusalem', 'blue'], ['creux', 'blue'], ['l-eclipse', 'black'], ['roc-de-fer', 'blue'], ['loze', 'red'], ['blanchot-meribel', 'green'], ['ours', 'blue'], ['chapelets', 'red'], ['la-violette', 'green']]) assert.equal(P[id].grade, c, id);
  const { rest, ...count } = g.meta.official; assert.ok(rest.en && rest.zh); assert.deepEqual(count, { total: 362, green: 58, blue: 142, red: 124, black: 38, lifts: 158 });
});
test('a name that exists in several valleys is a piste in each, on the right side of the ridge', () => {
  const pairs = { chamois: ['meribel', 'val-thorens'], eterlou: ['meribel', 'val-thorens'], rhodos: ['meribel', 'val-thorens'], blanchot: ['meribel', 'val-thorens'], tetras: ['meribel', 'val-thorens'], niverolle: ['meribel', 'val-thorens'], arolles: ['courchevel', 'val-thorens'], gentianes: ['courchevel', 'orelle'], coqs: ['courchevel', 'meribel'], bosses: ['courchevel', 'meribel'] };
  for (const [name, where] of Object.entries(pairs)) for (const w of where) { const p = P[`${name}-${w}`]; assert.ok(p, `${name}-${w}`); const [x, y] = middle(p.lines.flat()); if (/thorens|orelle/.test(w)) assert.ok(y < 45.32, p.id); else { assert.ok(y > 45.34, p.id); assert.ok(w === 'courchevel' ? x > 6.6 : x < 6.612, `${p.id} at ${x}`); assert.equal(g.sectors[p.sector].side.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), w); } }
  for (const [a, b] of [['altiport', 'altiport-drag-lift'], ['granges', 'granges-drag-lift'], ['doron', 'doron-magic-carpet'], ['stade', 'stade-drag-lift']]) assert.ok(L[a] && L[b], `${a}: one lift in each valley`);
});
test('Val Thorens and Orelle are the same here as on their own map', () => {
  const here = new Map(g.pistes.filter((p) => ['peclet', 'village', 'chambre', 'thorens', 'fond', 'caron', 'orelle'].includes(p.sector)).map((p) => [p.name.replace(/ \((Val Thorens|Orelle)\)$/, ''), p]));
  for (const p of V.pistes.filter((q) => q.official)) { const q = here.get(p.name === 'Cumin' ? 'Boulevard Cumin' : p.name); assert.ok(q, p.name); assert.equal(q.grade, p.grade, p.name); if (!/Cumin|Échauds/.test(p.name)) assert.ok(Math.abs(q.len - p.len) < 60, `${p.name}: ${p.len} and ${q.len} m`); }
  for (const l of V.lifts) { assert.equal(L[l.id]?.name, l.name, l.id); assert.equal(L[l.id].hours, l.hours, l.id); }
});
test('every lift that takes skiers has its opening hours', () => {
  assert.equal(g.lifts.length, 147); assert.deepEqual(g.lifts.filter((l) => !l.hours).map((l) => l.id), []);
  for (const l of g.lifts) assert.doesNotMatch(l.name, /^(TKD|TSD|TC|TK|TS|Télécabine|Télésiège|Téléski) /, 'the kind of lift is shown beside its name');
});
test('nineteen days ski every groomed piste once, none longer than a day', () => {
  assert.equal(g.tour.length, 19); assert.deepEqual(g.unlinked, []);
  assert.deepEqual(g.tour.flatMap((d) => d.stops.map((s) => s.piste)).sort(), g.pistes.filter((p) => !p.ungroomed).map((p) => p.id).sort());
  for (const d of g.tour) { assert.ok(d.minutes < 360, `${d.title}: ${d.minutes} min`); for (const s of d.steps) assert.ok(!P[s.piste]?.ungroomed, `${d.title} relies on ${s.piste}`); }
});
test('27 routes and 18 descents, every one possible between the first and the last lift', () => {
  assert.equal(g.routes.length, 27); assert.equal(g.must.length, 18);
  assert.deepEqual(g.routes.filter((r) => r.pick).map((r) => r.base), ['Val Thorens', 'Courchevel', 'Méribel', 'Les Menuires', 'Saint-Martin', 'Orelle'], 'one from each village');
  for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 16.75 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
  for (const r of g.routes) { const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`); }
});
test('the grand tours really cross the ridges, and end where they began', () => {
  const side = (p) => (p[1] < 45.32 && p[0] > 6.545 ? 'thorens' : p[0] > 6.612 ? 'courchevel' : p[0] < 6.552 ? 'menuires' : 'meribel');
  const m = ([a, b], [c, d]) => Math.hypot((a - c) * 78300, (b - d) * 111319);
  for (const [id, ...want] of [['val-thorens-courchevel', 'thorens', 'meribel', 'courchevel'], ['courchevel-val-thorens', 'thorens', 'meribel', 'courchevel'], ['meribel-three-valleys', 'thorens', 'meribel', 'courchevel'], ['menuires-courchevel', 'menuires', 'meribel', 'courchevel'], ['four-valleys', 'thorens', 'menuires', 'meribel', 'courchevel']]) {
    const r = g.routes.find((q) => q.id === id), seen = new Set(r.steps.flatMap((s) => s.line).map(side)); for (const w of want) assert.ok(seen.has(w), `${id} reaches ${w}`);
    const away = m(r.steps[0].line[0], r.steps.at(-1).line.at(-1)); assert.ok(away < 900, `${id} ends ${Math.round(away)} m from its start`);
  }
  assert.ok(g.routes.find((r) => r.id === 'saint-martin-val-thorens').steps.every((s) => !s.piste || ['green', 'blue'].includes(P[s.piste].grade)), 'no red on the way from Saint-Martin');
});
test('the times in the advice are the times of the lifts', () => {
  const last = (id) => clockText(hoursOf(L[id])[1]), said = (id, time) => { const r = g.routes.find((q) => q.id === id); assert.ok(r.tips.join(' ').includes(time), `${id}: ${time}`); };
  for (const [route, lift, time] of [['val-thorens-courchevel', 'cote-brune', '16:15'], ['courchevel-val-thorens', 'pas-du-lac-1', '16:20'], ['meribel-three-valleys', '3-vallees-chair', '16:30'], ['menuires-courchevel', 'saulire', '16:30'], ['menuires-courchevel', 'roc-de-tougne', '16:30'], ['saint-martin-val-thorens', 'roc-2', '16:25'], ['four-valleys', 'grand-fond', '16:00'], ['four-valleys', 'rosael', '16:10'], ['mont-vallon', 'mont-vallon', '16:05'], ['la-masse', 'pointe-de-la-masse', '16:05'], ['saulire-west', 'golf', '16:30'], ['meribel-greens', 'rhodos-1', '16:50'], ['caron-to-menuires', 'mont-de-la-chambre', '16:25']]) { assert.equal(last(lift), time, lift); said(route, time); }
  assert.equal(g.resort.lastLifts.length, 15); assert.deepEqual(g.resort.patrol.map((p) => p[2]), ['+33479089900', '+33479086998', '+33479008860', '+33479006447', '+33479000180', '+33479568801']);
});
test('no copy of the official maps', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/les-3-vallees/maps', import.meta.url)), false); });
