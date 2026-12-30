// The elevation grid and tile blocks for one resort, worked out from its bbox. No data is read here.
import { openResort } from './paths.mjs';
export const resort = await openResort();
export const [WEST, SOUTH, EAST, NORTH] = resort.cfg.bbox;
export const MID = [(WEST + EAST) / 2, (SOUTH + NORTH) / 2];

const R = 6378137, rad = Math.PI / 180;
export const WORLD = 2 * Math.PI * R;
export const mercX = (lon) => lon * rad * R, mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) * R;
export const lonOf = (x) => x / R / rad, latOf = (y) => (2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) / rad;
const span = (z, x0, y0, x1, y1) => { const t = WORLD / 2 ** z; return [Math.floor((x0 + WORLD / 2) / t), Math.floor((WORLD / 2 - y1) / t), Math.floor((x1 + WORLD / 2) / t), Math.floor((WORLD / 2 - y0) / t)]; };
const box = [mercX(WEST), mercY(SOUTH), mercX(EAST), mercY(NORTH)], cx = mercX(MID[0]), cy = mercY(MID[1]);

// Fine grid over the ski area. IGN (France): 32-bit floats, asked for in pieces of at most 2000 px.
// Elsewhere: AWS terrarium tiles at z13.
export const IGN = resort.cfg.relief === 'ign';
export const DEM = (() => {
  if (IGN) {
    const res = 9.554628535647032, w = (box[2] - box[0]) / res, h = (box[3] - box[1]) / res, cols = Math.ceil(w / 2000), rows = Math.ceil(h / 2000);
    return { x0: box[0], y0: box[1], res, cols, rows, w: cols * Math.floor(w / cols), h: rows * Math.floor(h / rows) };
  }
  const tiles = span(13, ...box), t = WORLD / 2 ** 13, [a, b, c, d] = tiles;
  return { tiles, x0: a * t - WORLD / 2, y0: WORLD / 2 - (d + 1) * t, res: t / 256, w: (c - a + 1) * 256, h: (d - b + 1) * 256 };
})();
// Relief tiles the app loads: coarse far around, fine over the ski area.
export const TILES = {
  9: span(9, cx - 56000, cy - 75000, cx + 56000, cy + 75000), 10: span(10, cx - 39000, cy - 32500, cx + 39000, cy + 32500), 11: span(11, Math.min(cx - 39000, box[0]), Math.min(cy - 32500, box[1]), Math.max(cx + 39000, box[2]), Math.max(cy + 32500, box[3])),
  12: span(12, ...box), 13: span(13, ...box),
};
// Coarse source tiles (z11) under that whole far block, plus one all round for smooth edges.
export const AROUND = [TILES[9][0] * 4 - 1, TILES[9][1] * 4 - 1, TILES[9][2] * 4 + 4, TILES[9][3] * 4 + 4];
export const LAND = (() => { const t = WORLD / 2 ** 9, [a, b, c, d] = TILES[9]; return [lonOf(a * t - WORLD / 2), latOf(WORLD / 2 - (d + 1) * t), lonOf((c + 1) * t - WORLD / 2), latOf(WORLD / 2 - b * t)].map((v, i) => +(v + (i < 2 ? 0.004 : -0.004)).toFixed(3)); })();
