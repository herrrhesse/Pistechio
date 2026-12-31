// What only holds for the Stubai Glacier: the numbers printed on its official map, its ski routes, and the ride down.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TEXT } from '../js/i18n.js'; import { journey, timetable, minutesOf, clockText, hoursOf } from '../js/journey.js';
const g = JSON.parse(fs.readFileSync(new URL('../resorts/stubaier-gletscher/data/guide.json', import.meta.url))), L = Object.fromEntries(g.lifts.map((l) => [l.id, l])), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), number = (p) => +p.name.split(' ')[0];

test('all 36 runs of the official map, in its colours: 17 blue, 11 red, 1 black, and 7 ski routes', () => {
  const count = (c) => g.pistes.filter((p) => !p.ungroomed && p.grade === c).length; assert.deepEqual(['green', 'blue', 'red', 'black'].map(count), [0, 17, 11, 1]); assert.ok(g.pistes.every((p) => p.official)); assert.deepEqual(g.meta.unmapped, []);
  assert.deepEqual(g.pistes.map(number).sort((a, b) => a - b), [...Array.from({ length: 29 }, (_, i) => i + 1), ...Array.from({ length: 7 }, (_, i) => i + 34)]);
  assert.deepEqual(g.pistes.filter((p) => p.ungroomed).map(number).sort((a, b) => a - b), [34, 35, 36, 37, 38, 39, 40]); assert.equal(P['34-fernau'].grade, 'black');
});
test('heights of the lifts agree with the ones the resort gives', () => { // [bottom, top] from its list of lifts
  const official = { '3s-eisgrat-i': [1695, 2293], '3s-eisgrat-ii': [2293, 2888], 'gamsgarten-i': [1749, 2295], 'gamsgarten-ii': [2295, 2631], schaufeljoch: [2887, 3170], rotadl: [2623, 3015], eisjoch: [2626, 3105], fernau: [2580, 3064], murmele: [2607, 2672], daunjoch: [2635, 3000], pfaffengrat: [2919, 3060], wildspitz: [3041, 3212], 'fernau-sl': [2300, 2600], gaiskarferner: [2927, 3166], windachferner: [3054, 3143], 'daunferner-ii': [2857, 3203] };
  for (const [id, [a, b]] of Object.entries(official)) assert.ok(Math.abs(L[id].bottom - a) <= 30 && Math.abs(L[id].top - b) <= 30, `${id}: ${L[id].bottom} to ${L[id].top}, not ${a} to ${b}`); assert.equal(g.lifts.length, 22);
});
test('no unofficial run is shown: off the marked slopes this is a glacier with crevasses', () => { assert.deepEqual(g.freeride, []); for (const p of g.pistes) assert.doesNotMatch(p.name, /Gaches|Ötztal|Gamsgartenschuss/); });
test('eight routes and two days that ski every groomed piste', () => {
  assert.equal(g.routes.length, 8); assert.equal(g.must.length, 6); assert.equal(g.tour.length, 2); assert.deepEqual(g.unlinked, []); assert.equal(g.tour.flatMap((d) => d.stops).length, 29); assert.equal(g.tour.flatMap((d) => d.optional).length, 7);
});
test('every route ends in the valley or rides down to it, and one that skis a ski route says so', () => {
  for (const r of g.routes) {
    const end = r.steps.at(-1); assert.ok(end.lift ? end.down && end.to < 1760 : end.piste === '28-skiweg-mutterberg', r.id); const l = L[r.steps[0].lift]; assert.equal(TEXT.en.startAt(l.name, l.kind), `Start at the ${r.start}`);
    if (r.steps.some((s) => P[s.piste]?.ungroomed)) for (const w of [r, g.i18n.zh.routes[r.id]]) assert.match([w.pitch, ...w.tips].join(' '), /not groomed or patrolled|不压雪、不巡逻/, r.id);
  }
});
test('every route and day can be done between the first and the last lift', () => {
  assert.ok(g.lifts.every((l) => l.hours), 'every lift has hours'); for (const r of [...g.routes, ...g.tour]) { const t = timetable(journey(r.steps), L, minutesOf(r.at ?? '9:00')); assert.equal(t.late.size, 0, `${r.id ?? r.title}: ${[...t.late].map((i) => r.steps[i].lift)}`); assert.ok(t.end < 16 * 60, `${r.id ?? r.title} ends ${clockText(t.end)}`); }
  for (const l of g.lifts.filter((l) => l.hoursDown)) assert.deepEqual([hoursOf(l)[1], hoursOf(l, true)[1]], [15 * 60 + 45, 16 * 60 + 15], 'up, down'); assert.deepEqual(g.lifts.filter((l) => l.hoursDown).map((l) => l.id).sort(), ['3s-eisgrat-i', '3s-eisgrat-ii', 'gamsgarten-i', 'gamsgarten-ii']);
  assert.equal(hoursOf(L.rotadl, true)[1], 16 * 60, 'without hours of its own for the ride down, those of the lift count');
});
test('no copy of the official map: its owner does not allow it', () => { assert.equal(g.resort.map, undefined); assert.equal(fs.existsSync(new URL('../resorts/stubaier-gletscher/maps', import.meta.url)), false); });
