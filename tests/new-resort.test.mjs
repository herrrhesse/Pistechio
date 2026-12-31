// Builds an invented ski area from just a name, a box and map data, the way a new real one would be.
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { makeWorld } from './lib/world.mjs'; import { checkResort } from './lib/checks.mjs';
const w = await makeWorld({ withTignes: true }); after(() => w.remove());
const g = w.read(`${w.id}/data/guide.json`), P = Object.fromEntries(g.pistes.map((p) => [p.id, p]));
checkResort(w.id, (f) => w.read(`${w.id}/${f}`), (f) => fs.existsSync(path.join(w.resorts, w.id, f)));

test('names, colours and grooming come from OpenStreetMap when there is no piste list', () => {
  assert.equal(g.resort.listed, false); assert.ok(g.pistes.every((p) => p.official)); assert.deepEqual(g.pistes.map((p) => `${p.name} ${p.grade}`).sort(), ['1 black', '1 blue', 'Family (ファミリーコース) red', 'Lost black', 'Nordhang red', 'Wall black']);
  assert.equal(P.wall.ungroomed, true); assert.ok(P['1'] && P['1-2'], 'the same number on two slopes is two pistes'); assert.equal(P['1'].grade, 'blue'); assert.equal(P['1-2'].grade, 'black', 'each in its own colour'); assert.equal(g.links.length, 1);
});
test('heights and slope directions are right', () => { assert.equal(P['1'].face, 'S'); assert.equal(P['1-2'].face, 'N'); assert.ok(Math.abs(P['1'].drop - 0.28 * 1700) < 12, P['1'].drop); assert.equal(g.resort.south, true); });
test('it gets its own day plan, and a run no lift reaches is set aside', () => { assert.equal(g.tour.length, 1); assert.equal(g.tour[0].stops.length, 4); assert.deepEqual(g.tour[0].optional, ['wall']); assert.deepEqual(g.unlinked, ['lost']); });
test('it joins the list after the main resort, and is stored offline on its own', () => {
  assert.deepEqual(w.read('index.json').map((r) => r.id), ['tignes-valdisere', w.id]); const r = JSON.parse(/const RESORTS = (\{.*\});/.exec(w.sw())[1]);
  assert.ok(r[w.id].files.length > 20 && r[w.id].files.every((f) => f.startsWith(`resorts/${w.id}/data/`)));
});
test('the starter command refuses bad input', () => {
  const run = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/new-resort.mjs', import.meta.url)), ...a], { env: { ...process.env, RESORTS_DIR: w.resorts }, encoding: 'utf8' });
  for (const a of [[], ['../x', 'X', '1', '1', '1.1', '1.1'], ['a', 'A', '2', '1', '1', '2'], ['a', 'A', '1', '1', '5', '5'], [w.id, 'Again', '1', '1', '1.1', '1.1']]) assert.equal(run(...a).status, 1, a.join(' '));
});
