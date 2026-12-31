// What must be true of any resort's built data, whatever the mountain.
import test from 'node:test'; import assert from 'node:assert/strict';
import { TEXT } from '../../js/i18n.js';
const order = ['green', 'blue', 'red', 'black'], digits = (s) => (s.match(/\d[\d,.:]*\d|\d/g) ?? []).sort();

export function checkResort(id, read, exists) {
  const g = read('data/guide.json'), P = Object.fromEntries(g.pistes.map((p) => [p.id, p])), L = Object.fromEntries(g.lifts.map((l) => [l.id, l])), official = g.pistes.filter((p) => p.official);
  const KX = 111319 * Math.cos((g.resort.bounds[0][1] * Math.PI) / 180), m = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * 111319);
  const check = (name, fn) => test(`${id}: ${name}`, fn);

  check('ids are unique and safe in links', () => { assert.equal(Object.keys(P).length, g.pistes.length); assert.equal(Object.keys(L).length, g.lifts.length); for (const k of [...Object.keys(P), ...Object.keys(L)]) assert.match(k, /^[a-z0-9-]+$/); });
  check('pistes go down, lifts go up, and numbers are plausible', () => {
    for (const p of g.pistes) { assert.ok(p.top > p.bottom, p.id); assert.ok(p.len > 60 && p.len < 25000, p.id); assert.ok(p.max >= p.avg && p.max < 130, `${p.id} ${p.max}`); assert.ok(order.includes(p.grade) && g.sectors[p.sector], p.id); assert.ok(p.profile.every(([, z]) => Number.isFinite(z)), p.id); }
    for (const l of g.lifts) assert.ok(l.top >= l.bottom && l.minutes < 40 && TEXT.en.lift[l.kind] && TEXT.zh.lift[l.kind], l.id);
  });
  check('routes are continuous on the ground and no harder than their label', () => {
    for (const r of g.routes) r.steps.forEach((s, i) => { if (i) { const d = m(r.steps[i - 1].line.at(-1), s.line[0]); assert.ok(d < 330, `${r.id}, step ${i}: ${Math.round(d)} m gap`); } if (s.piste) assert.ok(order.indexOf(P[s.piste].grade) <= order.indexOf(r.level), `${r.id}: ${s.piste}`); });
  });
  check('every route and day is one line from start to end, with a time for each step', () => {
    for (const r of [...g.routes, ...g.tour]) { const id = r.id ?? r.title; r.steps.forEach((s, i) => { assert.ok(s.line.length > 1 && s.min > 0 && Number.isFinite(s.len), `${id}, step ${i}`); assert.ok(s.lift ? L[s.lift] : s.piste ? P[s.piste] : s.link, `${id}, step ${i}`); if (i) assert.ok(m(r.steps[i - 1].line.at(-1), s.line[0]) < 330, `${id}, step ${i}: gap`); }); assert.ok(Math.abs(r.steps.reduce((t, s) => t + s.min, 0) - r.minutes) <= 5, `${id}: ${r.minutes} min`); assert.match(r.at ?? '9:00', /^\d?\d:\d\d$/); }
  });
  check('every piste has its steepness along the way, and the steepest part agrees with the number shown', () => {
    for (const p of g.pistes) { assert.equal(p.steep.length, p.lines.length, p.id); for (const s of p.steep) assert.match(s, /^[0-4]+$/, p.id); const top = Math.max(...p.steep.join('')); if (p.max < 15) assert.ok(top <= 2, `${p.id} ${p.max}% ${top}`); if (p.max >= 50) assert.ok(top >= 3, `${p.id} ${p.max}% ${top}`); }
  });
  if (g.resort.listed) check('every piste is drawn in one piece', () => {
    const near = (p, l) => { let best = Infinity; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * 111319, k = dx * dx + dy * dy, t = k ? Math.max(0, Math.min(1, ((p[0] - a[0]) * KX * dx + (p[1] - a[1]) * 111319 * dy) / k)) : 0; best = Math.min(best, m(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } return best; };
    for (const p of g.pistes) { const [first, ...rest] = p.lines, joined = [first]; for (let more = true; more && rest.length;) { const i = rest.findIndex((l) => joined.some((j) => l.some((q) => near(q, j) < 5) || j.some((q) => near(q, l) < 5))); if ((more = i >= 0)) joined.push(...rest.splice(i, 1)); } assert.equal(rest.length, 0, `${p.name}: ${rest.length} of ${p.lines.length} lines lie apart from the rest`); }
  });
  check('must-ski descents name pistes that exist, each once', () => { assert.equal(new Set(g.must.map((x) => x.id)).size, g.must.length); for (const x of g.must) { assert.ok(x.title && x.why && x.when && x.pistes.length, x.id); for (const p of x.pistes) assert.ok(P[p], `${x.id}: ${p}`); if (x.source) assert.match(x.source[1], /^https:/, x.id); } });
  check('the day plan has every groomed piste once, and says which it leaves out', () => {
    const run = g.tour.flatMap((d) => d.stops.map((s) => s.piste)), extra = g.tour.flatMap((d) => d.optional);
    assert.equal(new Set(run).size, run.length); assert.deepEqual([...run, ...extra, ...g.unlinked].sort(), official.map((p) => p.id).sort());
    for (const p of [...run]) assert.ok(!P[p].ungroomed, p); for (const d of g.tour) { assert.ok(L[d.start], d.title); assert.ok(d.minutes < 540, `${d.title} ${d.minutes} min`); for (const s of d.stops) for (const l of s.lifts) assert.ok(L[l], l); }
  });
  check('relief covers the resort, and every file it needs is there', () => {
    const t = read('data/terrain/ranges.json'), [w, s, e, n] = t.land, b = g.resort.bounds; assert.ok(w < b[0][0] - 0.2 && s < b[0][1] - 0.2 && e > b[1][0] + 0.2 && n > b[1][1] + 0.2, 'land around the pistes');
    for (const z of [9, 10, 11, 12, 13]) for (let x = t[z][0]; x <= t[z][2]; x++) for (let y = t[z][1]; y <= t[z][3]; y++) assert.ok(exists(`data/terrain/${z}/${x}/${y}.webp`), `${z}/${x}/${y}`);
    assert.equal(g.resort.ground.z.length, g.resort.ground.n ** 2); assert.ok(g.resort.ground.z.every(Number.isFinite)); if (g.resort.map) assert.ok(g.resort.map.image ? exists(g.resort.map.image) : /^https:/.test(g.resort.map.pdf), 'the official map: here, or a link to it');
  });
  if (g.resort.map?.lines) check('paper map: every listed piste and every route step has its place on the picture', () => {
    const d = read(g.resort.map.lines), [w, h] = d.size, sound = (l, name) => { assert.ok(l.length >= 6 && l.length % 3 === 0, name); for (let i = 0; i < l.length; i += 3) { assert.ok(l[i] >= -40 && l[i] <= w + 40 && l[i + 1] >= -40 && l[i + 1] <= h + 40, `${name}: ${l[i]}, ${l[i + 1]}`); if (i) assert.ok(l[i + 2] >= l[i - 1], `${name} runs backwards`); } assert.ok(l[2] === 0 && l.at(-1) === 1000, name); };
    for (const p of g.pistes) { const o = d.pistes[p.id]; assert.equal(o?.lines.length, p.lines.length, p.id); o.lines.forEach((l) => sound(l, p.id)); if (p.official) assert.ok(o.ink?.length && o.ink.every((l) => l.length >= 4 && l.length % 2 === 0), p.id); }
    for (const [k, l] of Object.entries(d.lifts)) { assert.ok(L[k], k); sound(l, k); } assert.ok(Object.keys(d.lifts).length >= g.lifts.length * 0.9);
    for (const [key, r] of [...g.routes.map((r) => ['route-' + r.id, r]), ...g.tour.map((t, i) => ['day-' + (i + 1), t])]) { const j = d.journeys[key]; assert.equal(j.length, r.steps.length, key); j.forEach((l, i) => { sound(l, `${key}, step ${i}`); if (i) assert.ok(Math.hypot(l[0] - j[i - 1].at(-3), l[1] - j[i - 1].at(-2)) < 2, `${key}: a jump before step ${i}`); }); }
  });
  for (const [lang, w] of Object.entries(g.i18n)) {
    check(`${lang}: every route, tip, best time and sector is translated, with nothing left over`, () => {
      assert.deepEqual(Object.keys(w.routes ?? {}).sort(), g.routes.map((r) => r.id).sort());
      for (const r of g.routes) { const z = w.routes[r.id]; assert.ok(z.title && z.pitch && z.when, r.id); assert.equal(z.tips.length, r.tips.length, r.id); }
      assert.deepEqual(Object.keys(w.must ?? {}).sort(), g.must.map((x) => x.id).sort()); for (const x of Object.values(w.must ?? {})) assert.ok(x.title && x.why && x.when);
      assert.deepEqual(Object.keys(w.tips ?? {}).sort(), g.pistes.filter((p) => p.tip).map((p) => p.id).sort());
      assert.deepEqual(Object.keys(w.best ?? {}).sort(), [...new Set(g.pistes.map((p) => p.best).filter(Boolean))].sort());
      assert.deepEqual(Object.keys(w.sectors ?? {}).sort(), g.resort.listed ? Object.keys(g.sectors).sort() : []);
      for (const k of ['text', 'advice', 'credits']) { const { en, [lang]: z } = g.resort[k]; const size = (v) => (typeof v === 'object' ? Object.keys(v).length : typeof v); assert.equal(size(z), size(en), k); }
    });
    check(`${lang}: translations keep every number and every piste or lift they mention`, () => {
      const names = [...new Set([...g.pistes.map((p) => p.name), ...g.lifts.map((l) => l.name)])].filter((n) => n.length > 4 && !/^(Combe|Cascade|Plan|Glacier|Village|Centre|Signal|Orange|Tunnel|Fourche)$/.test(n));
      const same = (en, z, where) => { for (const n of digits(en)) assert.ok(digits(z).includes(n), `${where}: ${n} missing in "${z}"`); for (const n of names) if (en.includes(n)) assert.ok(z.includes(n), `${where}: ${n} missing in "${z}"`); };
      for (const r of g.routes) { const z = w.routes[r.id]; for (const k of ['title', 'pitch', 'when']) same(r[k], z[k], `${r.id} ${k}`); r.tips.forEach((t, i) => same(t, z.tips[i], `${r.id} tip ${i + 1}`)); }
      for (const x of g.must) for (const k of ['title', 'when', 'why']) same(x[k], w.must[x.id][k], `${x.id} ${k}`);
      for (const p of g.pistes) if (p.tip) same(p.tip, w.tips[p.id], p.id);
    });
  }
}
