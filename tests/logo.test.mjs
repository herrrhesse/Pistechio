// The logo meets every colour: name bars, pictures, home screens. Around it runs a dark line and then a white edge, so it never melts into the background.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import sharp from 'sharp';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const id of ['nut', 'nut-small']) test(`${id}: a dark line and a white edge all the way round, inside its own box`, async () => {
  const [, box, inner] = new RegExp(`<symbol id="${id}" viewBox="([^"]+)">(.*?)</symbol>`, 's').exec(html), { data, info: { width: W, height: H } } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1128" height="993" viewBox="${box}">${inner}</svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), at = (x, y) => { const k = (Math.round(y) * W + Math.round(x)) * 4; return [...data.subarray(k, k + 4)]; };
  for (let i = 0; i < W; i++) assert.ok(at(i, 0)[3] === 0 && at(i, H - 1)[3] === 0, 'cut off above or below'); for (let j = 0; j < H; j++) assert.ok(at(0, j)[3] === 0 && at(W - 1, j)[3] === 0, 'cut off at a side');
  for (let a = 0; a < 360; a += 3) { // from outside towards the middle
    const dx = Math.cos((a * Math.PI) / 180), dy = Math.sin((a * Math.PI) / 180), run = []; for (let r = 700; r > 200; r--) { const x = W / 2 + r * dx, y = H / 2 + r * dy; if (x < 0 || y < 0 || x > W - 1 || y > H - 1) continue; const [R, G, B, A] = at(x, y); if (A < 250) continue; run.push(R > 240 && G > 240 && B > 240 ? 'w' : R < 50 && G < 70 && B < 50 ? 'd' : '-'); }
    assert.match(run.join('').slice(0, 90), /^w{12,}-{0,4}d{16,}/, `at ${a}°`);
  }
});
test('the icons are drawn from this logo', () => { const icon = fs.readFileSync(new URL('../icons/icon.svg', import.meta.url), 'utf8'), [, inner] = /<symbol id="nut-small"[^>]*>(.*?)<\/symbol>/s.exec(html); assert.ok(icon.includes(inner), 'run npm run build:icons'); });
