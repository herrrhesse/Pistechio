// Reads the lines of a printed piste map out of its PDF, and lays the real pistes over them.
import { execFileSync } from 'node:child_process'; import { heights } from '../../js/camera.js';
const R = 111319.49; export const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const length = (p) => p.slice(1).reduce((t, b, i) => t + gap(b, p[i]), 0);
export function resample(p, step) {
  const L = length(p), n = Math.max(1, Math.round(L / step)), out = [p[0]]; let i = 1, sum = 0;
  for (let k = 1; k < n; k++) { const t = (L * k) / n; while (i < p.length - 1 && sum + gap(p[i], p[i - 1]) < t) { sum += gap(p[i], p[i - 1]); i++; } const f = (t - sum) / (gap(p[i], p[i - 1]) || 1); out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]); }
  return [...out, p.at(-1)];
}

// Every stroked line of page 1 in pixels of the picture, numbered in the order the PDF draws them. Rows of small stars, which mark
// ungroomed runs, come after them, from 2000 on. `star` is the colour the stars are filled with.
export function readInk(pdf, dpi, star) {
  const K = dpi / 72, lines = [], dots = []; let c = null, fill = false; const attr = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  for (const raw of execFileSync('mutool', ['draw', '-F', 'trace', pdf, '1'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\n')) {
    const t = raw.trim();
    if (t.startsWith('<stroke_path') || t.startsWith('<fill_path')) { const a = attr(t); fill = t[1] === 'f'; c = fill && a.color !== star ? null : { m: a.transform.split(' ').map(Number), subs: [] }; continue; }
    if (!c) continue; const put = (x, y) => { const [a, b, d, e, f, g] = c.m; return [(a * x + d * y + f) * K, (b * x + e * y + g) * K]; };
    if (/^<\/(stroke|fill)_path/.test(t)) {
      if (!fill) lines.push(...c.subs); else { const p = c.subs.flat(), x = p.map((q) => q[0]), y = p.map((q) => q[1]), w = Math.max(...x) - Math.min(...x), h = Math.max(...y) - Math.min(...y), o = [Math.min(...x) + w / 2, Math.min(...y) + h / 2]; if (p.length >= 20 && w > 4 && w < 7 && h > 4 && h < 7 && !dots.some((q) => gap(q, o) < 2)) dots.push(o); }
      c = null; continue;
    }
    if (t.startsWith('<moveto')) { const a = attr(t); c.subs.push([put(+a.x, +a.y)]); } else if (t.startsWith('<lineto')) { const a = attr(t); c.subs.at(-1).push(put(+a.x, +a.y)); } else if (t.startsWith('<closepath')) c.subs.at(-1).push(c.subs.at(-1)[0]);
    else if (t.startsWith('<curveto')) { const a = attr(t), s = c.subs.at(-1), p = [s.at(-1), put(+a.x1, +a.y1), put(+a.x2, +a.y2), put(+a.x3, +a.y3)], n = fill ? 1 : Math.max(2, Math.min(40, Math.floor(length(p) / 6))); for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u; s.push([0, 1].map((i) => v ** 3 * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u ** 3 * p[3][i])); } }
  }
  const ink = new Map(lines.map((l, i) => [i, l])), left = new Set(dots.keys()); let n = 2000;
  while (left.size) { const a = left.values().next().value, row = [a]; left.delete(a); for (const end of [0, 1]) for (;;) { const e = dots[end ? row.at(-1) : row[0]], b = dots[end ? row.at(-2) : row[1]]; let best = -1, d = 11; for (const j of left) { const g = gap(dots[j], e); if (g < d && (!b || (dots[j][0] - e[0]) * (e[0] - b[0]) + (dots[j][1] - e[1]) * (e[1] - b[1]) > 0)) { d = g; best = j; } } if (best < 0) break; left.delete(best); end ? row.push(best) : row.unshift(best); } if (row.length > 3) ink.set(n++, row.map((i) => dots[i])); }
  return ink;
}

// Join numbered lines, parts of them ({ s, from, to }) and points into one line. Each piece is turned the way that fits its neighbours.
export function join(ink, items) {
  const cut = (l, a, b) => { const p = resample(l, 3), k = (q, d) => (q ? p.reduce((m, o, i) => (gap(o, q) < gap(p[m], q) ? i : m), 0) : d); return [p, k(a, null), k(b, null)]; };
  const parts = items.map((it) => { if (Array.isArray(it)) return [it]; const l = ink.get(it.s ?? it); if (!l) throw Error(`No line ${it.s ?? it} in the PDF`); if (it.s == null || (!it.from && !it.to)) return l; const [p, a, b] = cut(l, it.from, it.to); if (a != null && b != null) return a < b ? p.slice(a, b + 1) : p.slice(b, a + 1).reverse(); return { p, a, b }; }), out = [];
  const ends = (q) => (Array.isArray(q) ? [q[0], q.at(-1)] : [q.p[q.a ?? q.b]]);
  parts.forEach((q, i) => {
    const before = out.at(-1), after = parts[i + 1] && ends(parts[i + 1]);
    if (!Array.isArray(q)) { const k = q.a ?? q.b, one = q.p.slice(0, k + 1), two = q.p.slice(k); /* the open end is the one that fits the neighbour */ const near = q.a != null ? after : before && [before], d = (e) => (near ? Math.min(...near.map((n) => gap(n, e))) : 0), first = near ? d(q.p[0]) < d(q.p.at(-1)) : length(one) > length(two); q = first ? (q.a != null ? one.reverse() : one) : q.a != null ? two : two.reverse(); }
    else if (q.length > 1 && items[i].from == null) { const s = (a, b) => (before ? gap(before, a) : 0) + (after ? Math.min(...after.map((n) => gap(n, b))) : 0); if (s(q.at(-1), q[0]) < s(q[0], q.at(-1))) q = [...q].reverse(); }
    for (const p of q) if (!out.length || gap(out.at(-1), p) > 0.01) out.push(p);
  });
  return out;
}

// A guess at where any place lies on the picture, from places that are known: affine in x, y and height, plus a thin plate through the rest.
export function guesser(guide) {
  const ground = heights(guide.resort.ground), [[w, s], [e, n]] = guide.resort.bounds, lon = (w + e) / 2, lat = (s + n) / 2, kx = R * Math.cos((lat * Math.PI) / 180), at = ([x, y]) => [((x - lon) * kx) / 1000, ((y - lat) * R) / 1000, (ground(x, y) / 1000) * 2.5], r = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return { kx, fit(pairs, soft) {
    const P = pairs.map((q) => at(q[0])), N = P.length, A = P.map((p, i) => [...P.map((q, j) => (i === j ? -soft : r(p, q))), 1, ...p, ...pairs[i][1]]); for (let k = 0; k < 4; k++) A.push([...P.map((q) => (k ? q[k - 1] : 1)), 0, 0, 0, 0, 0, 0]);
    const M = A.length; for (let i = 0; i < M; i++) { let p = i; for (let k = i + 1; k < M; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = i + 1; k < M; k++) { const f = A[k][i] / A[i][i]; if (f) for (let j = i; j < M + 2; j++) A[k][j] -= f * A[i][j]; } }
    const W = Array.from({ length: M }, () => [0, 0]); for (let i = M - 1; i >= 0; i--) for (const c of [0, 1]) { let v = A[i][M + c]; for (let j = i + 1; j < M; j++) v -= A[i][j] * W[j][c]; W[i][c] = v / A[i][i]; }
    return (g) => { const p = at(g), o = [0, 0]; for (const c of [0, 1]) { let v = W[N][c] + W[N + 1][c] * p[0] + W[N + 2][c] * p[1] + W[N + 3][c] * p[2]; for (let i = 0; i < N; i++) v += W[i][c] * r(p, P[i]); o[c] = v; } return o; };
  } };
}

// The lines a piste may follow, as a net of points: neighbours on a line, crossings, and jumps from the end of one line to the next.
export function net(lines, jump = 60) {
  const N = [], E = [], link = (a, b, extra = 0) => { const d = Math.max(1, gap(N[a], N[b])); E[a].push([b, d, extra]); E[b].push([a, d, extra]); }, ends = [];
  lines.forEach((l, k) => { const p = resample(l, 6), a = N.length; p.forEach((q, i) => { N.push([q[0], q[1], k]); E.push([]); if (i) link(a + i - 1, a + i); }); ends.push(a, N.length - 1); });
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (N[i][2] !== N[j][2] && Math.abs(N[i][0] - N[j][0]) < 7 && gap(N[i], N[j]) < 7) link(i, j);
  for (const e of ends) { const best = new Map(); N.forEach((q, j) => { if (q[2] === N[e][2]) return; const d = gap(q, N[e]); if (d >= 7 && d < jump && !(d >= (best.get(q[2])?.[1] ?? Infinity))) best.set(q[2], [j, d]); }); for (const [j] of best.values()) link(e, j, 1.6); }
  return { N, E };
}
// Walk along the net at the pace of the guessed line Q (points in pixels), at the least cost. Returns [index in Q, point] pairs and the mean miss in pixels.
// With `own`, lines outside that set cost extra: they are only used where the piste's own line does not lead.
export function follow({ N, E }, Q, slack = 28, own = null) {
  const n = Q.length, M = N.length, ds = Q.map((q, i) => (i ? gap(q, Q[i - 1]) : 0)), dir = Q.map((_, i) => { const a = Q[Math.max(0, i - 3)], b = Q[Math.min(n - 1, i + 3)], d = gap(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
  const off = (i, m) => Math.min(8, (gap(Q[i], N[m]) / slack) ** 1.5), best = new Float64Array(n * M).fill(Infinity), prev = new Int32Array(n * M).fill(-1), H = [];
  const push = (v) => { let i = H.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  const go = (c, i, m, from) => { const k = i * M + m; if (c < best[k]) { best[k] = c; prev[k] = from; push([c, k]); } }; for (let m = 0; m < M; m++) go(off(0, m) * 25, 0, m, -1);
  while (H.length) {
    const [c, k] = pop(), i = Math.floor(k / M), m = k % M; if (c > best[k]) continue;
    if (i === n - 1) { const out = []; for (let q = k; q >= 0; q = prev[q]) out.push([Math.floor(q / M), N[q % M]]); out.reverse(); return { pairs: out, miss: out.reduce((t, [a, p]) => t + gap(Q[a], p), 0) / out.length }; }
    go(c + ds[i + 1] * (off(i + 1, m) + 0.4), i + 1, m, k);
    for (const [b, w, extra] of E[m]) { const turn = 1 - ((N[b][0] - N[m][0]) * dir[i][0] + (N[b][1] - N[m][1]) * dir[i][1]) / w, e = w * (extra + 0.5 * turn + (own && !own.has(N[b][2]) ? 1.2 : 0)); go(c + w * (off(i, b) + 0.4) + e, i, b, k); go(c + ((w + ds[i + 1]) / 2) * (off(i + 1, b) + 0.2) + e, i + 1, b, k); }
  }
}
// The shortest way along the net between two points close to it.
export function along({ N, E }, a, b) {
  const near = (q) => N.reduce((m, p, i) => (gap(p, q) < gap(N[m], q) ? i : m), 0), s = near(a), e = near(b), d = new Map([[s, 0]]), prev = new Map(), open = new Set([s]), max = 3 * gap(a, b) + 60; if (gap(N[s], a) > 14 || gap(N[e], b) > 14) return null;
  while (open.size) { let k = -1; for (const i of open) if (k < 0 || d.get(i) < d.get(k)) k = i; open.delete(k); if (k === e) { const out = [b]; for (let i = e; i != null; i = prev.get(i)) out.push([N[i][0], N[i][1]]); return [...out, a].reverse(); } for (const [j, w] of E[k]) { const v = d.get(k) + w; if (v < max && v < (d.get(j) ?? Infinity)) { d.set(j, v); prev.set(j, k); open.add(j); } } }
  return null;
}
