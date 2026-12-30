// Collects what a web host needs, and nothing else, in dist/: a folder, and a zip of it with index.html at the top. Upload either one.
//   npm run build:web                  stops if a resort has an official map in maps/: most of those may not be published
//   npm run build:web -- --with-maps   when you have the right to publish it
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { ROOT } from './lib/paths.mjs';
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'))), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), app = JSON.parse(/const FILES = (\[.*\]);/.exec(sw)[1]), resorts = JSON.parse(/const RESORTS = (\{.*\});/.exec(sw)[1]);
const files = [...new Set([...app, ...Object.values(resorts).flatMap((r) => r.files), 'sw.js', '404.html', 'LICENSE', 'NOTICE.md', ...fs.readdirSync(path.join(ROOT, 'vendor'), { recursive: true }).filter((f) => /\.txt$/i.test(f)).map((f) => 'vendor/' + f.split(path.sep).join('/'))])]; // the licences of what we use travel with it
const maps = files.filter((f) => f.includes('/maps/')); if (maps.length && !process.argv.includes('--with-maps')) { console.error(`Stopped: this copy holds an official piste map (${path.dirname(maps[0])}). Build from a copy without it, or add -- --with-maps if you may publish it.`); process.exit(1); }
const name = `pistechio-web-${version}`, dist = path.join(ROOT, 'dist'), out = path.join(dist, name); fs.rmSync(out, { recursive: true, force: true }); fs.rmSync(out + '.zip', { force: true });
for (const f of files) { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(out, f)); }
try { execFileSync('zip', ['-q', '-r', '-X', `../${name}.zip`, '.'], { cwd: out }); } catch { console.log('No zip program here: upload the folder.'); }
const size = files.reduce((n, f) => n + fs.statSync(path.join(ROOT, f)).size, 0); console.log(`dist/${name}: ${files.length} files, ${(size / 1e6).toFixed(1)} MB, largest ${(Math.max(...files.map((f) => fs.statSync(path.join(ROOT, f)).size)) / 1e6).toFixed(1)} MB`);
