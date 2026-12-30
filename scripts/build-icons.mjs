// Draws the icons of the app from the logo in index.html. Run after a change to the logo: npm run build:icons, then npm run build:sw
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { ROOT } from './lib/paths.mjs';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), HEAD = '#b9d65a', to = (f) => path.join(ROOT, 'icons', f);
const logo = (id, x, y, w) => { const [, box, inner] = new RegExp(`<symbol id="${id}" viewBox="([^"]+)">(.*?)</symbol>`, 's').exec(html), [, , bw, bh] = box.split(' ').map(Number); return `<svg x="${x}" y="${y}" width="${w}" height="${+((w * bh) / bw).toFixed(1)}" viewBox="${box}">${inner}</svg>`; };
const icon = (id, w, r = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512"${r ? ` rx="${r}"` : ''} fill="${HEAD}"/>${logo(id, (512 - w) / 2, +((512 - (w * 440) / 500) / 2).toFixed(1), w)}</svg>`;
fs.writeFileSync(to('icon.svg'), icon('nut-small', 488, 112).replace('viewBox="0 0 512 512">', 'viewBox="0 0 512 512" role="img" aria-label="Pistechio">') + '\n');
for (const [f, size, w] of [['icon-192.png', 192, 484], ['icon-512.png', 512, 484], ['apple-touch-icon.png', 180, 484], ['icon-maskable.png', 512, 384]]) await sharp(Buffer.from(icon('nut', w)), { density: 144 }).resize(size, size).flatten({ background: HEAD }).png({ compressionLevel: 9 }).toFile(to(f)); // maskable: phones cut it to a circle
console.log('icons: icon.svg and four PNGs');
