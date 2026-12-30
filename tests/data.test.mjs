// Checks that hold for every resort in resorts/. What only fits one resort is in tests/<resort>.test.mjs.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { checkResort } from './lib/checks.mjs';
const at = (f) => new URL('../' + f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const index = read('resorts/index.json'), text = (f) => fs.readFileSync(at(f), 'utf8');

test('the list of resorts is up to date', () => {
  assert.deepEqual(index.map((r) => r.id).sort(), fs.readdirSync(at('resorts')).filter((d) => fs.existsSync(at(`resorts/${d}/resort.mjs`))).sort());
  for (const r of index) { const g = read(`resorts/${r.id}/data/guide.json`); assert.deepEqual([r.name, r.pistes, r.lifts], [g.resort.name, g.pistes.filter((p) => p.official).length, g.lifts.length]); }
});
for (const r of index) checkResort(r.id, (f) => read(`resorts/${r.id}/${f}`), (f) => fs.existsSync(at(`resorts/${r.id}/${f}`)));

test('the app and the tools never mention a resort', () => {
  const words = index.flatMap((r) => [r.id, ...r.name.split(/ [–-] /)]).concat('2026-27', '2026/27');
  const files = ['js', 'css', 'scripts', 'scripts/lib'].flatMap((d) => fs.readdirSync(at(d)).filter((f) => /\.(m?js|css)$/.test(f)).map((f) => `${d}/${f}`)).concat('manifest.webmanifest', 'css/app.css');
  for (const f of files) for (const w of words) assert.ok(!text(f).split('\n').some((l) => l.includes(w) && !/earlier versions|tv-ski-guide|build-data\.mjs resorts/.test(l)), `${f} mentions "${w}"`);
});
test('every file the offline worker lists exists, and nothing else is needed', () => {
  const sw = text('sw.js'), files = JSON.parse(/const FILES = (\[.*?\]);/s.exec(sw)[1]), resorts = JSON.parse(/const RESORTS = (\{.*\});/.exec(sw)[1]);
  for (const f of [...files, ...Object.values(resorts).flatMap((r) => r.files)]) assert.ok(fs.existsSync(at(f)), f);
  assert.deepEqual(Object.keys(resorts).sort(), index.map((r) => r.id).sort());
  for (const f of fs.readdirSync(at('js'))) assert.ok(files.includes('js/' + f), f);
});

const { TEXT, say, setLang, setResort } = await import('../js/i18n.js');
test('both languages have the same interface strings, of the same kind', () => {
  const shape = (o) => Object.fromEntries(Object.entries(o).sort().map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === 'object' ? (k === 'place' ? 'place' : Object.keys(v).sort().join()) : typeof v]));
  assert.deepEqual(shape(TEXT.zh), shape(TEXT.en));
});
test('text about the resort works with every setting, and with none', () => {
  const bare = { id: 'x', name: 'X', links: [], patrol: [], emergency: '144', text: {}, advice: {}, credits: {}, relief: 'aws', bearing: 0 };
  for (const r of [bare, ...index.map((i) => read(`resorts/${i.id}/data/guide.json`).resort)]) for (const l of ['en', 'zh']) {
    setResort(r); setLang(l); const all = ['title', 'paperArea', 'paperNote', 'unofficial', 'emergency', 'beforeTips'].map((k) => say(k)).concat(say('readingTips', 'NE'), say('sourceNotes', '2026-01-01')).flat();
    for (const t of all) assert.ok(typeof t === 'string' && t.length > 1 && !/undefined|NaN|\[object/.test(t), `${r.id} ${l}: ${t}`);
    if (l === 'zh') for (const t of all.slice(1)) assert.match(t.replace(r.name, ''), /[\u4e00-\u9fff]/, t); else for (const t of all) assert.doesNotMatch(t, /[\u4e00-\u9fff]/);
  }
});
