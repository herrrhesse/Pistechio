// npm run build:paper -- <resort>    Makes the paper map tappable: maps/paper.json says where every piste, lift and route step is on the picture.
// Needs mutool (package mupdf-tools), the resort's paper.mjs and its PDF. With --show it writes a picture of the PDF's lines and their numbers instead.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { RESORTS, resortIds } from './lib/paths.mjs'; import { along, follow, gap, guesser, join, length, net, readInk } from './lib/ink.mjs';
const id = process.argv.slice(2).find((a) => !a.startsWith('-')) ?? (resortIds().length === 1 ? resortIds()[0] : null), dir = path.join(RESORTS, id ?? '', '/'), read = async (f) => (await import(path.join(dir, f))).default; if (!id || !fs.existsSync(dir + 'paper.mjs')) { console.error('Usage: npm run build:paper -- <resort> [--show]   (the resort needs a paper.mjs)'); process.exit(1); }
try { execFileSync('mutool', ['-v'], { stdio: 'ignore' }); } catch (e) { if (e.code === 'ENOENT') { console.error('This needs mutool, from the package mupdf-tools.'); process.exit(1); } }
const paper = await read('paper.mjs'), { map } = await read('resort.mjs'), guide = JSON.parse(fs.readFileSync(dir + 'data/guide.json')), ink = readInk(dir + map.file, paper.dpi, paper.star), [W, H] = paper.size;
if (process.argv.includes('--show')) {
  const sharp = (await import('sharp')).default, on = [...ink].filter(([, l]) => length(l) > 12 && l.some((p) => p[1] < H)), file = path.resolve('paper-lines.jpg');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}">${on.map(([k, l]) => { const m = l[l.length >> 1]; return `<polyline points="${l.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="hsl(${(k * 47) % 360},100%,45%)" stroke-width="2"/><text x="${m[0] + 3}" y="${m[1] - 3}" font-family="sans-serif" font-size="9" font-weight="bold" stroke="#fff" stroke-width="2" paint-order="stroke">${k}</text>`; }).join('')}</svg>`;
  await sharp(await sharp(dir + map.image).resize(W * 2).toBuffer()).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 85 }).toFile(file); console.log(file); process.exit(0);
}
const { kx, fit } = guesser(guide), R = 111319.49, metres = (a, b) => Math.hypot((a[0] - b[0]) * kx, (a[1] - b[1]) * R), P = Object.fromEntries(guide.pistes.map((p) => [p.id, p])), L = Object.fromEntries(guide.lifts.map((l) => [l.id, l])), warn = [], turned = [];
const drawn = (kind, all) => Object.fromEntries(Object.entries(paper[kind]).flatMap(([k, v]) => { if (!all[k]) { warn.push(`${kind}: no "${k}" in the guide`); return []; } return [[k, kind === 'lifts' ? join(ink, v) : v.map((b) => join(ink, b))]]; })), lifts = drawn('lifts', L), pistes = drawn('pistes', P);
// the real line in steps of about 40 m, each point with its share of the way
const steps = (line) => { const out = []; let m = 0; line.forEach((q, i) => { if (i) { const a = line[i - 1], d = metres(a, q), n = Math.ceil(d / 40); for (let k = 1; k < n; k++) out.push([a[0] + ((q[0] - a[0]) * k) / n, a[1] + ((q[1] - a[1]) * k) / n, m + (d * k) / n]); m += d; } out.push([q[0], q[1], m]); }); return out.map((q) => [q[0], q[1], q[2] / (m || 1)]); };
// known places: first the ends of the lifts, then also the pistes laid over their printed lines
const ends = Object.entries(lifts).flatMap(([k, l]) => [[L[k].line[0], l[0]], [L[k].line.at(-1), l.at(-1)]]), nets = Object.fromEntries(Object.entries(pistes).map(([k, b]) => [k, net(b)])); let where = fit(ends, 0.02), laid;
for (const round of [0, 1]) {
  laid = {}; const known = [...ends]; for (const [k, n] of Object.entries(nets)) laid[k] = P[k].lines.map((line) => { const s = steps(line), f = follow(n, s.map(where), 34); let last = -9; for (const [i, p] of f.pairs) if (f.miss < 40 && i - last >= (round ? 6 : 4)) { known.push([s[i], [p[0], p[1]]]); last = i; } return { ...f, s }; }); where = fit(known, 0.6);
}
// A printed line has no direction of its own: turn each one the way the real pistes along it go down.
const shareOn = (l, q) => { let best = [1e9, 0], m = 0; for (let i = 1; i < l.length; i++) { const dx = l[i][0] - l[i - 1][0], dy = l[i][1] - l[i - 1][1], k = dx * dx + dy * dy, f = k ? Math.max(0, Math.min(1, ((q[0] - l[i - 1][0]) * dx + (q[1] - l[i - 1][1]) * dy) / k)) : 0, d = Math.hypot(l[i - 1][0] + dx * f - q[0], l[i - 1][1] + dy * f - q[1]); if (d < best[0]) best = [d, m + f * Math.sqrt(k)]; m += Math.sqrt(k); } return best; };
for (const [k, branches] of Object.entries(pistes)) for (const b of branches) { let way = 0; for (const line of P[k].lines) { let last = null; for (const q of steps(line).map(where)) { const [d, m] = shareOn(b, q); if (d < 60 && last != null) way += m - last; last = d < 60 ? m : null; } } if (way < 0) { b.reverse(); if (-way > 0.3 * length(b)) turned.push(k); } }
// [x, y, share of the way in thousandths], thinned out; the shares never run backwards
const thin = (l, tol = 0.6) => { const keep = new Set([0, l.length - 1]), cut = (a, b) => { let k = -1, d = tol; const dx = l[b][0] - l[a][0], dy = l[b][1] - l[a][1], q = dx * dx + dy * dy; for (let i = a + 1; i < b; i++) { const t = q ? Math.max(0, Math.min(1, ((l[i][0] - l[a][0]) * dx + (l[i][1] - l[a][1]) * dy) / q)) : 0, e = Math.max(Math.hypot(l[i][0] - l[a][0] - dx * t, l[i][1] - l[a][1] - dy * t), l[i].length > 2 ? Math.abs(l[i][2] - l[a][2] - (l[b][2] - l[a][2]) * t) * 0.05 : 0); if (e > d) { d = e; k = i; } } if (k > 0) { keep.add(k); cut(a, k); cut(k, b); } }; cut(0, l.length - 1); return l.filter((_, i) => keep.has(i)); };
const flat = (l) => (l.length > 1 ? thin(l) : [[...l[0].slice(0, 2), 0], [...l[0].slice(0, 2), 1000]]).flatMap((p) => [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2, ...(p.length > 2 ? [Math.round(p[2])] : [])]);
const shared = (f) => { const out = []; for (const [i, p] of f.pairs) { const q = [p[0], p[1], f.s[i][2] * 1000]; if (out.length && gap(out.at(-1), q) < 0.01) out.at(-1)[2] = q[2]; else out.push(q); } out[0][2] = 0; out.at(-1)[2] = 1000; return out; };
const even = (l) => { const all = length(l); let m = 0; return l.map((p, i) => { if (i) m += gap(p, l[i - 1]); return [p[0], p[1], (m / all) * 1000]; }); };
const all = Object.entries(pistes).flatMap(([k, b]) => b.map((l) => [k, l])), every = net(all.map((x) => x[1]), 25), own = (k) => new Set(all.flatMap(([q], i) => (q === k ? [i] : [])));
// A real line laid over the picture: on its own printed line if that leads to the same place, else over whatever is printed there, else as guessed.
function lay(s, piste) {
  const q = s.map(where), good = (f, most, ends = 110) => f && f.miss < most && gap(f.pairs[0][1], q[0]) < ends && gap(f.pairs.at(-1)[1], q.at(-1)) < ends, one = piste && nets[piste] && follow(nets[piste], q, 34); if (good(one, 170)) return shared({ ...one, s });
  const two = follow(every, q, 24, piste && nets[piste] ? own(piste) : null); if (good(two, piste && nets[piste] ? 45 : 16)) return shared({ ...two, s }); if (good(one, 115, 330)) return shared({ ...one, s }); return Object.assign(q.map((p, i) => [p[0], p[1], s[i][2] * 1000]), { guessed: true });
}
const journeys = {};
for (const [key, t] of [...guide.routes.map((r) => ['route-' + r.id, r]), ...guide.tour.map((d, i) => ['day-' + (i + 1), d])]) {
  let end = null, last = null; journeys[key] = t.steps.map((s) => {
    const name = s.lift ?? s.piste ?? 'a link', lift = s.lift && lifts[s.lift], down = lift && metres(s.line[0], L[s.lift].line[0]) > metres(s.line[0], L[s.lift].line.at(-1)), l = lift ? even(down ? [...lift].reverse() : lift) : lay(steps(s.line), s.piste); if (l.guessed && length(l) > 60) warn.push(`${key}: ${name} is not printed, drawn from the guess (${Math.round(length(l))} px)`);
    if (end) { // close the gap to the step before, along printed lines if there are any
      const d = gap(end, l[0]), real = metres(last, s.line[0]), way = d > 12 && real < 400 ? along(every, end, l[0]) : null, ok = way && length(way) < 2.4 * d + 40; if (d > 1) l.unshift(...(ok ? way : [end]).map((p) => [p[0], p[1], 0])); if (!ok && d > 90 && real < 400) warn.push(`${key}: ${Math.round(d)} px between two steps (${Math.round(real)} m on the ground), before ${name}`);
    }
    end = l.at(-1); last = s.line.at(-1); return flat(l);
  });
}
const out = { size: paper.size, pistes: Object.fromEntries(guide.pistes.map((p) => [p.id, pistes[p.id] ? { ink: pistes[p.id].map(flat), lines: p.lines.map((l) => flat(lay(steps(l), p.id))) } : { lines: p.lines.map((l) => flat(lay(steps(l)))) }])), lifts: Object.fromEntries(Object.entries(lifts).map(([k, l]) => [k, flat(even(l))])), journeys };
if (process.env.DEBUG) fs.writeFileSync(process.env.DEBUG, JSON.stringify(Object.entries(laid).flatMap(([k, l]) => l.map((f, i) => ({ id: k, li: i, miss: f.miss, q: f.s.map(where), ink: pistes[k] })))));
const file = path.join(dir, path.dirname(map.image), 'paper.json'); fs.writeFileSync(file, JSON.stringify(out)); for (const [k, l] of Object.entries(laid)) for (const [i, f] of l.entries()) if (f.miss > 45) warn.push(`${k}: branch ${i + 1} lies ${Math.round(f.miss)} px from its printed line`);
for (const p of guide.pistes) if (p.official && !pistes[p.id]) warn.push(`${p.name} is official but has no printed line`); for (const l of guide.lifts) if (!lifts[l.id]) warn.push(`lift ${l.name} has no printed line`);
console.log(`${path.relative(process.cwd(), file)}: ${Object.keys(pistes).length} pistes, ${Object.keys(lifts).length} lifts, ${Object.keys(journeys).length} routes, ${Math.round(fs.statSync(file).size / 1024)} KB`); if (turned.length) console.log(`turned to run downhill: ${turned.join(', ')}`); if (warn.length) console.log(warn.join('\n'));
