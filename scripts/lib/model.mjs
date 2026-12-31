// Turns raw OSM, plus the official catalogue if the resort has one, into pistes, lifts and everything the app draws.
import fs from 'node:fs';
import { resort } from './grid.mjs';
import { elev, dist, densify, lineLength, slug, K, KX } from './geo.mjs';

const { cfg, OFFICIAL, SECTORS } = resort;
const GRADE = cfg.grades ?? { novice: 'green', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black' };
const LIFT_KIND = { chair_lift: 'Chairlift', gondola: 'Gondola', mixed_lift: 'Gondola', cable_car: 'Cable car', 't-bar': 'Drag lift', 'j-bar': 'Drag lift', platter: 'Drag lift', drag_lift: 'Drag lift', rope_tow: 'Rope tow', magic_carpet: 'Magic carpet', funicular: 'Funicular' };
const LIFT_SPEED = { Chairlift: 4.6, Gondola: 5.5, 'Cable car': 8, 'Drag lift': 3, 'Rope tow': 2, 'Magic carpet': 0.8, Funicular: 9 };

const r5 = (p) => [+p[0].toFixed(5), +p[1].toFixed(5)];

function duration(t) {
  const d = t['aerialway:duration']; if (!d) return null;
  const m = /^(\d+):(\d+)$/.exec(d); return m ? +m[1] + m[2] / 60 : +d || null;
}

function joinEnds(lines, tol) { // chain ways that touch end to end (used for lifts split in OSM)
  const pool = lines.map((l) => l.slice());
  for (let again = true; again;) {
    again = false;
    outer: for (let i = 0; i < pool.length; i++) for (let j = 0; j < pool.length; j++) if (i !== j && dist(pool[i].at(-1), pool[j][0]) < tol) {
      pool[i] = pool[i].concat(pool[j].slice(1)); pool.splice(j, 1); again = true; break outer;
    }
  }
  return pool;
}

// Longest downhill run you can string together from the ways that share a piste name.
function mainLine(lines) {
  const n = lines.length, len = lines.map(lineLength); let best = { len: -1 };
  const walk = (i, seen, line, L) => {
    if (L > best.len) best = { len: L, line };
    for (let j = 0; j < n; j++) if (!seen.has(j) && dist(line.at(-1), lines[j][0]) < 95 && elev(lines[j].at(-1)) <= elev(line.at(-1)) + 5) walk(j, new Set(seen).add(j), line.concat(lines[j]), L + len[j]);
  };
  for (let i = 0; i < n; i++) walk(i, new Set([i]), lines[i], len[i]);
  return best.line;
}

// The part of a line on one side of a longitude (">6.9") or a latitude ("^>45.4"), from where it first crosses it.
function partOf(line, where, rule) {
  const [, lat, side, value] = /^(\^?)([<>])(.+)$/.exec(where), k = lat ? 1 : 0, at = +value, low = (p) => p[k] < at, i = line.findIndex((p) => low(p) !== low(line[0])); if (i < 0) throw new Error(`${rule}: the way does not cross that ${lat ? 'latitude' : 'longitude'}`);
  const [a, b] = [line[i - 1], line[i]], cut = [0, 1].map((n) => (n === k ? at : a[n] + ((b[n] - a[n]) * (at - a[k])) / (b[k] - a[k])));
  return low(line[0]) === (side === '<') ? [...line.slice(0, i), cut] : [cut, ...line.slice(i)];
}

// Nearest place on a line: [metres, point].
function nearest(p, line) {
  let best = [Infinity, p];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * K, k = dx * dx + dy * dy, t = k ? Math.max(0, Math.min(1, ((p[0] - a[0]) * KX * dx + (p[1] - a[1]) * K * dy) / k)) : 0;
    const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = dist(p, q); if (d < best[0]) best = [d, q];
  }
  return best;
}

// A piste is drawn as one: where a line stops just short of the next one, its end is taken through to it. Returns what is still apart, in metres.
const TOUCH = 2, SHORT = 30;
function connect(lines) {
  const g = lines.map((_, i) => i), top = (i) => (g[i] === i ? i : (g[i] = top(g[i]))), ends = [];
  lines.forEach((a, i) => lines.forEach((b, j) => { if (i === j) return; if (a.some((p) => nearest(p, b)[0] < TOUCH)) g[top(i)] = top(j); for (const e of [0, -1]) ends.push([...nearest(a.at(e), b), i, j, e]); }));
  const apart = [];
  for (const [d, q, i, j, e] of ends.sort((a, b) => a[0] - b[0])) {
    if (top(i) === top(j)) continue; g[top(i)] = top(j);
    if (d > SHORT) apart.push(Math.round(d)); else if (e) lines[i].push(q); else lines[i].unshift(q);
  }
  return apart;
}

// In a big area one name can exist in several valleys. `valleys` in resort.mjs gives each an outline, and a line or lift belongs
// to the one that holds the middle of it. What lies outside all of them is another ski area's, and is left out.
const RINGS = Object.entries(cfg.valleys ?? {});
function valleyOf(e) {
  let w = Infinity, s = Infinity, x = -Infinity, n = -Infinity; for (const p of e.geometry) { w = Math.min(w, p.lon); x = Math.max(x, p.lon); s = Math.min(s, p.lat); n = Math.max(n, p.lat); }
  const lon = (w + x) / 2, lat = (s + n) / 2;
  return RINGS.find(([, r]) => r.reduce((is, [bx, by], i) => { const [ax, ay] = r.at(i - 1); return ay > lat !== by > lat && lon < ((bx - ax) * (lat - ay)) / (by - ay) + ax ? !is : is; }, false))?.[0];
}

// Lines sharing a name are one piste only if they lie near each other: "1" can exist in two valleys. Biggest group first.
function together(lines) {
  const g = lines.map((_, i) => i), top = (i) => (g[i] === i ? i : (g[i] = top(g[i]))), ends = lines.map((l) => [l[0], l.at(-1)]);
  for (let i = 0; i < lines.length; i++) for (let j = 0; j < lines.length; j++) if (i !== j && top(i) !== top(j) && ends[i].some((p) => lines[j].some((q) => dist(p, q) < 700))) g[top(i)] = top(j);
  const by = new Map(); lines.forEach((l, i) => (by.get(top(i)) ?? by.set(top(i), []).get(top(i))).push(i)); const len = (k) => k.reduce((t, i) => t + lineLength(lines[i]), 0);
  return [...by.values()].sort((a, b) => len(b) - len(a));
}

// Without a catalogue one name can cover runs of different colours, so each run gets its own: the hardest that holds for 100 m or more.
// A shorter piece, such as the last metres to a lift, does not count, unless there is nothing longer.
const HARDNESS = ['green', 'blue', 'red', 'black'];
function colourOf(lines, grades) {
  const by = {}; lines.forEach((l, i) => { if (grades[i]) by[grades[i]] = (by[grades[i]] ?? 0) + lineLength(l); });
  const all = Object.keys(by).sort((a, b) => HARDNESS.indexOf(b) - HARDNESS.indexOf(a));
  return all.find((g) => by[g] >= 100) ?? all.sort((a, b) => by[b] - by[a])[0] ?? 'blue';
}

export function profile(line, step = 25) {
  const pts = densify(line, step); let d = 0;
  const raw = pts.map((p, i) => { if (i) d += dist(pts[i - 1], p); return [d, elev(p)]; });
  return raw.map(([x], i) => { let t = 0, c = 0; for (let k = Math.max(0, i - 1); k <= Math.min(raw.length - 1, i + 1); k++) { t += raw[k][1]; c++; } return [Math.round(x), Math.round(t / c)]; });
}

// Names in another script keep the original, which is on the signs, with OpenStreetMap's English name first if there is one.
const bothNames = (name, en) => (name && en && en !== name && !/[A-Za-z]{3}/.test(name) ? `${en} (${name})` : name);

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
function stats(line) {
  const pr = profile(line), len = pr.at(-1)[0], z = pr.map((p) => p[1]);
  const top = Math.max(...z), bottom = Math.min(...z);
  let steep = 0; // steepest sustained 100 m
  for (let i = 0; i < pr.length; i++) { let j = i; while (j < pr.length && pr[j][0] - pr[i][0] < 100) j++; if (j < pr.length) steep = Math.max(steep, (z[i] - z[j]) / (pr[j][0] - pr[i][0])); }
  // which way the slope faces: mean downhill direction of the terrain under the run
  let ax = 0, ay = 0; const e = 0.0006;
  for (const [x, y] of densify(line, 60)) { const gx = elev([x - e, y]) - elev([x + e, y]), gy = elev([x, y - e]) - elev([x, y + e]); if (Number.isFinite(gx + gy)) { ax += (gx * K) / KX; ay += gy; } }
  const face = COMPASS[Math.round(((Math.atan2(ax, ay) * 180) / Math.PI + 360) / 45) % 8];
  return { len, top, bottom, drop: top - bottom, avg: Math.round(((top - bottom) / Math.max(len, 1)) * 100), max: Math.round(steep * 100), face, profile: pr.filter((_, i) => i % 2 === 0 || i === pr.length - 1) };
}

export function loadModel() {
  const all = JSON.parse(fs.readFileSync(resort.file('raw/pistes.json'))).elements, byId = new Map(all.filter((e) => e.type === 'way' && e.tags).map((e) => [e.id, e]));
  // some resorts put the name and colour on a route relation instead of on the lines themselves
  for (const r of all) if (r.type === 'relation' && r.tags?.type === 'route' && r.tags['piste:type'] === 'downhill') for (const w of r.members ?? []) {
    if (w.type !== 'way' || !(w.geometry?.length > 1) || w.geometry.some((p) => !p)) continue;
    const e = byId.get(w.ref) ?? { type: 'way', id: w.ref, tags: {}, geometry: w.geometry, bounds: { minlon: Math.min(...w.geometry.map((p) => p.lon)), maxlat: Math.max(...w.geometry.map((p) => p.lat)) } };
    e.tags = { ...r.tags, type: undefined, ...e.tags }; byId.set(w.ref, e);
  }
  const valley = new Map(RINGS.length ? [...byId.values()].filter((e) => e.geometry).map((e) => [e, valleyOf(e)]) : []);
  const els = [...byId.values()].filter((e) => !cfg.skip?.(e) && (!RINGS.length || valley.get(e)));
  for (const [i, l] of (cfg.addLifts ?? []).entries()) els.push({ type: 'way', id: `added-${i}`, tags: { aerialway: l.kind, name: l.name, ...(l.capacity && { 'aerialway:capacity': l.capacity }) }, geometry: l.line.map(([lon, lat]) => ({ lon, lat })) });
  const geom = (e) => e.geometry.map((p) => [p.lon, p.lat]);
  const nameOf = (e) => bothNames(e.tags['piste:name'] ?? e.tags.name, e.tags['name:en']) ?? e.tags['piste:ref'] ?? e.tags.ref ?? null;
  const downhill = els.filter((e) => ['downhill', 'connection'].includes(e.tags['piste:type']));
  const isArea = (e) => e.tags.area === 'yes' || (e.geometry.length > 4 && dist(geom(e)[0], geom(e).at(-1)) < 1);
  const ways = downhill.filter((e) => !isArea(e));
  const used = new Set();
  const match = (rule, home) => ways.filter((e) => {
    if (/^\+?way:/.test(rule)) return e.id === parseInt(rule.split(':')[1]);
    if (home && valley.get(e) !== home) return false;
    const [, nm, , q] = /^([^@#]+)(([@#].*))?$/.exec(rule);
    if (nameOf(e) !== nm) return false;
    if (q?.[0] === '@') return (e.bounds.minlon < +q.slice(2)) === (q[1] === '<');
    if (q?.[0] === '#') return e.tags['piste:difficulty'] === q.slice(1);
    return e.tags['piste:difficulty'] !== 'freeride';
  });

  const pistes = [], unmapped = [], segments = [], split = [];
  for (const [sector, list] of Object.entries(OFFICIAL ?? {})) for (const [name, grade, rules, x = {}] of list) {
    const not = rules.filter((r) => r[0] === '!').map((r) => +r.slice(1));
    const hit = rules.filter((r) => r[0] !== '!').flatMap((r) => { const m = match(r, SECTORS?.[sector]?.valley).filter((e) => !not.includes(e.id)); if (!m.length) throw new Error(`"${name}": no OSM way for ${r}`); const cuts = /^\+?way:/.test(r) ? r.split('@').slice(1) : []; return m.map((e) => ({ e, line: cuts.reduce((l, c) => partOf(l, c, r), geom(e)), shared: r[0] === '+' })); });
    if (!hit.length) { unmapped.push({ name, grade, sector }); continue; }
    const id = slug(name); const lines = hit.map((h) => h.line); hit.forEach((h) => h.shared || used.add(h.e.id));
    const apart = connect(lines); if (apart.length) split.push(`${name}: ${apart.map((d) => d + ' m').join(', ')}`);
    const main = mainLine(lines);
    pistes.push({ id, name, grade, sector, official: true, mainRaw: main, ...(x.n && { ungroomed: true }), ...(x.inferred && { inferred: true }), ...(x.tip && { tip: x.tip }), ...(x.best && { best: x.best }), ...stats(main), lines: lines.map((l) => l.map(r5)) });
    lines.forEach((line) => segments.push({ line, owner: id }));
  }

  // Everything else OSM knows about: named pistes missing from the paper map, and unnamed links.
  // Without a catalogue, these named pistes are the list.
  const extra = new Map(), links = [], freeride = new Map();
  for (const e of ways) {
    if (used.has(e.id)) continue;
    const d = e.tags['piste:difficulty'], n = nameOf(e), line = geom(e);
    if (d === 'freeride') { const k = n ?? 'way ' + e.id; (freeride.get(k) ?? freeride.set(k, []).get(k)).push(line); continue; }
    const g = GRADE[d] ?? 'blue';
    if (n && e.tags['piste:type'] === 'downhill' && !cfg.unlisted?.test(n)) { const x = extra.get(n) ?? extra.set(n, { grades: [], lines: [], rough: [] }).get(n); x.lines.push(line); x.grades.push(GRADE[d]); x.rough.push(/^(no|backcountry|mogul)$/.test(e.tags['piste:grooming'] ?? '')); }
    else { links.push({ grade: g, line: line.map(r5) }); segments.push({ line, owner: 'link:' + g }); }
  }
  const listed = pistes.slice(), sectorNear = (p) => !OFFICIAL ? 'all' : listed.map((q) => [Math.min(...q.lines.flat().map((a) => dist(a, p))), q.sector]).sort((a, b) => a[0] - b[0])[0][1];
  for (const [name, x] of extra) for (const [n, part] of together(x.lines).entries()) {
    const lines = part.map((k) => x.lines[k]), g = colourOf(lines, part.map((k) => x.grades[k])), id = (OFFICIAL ? 'osm-' : '') + slug(name) + (n ? '-' + (n + 1) : ''), apart = connect(lines), main = mainLine(lines);
    // flat connectors and scraps are not runs
    if (elev(main[0]) - elev(main.at(-1)) < 5 || (!OFFICIAL && lineLength(main) < 120)) { lines.forEach((line) => { links.push({ grade: g, line: line.map(r5) }); segments.push({ line, owner: 'link:' + g }); }); continue; }
    if (apart.length) split.push(`${name}: ${apart.map((d) => d + ' m').join(', ')}`);
    pistes.push({ id, name, grade: g, sector: sectorNear(main[main.length >> 1]), official: !OFFICIAL, mainRaw: main, ...(!OFFICIAL && part.every((k) => x.rough[k]) && { ungroomed: true }), ...stats(main), lines: lines.map((l) => l.map(r5)) });
    lines.forEach((line) => segments.push({ line, owner: id }));
  }
  const areas = downhill.filter(isArea).filter((e) => e.tags['piste:difficulty'] !== 'freeride')
    .map((e) => ({ grade: GRADE[e.tags['piste:difficulty']] ?? 'blue', ring: geom(e).map(r5) }));
  const parks = els.filter((e) => e.tags['piste:type'] === 'snow_park' && nameOf(e)).map((e) => ({ name: nameOf(e), area: isArea(e), line: geom(e).map(r5) }));
  const tours = els.filter((e) => e.tags['piste:type'] === 'skitour').map((e) => ({ name: nameOf(e) ?? 'Ski touring trail', line: geom(e).map(r5) }));

  const byLift = new Map();
  for (const e of els) {
    const kind = LIFT_KIND[e.tags.aerialway] ?? (e.tags.railway === 'funicular' ? 'Funicular' : null);
    if (!kind) continue;
    const k = (bothNames(e.tags.name, e.tags['name:en']) ?? e.tags.ref ?? '#' + e.id) + '|' + kind + '|' + (valley.get(e) ?? ''); (byLift.get(k) ?? byLift.set(k, []).get(k)).push(e);
  }
  const lifts = [], ids = new Set();
  for (const [k, es] of byLift) {
    const [raw, kind] = k.split('|');
    let line = joinEnds(es.map(geom), 60).sort((a, b) => lineLength(b) - lineLength(a))[0];
    if (elev(line[0]) > elev(line.at(-1)) + 10) line = line.slice().reverse();
    const t = Object.assign({}, ...es.map((e) => e.tags));
    const name = raw[0] === '#' ? kind : cfg.liftNames?.[raw] ?? raw.replace(cfg.trimLift ?? /$^/, ''), len = Math.round(lineLength(line));
    let id = slug(name); if (ids.has(id)) id += '-' + slug(kind); for (let n = 2, was = id; ids.has(id); n++) id = `${was}-${n}`; ids.add(id);
    const sum = es.map((e) => duration(e.tags)).filter(Boolean).reduce((a, b) => a + b, 0);
    // OSM only times one of Funival's two halves; and a few durations are plainly for part of a line
    const est = len / LIFT_SPEED[kind] / 60, minutes = sum && sum > est * 0.45 && sum < est * 2.6 ? sum : est;
    const z0 = Math.round(elev(line[0])), z1 = Math.round(elev(line.at(-1)));
    lifts.push({ id, name, kind, ...(+t['aerialway:occupancy'] && { seats: +t['aerialway:occupancy'] }), ...(+t['aerialway:capacity'] && { perHour: +t['aerialway:capacity'] }), minutes: +minutes.toFixed(1), len, bottom: z0, top: z1, line: line.map(r5) });
  }
  return { pistes, unmapped, links, freeride: [...freeride].map(([name, lines]) => ({ name: name.startsWith('way ') ? null : name, lines: lines.map((l) => l.map(r5)) })), areas, parks, tours, lifts, segments, split };
}
