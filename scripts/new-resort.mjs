// Starts a new ski area:  npm run new -- <id> "<Name>" <west> <south> <east> <north>
import fs from 'node:fs'; import path from 'node:path'; import { RESORTS } from './lib/paths.mjs';
const [id, name, ...n] = process.argv.slice(2), [w, s, e, no] = n.map(Number), dir = path.join(RESORTS, id ?? '');
const stop = (t) => { console.error(`${t}\nUsage: npm run new -- <id> "<Name>" <west> <south> <east> <north>\nLike:  npm run new -- arolla "Arolla" 7.42 45.99 7.52 46.05`); process.exit(1); };
if (!/^[a-z0-9][a-z0-9-]*$/.test(id ?? '') || !name) stop('Give an id (small letters, digits, dashes) and a name.');
if (n.length !== 4 || ![w, s, e, no].every(Number.isFinite) || w >= e || s >= no || Math.abs(w) > 180 || Math.abs(e) > 180 || Math.abs(s) > 80 || Math.abs(no) > 80) stop('The box must be west, south, east, north, in degrees.');
if (e - w > 0.8 || no - s > 0.6) stop('That box is bigger than any one ski area. Draw it closer.');
if (fs.existsSync(dir)) stop(`resorts/${id} already exists.`);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'resort.mjs'), `// See resorts/README.md for every setting. Only name and bbox are required.
export default {
  name: ${JSON.stringify(name)},
  bbox: [${[w, s, e, no].join(', ')}], // west, south, east, north
  // relief: 'ign', // France only: sharper relief
  // grades: { novice: 'green', easy: 'green', intermediate: 'blue', advanced: 'black', expert: 'black' }, // where runs are green / blue / black
  // emergency: '911', // 112 if left out
  // patrol: [['Ski patrol', '01 23 45 67 89', '+33123456789']],
  // links: [['resort.com', 'https://www.resort.com']],
};
`);
console.log(`Created resorts/${id}/resort.mjs. Check the settings in it, then:\n  npm run fetch -- ${id}\n  npm run build -- ${id}`);
