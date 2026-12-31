// A made-up ski area, built with the real tools from nothing but a name, a box and invented OpenStreetMap data.
// It proves that the build and the app do not depend on Tignes. It lives in a temporary folder and needs no internet.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
const run = promisify(execFile), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), ID = 'testberg';
const TOP = [168.895, -44.630], K = 111319, KX = K * Math.cos(44.63 * Math.PI / 180), at = (x, y) => [TOP[0] + x / KX, TOP[1] + y / K]; // metres east and north of the summit
const height = (lon, lat) => Math.max(300, 2000 - 0.28 * Math.hypot((lon - TOP[0]) * KX, (lat - TOP[1]) * K));

const way = (id, tags, pts) => { const g = pts.map(([lon, lat]) => ({ lon, lat })); return { type: 'way', id, tags, geometry: g, bounds: { minlon: Math.min(...pts.map((p) => p[0])), maxlon: Math.max(...pts.map((p) => p[0])), minlat: Math.min(...pts.map((p) => p[1])), maxlat: Math.max(...pts.map((p) => p[1])) } }; };
const arc = (y, bulge) => Array.from({ length: 25 }, (_, i) => at(Math.sin((i / 24) * Math.PI) * bulge, (i / 24) * y)); // from the summit to `y` metres north (or south)
const piste = (name, difficulty, more = {}) => ({ 'piste:type': 'downhill', 'piste:difficulty': difficulty, ...(name && { name }), ...more });
const PISTES = [
  way(1, piste('1', 'easy'), arc(-1700, 300)), way(2, piste('1', 'advanced'), [at(0, 1000), at(120, 1250), at(140, 1500), at(0, 1700)]), // the same number on two sides of the hill, in two colours
  way(10, piste('Nordhang', 'easy'), [at(0, 1000), at(0, 1060)]), way(9, piste('Nordhang', 'intermediate'), arc(1000, 150)), // its last metres are easier
  way(3, piste('ファミリーコース', 'intermediate', { 'name:en': 'Family' }), arc(-1700, -320)), way(4, piste('Wall', 'advanced', { 'piste:grooming': 'no' }), arc(-1700, 90)),
  way(5, piste(null, 'easy'), [at(-300, -800), at(-60, -900)]), way(6, piste('Lost', 'expert'), [at(3000, 1500), at(3400, 1900)]), // no lift anywhere near
  way(7, { aerialway: 'chair_lift', name: 'Summit <Chair>', 'aerialway:occupancy': '4' }, [at(0, -1700), at(0, 0)]), way(8, { aerialway: 'platter' }, [at(0, 1700), at(0, 0)]),
];
const CONTEXT = [
  { type: 'node', id: 11, lon: TOP[0], lat: TOP[1], tags: { natural: 'peak', name: 'Testberg', ele: '2000' } }, { type: 'node', id: 12, ...Object.fromEntries(['lon', 'lat'].map((k, i) => [k, at(0, -1900)[i]])), tags: { place: 'village', name: 'Unterberg' } },
  { type: 'node', id: 13, ...Object.fromEntries(['lon', 'lat'].map((k, i) => [k, at(80, -1700)[i]])), tags: { amenity: 'restaurant', name: 'Hut' } },
];

export async function makeWorld({ withTignes = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ski-guide-test-')), resorts = path.join(dir, 'resorts'), env = { ...process.env, RESORTS_DIR: resorts };
  const tool = (name, ...args) => run(process.execPath, [path.join(ROOT, 'scripts', name + '.mjs'), ...args], { env, maxBuffer: 1e8 });
  fs.mkdirSync(resorts); if (withTignes) fs.symlinkSync(path.join(ROOT, 'resorts/tignes-valdisere'), path.join(resorts, 'tignes-valdisere'));
  await tool('new-resort', ID, 'Testberg', '168.86', '-44.66', '168.93', '-44.60');
  const raw = path.join(resorts, ID, 'raw'), stamp = { osm3s: { timestamp_osm_base: '2026-01-01T00:00:00Z' } }; fs.mkdirSync(raw);
  fs.writeFileSync(path.join(raw, 'pistes.json'), JSON.stringify({ ...stamp, elements: PISTES })); fs.writeFileSync(path.join(raw, 'context.json'), JSON.stringify({ ...stamp, elements: CONTEXT }));
  // invented relief, in the same files the download would have made
  const grid = JSON.parse((await run(process.execPath, ['--input-type=module', '-e', `process.argv[2]='${ID}';const g=await import(${JSON.stringify('file://' + path.join(ROOT, 'scripts/lib/grid.mjs'))});console.log(JSON.stringify({dem:g.DEM.tiles,around:g.AROUND}))`, ID], { env })).stdout), jobs = [];
  for (const [folder, z, [a, b, c, d]] of [['dem', 13, grid.dem], ['around', 11, grid.around]]) { fs.mkdirSync(path.join(dir, '.cache', ID, folder), { recursive: true }); for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) jobs.push([folder, z, x, y]); }
  await Promise.all(jobs.map(([folder, z, x, y]) => {
    const px = Buffer.alloc(65536 * 3), n = 256 * 2 ** z; for (let j = 0, k = 0; j < 256; j++) { const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y * 256 + j + 0.5)) / n))) * 180) / Math.PI; for (let i = 0; i < 256; i++) { const v = height(((x * 256 + i + 0.5) / n) * 360 - 180, lat) + 32768; px[k++] = v >> 8; px[k++] = v & 255; px[k++] = (v * 256) & 255; } }
    return sharp(px, { raw: { width: 256, height: 256, channels: 3 } }).png({ compressionLevel: 1 }).toFile(path.join(dir, '.cache', ID, folder, `${x}-${y}.png`));
  }));
  await Promise.all([tool('build-data', ID), tool('build-terrain', ID)]); await tool('build-sw');
  return { dir, resorts, id: ID, read: (f) => JSON.parse(fs.readFileSync(path.join(resorts, f))), sw: () => fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), remove: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
