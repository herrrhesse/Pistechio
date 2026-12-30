// Cuts elevation into 512 px terrarium tiles, so the 3D terrain works offline.
// Over the ski area: the fine grid (IGN in France, AWS z13 elsewhere). Outside: coarse AWS tiles, blended over about 1 km.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { resort, DEM, TILES, AROUND, LAND, WORLD } from './lib/grid.mjs';
import { elevMerc, readTile } from './lib/geo.mjs';

const S = 512, [X0, Y0, X1, Y1] = AROUND, AW = (X1 - X0 + 1) * 256, AH = (Y1 - Y0 + 1) * 256, around = new Float32Array(AW * AH), ares = WORLD / 2 ** 11 / 256;
await Promise.all(Array.from({ length: (X1 - X0 + 1) * (Y1 - Y0 + 1) }, async (_, n) => {
  const x = n % (X1 - X0 + 1), y = Math.floor(n / (X1 - X0 + 1)), t = await readTile(resort.cache('around', `${X0 + x}-${Y0 + y}.png`));
  for (let j = 0; j < 256; j++) around.set(t.subarray(j * 256, j * 256 + 256), (y * 256 + j) * AW + x * 256);
}));
function far(X, Y) {
  const cx = Math.max(0, Math.min(AW - 1.01, (X + WORLD / 2) / ares - X0 * 256 - 0.5)), cy = Math.max(0, Math.min(AH - 1.01, (WORLD / 2 - Y) / ares - Y0 * 256 - 0.5)), i = Math.floor(cx), j = Math.floor(cy), fx = cx - i, fy = cy - j, k = j * AW + i;
  return (around[k] * (1 - fx) + around[k + 1] * fx) * (1 - fy) + (around[k + AW] * (1 - fx) + around[k + AW + 1] * fx) * fy;
}
const EX = DEM.x0 + DEM.w * DEM.res, EY = DEM.y0 + DEM.h * DEM.res;
function height(X, Y) {
  const edge = Math.min(X - DEM.x0, EX - X, Y - DEM.y0, EY - Y);
  if (edge < 30) return far(X, Y);
  const v = elevMerc(X, Y); if (!Number.isFinite(v)) return far(X, Y);
  const t = Math.min(1, (edge - 30) / 1200); return t === 1 ? v : v * t + far(X, Y) * (1 - t);
}

const out = resort.file('data/terrain'); fs.rmSync(out, { recursive: true, force: true });
const jobs = [];
for (const [z, [a, b, c, d]] of Object.entries(TILES)) for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) jobs.push([+z, x, y, WORLD / 2 ** z]);
const sizes = await Promise.all(jobs.map(async ([z, x, y, t]) => {
  const px = Buffer.alloc(S * S * 3), r = t / S, x0 = -WORLD / 2 + x * t, y0 = WORLD / 2 - y * t, step = z > 11 ? 8 : 4; // 12 to 25 cm steps: coarser compresses better but shows as stripes
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const q = Math.round((height(x0 + (i + 0.5) * r, y0 - (j + 0.5) * r) + 32768) * step) / step, k = (j * S + i) * 3;
    px[k] = q >> 8; px[k + 1] = q & 255; px[k + 2] = Math.round((q % 1) * 256);
  }
  const f = path.join(out, `${z}/${x}/${y}.webp`); fs.mkdirSync(path.dirname(f), { recursive: true });
  return (await sharp(px, { raw: { width: S, height: S, channels: 3 } }).webp({ lossless: true, effort: 3 }).toFile(f)).size;
}));
fs.writeFileSync(path.join(out, 'ranges.json'), JSON.stringify({ ...TILES, land: LAND }));
console.log(`${jobs.length} terrain tiles, ${(sizes.reduce((a, b) => a + b, 0) / 1e6).toFixed(1)} MB`);
