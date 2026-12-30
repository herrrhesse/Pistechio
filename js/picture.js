// The picture of what you have skied, for sharing: the pistes on the real terrain, in one of five frames. It is drawn on this device.
// All sizes are for a picture 1080 wide; `k` says how many real pixels each of those gets.
import { heights } from './camera.js';
const R = 111319.49, rad = Math.PI / 180, ALL = ['green', 'blue', 'red', 'black'];
const CJK = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC"', COND = `"Barlow Condensed",Barlow,${CJK},sans-serif`, SANS = `Barlow,"Segoe UI",${CJK},system-ui,sans-serif`;
export const SHAPES = { post: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };

// ── colours ──
const DAY = { green: '#12873f', blue: '#0f6fd0', red: '#d8192b', black: '#14181d', case: '#ffffff' }, NIGHT = { green: '#3fc56b', blue: '#4ea6ff', red: '#ff5f66', black: '#10151b', case: '#0f1722', edge: '#eef3f8' }; // edge: a pale rim, so black pistes show on a dark ground
const SNOW = ['#8ea9cf', '#d3e0f1', '#ffffff'], one = (v) => Object.fromEntries([...ALL, 'edge'].map((g) => [g, v]));
export const FRAMES = {
  nut: {
    pistachio: { shell: '#f3dfb4', rim: '#d9b272', kernel: '#7db32f', dark: '#17301a', ink: '#17301a', soft: '#5d5a35', strap: '#f2570c', snow: SNOW, water: '#8cc7e6', rest: '#7389a8', runs: DAY },
    snow: { shell: '#eaf2fa', rim: '#b9cee4', kernel: '#4c9be0', dark: '#12263f', ink: '#12263f', soft: '#4b627e', strap: '#f2570c', snow: ['#93a9c6', '#dbe5f1', '#ffffff'], water: '#8cc7e6', rest: '#7389a8', runs: DAY },
    sunset: { shell: '#ffd9a8', rim: '#f0a062', kernel: '#e4572e', dark: '#3a1230', ink: '#3a1230', soft: '#7c4350', strap: '#ffc247', snow: ['#b79bc4', '#f3dce2', '#fff8f0'], water: '#9fb8e0', rest: '#94799c', runs: DAY },
    night: { shell: '#1d3150', rim: '#35557f', kernel: '#8fbf3f', dark: '#0b1526', ink: '#eef5ff', soft: '#a9bdd8', strap: '#b9d65a', snow: ['#0f1d33', '#24395a', '#4a6690'], water: '#0b1a30', rest: '#7f98bd', runs: NIGHT },
  },
  pass: {
    patrol: { bg: '#d9430f', strap: '#17202b', head: '#17202b', onHead: '#ffffff', card: '#ffffff', ink: '#17202b', soft: '#5b6875', snow: SNOW, water: '#8cc7e6', rest: '#7389a8', runs: DAY },
    glacier: { bg: '#5fb2dc', strap: '#ffffff', head: '#0e4f9e', onHead: '#ffffff', card: '#ffffff', ink: '#10233c', soft: '#51657e', snow: SNOW, water: '#8cc7e6', rest: '#7389a8', runs: DAY },
    pistachio: { bg: '#b9d65a', strap: '#17301a', head: '#3f6d0e', onHead: '#ffffff', card: '#fffdf4', ink: '#17301a', soft: '#58663f', snow: ['#a4b79a', '#e2ead2', '#ffffff'], water: '#8cc7e6', rest: '#7d9075', runs: DAY },
    black: { bg: '#262b33', strap: '#b9d65a', head: '#b9d65a', onHead: '#17301a', card: '#12161c', ink: '#f2f5f8', soft: '#a3afbd', snow: ['#1a2230', '#2e3a4d', '#56667f'], water: '#121a28', rest: '#8494aa', runs: NIGHT },
  },
  topo: {
    paper: { bg: '#fbf7ea', ink: '#2c2a24', soft: '#6b6555', line: '#c89b6a', ice: '#5aa6d6', iceFill: '#e6f3f8', wood: '#dbe6c3', water: '#a9d6ec', rest: '#8d8573', runs: DAY },
    blueprint: { bg: '#16458f', ink: '#ffffff', soft: '#c3d6f3', line: '#5c86c9', ice: '#a5c8f5', iceFill: '#1d50a0', wood: '#1a4b93', water: '#0f3778', rest: '#9fbbe6', runs: { green: '#7be495', blue: '#8fd0ff', red: '#ff9a93', black: '#0a1f45', case: '#16458f', edge: '#ffffff' } },
    slate: { bg: '#1d2327', ink: '#f1ede2', soft: '#aaa798', line: '#5d5a4c', ice: '#4c86a6', iceFill: '#202c34', wood: '#232d27', water: '#17303d', rest: '#8b897c', runs: { ...NIGHT, case: '#1d2327' } },
  },
  poster: {
    bluebird: { paper: '#fbf4e4', ink: '#143a66', soft: '#4d6a8a', sky: ['#2f8fd0', '#69b6e2', '#a9d9ee'], sun: '#ffd25e', land: ['#2f5f9b', '#7fa9d6', '#cfe1f1', '#ffffff'], wood: '#1f4f6b', water: '#2f8fd0', rest: '#5a7fa8', runs: DAY },
    dawn: { paper: '#fff3df', ink: '#4a1942', soft: '#83536f', sky: ['#f2784b', '#f7a35c', '#fccf86'], sun: '#fff1c9', land: ['#6a3d7c', '#b9779b', '#f3b8a5', '#fff0dd'], wood: '#4a2b63', water: '#f7a35c', rest: '#8f5d86', runs: { ...DAY, black: '#1c0f24' } },
    dusk: { paper: '#ece6f5', ink: '#1b1d4d', soft: '#5b5b8a', sky: ['#1b1d4d', '#3b3a85', '#7b62b3'], sun: '#ffb38a', land: ['#23265e', '#5458a4', '#9fa3da', '#e9e7fb'], wood: '#191b48', water: '#3b3a85', rest: '#5f64ac', runs: DAY },
    alpine: { paper: '#f4f1e1', ink: '#17301a', soft: '#5d6b4c', sky: ['#7fb7a3', '#a9d0b8', '#d6e6c8'], sun: '#f2570c', land: ['#2f5a45', '#7ba58a', '#cfe0cb', '#fdfcf3'], wood: '#1d4030', water: '#7fb7a3', rest: '#5f8a72', runs: DAY },
  },
  lines: {
    snow: { bg: '#ffffff', ink: '#15202b', soft: '#5b6875', track: '#e4e9ee', rest: '#c3ccd6', runs: DAY },
    ink: { bg: '#10161d', ink: '#ffffff', soft: '#a5b2c0', track: '#27313c', rest: '#3d4a58', runs: { ...NIGHT, case: '#10161d' } },
    orange: { bg: '#c23a0a', ink: '#fff6e6', soft: '#ffe2cc', track: '#992b04', rest: '#e08455', mono: true, runs: { ...one('#fff6e6'), case: '#c23a0a' } },
    blue: { bg: '#1557b0', ink: '#ffffff', soft: '#bcd6f7', track: '#0e4390', rest: '#5189d3', mono: true, runs: { ...one('#ffffff'), case: '#1557b0' } },
  },
};
export const swatch = (frame, look) => { const c = FRAMES[frame][look]; return [c.shell ?? c.bg ?? c.sky[1], c.kernel ?? c.head ?? c.line ?? c.land?.[0] ?? c.ink, c.sun ?? c.ice ?? c.dark ?? c.card ?? c.rest]; }; // three colours that tell it apart

// ── the ground: heights around the resort from the tiles of the 3D map, about 27 m apart ──
const grounds = new Map();
export const groundOf = (home, guide, ctx) => { if (!grounds.has(home)) { grounds.clear(); grounds.set(home, load(home, guide, ctx).catch((e) => { grounds.delete(home); throw e; })); } return grounds.get(home); };
async function load(home, guide, ctx) {
  const Z = 11, S = 512, coarse = heights(guide.resort.ground), [x0, y0, x1, y1] = (await (await fetch(home + 'data/terrain/ranges.json')).json())[Z], w = (x1 - x0 + 1) * S, h = (y1 - y0 + 1) * S, world = 2 ** Z * S; let z = new Float32Array(w * h);
  const X = (lon) => ((lon + 180) / 360) * world - x0 * S - 0.5, Y = (lat) => ((1 - Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / Math.PI) / 2) * world - y0 * S - 0.5;
  await Promise.all(Array.from({ length: (x1 - x0 + 1) * (y1 - y0 + 1) }, async (_, n) => {
    const i = n % (x1 - x0 + 1), j = (n / (x1 - x0 + 1)) | 0, r = await fetch(`${home}data/terrain/${Z}/${x0 + i}/${y0 + j}.webp`), pic = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = canvas(S, S), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0, S, S);
    const d = g.getImageData(0, 0, S, S).data; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; z[(j * S + y) * w + i * S + x] = d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768; }
  }));
  const read = (a, x, y) => { x = x < 0 ? 0 : x > w - 1.001 ? w - 1.001 : x; y = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y; const i = x | 0, j = y | 0, f = x - i, q = y - j, k = j * w + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - q) + (a[k + w] * (1 - f) + a[k + w + 1] * f) * q; };
  // Some private modes blur what a page reads from a picture, which would turn into spikes here. Then the coarse heights have to do.
  let odd = 0; const spots = guide.pistes.map((p) => p.lines[0][0]); for (const [lon, lat] of spots) if (Math.abs(read(z, X(lon), Y(lat)) - coarse(lon, lat)) > 260) odd++;
  if (odd > spots.length * 0.1) { const lonAt = (x) => ((x + 0.5 + x0 * S) / world) * 360 - 180, latAt = (y) => (2 * Math.atan(Math.exp((1 - (2 * (y + 0.5 + y0 * S)) / world) * Math.PI)) - Math.PI / 2) / rad; for (let y = 0; y < h; y++) { const lat = latAt(y); for (let x = 0; x < w; x++) z[y * w + x] = coarse(lonAt(x), lat); } }
  const blur = (a) => { const b = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, l = x ? k - 1 : k, r = x < w - 1 ? k + 1 : k; b[k] = (a[l] + 2 * a[k] + a[r]) / 4; } const c = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, u = y ? k - w : k, d = y < h - 1 ? k + w : k; c[k] = (b[u] + 2 * b[k] + b[d]) / 4; } return c; };
  z = blur(z); let soft = z; for (let i = 0; i < 3; i++) soft = blur(soft);
  // what covers the ground: red = forest, green = water, blue = glacier; at half the detail
  const m = canvas(w >> 1, h >> 1), g = m.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, m.width, m.height); g.globalCompositeOperation = 'lighter'; for (const [k, col] of [['forest', '#f00'], ['water', '#0f0'], ['glacier', '#00f']]) { g.fillStyle = col; for (const l of ctx[k] ?? []) { g.beginPath(); (Array.isArray(l[0]?.[0]) ? l.flat() : l).forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo'](X(lon) / 2, Y(lat) / 2)); g.fill(); } }
  const cover = g.getImageData(0, 0, m.width, m.height).data, on = (lon, lat, c) => { const x = (X(lon) / 2) | 0, y = (Y(lat) / 2) | 0; return x >= 0 && y >= 0 && x < m.width && y < m.height && cover[(y * m.width + x) * 4 + c] > 120; };
  return { grid: { a: soft, w, h, X, Y, cover, mw: m.width, mh: m.height }, z: (lon, lat) => read(z, X(lon), Y(lat)), soft: (lon, lat) => read(soft, X(lon), Y(lat)), on };
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), pack = ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r, blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ── maps ──
function flat({ guide, pick, area }, box) { // north up, all of `area` inside the box
  const p = (area === 'mine' ? pick : guide.pistes).flatMap((q) => q.lines.flat()), lon = p.map((q) => q[0]), lat = p.map((q) => q[1]), w = Math.min(...lon), e = Math.max(...lon), s = Math.min(...lat), n = Math.max(...lat), X = (w + e) / 2, Y = (s + n) / 2, kx = R * Math.cos(Y * rad);
  const m = Math.min(box.w / Math.max(2500, (e - w) * kx), box.h / Math.max(1800, (n - s) * R)), cx = box.x + box.w / 2, cy = box.y + box.h / 2; // m: units of the picture for a metre
  return { m, to: ([a, b]) => [cx + (a - X) * kx * m, cy - (b - Y) * R * m], from: (x, y) => [X + (x - cx) / m / kx, Y - (y - cy) / m / R] };
}
function shade(p, box, map, tones) { // snow lit from the north-west
  const step = 1.6, w = Math.ceil(box.w / step) + 2, h = Math.ceil(box.h / step) + 2, z = new Float32Array(w * h), c = canvas(w, h), g = c.getContext('2d'), out = g.createImageData(w, h), px = new Uint32Array(out.data.buffer), T = tones.map(rgb), d = step / map.m;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [lon, lat] = map.from(box.x + x * step, box.y + y * step); z[y * w + x] = p.ground.z(lon, lat); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, l = x ? k - 1 : k, r = x < w - 1 ? k + 1 : k, u = y ? k - w : k, b = y < h - 1 ? k + w : k, a = (z[r] - z[l]) / (2 * d), q = (z[b] - z[u]) / (2 * d), v = (0.62 * a + 0.62 * q + 0.95) / Math.sqrt(1 + a * a + q * q) / 1.3, t = Math.max(0, Math.min(1, v * 1.42 - 0.12)); px[k] = pack(t < 0.5 ? blend(T[0], T[1], t * 2) : blend(T[1], T[2], t * 2 - 1)); }
  g.putImageData(out, 0, 0); p.g.imageSmoothingQuality = 'high'; p.g.drawImage(c, box.x, box.y, w * step, h * step);
}
function areas(p, map, kind, fill) { p.g.fillStyle = fill; for (const l of p.ctx[kind] ?? []) { p.g.beginPath(); (Array.isArray(l[0]?.[0]) ? l.flat() : l).forEach((q, i) => p.g[i ? 'lineTo' : 'moveTo'](...map.to(q))); p.g.fill(); } }
function contours(p, box, map, every, style) { // style(level, on ice) → [colour, width]
  const step = 4.5, w = Math.ceil(box.w / step) + 1, h = Math.ceil(box.h / step) + 1, z = new Float32Array(w * h), paths = new Map(); let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [lon, lat] = map.from(box.x + x * step, box.y + y * step), v = p.ground.soft(lon, lat); z[y * w + x] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const a = z[y * w + x], b = z[y * w + x + 1], c = z[(y + 1) * w + x + 1], d = z[(y + 1) * w + x], top = Math.max(a, b, c, d), X = box.x + x * step, Y = box.y + y * step; let ice = null;
    for (let L = Math.ceil(Math.min(a, b, c, d) / every) * every; L < top; L += every) {
      const q = []; if (a < L !== b < L) q.push([X + ((L - a) / (b - a)) * step, Y]); if (b < L !== c < L) q.push([X + step, Y + ((L - b) / (c - b)) * step]); if (d < L !== c < L) q.push([X + ((L - d) / (c - d)) * step, Y + step]); if (a < L !== d < L) q.push([X, Y + ((L - a) / (d - a)) * step]); if (q.length < 2) continue;
      ice ??= p.ground.on(...map.from(X, Y), 2); const key = L * 2 + (ice ? 1 : 0); if (!paths.has(key)) paths.set(key, [L, ice, new Path2D()]); const t = paths.get(key)[2]; for (let i = 0; i + 1 < q.length; i += 2) { t.moveTo(...q[i]); t.lineTo(...q[i + 1]); }
    }
  }
  p.g.lineCap = 'round'; for (const [L, ice, t] of paths.values()) { const [col, wide] = style(L, ice); p.g.strokeStyle = col; p.g.lineWidth = wide; p.g.stroke(t); }
}
const path = (lines) => { const t = new Path2D(); for (const l of lines) l.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); return t; };
function runs(p, to, size = 1) { // the rest of the resort thin, what you skied thick
  const { g, guide, pick, show, look: { runs: c, rest } } = p, on = new Set(pick), wide = (p.area === 'mine' ? 8.5 : 6.4) * size, put = (q) => q.lines.map((l) => l.map(to)), stroke = (t, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(t); }; g.lineCap = g.lineJoin = 'round';
  if (show.rest) { g.globalAlpha = 0.75; for (const l of guide.lifts) stroke(path([l.line.map(to)]), rest, 1.1 * size); g.globalAlpha = 1; for (const q of guide.pistes) if (!on.has(q)) stroke(path(put(q)), rest, 2.3 * size); }
  const mine = ALL.flatMap((k) => pick.filter((q) => q.grade === k)).map((q) => [q, path(put(q))]); for (const [q, t] of mine) { const rim = q.grade === 'black' && c.edge && !p.look.mono; stroke(t, rim ? c.edge : c.case, wide + (rim ? 3.4 : 5) * size); } for (const [q, t] of mine) stroke(t, c[q.grade], wide);
  return show.names ? names(p, mine.map(([q]) => [q.name, put(q).sort((a, b) => b.length - a.length)[0]]), c) : [];
}
function names(p, list, c) { // as many as fit without touching
  const { g, look, box = { x: 0, y: 0, w: p.W, h: p.H } } = p, used = [], size = 19; g.font = `600 ${size}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const [t, l] of list) { const w = g.measureText(t).width + 6; for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) { const at = l[Math.floor((l.length - 1) * f)], q = [Math.max(box.x + w / 2 + 6, Math.min(box.x + box.w - w / 2 - 6, at[0]))], y = at[1] - 18, b = [q[0] - w / 2, y - 12, w, 24]; if (y < box.y + 16 || used.some((o) => meet(o, b))) continue; used.push(b); g.lineWidth = 6; g.strokeStyle = c.case; g.strokeText(t, q[0], y); g.fillStyle = look.nameInk ?? (c.edge ? '#ffffff' : '#14181d'); g.fillText(t, q[0], y); break; } }
  g.textBaseline = 'alphabetic'; return used;
}
const meet = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];

// ── words ──
const widthOf = (g, t, font) => { g.font = font; return g.measureText(t).width; };
function write(g, t, x, y, { size = 30, weight = 600, family = SANS, color, align = 'left', max = Infinity, least = 14 }) { // shrinks to fit; returns the size used and the width
  const font = (s) => `${weight} ${s}px ${family}`, w = widthOf(g, t, font(size)), s = w > max ? Math.max(least, (size * max) / w) : size; let v = t; if (widthOf(g, v, font(s)) > max + 1) { while (v.length > 1 && widthOf(g, v + '…', font(s)) > max) v = v.slice(0, -1); v = v.trimEnd() + '…'; }
  g.font = font(s); g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(v, x, y); return { size: s, width: g.measureText(v).width };
}
function lay(g, t, { width, height, size, family = COND, weight = 700, gap = 0.98 }) { // a title as large as the space allows, on one or two lines
  const font = (s) => `${weight} ${s}px ${family}`, words = t.split(/(?<=[\s–-])/), fits = (lines) => Math.min(size, height / (lines.length * gap), ...lines.map((l) => (100 * width) / Math.max(1, widthOf(g, l.trim(), font(100))))); let best = { lines: [t], size: fits([t]) };
  const parts = words.length > 1 ? words.slice(1).map((_, i) => [words.slice(0, i + 1).join('').trim(), words.slice(i + 1).join('').trim()]) : t.length > 14 && /[\u3000-\u9fff]/.test(t) ? [[t.slice(0, t.length >> 1), t.slice(t.length >> 1)]] : []; const two = parts.map((l) => ({ lines: l, size: fits(l), w: Math.max(...l.map((t) => widthOf(g, t, font(100)))) })).sort((a, b) => Math.round(b.size) - Math.round(a.size) || a.w - b.w)[0]; if (two?.size > best.size * 1.25) best = two; return { ...best, font: font(best.size), step: best.size * gap };
}
function title(g, t, x, y, o) { const b = lay(g, t, o); g.font = b.font; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = o.color; const h = b.step * (b.lines.length - 1) + b.size * 0.74, top = o.from === 'bottom' ? y - h : o.from === 'middle' ? y - h / 2 : y; b.lines.forEach((l, i) => g.fillText(l, x, top + b.size * 0.74 + i * b.step)); return { top, bottom: top + h, width: Math.max(...b.lines.map((l) => g.measureText(l).width)) }; }
function stats(p, x, y, w, { size, color, soft, align = 'left' }) { // numbers with their labels, side by side
  const { g, D } = p, l = D.stats, n = l.length; if (!n) return; const each = w / n; l.forEach(([v, label], i) => { const at = align === 'center' ? x + each * (i + 0.5) : x + each * i, max = each - 24; write(g, v, at, y, { size, weight: 700, family: COND, color, align, max }); write(g, label, at, y + size * 0.42, { size: size * 0.31, weight: 600, color: soft, align, max }); });
}
function colours(p, x, y, w, { size = 26, color, align = 'left', mono }) { // how many of each colour
  const { g, D, look } = p, r = size * 0.36, items = D.colours.map((c) => ({ ...c, t: `${c.n} ${c.label}` })), font = (s) => `600 ${s}px ${SANS}`, total = (s) => items.reduce((t, i) => t + widthOf(g, i.t, font(s)) + r * 2 + 10 + s, -s), s = Math.min(size, (size * w) / Math.max(w, total(size))); let at = align === 'center' ? x + (w - total(s)) / 2 : x;
  for (const i of items) { g.beginPath(); g.arc(at + r, y - s * 0.34, r, 0, 7); g.fillStyle = look.runs[i.grade]; if (mono) { g.fillStyle = 'transparent'; } g.fill(); if (i.grade === 'black' && look.runs.edge && !mono) { g.lineWidth = 2; g.strokeStyle = look.runs.edge; g.stroke(); } if (!mono) at += r * 2 + 10; g.font = font(s); g.textAlign = 'left'; g.fillStyle = color; g.fillText(i.t, at, y); at += g.measureText(i.t).width + s; }
}
let art = null; // the mascot and the name, taken from the page
function brand(p, x, y, h, color, { align = 'left', nut = true, accent = color } = {}) { // y: the middle
  const { g } = p, W = h * 0.62 * (802.6 / 149.6), nh = h * 1.2, nw = nut ? nh * 1.136 + h * 0.12 : 0, left = align === 'center' ? x - (W + nw) / 2 : align === 'right' ? x - W - nw : x; if (nut) g.drawImage(art.nut, left, y - nh / 2, nh * 1.136, nh); g.save(); g.translate(left + nw, y - h * 0.31); g.scale((h * 0.62) / 149.6, (h * 0.62) / 149.6); g.translate(-7, 145.6); art.word.forEach(([d, second]) => { g.fillStyle = second ? accent : color; g.fill(d); }); g.restore(); return W + nw;
}
async function prepare() {
  await Promise.all([`700 40px "Barlow Condensed"`, `600 40px Barlow`, `500 40px Barlow`].map((f) => document.fonts.load(f, 'Aé0'))); if (art) return;
  const nut = new Image(); nut.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="440" viewBox="${document.querySelector('#nut-small').getAttribute('viewBox')}">${document.querySelector('#nut-small').innerHTML}</svg>`); await nut.decode();
  art = { nut, word: [...document.querySelectorAll('#word path')].map((e) => [new Path2D(e.getAttribute('d')), /logo/.test(e.getAttribute('fill'))]) };
}
const credit = (p, x, y, color, align = 'left', max = 700) => write(p.g, p.D.credit, x, y, { size: 16, weight: 500, color, align, max });
const inside = (g, shape, fn) => { g.save(); g.clip(shape); fn(); g.restore(); }, round = (x, y, w, h, r) => { const t = new Path2D(); t.moveTo(x + r, y); t.arcTo(x + w, y, x + w, y + h, r); t.arcTo(x + w, y + h, x, y + h, r); t.arcTo(x, y + h, x, y, r); t.arcTo(x, y, x + w, y, r); t.closePath(); return t; };

// ── the frames ──
const LENS = 'M92 176C92 142 112 126 144 122C210 114 290 114 356 122C388 126 408 142 408 176C408 210 408 238 392 260C376 282 342 286 316 280C286 272 276 250 250 250C224 250 214 272 184 280C158 286 124 282 108 260C92 238 92 210 92 176Z';
const draws = {
  nut(p) { // the mascot up close: the mountain is what it sees through its goggles
    const { g, W, H, look: c, D } = p, S = { post: { cy: 590, lh: 560, title: [58, 232], smile: 950, chin: 1050, nums: 1168 }, square: { cy: 462, lh: 456, title: [34, 172], smile: 757, chin: 838, nums: 932 }, story: { cy: 890, lh: 640, title: [262, 500], smile: 1300, chin: 1420, nums: 1560 } }[p.shape], { cy, lh } = S, lw = 916, sx = lw / 316, sy = lh / 168;
    g.fillStyle = c.shell; g.fillRect(0, 0, W, H); const gape = (d, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-10, cy - 40 - d); g.bezierCurveTo(200, cy - 200 - d, W - 200, cy - 200 - d, W + 10, cy - 40 - d); g.lineTo(W + 10, S.chin - 210 + d); g.bezierCurveTo(W - 180, S.chin - 20 + d, W - 340, S.chin + d, W / 2, S.chin + d); g.bezierCurveTo(340, S.chin + d, 180, S.chin - 20 + d, -10, S.chin - 210 + d); g.fill(); }; gape(26, c.rim); gape(0, c.kernel);
    g.strokeStyle = c.rim; g.lineWidth = 9; g.lineCap = 'round'; for (const [x, y, a] of [[70, 90, -0.5], [150, 50, -0.4], [118, 190, -0.45], [W - 80, 84, 0.5], [W - 160, 48, 0.35], [W - 110, 196, 0.5], [78, H - 150, 0.5], [150, H - 74, 0.3], [W - 84, H - 158, -0.5], [W - 160, H - 80, -0.3]]) { g.beginPath(); g.moveTo(x - 17 * Math.cos(a), y - 17 * Math.sin(a)); g.lineTo(x + 17 * Math.cos(a), y + 17 * Math.sin(a)); g.stroke(); }
    const lens = new Path2D(); lens.addPath(new Path2D(LENS), new DOMMatrix([sx, 0, 0, sy, W / 2 - 250 * sx, cy - 201 * sy])); g.fillStyle = c.dark; for (const [a, b] of [[-10, 120], [W + 10, W - 120]]) { g.beginPath(); g.moveTo(a, cy - lh * 0.2); g.quadraticCurveTo((a + b) / 2, cy - lh * 0.27, b, cy - lh * 0.27); g.lineTo(b, cy + lh * 0.27); g.quadraticCurveTo((a + b) / 2, cy + lh * 0.27, a, cy + lh * 0.2); g.fill(); g.strokeStyle = c.strap; g.lineWidth = 12; g.beginPath(); g.moveTo(a, cy); g.lineTo(b, cy); g.stroke(); }
    g.lineJoin = 'round'; g.strokeStyle = c.dark; g.lineWidth = 78; g.stroke(lens);
    inside(g, lens, () => { const box = { x: W / 2 - lw / 2, y: cy - lh / 2 - 4, w: lw, h: lh + 8 }, map = flat(p, { x: box.x + 62, y: box.y + 48, w: lw - 124, h: lh - 132 }); shade(p, box, map, c.snow); areas(p, map, 'water', c.water); runs({ ...p, box: { x: box.x + 40, y: box.y + 20, w: lw - 80, h: lh } }, map.to, 0.95); g.fillStyle = '#ffffff'; for (const [x, w, a] of [[0.7, 90, 0.16], [0.82, 34, 0.16]]) { g.globalAlpha = a; g.beginPath(); const X = box.x + lw * x; g.moveTo(X + 120, box.y); g.lineTo(X + 120 + w, box.y); g.lineTo(X + w - 60, box.y + lh); g.lineTo(X - 60, box.y + lh); g.fill(); } g.globalAlpha = 1; });
    g.strokeStyle = c.dark; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 66, S.smile); g.quadraticCurveTo(W / 2, S.smile + 52, W / 2 + 66, S.smile); g.stroke();
    const [a, b] = S.title, line = D.line ? 50 : 0, t = title(g, D.title, W / 2, (a + b - line) / 2, { width: W - 330, height: b - a - line, size: 128, color: c.ink, align: 'center', from: 'middle' }); if (D.line) write(g, D.line, W / 2, t.bottom + 50, { size: 30, color: c.soft, align: 'center', max: W - 360 });
    const mid = D.stats.length ? S.nums : S.nums - 60; stats(p, 140, mid, W - 280, { size: p.shape === 'square' ? 78 : 92, color: c.ink, soft: c.soft, align: 'center' }); if (D.colours) colours(p, 170, mid + (p.shape === 'square' ? 80 : 96), W - 340, { size: 25, color: c.ink, align: 'center' }); foot(p, H - (p.shape === 'story' ? 190 : 34), c.soft, c.ink);
  },
  pass(p) { // a pass on a strap; the code along its foot has one bar for each piste, as long as the piste
    const { g, W, H, look: c, D } = p, S = { post: { w: 800, h: 1080, y: 170, map: 500 }, square: { w: 800, h: 850, y: 142, map: 338 }, story: { w: 880, h: 1240, y: 370, map: 580 } }[p.shape], sq = p.shape === 'square', x = (W - S.w) / 2, { y, w, h } = S, all = { x: 0, y: 0, w: W, h: H }; g.fillStyle = c.bg; g.fillRect(0, 0, W, H); S.map += (D.line ? 0 : sq ? 44 : 74) + (D.colours ? 0 : sq ? 58 : 84) + (D.stats.length ? 0 : sq ? 104 : 130);
    g.globalAlpha = 0.3; contours(p, all, flat({ ...p, area: 'all' }, { x: -120, y: H * 0.1, w: W + 240, h: H * 0.8 }), 200, () => ['#ffffff', 1.6]); g.globalAlpha = 1; g.save(); g.translate(W / 2, y); g.rotate(-0.032); g.translate(-W / 2, -y);
    g.fillStyle = c.strap; g.fillRect(W / 2 - 37, -200, 74, y + 214); g.fillStyle = c.bg; g.globalAlpha = 0.55; g.fillRect(W / 2 - 4, -200, 8, y + 180); g.globalAlpha = 1; const card = round(x, y, w, h, 44); g.save(); g.shadowColor = 'rgba(0,0,0,.34)'; g.shadowBlur = 60 * p.k; g.shadowOffsetY = 26 * p.k; g.fillStyle = c.card; g.fill(card); g.restore();
    inside(g, card, () => {
      g.fillStyle = c.head; g.fillRect(x, y, w, 210); title(g, D.title, x + 48, y + 142, { width: w - 230, height: 104, size: 84, color: c.onHead, from: 'middle' }); g.drawImage(art.nut, x + w - 164, y + 80, 128, 112.6);
      const box = { x, y: y + 210, w, h: S.map }, map = flat(p, { x: x + 42, y: box.y + 34, w: w - 84, h: S.map - 68 }), clip = new Path2D(); clip.rect(box.x, box.y, box.w, box.h); inside(g, clip, () => { shade(p, box, map, c.snow); areas(p, map, 'water', c.water); runs({ ...p, box }, map.to, 0.85); });
    });
    g.fillStyle = c.bg; g.fill(round(W / 2 - 74, y + 26, 148, 30, 15)); g.fillStyle = c.strap; g.fillRect(W / 2 - 37, y - 10, 74, 46); g.fillStyle = '#c9d0d8'; g.fill(round(W / 2 - 49, y - 34, 98, 36, 10)); g.fillStyle = '#8d97a3'; g.fillRect(W / 2 - 37, y - 18, 74, 5);
    const left = x + 48, wide = w - 96, base = y + h; let at = y + 210 + S.map + (p.shape === 'square' ? 52 : 62); if (D.line) { write(g, D.line, left, at, { size: p.shape === 'square' ? 36 : 42, weight: 700, family: COND, color: c.ink, max: wide }); at += p.shape === 'square' ? 16 : 44; } else at -= 30; if (D.stats.length) stats(p, left, at + 66, wide, { size: p.shape === 'square' ? 72 : 88, color: c.ink, soft: c.soft });
    if (D.colours) { const top = base - (p.shape === 'square' ? 88 : 112), tall = p.shape === 'square' ? 44 : 66, sum = D.bars.reduce((t, b) => t + b.len, 0), gap = Math.min(4, (wide * 0.35) / D.bars.length); let bx = left; for (const b of D.bars) { const bw = ((wide - gap * (D.bars.length - 1)) * b.len) / sum; g.fillStyle = c.runs[b.grade]; if (b.grade === 'black' && c.runs.edge) g.fillStyle = c.runs.edge; g.fillRect(bx, top, bw, tall); bx += bw + gap; } } credit(p, left, base - 20, c.soft, 'left', wide);
    g.restore(); brand(p, W / 2, H - (p.shape === 'story' ? 190 : p.shape === 'square' ? 42 : 52), 44, c.strap === '#ffffff' ? '#0e2c55' : c.strap === c.head && c.strap !== '#17202b' ? c.strap : c.bg === '#d9430f' ? '#ffffff' : c.strap, { align: 'center', nut: false });
  },
  topo(p) { // a sheet of a survey map: contours, a border ruled in minutes, and a key in the margin
    const { g, W, H, look: c, D } = p, S = { post: { top: 178, foot: 236 }, square: { top: 142, foot: 196 }, story: { top: 380, foot: 460 } }[p.shape], B = { x: 74, y: S.top, w: W - 148, h: H - S.top - S.foot }; g.fillStyle = c.bg; g.fillRect(0, 0, W, H); const map = flat(p, { x: B.x + 52, y: B.y + 60, w: B.w - 104, h: B.h - 120 }), clip = new Path2D(); clip.rect(B.x, B.y, B.w, B.h);
    inside(g, clip, () => {
      areas(p, map, 'forest', c.wood); areas(p, map, 'glacier', c.iceFill); contours(p, B, map, map.m > 0.09 ? 50 : 100, (L, ice) => [ice ? c.ice : c.line, L % 500 === 0 ? 2.5 : 1]); areas(p, map, 'water', c.water); const taken = runs({ ...p, box: B }, map.to, 0.95), used = []; g.textAlign = 'center'; for (const q of (p.ctx.labels ?? []).filter((l) => l.kind === 'peak').sort((a, b) => b.ele - a.ele)) { const [x, y] = map.to(q.p); g.font = `600 17px ${SANS}`; const w = Math.max(g.measureText(q.name).width, 40) / 2 + 8; if (x - w < B.x || x + w > B.x + B.w || y < B.y + 60 || y > B.y + B.h - 20 || used.length > 11 || taken.some((b) => meet(b, [x - w, y - 48, 2 * w, 56])) || used.some((u) => Math.abs(u[0] - x) < u[2] + w + 30 && Math.abs(u[1] - y) < 74) || p.pick.some((r) => r.lines.some((l) => l.some((v) => { const o = map.to(v); return Math.abs(o[0] - x) < w && o[1] < y + 6 && o[1] > y - 52; })))) continue; used.push([x, y, w]); g.fillStyle = c.ink; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 7, y + 5); g.lineTo(x - 7, y + 5); g.fill(); g.lineWidth = 5; g.strokeStyle = c.bg; g.lineJoin = 'round'; for (const [t, dy] of [[q.name, -31], [String(q.ele), -13]]) { g.strokeText(t, x, y + dy); g.fillText(t, x, y + dy); } }
    });
    const [w, n] = map.from(B.x, B.y), [e, s] = map.from(B.x + B.w, B.y + B.h), o = 13; g.strokeStyle = c.ink; g.lineWidth = 1.6; g.strokeRect(B.x, B.y, B.w, B.h); g.lineWidth = 4; g.strokeRect(B.x - o - 5, B.y - o - 5, B.w + 2 * (o + 5), B.h + 2 * (o + 5)); g.fillStyle = c.ink;
    const min = (v, k) => { const d = Math.floor(v + 1e-9), m = Math.round((v - d) * 60); return `${m === 60 ? d + 1 : d}°${String(m === 60 ? 0 : m).padStart(2, '0')}′${k}`; }; g.font = `600 15px ${SANS}`; const every = (e - w) * 60 > 9 ? 2 : 1;
    for (let m = Math.ceil(w * 60) - 1; m < e * 60; m++) { const a = Math.max(B.x, map.to([m / 60, n])[0]), b = Math.min(B.x + B.w, map.to([(m + 1) / 60, n])[0]); if (m % 2 === 0 && b > a) for (const y of [B.y - o, B.y + B.h + 5]) g.fillRect(a, y, b - a, o - 5); const x = map.to([m / 60, n])[0]; if (m % (every * 2) === 0 && x > B.x + 40 && x < B.x + B.w - 40) { g.textAlign = 'center'; g.fillText(min(Math.abs(m / 60), m < 0 ? 'W' : 'E'), x, B.y - o - 13); } }
    for (let m = Math.ceil(s * 60) - 1; m < n * 60; m++) { const b = Math.min(B.y + B.h, map.to([w, m / 60])[1]), a = Math.max(B.y, map.to([w, (m + 1) / 60])[1]); if (m % 2 === 0 && b > a) for (const x of [B.x - o, B.x + B.w + 5]) g.fillRect(x, a, o - 5, b - a); const y = map.to([w, m / 60])[1]; if (m % (every * 2) === 0 && y > B.y + 40 && y < B.y + B.h - 40) { g.save(); g.translate(B.x - o - 13, y); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText(min(Math.abs(m / 60), m < 0 ? 'S' : 'N'), 0, 0); g.restore(); } }
    const L = B.x - 18, Rr = B.x + B.w + 18, full = Rr - L, tall = p.shape === 'story' ? 150 : p.shape === 'square' ? 66 : 88, lw = D.line ? widthOf(g, D.line, `600 28px ${SANS}`) : 0, beside = lw < 300, t = title(g, D.title, L, B.y - (beside ? 64 : 100), { width: lw && beside ? full - lw - 40 : full, height: beside ? tall : tall - 32, size: 92, color: c.ink, from: 'bottom' });
    if (lw) write(g, D.line, beside ? Rr : L, beside ? t.bottom : B.y - 60, { size: beside ? 28 : 25, color: c.soft, align: beside ? 'right' : 'left', max: full }); const y = B.y + B.h + 18, sq = p.shape === 'square'; if (D.stats.length) stats(p, L, y + (sq ? 72 : 88), 560, { size: sq ? 58 : 70, color: c.ink, soft: c.soft }); if (D.colours) colours(p, L, y + (sq ? 136 : 164), 560, { size: 23, color: c.ink });
    const km = map.m * 1000, len = [10, 5, 2, 1].find((v) => v * km < 300) ?? 1, sx = Rr - len * km, sy = y + 58; for (let i = 0; i < len * 2; i++) { g.fillStyle = i % 2 ? c.bg : c.ink; g.fillRect(sx + (i * km) / 2, sy, km / 2, 9); } g.strokeStyle = c.ink; g.lineWidth = 1.6; g.strokeRect(sx, sy, len * km, 9); g.fillStyle = c.ink; g.font = `600 17px ${SANS}`; g.textAlign = 'left'; g.fillText('0', sx - 4, sy - 10); g.textAlign = 'right'; g.fillText(`${len} km`, Rr, sy - 10);
    g.beginPath(); g.moveTo(sx - 48, sy - 22); g.lineTo(sx - 38, sy + 9); g.lineTo(sx - 48, sy + 2); g.lineTo(sx - 58, sy + 9); g.fill(); g.textAlign = 'center'; g.fillText('N', sx - 48, sy - 28); brand(p, Rr, y + (sq ? 112 : 132), 36, c.ink, { align: 'right', nut: false }); credit(p, L, y + (sq ? 170 : 202), c.soft, 'left', 930);
  },
  poster(p) { // a travel poster in flat inks, looking at the mountains the way the 3D view opens
    const { g, W, H, look: c, D } = p, S = { post: { foot: 296 }, square: { foot: 246 }, story: { foot: 520, top: 200 } }[p.shape], M = 46, box = { x: M, y: M, w: W - 2 * M, h: H - M - S.foot }; g.fillStyle = c.paper; g.fillRect(0, 0, W, H); const clip = new Path2D(); clip.rect(box.x, box.y, box.w, box.h); inside(g, clip, () => panorama(p, box));
    const L = M, wide = W - 2 * M, base = box.y + box.h, sq = p.shape === 'square', t = title(g, D.title.toUpperCase(), W / 2, base + (sq ? 26 : 34), { width: wide, height: sq ? 96 : p.shape === 'story' ? 210 : 122, size: 190, color: c.ink, align: 'center' }); let y = t.bottom + (sq ? 40 : 50);
    if (D.line) { write(g, D.line, W / 2, y, { size: 29, color: c.soft, align: 'center', max: wide }); y += sq ? 36 : 44; } const bits = D.stats.map(([v, l]) => `${v} ${l}`); if (bits.length) { write(g, bits.join('   ·   '), W / 2, y, { size: 27, weight: 600, color: c.ink, align: 'center', max: wide }); y += sq ? 34 : 42; } if (D.colours) colours(p, L + 246, y, wide - 492, { size: 23, color: c.ink, align: 'center' });
    foot(p, H - (p.shape === 'story' ? 190 : 24), c.soft, c.ink, M, 236);
  },
  lines(p) { // nothing but the lines and one big number
    const { g, W, H, look: c, D } = p, S = { post: { top: 70, map: [230, 868], num: 330 }, square: { top: 56, map: [184, 668], num: 230 }, story: { top: 250, map: [520, 1240], num: 420 } }[p.shape], M = 70, low = H - (p.shape === 'story' ? 250 : 62), sq = p.shape === 'square'; g.fillStyle = c.bg; g.fillRect(0, 0, W, H);
    const t = title(g, D.title, M, S.top, { width: W - 2 * M, height: sq ? 60 : 84, size: 84, color: c.ink }); if (D.line) write(g, D.line, M, t.bottom + 42, { size: 28, color: c.soft, max: W - 2 * M }); runs(p, flat(p, { x: M, y: S.map[0], w: W - 2 * M, h: S.map[1] - S.map[0] }).to, 1.12);
    let y = low - 50; if (D.colours) { colours(p, M, y, W - 2 * M, { size: 25, color: c.ink, mono: c.mono }); y -= 52; const sum = D.all; g.fillStyle = c.track; g.fill(round(M, y - 14, W - 2 * M, 18, 9)); inside(g, round(M, y - 14, W - 2 * M, 18, 9), () => { let x = M; for (const k of ALL) { const v = D.bars.filter((b) => b.grade === k).reduce((a, b) => a + b.len, 0), w = ((W - 2 * M) * v) / sum; if (!w) continue; g.fillStyle = k === 'black' && c.runs.edge ? c.runs.edge : c.runs[k]; g.fillRect(x, y - 14, w, 18); x += w; } }); y -= 58; }
    const [first, ...more] = D.stats; if (first) { const b = write(g, first[0], M - 8, y, { size: S.num, weight: 700, family: COND, color: c.ink, max: 620 }), x = M + b.width + 26, room = W - M - x; write(g, first[1], x, y - (more.length ? S.num * 0.5 : 6), { size: 34, color: c.ink, max: room }); if (more.length) stats({ ...p, D: { stats: more } }, x, y - 34, room, { size: sq ? 62 : 80, color: c.ink, soft: c.soft }); } foot(p, low, c.soft, c.ink, M);
  },
};
function foot(p, y, soft, ink, m = 60, max = p.W - 2 * m - 290) { brand(p, p.W - m, y - 8, 40, ink, { align: 'right' }); credit(p, m, y, soft, 'left', max); }

const lands = new Map(); // the last few reliefs
function panorama(p, box) {
  const { g, k, look: c, guide, ground, pick } = p, b = guide.resort.bearing * rad, F = [Math.sin(b), Math.cos(b)], X = [Math.cos(b), -Math.sin(b)], tilt = 27 * rad, st = Math.sin(tilt), ct = Math.cos(tilt) * 1.6, flatten = (l) => l.flatMap((q) => q.lines.flat()), all = flatten(p.area === 'mine' ? pick : guide.pistes), mid = (i) => (Math.min(...all.map((q) => q[i])) + Math.max(...all.map((q) => q[i]))) / 2, lon0 = mid(0), lat0 = mid(1), kx = R * Math.cos(lat0 * rad);
  const view = ([lon, lat]) => { const e = (lon - lon0) * kx, n = (lat - lat0) * R; return [e * X[0] + n * X[1], e * F[0] + n * F[1]]; }, back = (u, v) => [lon0 + (u * X[0] + v * F[0]) / kx, lat0 + (u * X[1] + v * F[1]) / R];
  const end = Math.max(...flatten(guide.pistes).map((q) => view(q)[1])) + 600, FAR = 3000, bend = (v) => (v < end ? v : end + FAR * (1 - Math.exp((end - v) / FAR))), up = (v, z) => bend(v) * st + z * ct; // behind the last piste the ground bends away, as on a painted piste map, so that the peaks there make a skyline
  const P = all.map((q) => { const [u, v] = view(q); return [u, up(v, ground.z(...q))]; }), us = P.map((q) => q[0]), vs = P.map((q) => q[1]), wide = Math.max(...us) - Math.min(...us), u0 = (Math.min(...us) + Math.max(...us)) / 2, lo = Math.min(...vs), hi = Math.max(...vs), tall = p.shape === 'story';
  const s = Math.min((box.w * 0.93) / Math.max(2500, wide), (box.h * 0.6) / Math.max(1500, hi - lo)); let crest = hi; for (let i = 0; i <= 60; i++) for (let v = 0; v < 20000; v += 200) { const [lon, lat] = back(u0 + (i / 60 - 0.5) * (box.w / s), v); crest = Math.max(crest, up(v, ground.soft(lon, lat))); }
  const sky = Math.max(box.h * 0.2, Math.min(box.h * 0.36, (box.h - (crest - lo) * s) * 0.55)), y0 = Math.min(box.y + sky + crest * s, box.y + box.h * 0.95 + lo * s), at = ([u, v], z) => [box.x + box.w / 2 + (u - u0) * s, y0 - up(v, z) * s], line = Math.max(box.y + box.h * 0.12, y0 - crest * s);
  const q = k < 0.4 ? 0.4 : 1.3, key = [p.home, p.frame, c.sky[0], box.w, box.h, q, lon0, lat0, s, y0].join(), px = lands.get(key) ?? relief(); if (!lands.has(key)) { if (lands.size > 5) lands.delete(lands.keys().next().value); lands.set(key, px); }
  function relief() { // column by column from the near edge to the far one: each step shows only where it rises above all before it
    const { a: H, w: gw, h: gh, X: GX, Y: GY, cover, mw, mh } = ground.grid, x0 = GX(lon0), xs = (GX(lon0 + 0.1) - x0) * 10, yc = GY(lat0), y1 = GY(lat0 + 0.1), y2 = GY(lat0 - 0.1), ys = (y1 - y2) * 5, yq = (y1 + y2 - 2 * yc) * 50, xu = (xs * X[0]) / kx, xv = (xs * F[0]) / kx, lu = X[1] / R, lv = F[1] / R; // from metres across and away to the grid of heights
    const hgt = (x, y) => { x = x < 0 ? 0 : x > gw - 1.001 ? gw - 1.001 : x; y = y < 0 ? 0 : y > gh - 1.001 ? gh - 1.001 : y; const i = x | 0, j = y | 0, f = x - i, e = y - j, n = j * gw + i; return (H[n] * (1 - f) + H[n + 1] * f) * (1 - e) + (H[n + gw] * (1 - f) + H[n + gw + 1] * f) * e; };
    const w = Math.round(box.w * q), h = Math.round(box.h * q), px = canvas(w, h), cg = px.getContext('2d'), img = cg.createImageData(w, h), out = new Uint32Array(img.data.buffer), inks = c.land.map(rgb), far = rgb(c.sky[c.sky.length - 1]), haze = [0, 0.28, 0.5].map((t) => inks.map((i) => pack(blend(i, far, t)))), wood = pack(rgb(c.wood)), water = pack(rgb(c.water)), near = ((y0 - box.y - box.h) / s - 1200 * ct) / st, dv = 0.8 / (q * s * st), D = Math.max(90, Math.min(190, 9 / s)), ax = xu * D, ay = ys * lu * D, bx = xv * D, by = ys * lv * D;
    for (let i = 0; i < w; i++) {
      const u = (i / q - box.w / 2) / s + u0; let top = h; for (let v = near - 4500, step = dv; v < end + 16000; v += step) {
        const l = u * lu + v * lv, x = x0 + u * xu + v * xv, yy = yc + ys * l + yq * l * l, y = Math.round((y0 - box.y - (bend(v) * st + hgt(x, yy) * ct) * s) * q); if (v > end) step = dv * 2.2; if (y >= top) continue;
        const du = (hgt(x + ax, yy + ay) - hgt(x - ax, yy - ay)) / (2 * D), dn = (hgt(x + bx, yy + by) - hgt(x - bx, yy - by)) / (2 * D), lit = (-0.85 * du + 0.2 * dn + 0.6) / Math.sqrt(1 + du * du + dn * dn), tone = lit < 0.32 ? 0 : lit < 0.5 ? 1 : lit < 0.64 ? 2 : 3, cx = (x / 2) | 0, cy = (yy / 2) | 0, on = cx >= 0 && cy >= 0 && cx < mw && cy < mh ? (cy * mw + cx) * 4 : -1, col = on >= 0 && cover[on + 1] > 120 ? water : on >= 0 && cover[on] > 120 ? wood : haze[v > end + 3500 ? 2 : v > end + 700 ? 1 : 0][tone]; for (let t = Math.max(0, y); t < top; t++) out[t * w + i] = col; top = Math.max(0, y); if (!top) break;
      }
    }
    cg.putImageData(img, 0, 0); return px;
  }
  g.fillStyle = c.sky[0]; g.fillRect(box.x, box.y, box.w, box.h); const high = line - box.y; for (let i = 1; i < c.sky.length; i++) { g.fillStyle = c.sky[i]; const y = box.y + high * (0.3 + 0.36 * (i - 1)), a = high * 0.13; g.beginPath(); g.moveTo(box.x, box.y + box.h); g.lineTo(box.x, y + a); g.bezierCurveTo(box.x + box.w * 0.3, y - a, box.x + box.w * 0.6, y + a * 1.8, box.x + box.w, y); g.lineTo(box.x + box.w, box.y + box.h); g.fill(); }
  g.fillStyle = c.sun; g.beginPath(); g.arc(box.x + box.w * 0.76, box.y + high * 0.56, Math.min(tall ? 150 : 96, high * 0.36), 0, 7); g.fill(); g.drawImage(px, box.x, box.y, box.w, box.h);
  // what a nearer ridge hides is left out
  const seen = (e, z) => { const Y = up(e[1], z); for (let d = 90; d < 7000; d += d < 1500 ? 60 : 160) { const [lon, lat] = back(e[0], e[1] - d); if (up(e[1] - d, ground.soft(lon, lat)) > Y + 28) return false; } return true; };
  const split = (l) => { const o = []; let part = []; for (let i = 0; i < l.length; i++) { const a = l[i], z = l[Math.max(0, i - 1)], n = i ? Math.max(1, Math.ceil(Math.hypot((a[0] - z[0]) * kx, (a[1] - z[1]) * R) / 60)) : 1; for (let j = 1; j <= n; j++) { const f = j / n, r = [z[0] + (a[0] - z[0]) * f, z[1] + (a[1] - z[1]) * f], e = view(r), y = ground.soft(...r); if (seen(e, y)) part.push(at(e, y)); else { if (part.length > 1) o.push(part); part = []; } } } if (part.length > 1) o.push(part); return o; };
  const on = new Set(pick), cut = (r) => ({ ...r, lines: r.lines.flatMap(split) }), size = tall ? 1.05 : 0.95; if (p.show.rest) runs({ ...p, guide: { pistes: guide.pistes.filter((r) => !on.has(r)).map(cut), lifts: [] }, pick: [] }, (v) => v, size); runs({ ...p, box, guide: { pistes: [], lifts: [] }, pick: pick.map(cut).filter((r) => r.lines.length) }, (v) => v, size);
}

// o: { guide, ctx, home, ids, frame, look, shape, title, line, area, show: { pistes, km, down, colours, rest, names }, words, k }
export async function draw(target, o) {
  const [W, H] = SHAPES[o.shape], { guide } = o, pick = guide.pistes.filter((p) => o.ids.has(p.id)), listed = guide.pistes.filter((p) => p.official), mine = pick.filter((p) => p.official), sum = mine.length ? mine : pick, w = o.words; const [ground] = await Promise.all([o.frame === 'lines' ? null : groundOf(o.home, guide, o.ctx), prepare()]);
  target.width = Math.round(W * o.k); target.height = Math.round(H * o.k); const g = target.getContext('2d'); g.setTransform(o.k, 0, 0, o.k, 0, 0);
  const D = { title: o.title || guide.resort.name, line: o.line, credit: w.credit(ground && guide.resort.relief), all: listed.reduce((t, p) => t + p.len, 0), bars: ALL.flatMap((c) => sum.filter((p) => p.grade === c).sort((a, b) => b.len - a.len)), stats: [o.show.pistes && w.pistes(sum.length, mine.length ? listed.length : 0), o.show.km && w.km(sum.reduce((t, p) => t + p.len, 0)), o.show.down && w.down(sum.reduce((t, p) => t + p.drop, 0))].filter(Boolean), colours: o.show.colours && ALL.map((c) => ({ grade: c, n: sum.filter((p) => p.grade === c).length, label: w.grade[c] })).filter((c) => c.n) };
  draws[o.frame]({ ...o, g, W, H, D, pick, ground, look: FRAMES[o.frame][o.look] ?? Object.values(FRAMES[o.frame])[0] }); return target;
}
