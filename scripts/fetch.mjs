// Downloads what a resort is built from: OpenStreetMap, relief and, if it has one, the official map.
//   npm run fetch -- <resort>            everything not downloaded yet
//   npm run fetch -- <resort> --fresh    OpenStreetMap and the official map again
import fs from 'node:fs'; import path from 'node:path';
import { resort, DEM, IGN, AROUND } from './lib/grid.mjs';
const { cfg } = resort, fresh = process.argv.includes('--fresh'), UA = { 'user-agent': 'pistechio-build/1.0' }, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function get(url, file, { body, check = () => true, tries = 4, again = false } = {}) {
  if (fs.existsSync(file) && !again) return false;
  for (let n = 1; ; n++) try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(180000), ...(body && { method: 'POST', body: new URLSearchParams({ data: body }) }) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer()); if (!check(b)) throw new Error('unexpected answer');
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, b); return true;
  } catch (e) { if (n >= tries) throw new Error(`${path.basename(file)}: ${e.message}`); await wait(n * 6000); }
}
const osm = async () => {
  const bb = ([w, s, e, n]) => `(${s},${w},${n},${e})`, A = bb(cfg.osmBox ?? cfg.bbox), B = bb(cfg.bbox), check = (b) => JSON.parse(b).elements?.length > 0, url = 'https://overpass-api.de/api/interpreter';
  await get(url, resort.file('raw/pistes.json'), { check, again: fresh, body: `[out:json][timeout:120];(way["piste:type"]${A};relation["piste:type"="downhill"]${A};way["aerialway"]${A};way["railway"="funicular"]${A};);out body geom;` });
  await get(url, resort.file('raw/context.json'), { check, again: fresh, body: `[out:json][timeout:90];(wr["natural"~"^(water|glacier|wood)$"]${B};wr["landuse"="forest"]${B};way["highway"~"^(primary|secondary|tertiary)$"]${B};node["natural"="peak"]["name"]${B};node["place"~"^(town|village|hamlet)$"]["name"]${B};nwr["amenity"~"^(restaurant|cafe|bar|fast_food|toilets)$"]${B};nwr["tourism"~"^(viewpoint|picnic_site)$"]${B};);out tags geom;` });
};
const tiles = async (z, [a, b, c, d], dir) => {
  const jobs = []; for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) jobs.push([x, y]); let i = 0, n = 0;
  await Promise.all(Array.from({ length: 10 }, async () => { while (i < jobs.length) { const [x, y] = jobs[i++]; if (await get(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, resort.cache(dir, `${x}-${y}.png`))) n++; } }));
  console.log(`${dir}: ${n} new of ${jobs.length} tiles`);
};
const ign = () => {
  const { cols, rows, w, h, res, x0, y0 } = DEM, pw = w / cols, ph = h / rows, jobs = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const bx = [x0 + i * pw * res, y0 + j * ph * res, x0 + (i + 1) * pw * res, y0 + (j + 1) * ph * res]; jobs.push(get(`https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=normal&CRS=EPSG:3857&WIDTH=${pw}&HEIGHT=${ph}&FORMAT=image/x-bil;bits=32&BBOX=${bx}`, resort.cache('dem', `b${j}-${i}.bil`), { check: (b) => b.length === pw * ph * 4 })); }
  return Promise.all(jobs);
};
const done = await Promise.allSettled([osm(), IGN ? ign() : tiles(13, DEM.tiles, 'dem'), tiles(11, AROUND, 'around'), cfg.map?.file && (cfg.map.source ?? cfg.map.pdf) && get(cfg.map.source ?? cfg.map.pdf, resort.file(cfg.map.file), { again: fresh, check: (b) => b.subarray(0, 4).toString() === '%PDF' })]);
const bad = done.filter((d) => d.status === 'rejected'); for (const b of bad) console.error('✗ ' + b.reason.message);
if (bad.length) { console.error('Run the same command again: finished downloads are kept.'); process.exit(1); } console.log(`${cfg.name}: sources ready`);
