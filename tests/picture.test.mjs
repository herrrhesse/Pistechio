// The picture of what you have skied: every frame and colour has a name in both languages, and its words can be read.
import test from 'node:test'; import assert from 'node:assert/strict'; import { FRAMES, SHAPES, swatch } from '../js/picture.js'; import { TEXT } from '../js/i18n.js';
const light = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const looks = Object.entries(FRAMES).flatMap(([f, l]) => Object.entries(l).map(([k, c]) => [f, k, c]));

test('frames, colours and shapes are named in English and Chinese', () => {
  for (const [lang, t] of Object.entries(TEXT)) { for (const [f, k] of looks) assert.ok(t.frame[f] && t.look[k], `${lang}: ${f}, ${k}`); for (const s of Object.keys(SHAPES)) assert.ok(t.shapes[s], `${lang}: ${s}`); for (const g of ['green', 'blue', 'red', 'black']) assert.ok(t.onPicture.grade[g]); }
});
test('words and pistes stand out from the ground in every colour', () => {
  for (const [f, k, c] of looks) {
    const ground = c.shell ?? c.card ?? c.paper ?? c.bg, need = (a, b, n, what) => assert.ok(contrast(a, b) >= n, `${f}, ${k}: ${what} ${contrast(a, b).toFixed(2)}, needs ${n}`);
    need(c.ink, ground, 4.5, 'title'); need(c.soft, ground, 4, 'small print'); if (c.head) need(c.onHead, c.head, 4.5, 'name on the pass');
    for (const g of ['green', 'blue', 'red', 'black']) assert.ok(Math.max(contrast(c.runs[g], c.runs.case), g === 'black' && c.runs.edge ? contrast(c.runs.edge, c.runs.case) : 0) >= 2.9, `${f}, ${k}: ${g} pistes`);
    assert.equal(swatch(f, k).filter((s) => /^#[0-9a-f]{6}$/.test(s)).length, 3, `${f}, ${k}: swatch`);
  }
});
test('numbers for the picture are written out in both languages', () => {
  const { en, zh } = TEXT; assert.deepEqual(en.onPicture.pistes(79, 145), ['79', 'of 145 pistes']); assert.deepEqual(en.onPicture.pistes(1, 0), ['1', 'piste']); assert.deepEqual(en.onPicture.km(98400), ['98', 'km of pistes']); assert.deepEqual(en.onPicture.km(1160), ['1.2', 'km of pistes']); assert.deepEqual(en.onPicture.down(20914), ['20,910', 'm down']); assert.deepEqual(zh.onPicture.pistes(79, 145), ['79', '条雪道，共 145 条']);
  assert.equal(en.today('2026-12-30'), '30 December 2026'); assert.equal(zh.today('2026-01-02'), '2026 年 1 月 2 日');
});
