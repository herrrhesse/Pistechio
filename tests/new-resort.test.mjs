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
test('with `valleys`, one name in two valleys is two pistes, what lies outside is left out, and a way can be cut at a latitude', () => {
  const dir = path.join(w.resorts, w.id), box = (s, n) => `[[168.86, ${s}], [168.91, ${s}], [168.91, ${n}], [168.86, ${n}]]`;
  fs.writeFileSync(path.join(dir, 'resort.mjs'), `export default { name: 'Testberg', bbox: [168.86, -44.66, 168.93, -44.60], valleys: { south: ${box(-44.66, -44.63)}, north: ${box(-44.63, -44.60)} } };`);
  fs.writeFileSync(path.join(dir, 'catalogue.mjs'), "export const SECTORS = { s: { name: 'South', valley: 'south' }, n: { name: 'North', valley: 'north' } };\nexport const OFFICIAL = { s: [['1 (South)', 'blue', ['1']], ['Family', 'red', ['way:3@^>-44.64']]], n: [['1 (North)', 'black', ['1']]] };");
  const out = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/build-data.mjs', import.meta.url)), w.id], { env: { ...process.env, RESORTS_DIR: w.resorts }, encoding: 'utf8' }); assert.equal(out.status, 0, out.stderr + out.stdout);
  const q = Object.fromEntries(w.read(`${w.id}/data/guide.json`).pistes.map((p) => [p.id, p])); assert.equal(q['1-south'].face, 'S'); assert.equal(q['1-north'].face, 'N'); assert.equal(q['1-south'].lines.length, 1);
  const low = Math.min(...q.family.lines.flat().map((p) => p[1])); assert.ok(Math.abs(low + 44.64) < 1e-4, `cut at the latitude: ${low}`); assert.equal(q.lost, undefined, 'outside every valley');
});
