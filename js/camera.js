// Where the camera must stand so that a set of points fits the free part of the screen, for any mountain.
// It repeats MapLibre's own projection, relief included, because the library's fitBounds ignores tilt and height.
const TAN = Math.tan(0.6435011087932844 / 2), EARTH = 40075016.686, rad = Math.PI / 180;
export const LIFTED = 1.15; // how much the relief is exaggerated
const mx = (lon) => (lon + 180) / 360, my = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / Math.PI) / 2;
const lonOf = (x) => x * 360 - 180, latOf = (y) => (2 * Math.atan(Math.exp((1 - 2 * y) * Math.PI)) - Math.PI / 2) / rad;

// Coarse heights that come with each guide: box [west, south, east, north], n × n values from the north-west corner.
export function heights({ box: [w, s, e, n], n: N, z }) {
  const at = (v) => Math.min(N - 1.001, Math.max(0, v * (N - 1)));
  return (lon, lat) => { const x = at((lon - w) / (e - w)), y = at((n - lat) / (n - s)), i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = j * N + i; return (z[k] * (1 - f) + z[k + 1] * f) * (1 - g) + (z[k + N] * (1 - f) + z[k + N + 1] * f) * g; };
}

// view: { width, height, pad, bearing, ground, land, max }. Tilts less, step by step, if the corners would look past the relief.
export function aim(points, view, tilts) {
  let best; for (const pitch of tilts) { best = fit(points, view, pitch); if (inside(best, view, pitch)) break; } return best;
}
function fit(points, { width, height, pad, bearing, ground, max = 14.6, min = 9.8 }, pitch) {
  const sb = Math.sin(bearing * rad), cb = Math.cos(bearing * rad), sp = Math.sin(pitch * rad), cp = Math.cos(pitch * rad), d = (0.5 / TAN) * height;
  const HX = Math.max(40, (width - pad.left - pad.right) / 2), HY = Math.max(40, (height - pad.top - pad.bottom) / 2);
  const P = points.map(([lon, lat]) => [mx(lon), my(lat), ground(lon, lat) * LIFTED]);
  let x = (Math.min(...P.map((p) => p[0])) + Math.max(...P.map((p) => p[0]))) / 2, y = (Math.min(...P.map((p) => p[1])) + Math.max(...P.map((p) => p[1]))) / 2, zoom = 11;
  for (let n = 0; n < 60; n++) {
    const world = 512 * 2 ** zoom, lat = latOf(y), up = world / (EARTH * Math.cos(lat * rad)), z0 = ground(lonOf(x), lat) * LIFTED; let a = 1 / 0, b = -1 / 0, c = 1 / 0, e = -1 / 0, behind = false;
    for (const p of P) {
      const px = (p[0] - x) * world, py = (p[1] - y) * world, u = px * cb + py * sb, v = px * sb - py * cb, h = (p[2] - z0) * up, far = d + v * sp - h * cp; if (far < d * 0.15) { behind = true; break; }
      const sx = (u * d) / far, sy = ((v * cp + h * sp) * d) / far; if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > e) e = sy;
    }
    if (behind) { zoom -= 0.7; continue; }
    const over = Math.max((b - a) / 2 / HX, (e - c) / 2 / HY, 1e-6), u = (a + b) / 2, v = (c + e) / 2 / Math.max(cp, 0.2);
    x += ((u * cb + v * sb) / world) * 0.8; y += ((u * sb - v * cb) / world) * 0.8;
    const next = Math.min(max, Math.max(min, zoom - Math.log2(over) * 0.8)); if (n > 8 && Math.abs(next - zoom) < 1e-4 && Math.hypot(u, v) < 0.3) break; zoom = next;
  }
  return { center: [lonOf(x), latOf(y)], zoom, pitch, bearing, padding: pad };
}
// Do all four corners of the screen land on relief we have?
function inside({ center, zoom, bearing }, { width, height, pad, land }, pitch) {
  if (!land) return true;
  const sb = Math.sin(bearing * rad), cb = Math.cos(bearing * rad), sp = Math.sin(pitch * rad), cp = Math.cos(pitch * rad), d = (0.5 / TAN) * height, world = 512 * 2 ** zoom, cx = (pad.left + width - pad.right) / 2, cy = (pad.top + height - pad.bottom) / 2;
  const mw = (land[2] - land[0]) * 0.03, mh = (land[3] - land[1]) * 0.05; // far valleys lie lower than the middle, so stop a little short
  return [[0, 0], [width, 0], [0, height], [width, height]].every(([sx, sy]) => {
    const X = sx - cx, Y = cy - sy, down = d * cp - Y * sp; if (down <= d * 0.02) return false; // sky
    const t = (d * cp) / down, u = t * X, v = t * (d * sp + Y * cp) - d * sp, lon = lonOf(mx(center[0]) + (u * cb + v * sb) / world), lat = latOf(my(center[1]) + (u * sb - v * cb) / world);
    return lon > land[0] + mw && lon < land[2] - mw && lat > land[1] + mh && lat < land[3] - mh;
  });
}
