// Geometry and elevation helpers. Importing this reads the resort's elevation grid from .cache (npm run fetch).
import fs from 'node:fs'; import sharp from 'sharp';
import { resort, DEM, IGN, MID, mercX, mercY } from './grid.mjs';
export { mercX, mercY, DEM };
const rad = Math.PI / 180, known = (v) => v > -450 && v < 8900;

const grid = new Float32Array(DEM.w * DEM.h); // row 0 = north
export async function readTile(f) { // terrarium PNG to metres
  const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true }), out = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) { const k = i * info.channels; out[i] = data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768; }
  return out;
}
if (IGN) {
  const { w, h, cols, rows } = DEM, pw = w / cols, ph = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const buf = fs.readFileSync(resort.cache('dem', `b${j}-${i}.bil`)), f = new Float32Array(buf.buffer, buf.byteOffset, pw * ph), top = (rows - 1 - j) * ph;
    for (let r = 0; r < ph; r++) grid.set(f.subarray(r * pw, (r + 1) * pw), (top + r) * w + i * pw);
  }
  // The WMS upsamples by repeating whole rows and columns (about one row in three), which shows up as
  // stripes and false flats. Find the repeats and interpolate between the real samples instead.
  unrepeat(h, w, (r, c) => r * w + c); unrepeat(w, h, (r, c) => c * w + r);
} else {
  const [a, b, c, d] = DEM.tiles, jobs = []; for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) jobs.push([x, y]);
  await Promise.all(jobs.map(async ([x, y]) => { const t = await readTile(resort.cache('dem', `${x}-${y}.png`)); for (let r = 0; r < 256; r++) grid.set(t.subarray(r * 256, r * 256 + 256), ((y - b) * 256 + r) * DEM.w + (x - a) * 256); }));
}
function unrepeat(lines, across, at) {
  const centres = []; let first = 0;
  for (let r = 0; r < lines; r++) {
    let same = 0, n = 0;
    if (r + 1 < lines) for (let c = 0; c < across; c += 7) { const v = grid[at(r, c)]; if (known(v)) { n++; if (v === grid[at(r + 1, c)]) same++; } }
    if (n && same / n > 0.7) continue; // r+1 repeats r
    centres.push([(first + r) / 2, r]); first = r + 1;
  }
  const rows = centres.map(([, r]) => Float32Array.from({ length: across }, (_, c) => grid[at(r, c)]));
  for (let r = 0, k = 0; r < lines; r++) {
    while (k < centres.length - 2 && centres[k + 1][0] < r) k++;
    const a = centres[k][0], b = centres[k + 1][0], t = Math.max(0, Math.min(1, (r - a) / (b - a)));
    for (let c = 0; c < across; c++) { const u = rows[k][c], v = rows[k + 1][c]; grid[at(r, c)] = known(u) && known(v) ? u * (1 - t) + v * t : t < 0.5 ? u : v; }
  }
}

export function elevMerc(x, y) {
  const { w, h } = DEM;
  const cx = Math.min(w - 1.001, Math.max(0, (x - DEM.x0) / DEM.res - 0.5)), cy = Math.min(h - 1.001, Math.max(0, h - (y - DEM.y0) / DEM.res - 0.5));
  const i = Math.floor(cx), j = Math.floor(cy), fx = cx - i, fy = cy - j, v = [grid[j * w + i], grid[j * w + i + 1], grid[(j + 1) * w + i], grid[(j + 1) * w + i + 1]];
  if (!v.every(known)) return NaN;
  return (v[0] * (1 - fx) + v[1] * fx) * (1 - fy) + (v[2] * (1 - fx) + v[3] * fx) * fy;
}
export const elev = ([lon, lat]) => elevMerc(mercX(lon), mercY(lat));

export const K = 111319.49, KX = K * Math.cos(MID[1] * rad); // metres per degree, north-south and east-west
export const dist = (a, b) => Math.hypot((a[0] - b[0]) * K * Math.cos(((a[1] + b[1]) / 2) * rad), (a[1] - b[1]) * K);
export const lineLength = (l) => l.reduce((s, p, i) => (i ? s + dist(l[i - 1], p) : 0), 0);

// Insert points so no segment is longer than `step` metres.
export function densify(line, step) {
  const out = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], n = Math.ceil(dist(a, b) / step);
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

// Ids for links and storage. Names in other scripts (ファミリーコース) get a stable code instead of letters.
export const slug = (s) => {
  const plain = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/ß/g, 'ss').replace(/ł/g, 'l'), id = plain.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!/[^\u0000-\u024f\u2000-\u206f]/.test(s)) return id || 'x';
  let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return (id ? id + '-' : 'x') + h.toString(36);
};
