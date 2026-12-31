// A route as a journey: where each step starts and ends along the line, its laps, and a timetable.
// Nothing here touches the page, so the tests can run it directly.
export const REST = 1.15; // short breaks on top of lifts, queues and skiing
export const LUNCH = { from: 12 * 60 + 15, long: 45, rest: 60 }; // stop after 12:15, if at least an hour of the route is left
const R = 111319.49, rad = Math.PI / 180;

export const minutesOf = (t) => { const [h, m] = t.split(':'); return +h * 60 + +m; };
export const clockText = (t) => { const r = Math.round(t / 5) * 5; return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };
export const hoursOf = (lift, down) => { const h = (down && lift?.hoursDown) || lift?.hours; return h ? h.split('–').map(minutesOf) : null; }; // riding down can go on for longer

// steps as in guide.json: { lift | piste | link, line, len, min, from, to, z }
export function journey(steps) {
  const kx = R * Math.cos(steps[0].line[0][1] * rad), path = [], S = []; let d = 0, t = 0; // path: [lon, lat, metres so far, step]
  steps.forEach((s, i) => {
    const a = d; for (const p of s.line) { const q = path.at(-1); if (q) { const m = Math.hypot((p[0] - q[0]) * kx, (p[1] - q[1]) * R); if (m < 0.5 && q[3] === i) continue; d += m; } path.push([p[0], p[1], d, i]); }
    S.push({ a: i ? a : 0, b: d, t, min: s.min }); t += s.min;
  });
  const laps = []; steps.forEach((s, i) => { if (!laps.length || (s.lift && !steps[i - 1].lift)) laps.push([]); laps.at(-1).push(i); });
  return { steps, path, kx, S, laps, length: d, minutes: t };
}

// The point `m` metres along: [lon, lat, step, share of that step].
export function pointAt(j, m) {
  const P = j.path; let a = 0, b = P.length - 1; while (b - a > 1) { const c = (a + b) >> 1; P[c][2] <= m ? (a = c) : (b = c); }
  const f = Math.max(0, Math.min(1, (m - P[a][2]) / (P[b][2] - P[a][2] || 1))), i = m >= j.length ? P[b][3] : f > 0 ? P[b][3] : P[a][3], s = j.S[i];
  return [P[a][0] + (P[b][0] - P[a][0]) * f, P[a][1] + (P[b][1] - P[a][1]) * f, i, Math.max(0, Math.min(1, (m - s.a) / (s.b - s.a || 1)))];
}

// When each lap starts if you set off at `start` (minutes after midnight), waiting for lifts to open, and which lifts have closed by then.
export function timetable(j, lifts, start) {
  let t = start, eaten = start > LUNCH.from - 75; const late = new Set(), laps = j.laps.map((lap) => {
    const left = (j.minutes - j.S[lap[0]].t) * REST, o = { t, lunch: false }; if (!eaten && t >= LUNCH.from && left > LUNCH.rest) { eaten = o.lunch = true; t += LUNCH.long; o.t = t; }
    for (const i of lap) { const s = j.steps[i], h = s.lift && hoursOf(lifts[s.lift], s.down); if (h) { t = Math.max(t, h[0]); if (i === lap[0]) o.t = t; if (t > h[1]) late.add(i); } t += s.min * REST; }
    return o;
  });
  return { laps, late, end: t };
}

// Nearest point of a line to p, in metres: { d: distance, m: metres along the line }.
export function nearest(line, p, kx) {
  let best = { d: Infinity, m: 0 }, m = 0;
  for (let i = 1; i < line.length; i++) {
    const ax = (line[i - 1][0] - p[0]) * kx, ay = (line[i - 1][1] - p[1]) * R, dx = (line[i][0] - line[i - 1][0]) * kx, dy = (line[i][1] - line[i - 1][1]) * R, q = dx * dx + dy * dy, f = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0, d = Math.hypot(ax + dx * f, ay + dy * f);
    if (d < best.d) best = { d, m: m + Math.sqrt(q) * f }; m += Math.sqrt(q);
  }
  return best;
}

// Keeps your place on a route from position fixes. A route passes the same spot more than once, so every place on it, in cells
// of about 25 m, carries a cost: how badly the fixes so far fit having got there, in distance and in time. The cheapest cell is
// where you are. One odd fix, a stop for lunch, or a phone that slept in a pocket cannot move you to the wrong lap.
const CELL = 25, WAIT = 4, PACE = 0.3, CAP = 6, LEAP = 9, FAST = 22; // metres, minutes to board a lift, cost per minute off the plan, most one fix can cost, cost of a leap to elsewhere, m/s
export function follower(j) {
  const n = Math.max(2, Math.ceil(j.length / CELL)), [X, Y, P, M, D, near1] = Array.from({ length: 6 }, () => new Float64Array(n + 1)), K = new Uint16Array(n + 1); // of each cell: place, planned minutes, metres along, distance to the fix, nearest point; and its step
  for (let i = 0; i <= n; i++) { M[i] = (j.length * i) / n; const q = pointAt(j, M[i]), s = j.S[q[2]], w = j.steps[q[2]].lift && s.min > WAIT ? WAIT : 0; X[i] = q[0] * j.kx; Y[i] = q[1] * R; K[i] = q[2]; P[i] = s.t + (q[3] > 0 ? w : 0) + q[3] * (s.min - w); }
  let cost = null, then = 0, step = 0, chosen = null, last = null;
  const least = (f) => { let k = -1; for (let i = 0; i <= n; i++) if (f(K[i]) && (k < 0 || cost[i] < cost[k])) k = i; return k; };
  return {
    jump(k) { step = k; chosen = k; cost = last = null; }, // chosen by hand
    // fix: { p: [lon, lat], acc: metres, t: ms }. Returns { step, m, left } or { off: metres from the route }
    fix({ p, acc, t }) {
      const dt = (t - then) / 1000; if (last && dt < 2.5) return last; // a few seconds between fixes are enough
      const x = p[0] * j.kx, y = p[1] * R, reach = Math.max(35, Math.min(80, acc)); let near = Infinity;
      for (let i = 0; i <= n; i++) { const a = i ? i - 1 : 0, dx = X[i] - X[a], dy = Y[i] - Y[a], q = dx * dx + dy * dy, f = q ? Math.max(0, Math.min(1, ((x - X[a]) * dx + (y - Y[a]) * dy) / q)) : 1, ex = X[a] + dx * f - x, ey = Y[a] + dy * f - y; D[i] = Math.sqrt(ex * ex + ey * ey); near1[i] = M[a] + (M[i] - M[a]) * f; if (D[i] < near) near = D[i]; }
      const miss = (i) => Math.min(CAP, 2 * (D[i] / reach) ** 2), next = new Float64Array(n + 1);
      if (!cost) {
        if (near > reach && chosen == null) return { off: near };
        for (let i = 0; i <= n; i++) next[i] = miss(i) + 0.03 * P[i] + (chosen == null || K[i] === chosen ? 0 : K[i] > chosen ? 4 : 8); if (chosen == null && Math.hypot(X[0] - x, Y[0] - y) < 250) next[0] = 0;
      } else {
        const back = Math.ceil((FAST * dt + 75) / CELL), leap = cost.reduce((a, b) => Math.min(a, b)) + LEAP, weight = Math.min(1, dt / 10), gone = dt / 60;
        for (let i = 0; i <= n; i++) { let v = leap + (K[i] < step ? 3 : 0); for (let k = Math.max(0, i - back), e = Math.min(n, i + 2); k <= e; k++) { const o = cost[k] + PACE * Math.abs(P[i] - P[k] - gone) + (k > i ? k - i : 0); if (o < v) v = o; } next[i] = v + weight * miss(i); }
      }
      cost = next;
      then = t; chosen = null; let k = least(() => true); const stay = least((s) => s === step || s === step + 1); if (stay >= 0 && K[k] !== step && K[k] !== step + 1 && cost[stay] < cost[k] + 1.5) k = stay; // no flicker between equals
      if (D[k] > 1.5 * reach) { last = { off: near }; return last; }
      step = K[k]; const m = Math.max(j.S[step].a, near1[k]); last = { step, m, left: Math.max(0, j.S[step].b - m) }; return last;
    },
  };
}

// The steepness digits of a stretch with heights `z` at equal distances: 0 for under 15 %, then 25, 35, 45, and 4 for more.
export const steepness = (z, len) => z.slice(1).map((b, i) => [15, 25, 35, 45].filter((v) => (Math.abs(b - z[i]) / (len / (z.length - 1))) * 100 >= v).length).join('');

// Cut a line into stretches of the same steepness. `steep` has one digit for every equal part of the line.
export function bySteepness(line, steep, kx) {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot((line[i][0] - line[i - 1][0]) * kx, (line[i][1] - line[i - 1][1]) * R));
  const len = at.at(-1), n = steep.length, put = (m) => { let i = 1; while (i < at.length - 1 && at[i] < m) i++; const f = (m - at[i - 1]) / (at[i] - at[i - 1] || 1); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * f, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * f]; }, out = [];
  for (let k = 0; k < n;) { let e = k; while (e < n && steep[e] === steep[k]) e++; const a = (k / n) * len, b = (e / n) * len; out.push([+steep[k], [put(a), ...line.filter((_, i) => at[i] > a && at[i] < b), put(b)]]); k = e; }
  return out;
}
