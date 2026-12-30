// What only holds for Tignes – Val d'Isère: the numbers printed on its official map.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText } from '../js/journey.js';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/tignes-valdisere/data/guide.json', import.meta.url))), L = Object.fromEntries(g.lifts.map((l) => [l.id, l])), official = g.pistes.filter((p) => p.official);

test('every red and black on the official map is here', () => { for (const c of ['red', 'black']) assert.equal(official.filter((p) => p.grade === c).length, g.meta.official[c]); assert.equal(official.length, 145); assert.equal(g.lifts.length, 77); });
test('altitudes agree with the ones printed on the official map', () => {
  const near = (v, want) => assert.ok(Math.abs(v - want) <= 25, `${v} vs ${want}`);
  near(L['grande-motte'].top, 3456); near(L.solaise.top, 2560); near(L.brevieres.bottom, 1550); near(L['aiguille-percee'].top, 2748); near(L.toviere.top, 2704);
});
test('eighteen routes and six days that ski every groomed piste', () => {
  assert.equal(g.routes.length, 18); assert.equal(g.tour.length, 6); assert.deepEqual(g.unlinked, []); for (const d of g.tour) assert.ok(d.minutes < 390, d.title);
  assert.equal(g.tour.flatMap((d) => d.stops).length, 130); assert.equal(g.tour.flatMap((d) => d.optional).length, 15);
});
test('the start named on a route is its first lift', () => { for (const r of g.routes) { const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`); } });
test('two one-day routes to start with, one from each side, and 14 must-ski descents', () => {
  assert.deepEqual(g.routes.filter((r) => r.pick).map((r) => g.sectors[g.pistes.find((p) => p.id === r.steps.find((s) => s.piste && !s.via).piste).sector].side).sort(), ['Tignes', "Val d'Isère"]); assert.equal(g.must.length, 14);
  for (const r of g.routes.filter((r) => r.pick)) for (const id of ['orange', 'ok', 'glacier-grande-motte']) assert.ok(r.steps.some((s) => s.piste === id), `${r.id}: ${id}`);
});
test('every route and day can be done between the first and the last lift, and the way home has closing times', () => {
  for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 17 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
  assert.ok(g.lifts.filter((l) => l.hours).length >= 60); assert.match(g.resort.hoursAsOf, /^20\d\d-\d\d-\d\d$/); for (const [to, ids] of g.resort.lastLifts) for (const id of ids) assert.ok(L[id].hours, `${to} ${id}`);
});
test('patrol numbers and the official map are there', () => { assert.deepEqual(g.resort.patrol.map((p) => p[2]), ['+33479063200', '+33479060210']); assert.equal(g.resort.emergency, '112'); assert.match(g.resort.map.pdf, /^https:\/\/www\.valdisere\.com\/.*\.pdf$/, 'on the site that allows links'); });
test('on the paper map, pistes run through their own printed names, not their neighbours', { skip: !g.resort.map?.lines }, () => {
  const d = JSON.parse(fs.readFileSync(new URL('../resorts/tignes-valdisere/' + g.resort.map.lines, import.meta.url))); // names and their places, read off the picture by eye
  const names = { orange: [2569, 1284], ok: [2703, 1287], diebold: [2733, 1153], criterium: [2561, 1345], 'la-verte': [2330, 847], 'piste-g': [2710, 1323], fresse: [2755, 1003], mangard: [202, 1157], 'germain-mattis': [643, 1329], vallon: [557, 998], arollay: [690, 910], epilobe: [4203, 1246], oeillet: [4142, 1086], bleuets: [4185, 1218] };
  const off = (id, [x, y]) => Math.min(...d.pistes[id].ink.map((l) => { let b = Infinity; for (let i = 2; i < l.length; i += 2) { const ax = l[i - 2], ay = l[i - 1], dx = l[i] - ax, dy = l[i + 1] - ay, k = dx * dx + dy * dy, f = k ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / k)) : 0; b = Math.min(b, Math.hypot(ax + dx * f - x, ay + dy * f - y)); } return b; }));
  for (const [id, at] of Object.entries(names)) assert.ok(off(id, at) < 14, `${id} is ${Math.round(off(id, at))} px from its name`);
  const top = d.lifts['grande-motte']; assert.ok(Math.hypot(top.at(-3) - 3031, top.at(-2) - 419) < 10);
});
