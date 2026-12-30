// Where things live, and which resort a command is about.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const RESORTS = path.resolve(process.env.RESORTS_DIR ?? path.join(ROOT, 'resorts')); // RESORTS_DIR: try things out elsewhere
export const resortIds = () => fs.readdirSync(RESORTS).filter((d) => fs.existsSync(path.join(RESORTS, d, 'resort.mjs'))).sort();

const load = async (f) => (fs.existsSync(f) ? import(pathToFileURL(f)) : {});
export async function openResort(id = process.argv.slice(2).find((a) => !a.startsWith('-'))) {
  const ids = resortIds(); id ??= ids.length === 1 ? ids[0] : null;
  if (!ids.includes(id)) { console.error(`${id ? `No resort "${id}".` : 'Which resort?'} Choose one of: ${ids.join(', ')}`); process.exit(1); }
  const dir = path.join(RESORTS, id), cfg = (await load(path.join(dir, 'resort.mjs'))).default;
  const { SECTORS, OFFICIAL } = await load(path.join(dir, 'catalogue.mjs')), { ROUTES = [], MUST = [] } = await load(path.join(dir, 'routes.mjs'));
  const i18n = {}; for (const f of fs.readdirSync(dir)) if (/^[a-z]{2}\.mjs$/.test(f)) i18n[f.slice(0, 2)] = { ...(await load(path.join(dir, f))) };
  return { id, cfg, SECTORS, OFFICIAL, ROUTES, MUST, i18n, file: (...p) => path.join(dir, ...p), cache: (...p) => path.join(RESORTS, '../.cache', id, ...p) };
}

// A small drawing of a resort's pistes for the home page: one path per colour, seen the way the 3D view opens.
function shape({ pistes, links, resort: { bearing } }, W = 300, H = 170) {
  const a = (bearing * Math.PI) / 180, k = Math.cos((pistes[0].lines[0][0][1] * Math.PI) / 180), at = ([x, y]) => [x * k * Math.cos(a) - y * Math.sin(a), -(x * k * Math.sin(a) + y * Math.cos(a)) * 0.8]; // 0.8: tilted a little
  const all = [...pistes.flatMap((p) => p.lines.map((l) => [p.grade, l.map(at)])), ...links.map((l) => [l.grade, l.line.map(at)])], xs = all.flatMap(([, l]) => l.map((p) => p[0])), ys = all.flatMap(([, l]) => l.map((p) => p[1])), min = (v) => v.reduce((x, y) => Math.min(x, y)), max = (v) => v.reduce((x, y) => Math.max(x, y));
  const [x0, x1, y0, y1] = [min(xs), max(xs), min(ys), max(ys)], s = Math.min((W - 12) / (x1 - x0), (H - 12) / (y1 - y0)), ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2, out = { size: [W, H] };
  for (const [g, l] of all) {
    const pts = []; for (const [i, p] of l.entries()) { const q = [Math.round((p[0] - x0) * s + ox), Math.round((p[1] - y0) * s + oy)], b = pts.at(-1); if (!b || Math.hypot(q[0] - b[0], q[1] - b[1]) >= (i === l.length - 1 ? 1 : 3)) pts.push(q); }
    if (pts.length > 1) out[g] = (out[g] ?? '') + 'M' + pts.map((p) => p.join(' ')).join('L');
  }
  return out;
}

// resorts/index.json: what the app offers. Resorts with `main: true` come first.
export async function writeIndex() {
  const list = [];
  for (const id of resortIds()) {
    const f = path.join(RESORTS, id, 'data/guide.json'); if (!fs.existsSync(f)) continue;
    const g = JSON.parse(fs.readFileSync(f)); const { name } = g.resort, z = g.pistes.flatMap((p) => [p.top, p.bottom]);
    list.push({ id, name, pistes: g.pistes.filter((p) => p.official).length, lifts: g.lifts.length, low: Math.min(...z), top: Math.max(...z), shape: shape(g), picture: fs.existsSync(path.join(RESORTS, id, 'data/card.webp')) || undefined, main: !!g.resort.main });
  }
  list.sort((a, b) => b.main - a.main || a.name.localeCompare(b.name)); fs.writeFileSync(path.join(RESORTS, 'index.json'), '[\n' + list.map(({ main, ...r }) => JSON.stringify(r)).join(',\n') + '\n]\n');
  return list;
}
