// Ski graph: piste points joined downhill, lifts joined uphill, short skates in between.
// Used to turn a list like "lift A, piste B, lift C" into a real line on the ground and
// to refuse it when the pieces do not actually connect.
import { dist, elev, densify, KX } from './geo.mjs';

const CELL = Math.min(45, 0.0006 * KX * 0.95); // narrowest side of a hash cell, metres
const STEP = 20, LINK = 40, STATION = 140;
export const SPEED = { green: 3, blue: 4, red: 4.5, black: 3.2 }; // m/s, average incl. short stops
export const LIFT_WAIT = 4; // minutes for queue + boarding

class Heap {
  constructor() { this.a = []; }
  push(k, v) { const a = this.a; let i = a.length; a.push([k, v]); while (i) { const p = (i - 1) >> 1; if (a[p][0] <= k) break; a[i] = a[p]; i = p; } a[i] = [k, v]; }
  pop() {
    const a = this.a, top = a[0], x = a.pop();
    if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= x[0]) break; a[i] = a[c]; i = c; } a[i] = x; }
    return top;
  }
  get size() { return this.a.length; }
}

export function buildGraph(segments, lifts) {
  const N = []; // {p, z, owner}
  const adj = []; // [to, metres, up, kind, ref]
  const add = (p, z, owner) => { N.push({ p, z, owner }); adj.push([]); return N.length - 1; };
  const join = (a, b, m, kind, ref) => {
    const dz = N[b].z - N[a].z;
    adj[a].push([b, m, Math.max(0, dz), kind, ref]);
    adj[b].push([a, m, Math.max(0, -dz), kind, ref]);
  };
  for (const s of segments) {
    const pts = densify(s.line, STEP);
    const raw = pts.map(elev);
    // smooth out DEM noise so flat traverses do not look like climbs
    const z = raw.map((_, i) => { let t = 0, c = 0; for (let k = Math.max(0, i - 2); k <= Math.min(raw.length - 1, i + 2); k++) { t += raw[k]; c++; } return t / c; });
    let prev = -1;
    pts.forEach((p, i) => { const n = add(p, z[i], s.owner); if (prev >= 0) join(prev, n, dist(pts[i - 1], p), 'ski', s.owner); prev = n; });
  }
  const pisteCount = N.length;
  const cell = 0.0006, key = (p) => Math.floor(p[0] / cell) + ':' + Math.floor(p[1] / cell);
  const hash = new Map();
  for (let i = 0; i < pisteCount; i++) { const k = key(N[i].p); (hash.get(k) ?? hash.set(k, []).get(k)).push(i); }
  const near = (p, r) => {
    const out = [], n = Math.ceil(r / CELL), cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const m of hash.get(cx + i + ':' + (cy + j)) ?? []) { const d = dist(p, N[m].p); if (d <= r) out.push([m, d]); }
    return out;
  };
  for (let i = 0; i < pisteCount; i++) for (const [m, d] of near(N[i].p, LINK)) if (m > i + 1) join(i, m, d, 'link');
  const stations = {};
  for (const l of lifts) {
    const ends = [l.line[0], l.line.at(-1)].map((p) => add(p, elev(p), 'lift:' + l.id));
    for (const e of ends) {
      let c = near(N[e].p, STATION); if (!c.length) c = near(N[e].p, 260);
      for (const [m, d] of c) join(e, m, d, 'link');
    }
    stations[l.id] = { bottom: ends[0], top: ends[1] };
  }
  // lift-to-lift walks across a station plaza
  const st = Object.values(stations).flatMap((s) => [s.bottom, s.top]);
  for (const a of st) for (const b of st) if (a < b) { const d = dist(N[a].p, N[b].p); if (d < 220) join(a, b, d, 'link'); }
  return { N, adj, stations, near };
}

const cost = (m, up, kind) => m * (kind === 'link' ? 2.5 : 1) + up * 14;

// Cheapest way from one node to another. Moving on the pistes in `prefer` is nearly free, so
// the path follows the requested runs; `avoid(owner)` prices out runs above the route's grade.
export function pathThrough(g, from, to, prefer = [], avoid = () => false) {
  const n = g.N.length, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1);
  const h = new Heap(); D[from] = 0; h.push(0, from);
  while (h.size) {
    const [d, i] = h.pop(); if (d > D[i]) continue; if (i === to) break;
    for (const [j, m, up, kind, ref] of g.adj[i]) {
      const c = (ref && prefer.includes(ref) ? 0.12 * m + up * 14 : cost(m, up, kind) * (ref && avoid(ref) ? 40 : 1.6)) + 0.01;
      if (d + c < D[j]) { D[j] = d + c; P[j] = i; h.push(d + c, j); }
    }
  }
  if (!Number.isFinite(D[to])) return null;
  const out = []; for (let s = to; s >= 0; s = P[s]) out.push(s);
  return out.reverse();
}

// Travel times over the whole graph in minutes, lifts included. Returns a function: from one node, {T, P} to all others,
// P for reconstruction. The costs are worked out once, because a large resort asks for this hundreds of times.
export function travel(g, gradeOf, liftMinutes, allowed = () => true) {
  const n = g.N.length, up = new Map();
  for (const [id, s] of Object.entries(g.stations)) { (up.get(s.bottom) ?? up.set(s.bottom, []).get(s.bottom)).push([s.top, liftMinutes(id)]); if (g.bidi?.has(id)) (up.get(s.top) ?? up.set(s.top, []).get(s.top)).push([s.bottom, liftMinutes(id)]); }
  const first = new Int32Array(n + 1), to = [], min = [];
  for (let i = 0; i < n; i++) {
    for (const [j, m, u, kind, ref] of g.adj[i]) if (!ref || allowed(ref)) { to.push(j); min.push(m / (kind === 'ski' ? SPEED[gradeOf(ref)] ?? 3.5 : 1) / 60 + u * 0.12); }
    for (const [j, t] of up.get(i) ?? []) { to.push(j); min.push(t); }
    first[i + 1] = to.length;
  }
  const TO = Int32Array.from(to), MIN = Float64Array.from(min);
  return (from) => {
    const T = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), h = new Heap(); T[from] = 0; h.push(0, from);
    while (h.size) {
      const [d, i] = h.pop(); if (d > T[i]) continue;
      for (let k = first[i]; k < first[i + 1]; k++) { const j = TO[k], t = d + MIN[k]; if (t < T[j]) { T[j] = t; P[j] = i; h.push(t, j); } }
    }
    return { T, P };
  };
}
