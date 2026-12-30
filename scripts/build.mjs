// npm run build -- <resort>    data, relief, the paper map if there is one, and the offline file list, in that order. Stops at the first problem.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT, openResort } from './lib/paths.mjs';
const { cfg: { map }, file } = await openResort(), paper = map?.lines && fs.existsSync(file('paper.mjs')) && fs.existsSync(file(map.file)), tool = !spawnSync('mutool', ['-v'], { stdio: 'ignore' }).error;
if (paper && !tool) console.log('mutool is missing (package mupdf-tools), so the paper map keeps the routes it had.');
for (const s of ['build-data', 'build-terrain', ...(paper && tool ? ['build-paper'] : []), 'build-sw']) { const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', s + '.mjs'), ...process.argv.slice(2)], { stdio: 'inherit' }); if (r.status) process.exit(r.status); }
