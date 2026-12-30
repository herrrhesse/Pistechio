// Every colour theme must be complete and readable, outdoors and at night.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const css = fs.readFileSync(new URL('../css/themes.css', import.meta.url), 'utf8'), app = fs.readFileSync(new URL('../css/app.css', import.meta.url), 'utf8'), js = fs.readFileSync(new URL('../js/theme.js', import.meta.url), 'utf8'), map = fs.readFileSync(new URL('../js/map.js', import.meta.url), 'utf8');
const vars = (t) => Object.fromEntries([...t.matchAll(/--([\w-]+):([^;}]+)/g)].map((m) => [m[1], m[2]])), always = vars(/:root\{(--p-[^}]*)\}/.exec(css)[1]);
const themes = [...css.matchAll(/\[data-palette=([\w-]+)\]\{([^}]*)\}/g)].map((m) => [m[1], { ...always, ...vars(m[2]) }]);
const light = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('the menu and the style sheet list the same themes, each with the same colours', () => {
  assert.deepEqual([...js.matchAll(/\['([\w-]+)', '[^']+'\]/g)].map((m) => m[1]), themes.map(([id]) => id)); assert.equal(themes.length, 9);
  for (const [id, v] of themes) assert.deepEqual(Object.keys(v), Object.keys(themes[0][1]), id);
  const used = [...app.matchAll(/var\(--([\w-]+)/g), ...map.matchAll(/\bc\('([\w-]+)'\)/g)].map((m) => m[1]), own = Object.keys(vars(app)); for (const u of used) assert.ok(u in themes[0][1] || own.includes(u) || ['c', 'o', 't', 'w', 'y', 'p'].includes(u), `--${u} is not defined`);
});
for (const [id, v] of themes) test(`${id}: text, controls and pistes stand out`, () => {
  const need = (a, b, n) => { const k = contrast(v[a], v[b]); assert.ok(k >= n, `${a} on ${b}: ${k.toFixed(2)}, needs ${n}`); };
  need('ink', 'bg', 7); need('ink', 'field', 7); need('ink', 'note', 6); for (const b of ['bg', 'field']) { need('soft', b, 4.5); need('link', b, 4.5); }
  need('on-head', 'head', 4.5); need('logo', 'head', 3); need('on-mark', 'mark', 4.5); need('mark', 'bg', 4.5); need('mark', 'm-snow', 2.5); assert.ok(contrast(v.me, '#ffffff') >= 4.5, 'your position, inside its white ring'); need('line', 'bg', 2.9); need('box', 'bg', 2.9);
  for (const g of ['green', 'blue', 'red']) { need(g, 'bg', 3); need(g, 'track', 2.4); need('p-' + g, 'case', 4); } need('black-text', 'bg', 7); need('black', 'black-o', 7); need('p-black', 'case', 7);
  need('m-text', 'm-halo', 7); need('m-peak', 'm-halo', 7); need('m-lift', 'm-snow', 3); need('m-off', 'm-snow', 2.4);
});
test('no dark blue in the title bar', () => { for (const [id, v] of themes) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(v.head.slice(i, i + 2), 16)); assert.ok(!(b > r + 20 && b > g + 10 && light(v.head) < 0.1), id); } });
