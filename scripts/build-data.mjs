// Builds a resort's data/guide.json (settings, pistes, lifts, routes, day plan) and data/context.json (landscape).
import fs from 'node:fs';
import { resort, MID, SOUTH, NORTH, WEST, EAST } from './lib/grid.mjs';
import { elev, dist, densify, lineLength, K, KX } from './lib/geo.mjs';
import { loadModel, profile } from './lib/model.mjs';
import { buildGraph, pathThrough, timeFrom, SPEED, LIFT_WAIT } from './lib/graph.mjs';
import { writeIndex } from './lib/paths.mjs';

const { cfg, ROUTES, MUST } = resort;
const verbose = process.argv.includes('-v');
const m = loadModel();
const g = buildGraph(m.segments, m.lifts);
g.bidi = new Set(cfg.bothWays ?? []); // up-and-over chairs
const piste = Object.fromEntries(m.pistes.map((p) => [p.id, p])), lift = Object.fromEntries(m.lifts.map((l) => [l.id, l]));
const gradeOf = (o) => piste[o]?.grade ?? o?.split(':')[1];
const liftMin = (id) => lift[id].minutes + LIFT_WAIT;
const r5 = (p) => [+p[0].toFixed(5), +p[1].toFixed(5)];
const problems = [];

// Describe a node path: runs of the same piste, with the joins in between.
function describe(nodes) {
  const parts = [];
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i], o = g.N[a].owner === g.N[b].owner && !g.N[a].owner.startsWith('lift:') ? g.N[a].owner : null;
    const last = parts.at(-1), d = dist(g.N[a].p, g.N[b].p), up = Math.max(0, g.N[b].z - g.N[a].z);
    if (last && last.o === o) { last.m += d; last.up += up; last.pts.push(g.N[b].p); } else parts.push({ o, m: d, up, pts: [g.N[a].p, g.N[b].p] });
  }
  return parts;
}

const order = ['green', 'blue', 'red', 'black'];
function nodeOn(id, f) { // graph node nearest to a fraction of the way down a run
  const l = piste[id].mainRaw, want = lineLength(l) * f; let d = 0, p = l[0];
  for (let i = 1; i < l.length; i++) { const s = dist(l[i - 1], l[i]); if (d + s >= want) { const t = (want - d) / (s || 1); p = [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t]; break; } d += s; }
  let best = -1, bd = Infinity; g.N.forEach((n, i) => { if (n.owner === id) { const q = dist(n.p, p); if (q < bd) { bd = q; best = i; } } });
  return best;
}

const partMin = (p) => p.m / (p.o ? SPEED[gradeOf(p.o)] : 1.2) / 60;
// Add a described stretch of skiing to the list of steps, merging short pieces into their neighbours so it stays readable.
function addParts(out, parts, seq) {
  for (const p of parts) {
    const id = piste[p.o] ? p.o : null, last = out.at(-1), min = partMin(p);
    if (id && (seq.includes(id) || p.m > 180)) { if (last?.piste === id) { last.line.push(...p.pts.slice(1)); last.min += min; } else out.push({ piste: id, ...(seq.includes(id) ? {} : { via: true }), min, line: p.pts.slice() }); }
    else if (last && !last.lift) { last.line.push(...p.pts.slice(1)); last.min += min; }
    else out.push({ link: true, min, line: p.pts.slice() });
  }
}
function finish(out) { // fold leading links into the piste that follows, then measure
  for (let k = out.length - 2; k >= 0; k--) if (out[k].link && out[k + 1].piste) { out[k + 1].line.unshift(...out[k].line.slice(0, -1)); out[k + 1].min += out[k].min; out.splice(k, 1); }
  return out.filter((s) => !s.link || lineLength(s.line) > 15).map((s) => { // from one lift to the next inside a station is not a step
    const len = Math.round(lineLength(s.line)), z0 = Math.round(elev(s.line[0])), z1 = Math.round(elev(s.line.at(-1)));
    return { ...s, min: +s.min.toFixed(1), len, from: z0, to: z1, ...(!s.lift && { z: heights(s.line, len) }), line: thin(s.line).map(r5) };
  });
}
const totals = (steps) => { const ski = steps.filter((s) => !s.lift), zs = steps.flatMap((s) => [s.from, s.to]); return { distance: ski.reduce((t, s) => t + s.len, 0), descent: ski.reduce((t, s) => t + Math.max(0, s.from - s.to), 0), high: Math.max(...zs), low: Math.min(...zs) }; };

function buildRoute(r) {
  const out = [], bad = (t) => problems.push(`${r.id}: ${t}`);
  const tooHard = (o) => order.indexOf(gradeOf(o)) > order.indexOf(r.level);
  const isLift = (s) => /^[+-]/.test(s);
  let at = null, i = 0, minutes = 0;
  while (i < r.steps.length) {
    if (isLift(r.steps[i])) {
      const down = r.steps[i][0] === '-', id = r.steps[i].slice(1), l = lift[id]; if (!l) throw new Error(`${r.id}: unknown lift ${id}`);
      const s = g.stations[id]; let [a, b] = down ? [s.top, s.bottom] : [s.bottom, s.top];
      if (g.bidi.has(id) && at != null && dist(g.N[at].p, g.N[b].p) < dist(g.N[at].p, g.N[a].p)) [a, b] = [b, a];
      if (at != null && at !== a) { // lift straight to lift
        const w = pathThrough(g, at, a, []); const L = w && w.reduce((t, n, k) => (k ? t + dist(g.N[w[k - 1]].p, g.N[n].p) : 0), 0);
        if (!w || L > 450) bad(`gap before lift ${id} (${Math.round(L ?? -1)} m)`);
      }
      out.push({ lift: id, ...(down && { down: true }), min: liftMin(id), line: b === s.top ? l.line : l.line.slice().reverse() });
      minutes += liftMin(id); at = b; i++;
    } else {
      const seq = [], share = []; while (i < r.steps.length && !isLift(r.steps[i])) { const [id, f] = r.steps[i++].split('@'); if (!piste[id]) throw new Error(`${r.id}: unknown piste ${id}`); seq.push(id); share.push(f == null ? 0.5 : +f); }
      let goal, next = r.steps[i]?.slice(1);
      if (next) { const s = g.stations[next]; goal = r.steps[i][0] === '-' ? s.top : s.bottom; if (g.bidi.has(next) && dist(g.N[at].p, g.N[s.top].p) < dist(g.N[at].p, g.N[s.bottom].p)) goal = s.top; }
      else { const e = [...g.N.keys()].filter((n) => g.N[n].owner === seq.at(-1)); goal = e.reduce((a, b) => (g.N[b].z < g.N[a].z ? b : a)); }
      // go through a fixed point of every named run (its midpoint unless "@fraction" says otherwise)
      const stops = [at, ...seq.map((id, k) => nodeOn(id, share[k])), goal];
      const nodes = stops.slice(1).reduce((acc, to, k) => { const leg = acc && pathThrough(g, stops[k], to, seq.slice(Math.max(0, k - 1), k + 1), tooHard); return leg && acc.concat(acc.length ? leg.slice(1) : leg); }, []);
      if (!nodes) { bad(`no way through ${seq.join(', ')}`); at = goal; continue; }
      const parts = describe(nodes);
      for (const id of seq) { const got = parts.filter((p) => p.o === id).reduce((t, p) => t + p.m, 0); if (got < Math.min(200, piste[id].len * 0.4)) bad(`only ${Math.round(got)} m of ${id} (${piste[id].len} m)`); }
      const climb = parts.reduce((t, p) => t + p.up, 0); if (climb > 35) bad(`${Math.round(climb)} m of climbing in ${seq.join(', ')}`);
      const walk = Math.max(0, ...parts.filter((p) => !p.o).map((p) => p.m)); if (walk > 330) bad(`${Math.round(walk)} m off-piste join in ${seq.join(', ')}`);
      for (const p of parts) minutes += partMin(p);
      addParts(out, parts, seq);
      at = goal;
    }
  }
  const steps = finish(out);
  const ski = steps.filter((s) => !s.lift);
  const hardest = order[Math.max(...ski.filter((s) => s.piste).map((s) => order.indexOf(piste[s.piste].grade)))];
  if (order.indexOf(hardest) > order.indexOf(r.level)) bad(`labelled ${r.level} but skis a ${hardest}: ${ski.filter((s) => s.piste && piste[s.piste].grade === hardest).map((s) => s.piste)}`);
  if (verbose) console.log(`\n${r.id}  ${Math.round(minutes)} min\n  ` + steps.map((s) => (s.lift ? (s.down ? '⇣' : '⇡') + s.lift : s.piste ? (s.via ? '(' + s.piste + ')' : s.piste) + ':' + s.len : 'link:' + s.len)).join('  '));
  const { steps: _, ...rest } = r;
  return { ...rest, minutes: Math.round(minutes / 5) * 5, ...totals(steps), lifts: steps.filter((s) => s.lift && !s.down).length, steps };
}

function thin(line, tol = 2.5) { // Douglas–Peucker in metres
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length); keep[0] = keep[line.length - 1] = 1;
  const c = KX, stack = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); const ax = line[a][0] * c, ay = line[a][1] * K, dx = line[b][0] * c - ax, dy = line[b][1] * K - ay, L2 = dx * dx + dy * dy; let w = 0, wi = -1;
    for (let i = a + 1; i < b; i++) { const px = line[i][0] * c - ax, py = line[i][1] * K - ay, t = L2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / L2)) : 0, d = Math.hypot(px - t * dx, py - t * dy); if (d > w) { w = d; wi = i; } }
    if (w > tol) { keep[wi] = 1; stack.push([a, wi], [wi, b]); }
  }
  return line.filter((_, i) => keep[i]);
}

// evenly spaced elevations along a line, for the profile chart
function heights(line, len) {
  const pr = profile(line, 25), n = Math.max(2, Math.min(40, Math.round(len / 70)));
  return Array.from({ length: n + 1 }, (_, i) => pr[Math.round((i / n) * (pr.length - 1))][1]);
}

// How steep a line is, one digit for every 40 m or so: 0 under 15 %, 1 under 25, 2 under 35, 3 under 45, 4 steeper.
const STEEP = [15, 25, 35, 45];
function slopes(line) {
  const len = lineLength(line), n = Math.max(1, Math.round(len / 40)), pts = densify(line, 10), at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + dist(pts[i - 1], pts[i]));
  const z = pts.map(elev), h = (d) => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; const f = Math.max(0, Math.min(1, (d - at[i - 1]) / (at[i] - at[i - 1] || 1))); return z[i - 1] + (z[i] - z[i - 1]) * f; };
  return Array.from({ length: n }, (_, k) => { const a = Math.max(0, ((k + 0.5) / n) * len - 40), b = Math.min(len, a + 80), p = (Math.abs(h(a) - h(b)) / Math.max(20, b - a)) * 100; return STEEP.filter((s) => p >= s).length; }).join('');
}

const routes = ROUTES.map(buildRoute);
for (const x of MUST) for (const id of x.pistes) if (!piste[id]) problems.push(`must-ski "${x.title}": unknown piste ${id}`);

// ── "Ski every piste": nearest-next tour through each day's runs ─────────────────────────
const official = m.pistes.filter((p) => p.official), avoid = cfg.avoidLifts ?? [], ends = {};
for (const p of m.pistes) {
  // top and bottom node of the piste's main line
  const own = [...g.N.keys()].filter((n) => g.N[n].owner === p.id);
  ends[p.id] = { top: own.reduce((a, b) => (g.N[b].z > g.N[a].z ? b : a)), bottom: own.reduce((a, b) => (g.N[b].z < g.N[a].z ? b : a)) };
}
const liftTop = new Map(Object.entries(g.stations).flatMap(([id, s]) => [[s.bottom + '>' + s.top, id], ...(g.bidi.has(id) ? [[s.top + '>' + s.bottom, id]] : [])]));
function tour(day, tidy = true) {
  const todo = new Set(m.pistes.filter((p) => p.official && !p.ungroomed && day.has(p)).map((p) => p.id));
  const optional = m.pistes.filter((p) => p.official && p.ungroomed && day.has(p)).map((p) => p.id);
  const cache = new Map(), reach = (n) => cache.get(n) ?? cache.set(n, timeFrom(g, n, gradeOf, (l) => (avoid.includes(l) ? 999 : liftMin(l)), (o) => !piste[o]?.ungroomed)).get(n);
  const T = (a, b) => reach(a).T[b];
  const ids = [...todo], start = g.stations[day.start].bottom;
  // greedy order, then or-opt: move single runs wherever they save time
  let order = [], at = start; const left = new Set(ids);
  while (left.size) { const n = [...left].reduce((a, b) => (T(at, ends[b].top) < T(at, ends[a].top) ? b : a)); order.push(n); left.delete(n); at = ends[n].bottom; }
  const total = (o) => o.reduce((t, id, k) => t + T(k ? ends[o[k - 1]].bottom : start, ends[id].top), 0);
  let best = total(order);
  for (let again = tidy, guard = 0; again && guard < 12; guard++) {
    again = false;
    for (let i = 0; i < order.length; i++) for (let L = 1; L <= 3 && i + L <= order.length; L++) for (let j = 0; j <= order.length - L; j++) {
      const o = order.slice(), cut = o.splice(i, L); o.splice(j, 0, ...cut); const t = total(o);
      if (t < best - 0.05) { best = t; order = o; again = true; }
    }
  }
  const stops = [], out = []; at = start; let minutes = 0, lifts = 0;
  for (const id of order) {
    const { P } = reach(at); const up = [];
    const way = [ends[id].top]; for (let n = ends[id].top; P[n] >= 0; n = P[n]) { const l = liftTop.get(P[n] + '>' + n); if (l) up.unshift(l); way.unshift(P[n]); }
    for (let i = 1, from = 0; i <= way.length; i++) { // the way there: ski, lift, ski, lift …
      const l = i < way.length && liftTop.get(way[i - 1] + '>' + way[i]); if (!l && i < way.length) continue;
      if (i - 1 > from) addParts(out, describe(way.slice(from, i)), []);
      if (l) out.push({ lift: l, min: liftMin(l), line: g.stations[l].bottom === way[i - 1] ? lift[l].line : lift[l].line.slice().reverse() }); from = i;
    }
    const run = pathThrough(g, ends[id].top, ends[id].bottom, [id]); if (run) addParts(out, describe(run), [id]);
    if (!Number.isFinite(T(at, ends[id].top))) problems.push(`tour ${day.title}: cannot reach ${id}`);
    minutes += T(at, ends[id].top) + piste[id].len / SPEED[piste[id].grade] / 60; lifts += up.length;
    stops.push({ lifts: up, piste: id }); at = ends[id].bottom;
  }
  const steps = finish(out);
  if (verbose) console.log(`\n[${day.title}] ${order.length} runs, ${lifts} lifts, ${(minutes / 60).toFixed(1)} h\n  ` + stops.map((s) => s.lifts.map((l) => '⇡' + l).join(' ') + ' ' + s.piste).join(' · '));
  return { title: day.title, start: day.start, minutes: Math.round(steps.reduce((t, s) => t + s.min, 0) / 5) * 5, lifts, stops, optional, ...totals(steps), steps };
}
const unlinked = [];
function autoDays() { // no day plan written for this resort: start where most pistes can be reached, split by time
  const todo = official.filter((p) => !p.ungroomed), lifts = m.lifts.filter((l) => !avoid.includes(l.id)); if (!todo.length || !lifts.length) { unlinked.push(...official.map((p) => p.id)); return []; }
  const easy = (id, from) => { // reachable with at most 40 m of climbing on foot
    const { T, P } = from; let n = ends[id].top, up = 0; if (T[n] >= 600) return false;
    for (; P[n] >= 0; n = P[n]) if (!liftTop.has(P[n] + '>' + n)) up += Math.max(0, g.N[n].z - g.N[P[n]].z); return up <= 40;
  };
  const scan = lifts.map((l) => { const t = timeFrom(g, g.stations[l.id].bottom, gradeOf, (x) => (avoid.includes(x) ? 999 : liftMin(x)), (o) => !piste[o]?.ungroomed); return { l, ids: todo.filter((p) => easy(p.id, t)).map((p) => p.id) }; });
  const { l, ids } = scan.reduce((a, b) => (b.ids.length > a.ids.length || (b.ids.length === a.ids.length && b.l.bottom < a.l.bottom) ? b : a));
  unlinked.push(...todo.map((p) => p.id).filter((id) => !ids.includes(id))); if (!ids.length) return [];
  const has = (set) => (p) => set.includes(p.id), whole = tour({ title: '', start: l.id, has: has(ids) }, false), n = Math.max(1, Math.round(whole.minutes / 300)), size = Math.ceil(ids.length / n), order = whole.stops.map((s) => s.piste);
  const rough = official.filter((p) => p.ungroomed).map((p) => p.id); // listed once, with the last day
  return Array.from({ length: n }, (_, k) => ({ title: '', start: l.id, has: has([...order.slice(k * size, (k + 1) * size), ...(k === n - 1 ? rough : [])]) })).filter((d) => ids.some((id) => d.has({ id })));
}
const named = new Set((cfg.days ?? []).flatMap((d) => d.pistes ?? []));
const days = cfg.days?.map((d) => ({ ...d, has: (p) => (named.has(p.id) ? !!d.pistes?.includes(p.id) : !!d.sectors?.includes(p.sector)) })) ?? autoDays();
const grand = days.map((d) => tour(d));

// ── Landscape ───────────────────────────────────────────────────────────────────────────
const ctx = JSON.parse(fs.readFileSync(resort.file('raw/context.json'))).elements;
const peaksAbove = cfg.peaksAbove ?? m.pistes.map((p) => p.top).sort((a, b) => a - b)[m.pistes.length >> 1] - 100;
const feats = { water: [], forest: [], glacier: [], road: [] }, labels = [], places = [];
const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0) / 2) * KX * K;
for (const e of ctx) {
  const t = e.tags ?? {}, kind = t.natural === 'water' ? 'water' : t.natural === 'glacier' ? 'glacier' : t.natural === 'wood' || t.landuse === 'forest' ? 'forest' : t.highway ? 'road' : null;
  const ring = (gm) => gm.map((p) => [p.lon, p.lat]);
  if (kind === 'road') { feats.road.push(thin(ring(e.geometry), 6).map(r5)); continue; }
  if (kind) {
    let rings = [];
    if (e.type === 'way') rings = [[ring(e.geometry)]];
    else if (e.members) {
      const join = (role) => { const pool = e.members.filter((x) => x.type === 'way' && x.geometry && (x.role || 'outer') === role).map((x) => ring(x.geometry)); const done = [];
        while (pool.length) { let c = pool.shift(); for (let ok = true; ok && dist(c[0], c.at(-1)) > 1;) { ok = false; for (let i = 0; i < pool.length; i++) { const q = pool[i]; if (dist(c.at(-1), q[0]) < 1) c = c.concat(q.slice(1)); else if (dist(c.at(-1), q.at(-1)) < 1) c = c.concat(q.slice(0, -1).reverse()); else continue; pool.splice(i, 1); ok = true; break; } } if (c.length > 3) done.push(c); } return done; };
      const inner = join('inner'); rings = join('outer').map((o, i) => [o, ...(i ? [] : inner)]);
    }
    for (const poly of rings) if (area(poly[0]) > (kind === 'water' ? 1500 : 6000)) feats[kind].push(poly.map((r) => thin(r, 6).map(r5)).filter((r) => r.length > 3));
    continue;
  }
  const p = e.type === 'node' ? [e.lon, e.lat] : e.bounds ? [(e.bounds.minlon + e.bounds.maxlon) / 2, (e.bounds.minlat + e.bounds.maxlat) / 2] : null; if (!p) continue;
  if (t.natural === 'peak' && +t.ele > peaksAbove) labels.push({ kind: 'peak', name: t.name.split(' / ')[0], ele: Math.round(+t.ele), p: r5(p) });
  if (t.place && t.name && !cfg.villages) labels.push({ kind: 'village', name: t.name, p: r5(p) });
  const nearest = () => Math.min(...m.pistes.flatMap((q) => q.lines.flat()).map((q) => dist(q, p)));
  if (['restaurant', 'cafe', 'bar', 'fast_food'].includes(t.amenity) && t.name) { const z = Math.round(elev(p)); if (nearest() < 180) places.push({ kind: 'food', name: t.name, z, p: r5(p) }); }
  if (t.amenity === 'toilets' && nearest() < 150) places.push({ kind: 'wc', name: 'Toilets', z: Math.round(elev(p)), p: r5(p) });
  if ((t.tourism === 'viewpoint' || t.tourism === 'picnic_site') && nearest() < 250) places.push({ kind: t.tourism === 'viewpoint' ? 'view' : 'picnic', name: t.name ?? (t.tourism === 'viewpoint' ? 'Viewpoint' : 'Picnic area'), z: Math.round(elev(p)), p: r5(p) });
}
for (const [name, lon, lat] of cfg.villages ?? []) labels.push({ kind: 'village', name, p: [lon, lat] });

const covered = new Set(routes.flatMap((r) => r.steps.filter((s) => s.piste).map((s) => s.piste)));
const counts = (l) => l.reduce((c, p) => ((c[p.grade] = (c[p.grade] ?? 0) + 1), c), {});
const osmDate = JSON.parse(fs.readFileSync(resort.file('raw/pistes.json'))).osm3s.timestamp_osm_base.slice(0, 10);
// What the app needs to know about the resort itself, and a coarse height grid for aiming the camera.
const pts = [...m.pistes.flatMap((p) => p.lines.flat()), ...m.lifts.flatMap((l) => l.line)], round = (v) => +v.toFixed(4), ext = (k, f) => round(f(...pts.map((p) => p[k])));
const uphill = m.pistes.reduce((s, p) => { const a = p.mainRaw[0], b = p.mainRaw.at(-1); return [s[0] + (a[0] - b[0]) * KX, s[1] + (a[1] - b[1]) * K]; }, [0, 0]);
const bearing = cfg.bearing ?? (Math.round((Math.atan2(uphill[0], uphill[1]) * 180) / Math.PI / 15) * 15 + 360) % 360; // look up the slopes
const low = Math.min(...m.pistes.map((p) => p.bottom)), GN = cfg.grid ?? 48, ground = Array.from({ length: GN * GN }, (_, i) => Math.round(elev([WEST + ((i % GN) / (GN - 1)) * (EAST - WEST), NORTH - (Math.floor(i / GN) / (GN - 1)) * (NORTH - SOUTH)]) || low));
const { name, main, season, map, links = [], patrol = [], emergency = '112', text = {}, advice = {}, credits = {}, relief = 'aws', hoursAsOf, lastLifts = [], closed = [], status } = cfg;
const mapHere = !!map?.image && fs.existsSync(resort.file(map.image)); // without the picture, Paper is a link to the resort's own PDF
for (const id of [...Object.keys({ ...cfg.hours, ...cfg.hoursDown }), ...lastLifts.flatMap(([, ids]) => ids)]) if (!lift[id]) problems.push(`hours: unknown lift ${id}`);
for (const id of closed) if (!piste[id]) problems.push(`closed: unknown piste ${id}`);
const guide = {
  resort: { id: resort.id, name, main, season, ...(map && (mapHere || map.pdf) && { map: { ...(mapHere && { image: map.image, ...(map.lines && fs.existsSync(resort.file(map.lines)) && { lines: map.lines }) }), pdf: map.pdf, credit: map.credit, sameWay: cfg.bearing != null } }), links, patrol, emergency, text, advice, credits, relief, bearing, hoursAsOf, lastLifts, closed, status, south: MID[1] < 0, listed: !!resort.OFFICIAL, bounds: [[ext(0, Math.min), ext(1, Math.min)], [ext(0, Math.max), ext(1, Math.max)]], ground: { box: cfg.bbox, n: GN, z: ground } },
  meta: { osmDate, official: cfg.official, mapped: counts(official), unmapped: m.unmapped, inRoutes: official.filter((p) => covered.has(p.id)).length, inTour: new Set(grand.flatMap((d) => d.stops.map((s) => s.piste))).size },
  i18n: resort.i18n, sectors: resort.SECTORS ?? { all: { name, side: '' } }, pistes: m.pistes.map(({ mainRaw, ...p }) => ({ ...p, steep: p.lines.map(slopes), lines: p.lines.map((l) => thin(l, 2).map(r5)) })), links: m.links, freeride: m.freeride, areas: m.areas, parks: m.parks, tours: m.tours, lifts: m.lifts.map((l) => ({ ...l, ...(cfg.hours?.[l.id] && { hours: cfg.hours[l.id] }), ...(cfg.hoursDown?.[l.id] && { hoursDown: cfg.hoursDown[l.id] }) })), routes, tour: grand, unlinked, must: MUST,
};
if (problems.length) { console.error('\nROUTE PROBLEMS\n' + problems.map((p) => ' ✗ ' + p).join('\n')); if (!process.argv.includes('--force')) process.exit(1); }
fs.mkdirSync(resort.file('data'), { recursive: true });
fs.writeFileSync(resort.file('data/guide.json'), JSON.stringify(guide));
fs.writeFileSync(resort.file('data/context.json'), JSON.stringify({ ...feats, labels, places }));
await writeIndex();
console.log(`${name}: pistes ${official.length} listed + ${m.pistes.length - official.length} OSM-only · lifts ${m.lifts.length} · routes ${routes.length} covering ${guide.meta.inRoutes} · days ${grand.length} covering ${guide.meta.inTour}${unlinked.length ? ` · ${unlinked.length} not linked to a lift` : ''}`);
if (m.split.length) console.log(`Drawn in more than one part, with the gap between them:\n${m.split.map((t) => '  ' + t).join('\n')}`);
