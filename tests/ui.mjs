// Drives the real app in Chrome. CDP=http://127.0.0.1:9333 reuses a running browser; CHROME sets the binary.
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import sharp from 'sharp'; import fs from 'node:fs'; import { serve } from '../scripts/serve.mjs'; import { makeWorld } from './lib/world.mjs';
const PAPER = fs.existsSync(new URL('../resorts/tignes-valdisere/maps/paper.json', import.meta.url));
const server = await serve(0, '127.0.0.1'), base = `http://127.0.0.1:${server.address().port}/`, HOME = 'resorts/tignes-valdisere/';
const world = await makeWorld({ withTignes: true }), server2 = await serve(0, '127.0.0.1', world.resorts), two = `http://127.0.0.1:${server2.address().port}/`; // the same app with a second, invented resort
const b = process.env.CDP ? await chromium.connectOverCDP(process.env.CDP) : await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu'] });
let failed = 0, open = 0; const queue = [], AT_ONCE = +(process.env.AT_ONCE ?? 4); // each check draws its own 3D map, and too many at once starve each other
const turn = async () => { if (open >= AT_ONCE) await new Promise((ok) => queue.push(ok)); open++; }, done = () => { open--; queue.shift()?.(); };
async function check(name, { at = base, ...opt }, hash, fn, lossy = false) { // lossy: failed requests are part of the test
  if (process.env.ONLY && !process.env.ONLY.split('|').some((o) => name.includes(o))) return;
  if (/^paper: |paper views/.test(name) && !PAPER) return console.log(`– ${name}: skipped, the paper map is not in this copy`);
  await turn(); const c = await b.newContext({ serviceWorkers: 'block', ...opt }), p = await c.newPage(), errs = [], t = Date.now();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  try { await p.goto(at + hash); await p.waitForFunction(() => document.querySelector('#loading').hidden || document.querySelector('#areaList a'), null, { timeout: 30000 }); await fn(p, c); assert.deepEqual(lossy ? errs.filter((e) => !/Failed to load resource|ERR_INTERNET/.test(e)) : errs, []); console.log(`✓ ${name} (${Date.now() - t} ms)`); }
  catch (e) { failed++; console.log(`✗ ${name}: ${e.message.split('\n').slice(0, 6).join(' ')}`); }
  await c.close(); done();
}
const desk = { viewport: { width: 1280, height: 800 } }, phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
// camera has stopped: same centre and zoom for 400 ms
const settled = (p) => p.waitForFunction(() => { const m = skiMap.map, k = [m.getCenter().lng, m.getCenter().lat, m.getZoom()].join(), w = (window.__still ??= {}); if (w.k !== k) { w.k = k; w.t = performance.now(); } return performance.now() - w.t > 400 && m.loaded(); }, null, { timeout: 12000 });
const until = async (f, ms = 3000) => { for (const t = Date.now(); Date.now() - t < ms; await new Promise((ok) => setTimeout(ok, 60))) if (await f()) return true; return false; };
const paper = async (p) => { await p.click('#mPaper'); await p.waitForFunction(() => skiPaper.smart && document.querySelector('#paperImg').naturalWidth > 4000 && document.querySelector('#paperImg').style.transform); await p.waitForTimeout(900); };
const tapOn = async (p, kind, id, share) => { const q = await p.evaluate(async ([kind, id, share]) => { const d = await (await fetch('resorts/tignes-valdisere/maps/paper.json')).json(), l = kind === 'lift' ? d.lifts[id] : d.pistes[id].ink[0], n = kind === 'lift' ? 3 : 2, at = []; let m = 0; for (let i = 0; i < l.length; i += n) { if (i) m += Math.hypot(l[i] - l[i - n], l[i + 1] - l[i - n + 1]); at.push(m); } let i = 1; while (at[i] < share * m) i++; const f = (share * m - at[i - 1]) / (at[i] - at[i - 1]), t = new DOMMatrix(getComputedStyle(document.querySelector('#paperImg')).transform), s = document.querySelector('#paper').getBoundingClientRect(); return [s.x + t.e + t.a * (l[(i - 1) * n] + (l[i * n] - l[(i - 1) * n]) * f), s.y + t.f + t.a * (l[(i - 1) * n + 1] + (l[i * n + 1] - l[(i - 1) * n + 1]) * f)]; }, [kind, id, share]); await p.mouse.click(...q); };
const noOverflow = async (p, n) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#view').scrollWidth <= document.querySelector('#view').clientWidth), `sideways overflow: ${n}`);
// the opening view: every piste on screen, and no corner that looks past the end of the relief
const opening = async (p) => {
  await settled(p);
  const out = await p.evaluate(async () => {
    const id = /^#([^/]+)\//.exec(location.hash)?.[1] ?? 'tignes-valdisere', read = async (f) => (await fetch(`resorts/${id}/data/${f}`)).json();
    const g = await read('guide.json'), [W, S, E, N] = (await read('terrain/ranges.json')).land, m = skiMap.map, pad = m.getPadding(), c = m.getContainer(), w = c.clientWidth, h = c.clientHeight, bad = new Set(), box = [1e9, -1e9, 1e9, -1e9];
    for (const q of g.pistes) for (const l of q.lines) for (const at of l) { const o = m.project(at); box[0] = Math.min(box[0], o.x); box[1] = Math.max(box[1], o.x); box[2] = Math.min(box[2], o.y); box[3] = Math.max(box[3], o.y); if (o.x < pad.left || o.x > w - pad.right || o.y < pad.top || o.y > h - pad.bottom) bad.add(q.id); }
    const edge = [[0, 0], [w, 0], [0, h], [w, h]].map((q) => m.unproject(q)).filter((q) => q.lng < W || q.lng > E || q.lat < S || q.lat > N).map(String);
    return { z: m.getZoom().toFixed(2), bad: [...bad], edge, fill: Math.max((box[1] - box[0]) / (w - pad.left - pad.right), (box[3] - box[2]) / (h - pad.top - pad.bottom)) };
  });
  assert.deepEqual(out.bad, [], `off screen at zoom ${out.z}: ${out.bad.slice(0, 8)}`); assert.deepEqual(out.edge, [], `sees past the relief: ${out.edge}`); assert.ok(out.fill > 0.75, `pistes fill the view (${out.fill.toFixed(2)})`);
};
// every page of the resort that is open: nothing broken, nothing too wide
const KNOWN = 'OK|Face|Mur|Col|du|de|des|la|le|les|La|Le|Les|Brévières|Lognan|Manchet|Pissaillas|Critérium|Naturide|App|PDF|WebGL|EN|IGN|RGE|ALTI|AWS|Terrain|Tiles|Mapzen|ODbL|OpenStreetMap|contributors|Telegraph|Ski|Solutions|Inghams|New|Generation|SeeTignes|tignes|valdisere|net|com|Fresse|Percée|Sache|Bellevarde|Daille|Palet|Fornet|Isère|Génépy|Palafour|Pistechio|Skiline|Iseran|BASS|ski|school';
const everyPage = (p, zh, known) => p.evaluate(async ([zh, known]) => {
  const id = /^#([^/]+)\//.exec(location.hash)?.[1] ?? 'tignes-valdisere', g = await (await fetch(`resorts/${id}/data/guide.json`)).json(), c = await (await fetch(`resorts/${id}/data/context.json`)).json(), bad = [], view = document.querySelector('#view'), ok = new RegExp(`^(${known})$`);
  const names = [g.resort.name, ...[...g.pistes, ...g.lifts, ...c.labels].map((n) => n.name), "Val d'Isère", 'Val d’Isère', 'Tignes', 'Crête des Leissières', 'Oreiller-Killy', 'Trolles', 'Les Chartreux', 'SeeTignes'].sort((a, b) => b.length - a.length);
  const pages = ['routes', ...(g.must.length ? ['best'] : []), 'pistes', 'info', ...g.routes.map((r) => 'route-' + r.id), ...g.tour.map((_, i) => 'day-' + (i + 1)), ...g.pistes.map((q) => 'piste-' + q.id)];
  for (const h of pages) {
    location.hash = h; await new Promise((ok) => setTimeout(ok, 4));
    if (view.scrollWidth > view.clientWidth || document.documentElement.scrollWidth > innerWidth) bad.push(h + ': too wide');
    const row = [...view.querySelectorAll('.stats > div')].map((e) => e.getBoundingClientRect()); if (new Set(row.map((q) => Math.round(q.top))).size > 1) bad.push(h + ': numbers wrap'); if (row.some((q, i) => i && q.left < row[i - 1].right)) bad.push(h + ': numbers collide');
    let t = document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[placeholder]')].filter((e) => e.id !== 'lang').map((e) => (e.getAttribute('aria-label') ?? '') + ' ' + (e.placeholder ?? '')).join(' ');
    if (/undefined|NaN|\[object|=>/.test(t)) bad.push(h + ': broken text');
    for (const n of names) t = t.replaceAll(n, ' ').replaceAll(n.toUpperCase(), ' ');
    if (!zh) { if (/[\u4e00-\u9fff]/.test(t.replace('中文', ''))) bad.push(h + ': Chinese in English'); continue; }
    const left = [...new Set(t.match(/[A-Za-zÀ-ÿ]{2,}/g) ?? [])].filter((w) => !ok.test(w)); if (left.length) bad.push(`${h}: ${left.slice(0, 6)}`);
  }
  return { n: pages.length, bad };
}, [zh, known]);
// has the offline worker finished storing this resort?
const stored = async (id) => { const sw = await (await fetch('sw.js')).text(), want = JSON.parse(/const RESORTS = (\{.*\});/.exec(sw)[1])[id], n = (await caches.keys()).find((k) => k === `ski-guide-resort-${id}-${want.v}`); return !!n && (await (await caches.open(n)).keys()).length === want.files.length; };
await Promise.all([
  check('desktop: search, filter, tick and remember', desk, '#pistes', async (p) => {
    await p.fill('#search', 'epaule'); assert.equal(await p.locator('.runs .go').count(), 1); await p.click('.runs .tick');
    await p.fill('#search', ''); await p.click('[data-g=black]'); assert.equal(await p.locator('#runs .dot.black').count(), 0);
    assert.match(await p.locator('#count').innerText(), /^1 of 145\b/); await p.reload(); await p.waitForSelector('#count'); assert.match(await p.locator('#count').innerText(), /^1 of 145\b/); assert.ok((await p.locator('.prog .black').boundingBox()).width > 1, 'the bar has started');
  }),
  check('pistes: by area, sorted, and one area at a time', desk, '#pistes', async (p) => {
    const first = (n = 3) => p.locator('#runs .go').evaluateAll((l, n) => l.slice(0, n).map((e) => e.innerText.replace(/\s+/g, ' ')), n), num = (t, re) => +re.exec(t)[1]; assert.ok((await p.locator('.sector').count()) > 5); assert.match((await first())[0], /[\d,]+ → [\d,]+ m/, 'heights, as the area is in the heading');
    await p.selectOption('#sort', 'max'); const steep = (await first(20)).map((t) => num(t, /max (\d+)%/)); assert.deepEqual(steep, [...steep].sort((a, b) => b - a)); assert.ok(steep[0] > 60); await p.selectOption('#sort', 'len'); assert.ok(num((await first(1))[0], /([\d.]+) km/) > 4);
    await p.selectOption('#sector', { index: 2 }); const names = new Set(await p.locator('#runs .at').allInnerTexts()); assert.equal(names.size, 1); await p.fill('#search', 'zzzz'); assert.match(await p.locator('#runs').innerText(), /No piste/);
  }),
  check('desktop: route steps, the step bar, playing, map click', desk, '#route-bellevarde-classics', async (p) => {
    const on = () => p.locator('.st.on').evaluateAll((l) => l.map((e) => +e.dataset.step)), centre = () => p.evaluate(() => skiMap.map.getCenter().lng), dot = () => p.locator('#map .rider').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    assert.deepEqual(await on(), [0]); assert.equal(await p.locator('#tprev').isDisabled(), true); assert.match(await p.locator('#tnow').innerText(), /^Take Olympique$/); assert.match(await p.locator('#tnext').innerText(), /^Up to 2,690 m, last ride 16:30\. Next: ski OK$/);
    await settled(p); await p.waitForTimeout(300); const want = await p.evaluate(async () => { const g = await (await fetch('resorts/tignes-valdisere/data/guide.json')).json(), q = skiMap.map.project(g.routes.find((r) => r.id === 'bellevarde-classics').steps[0].line[0]), m = document.querySelector('#map').getBoundingClientRect(); return [q.x + m.x, q.y + m.y]; }), got = await dot(); assert.ok(Math.hypot(want[0] - got[0], want[1] - got[1]) < 6, `the dot stands at the start: ${got} / ${want}`);
    await p.click('.laps [data-step="2"]'); assert.deepEqual(await on(), [2]); await p.click('#tfwd'); assert.deepEqual(await on(), [3]); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); assert.deepEqual(await on(), [1]);
    await p.locator('.profile').scrollIntoViewIfNeeded(); const box = await p.locator('.profile').boundingBox(); await p.mouse.move(box.x + 60, box.y + 60); await p.mouse.down(); await p.mouse.move(box.x + box.width - 20, box.y + 60, { steps: 5 }); await p.mouse.up(); assert.ok((await on())[0] > 3, 'dragging along the profile moves through the route');
    await p.click('.laps [data-step="0"]'); await settled(p); await p.click('#speed'); assert.equal(await p.locator('#speed').innerText(), 'Speed 2×'); await p.click('#play'); assert.equal(await p.locator('#play').innerText(), 'Pause'); await p.waitForTimeout(2200); const a = await centre(); await p.waitForTimeout(500); assert.notEqual(a, await centre(), 'the map moves along');
    await p.click('#tplay'); assert.equal(await p.locator('#play').innerText(), 'Play route'); await p.waitForTimeout(200); const b = await centre(); await p.waitForTimeout(300); assert.equal(b, await centre(), 'paused'); assert.equal(await p.locator('#map .rider').count(), 1);
    await p.click('#tab-best'); await p.waitForFunction(() => !document.querySelector('#map .rider'), null, { timeout: 1000 }); assert.equal(await p.locator('#trip').isVisible(), false);
    await p.evaluate(() => { location.hash = 'piste-ok'; }); await settled(p);
    const at = await p.evaluate(async () => { const g = await (await fetch('resorts/tignes-valdisere/data/guide.json')).json(), l = g.pistes.find((q) => q.id === 'ok').lines.sort((x, y) => y.length - x.length)[0], c = l[l.length >> 1], q = skiMap.map.project(c), r = document.querySelector('#map').getBoundingClientRect(); return [q.x + r.x, q.y + r.y]; });
    await p.evaluate(() => { location.hash = 'routes'; }); await settled(p); await p.mouse.click(...at); await p.waitForFunction(() => location.hash.startsWith('#tignes-valdisere/piste-'), null, { timeout: 3000 });
  }),
  check('a route by the clock: set off later, miss a lift, tick it all', desk, '#route-one-day-val', async (p) => {
    const times = () => p.locator('.lap time').allInnerTexts(); assert.equal((await times())[0], '9:00'); assert.match(await p.locator('#end').innerText(), /^done by about 1[45]:\d\d$/); assert.equal(await p.locator('.lap.pause').count(), 1); assert.equal(await p.locator('.st small.late').count(), 0);
    await p.selectOption('#setoff', '720'); assert.equal((await times())[0], '12:00'); assert.equal(await p.locator('#end').innerText(), 'too long for one day'); assert.match(await p.locator('#late').innerText(), /miss the last ride on .+ at 1\d:\d\d/); assert.ok((await p.locator('.st small.late').count()) > 0);
    await p.click('#all'); assert.match(await p.locator('#toast').innerText(), /\d+ pistes marked/); assert.equal(await p.locator('#all').innerText(), 'Unmark all'); assert.ok((await p.locator('.st .ok').count()) > 10); await p.click('.back'); assert.ok((await p.locator('.cov button').evaluateAll((l) => l.filter((e) => e.style.getPropertyValue('--w') !== '0%').length)) >= 3, 'the day plan fills up');
    await p.evaluate(() => { location.hash = 'route-one-day-val'; }); await p.click('#all'); await p.click('#tab-pistes'); assert.match(await p.locator('#count').innerText(), /^0 of/);
  }),
  check('routes: from one side, remembered, and old links to the day plan', desk, '#routes', async (p) => {
    const n = () => p.locator('.rt[data-go^=route]').count(), all = await n(); assert.equal(all, 18); assert.equal(await p.locator('.rt[data-go^=day]').count(), 6); await p.click('.seg button:nth-child(2)'); const one = await n(); await p.click('.seg button:nth-child(3)'); const two = await n(); assert.ok(one > 4 && two > 4 && one + two === all, `${one} + ${two}`);
    await p.reload(); await p.waitForSelector('.seg'); assert.equal(await n(), two); await p.evaluate(() => { location.hash = 'all'; }); await p.waitForFunction(() => Math.abs(document.querySelector('#plan').getBoundingClientRect().top - document.querySelector('#view').getBoundingClientRect().top) < 60, null, { timeout: 3000 });
  }),
  check('must-ski: 14 descents, shown on the map, linked to routes', desk, '#best', async (p) => {
    assert.equal(await p.locator('.must').count(), 14); const picked = () => p.evaluate(() => skiMap.map.getSource('pick').serialize().data.features.length); const all = await picked(); await p.click('.must:nth-of-type(2) [data-show]'); await settled(p); assert.ok((await picked()) < all); assert.ok((await p.evaluate(() => skiMap.map.getZoom())) > 12.5);
    await p.locator('.must .chip[data-go]').first().click(); await p.waitForSelector('.laps'); for (const a of await p.locator('.must a').evaluateAll((l) => l.map((e) => e.href))) assert.match(a, /^https:/);
  }),
  check('slope: pistes and routes by steepness, with a key', desk, '#piste-ok', async (p) => {
    const vis = () => p.evaluate(() => skiMap.map.getLayoutProperty('steep', 'visibility')), kinds = () => p.evaluate(() => new Set(skiMap.map.getSource('pick').serialize().data.features.map((f) => f.properties.k)).size); assert.equal(await vis(), 'none'); assert.equal(await kinds(), 1);
    await p.click('#slope'); assert.equal(await vis(), 'visible'); assert.ok((await kinds()) >= 4); assert.equal(await p.locator('#slopeKey span').count(), 5); await p.evaluate(() => { location.hash = 'route-one-day-val'; }); await p.waitForSelector('.laps'); assert.ok((await kinds()) >= 5, 'on a route too'); await p.click('#slope'); assert.equal(await vis(), 'none'); assert.equal(await p.locator('#slopeKey').isVisible(), false);
  }),
  check('position: follows you down a route, and says so when you are far away', { ...phone, permissions: ['geolocation'], geolocation: { latitude: 48.85, longitude: 2.35 } }, '#route-bellevarde-classics', async (p, c) => {
    await p.click('#locate'); await p.waitForFunction(() => /about \d{3} km from this ski area/.test(document.querySelector('#where').textContent), null, { timeout: 8000 }); assert.equal(await p.locator('#map .me').count(), 0);
    const line = await p.evaluate(async () => (await (await fetch('resorts/tignes-valdisere/data/guide.json')).json()).routes.find((r) => r.id === 'bellevarde-classics').steps.slice(0, 2).map((s) => s.line)), to = (q) => c.setGeolocation({ latitude: q[1], longitude: q[0], accuracy: 8 }), step = () => p.locator('.st.on').evaluate((e) => +e.dataset.step);
    const long = (l, m) => { let d = 0, i = 1; for (; i < l.length; i++) { const k = Math.hypot((l[i][0] - l[i - 1][0]) * 78000, (l[i][1] - l[i - 1][1]) * 111319); if (d + k >= m) return [0, 1].map((n) => l[i - 1][n] + ((l[i][n] - l[i - 1][n]) * (m - d)) / k); d += k; } return l.at(-1); }, top = line[0].at(-1);
    await to(top); await p.waitForSelector('#map .me'); assert.ok((await step()) <= 1); await p.waitForFunction(() => /Olympique|on the lift|Bellevarde|Face|next step/.test(document.querySelector('#where').textContent)); await settled(p); const near = await p.evaluate((q) => { const m = skiMap.map.getCenter(); return Math.hypot(m.lng - q[0], m.lat - q[1]); }, top); assert.ok(near < 0.004, `the map is centred on you (${near})`);
    for (const m of [110, 220, 330, 440]) { await p.waitForTimeout(2700); await to(long(line[1], m)); } await p.waitForFunction(() => document.querySelector('.st.on')?.dataset.step === '1', null, { timeout: 8000 }); assert.match(await p.locator('#where').innerText(), /OK/); assert.match(await p.locator('#where').innerText(), /next step in/); assert.match(await p.locator('#tnow').innerText(), /Ski OK/);
    await p.click('#locate'); assert.equal(await p.locator('#map .me').count(), 0); assert.equal(await p.locator('#where').isVisible(), false);
  }),
  check('position: refused', phone, '#pistes', async (p) => { await p.click('#locate'); await p.waitForFunction(() => /blocked|No position/.test(document.querySelector('#where').textContent), null, { timeout: 8000 }); }),
  check('position: inside a site that does not allow it, says why, with no talk of settings', desk, '#pistes', async (p) => {
    await p.evaluate(() => { document.body.innerHTML = '<iframe style="width:1100px;height:700px" src="./?framed#tignes-valdisere/pistes"></iframe>'; }); const f = p.frameLocator('iframe'); await f.locator('#count').waitFor({ timeout: 20000 }); assert.equal(await f.locator('#where').isVisible(), false);
    await p.evaluate(() => { const i = document.querySelector('iframe'); i.setAttribute('allow', "geolocation 'none'"); i.src = './?framed2#tignes-valdisere/pistes'; }); await p.waitForTimeout(800); await f.locator('#count').waitFor({ timeout: 20000 });
    await f.locator('#locate').click(); assert.match(await f.locator('#where').innerText(), /can’t work here.*own web address/); await f.locator('#locate').click(); assert.equal(await f.locator('#where').isVisible(), false);
  }),
  check('desktop: flat and paper views', desk, '#routes', async (p) => {
    await p.click('#m2d'); await p.waitForFunction(() => skiMap.map.getPitch() === 0 && Math.abs(skiMap.map.getBearing()) < 1); await settled(p);
    const b = await p.evaluate(() => { const v = skiMap.map.getBounds(); return [v.getWest(), v.getEast(), v.getSouth(), v.getNorth()]; }); assert.ok(b[0] < 6.863 && b[1] > 7.065 && b[2] < 45.411 && b[3] > 45.508, 'flat view shows the whole area');
    await p.click('#mPaper'); await p.waitForFunction(() => document.querySelector('#paperImg').naturalWidth > 4000 && document.querySelector('#paperImg').style.transform); const s = () => p.locator('#paperImg').evaluate((e) => e.style.transform), a = await s();
    await p.click('#zin'); const z = await s(); assert.notEqual(a, z); await p.mouse.move(800, 400); await p.mouse.down(); await p.mouse.move(650, 350, { steps: 4 }); await p.mouse.up(); assert.notEqual(z, await s()); await p.click('#m3d'); await p.click('#food');
  }),
  check('paper: tap a piste or a lift, filter, colour by slope', desk, '#routes', async (p) => {
    await paper(p); const veil = () => p.locator('#paper canvas').evaluate((c) => c.getContext('2d').getImageData(4, c.height >> 1, 1, 1).data[3]); assert.equal(await veil(), 0, 'nothing chosen: the plain picture');
    await p.click('[data-g=red]'); assert.ok(await until(async () => (await veil()) > 100), 'the filter fades the rest'); await tapOn(p, 'piste', 'orange', 0.3); await p.waitForTimeout(200); assert.match(p.url(), /routes$/, 'hidden colours cannot be tapped'); await p.click('[data-g=red]');
    await tapOn(p, 'piste', 'orange', 0.3); await p.waitForFunction(() => /piste-orange$/.test(location.hash)); await p.waitForFunction(() => /^Orange$/m.test(document.querySelector('#view').innerText)); assert.equal(await p.locator('#mPaper').getAttribute('aria-pressed'), 'true', 'stays on paper'); assert.ok(await until(async () => (await veil()) > 100));
    await p.waitForTimeout(1000);
    await p.click('#slope'); assert.equal(await p.locator('#slopeKey').isVisible(), true); await p.click('#slope'); await tapOn(p, 'lift', 'funival', 0.5); await p.locator('#paper .bubble').waitFor(); assert.match(await p.locator('#paper .bubble').innerText(), /Funival/); await p.click('#home'); await p.click('#m3d'); assert.equal(await p.locator('#paper').isVisible(), false); assert.match(p.url(), /piste-orange$/);
  }),
  check('paper: follow a route step by step, and play it', desk, '#route-bellevarde-classics', async (p) => {
    await paper(p); const rider = () => p.locator('#paper .rider').evaluate((e) => { const r = e.getBoundingClientRect(), s = document.querySelector('#stage').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, on: !e.hidden && r.x > s.x && r.right < s.right && r.y > s.y && r.bottom < s.bottom }; });
    assert.ok(await p.locator('#trip').isVisible()); const first = await p.locator('#tnow').innerText(); await p.click('#tfwd'); assert.notEqual(await p.locator('#tnow').innerText(), first); await p.waitForTimeout(1100); assert.ok((await rider()).on, 'the dot is on screen at the start of the step');
    const image = () => p.locator('#paperImg').evaluate((e) => e.style.transform); const a = [await rider(), await image()].map((v) => JSON.stringify(v)); await p.click('#tplay'); await p.waitForTimeout(3200); const r = await rider(); assert.ok(r.on, 'the view follows the dot'); assert.notDeepEqual([r, await image()].map((v) => JSON.stringify(v)), a, 'it moves');
    await p.click('#tplay'); const step = await p.locator('#tnow').innerText(); await p.click('#m2d'); assert.equal(await p.locator('#tnow').innerText(), step, 'the same step on the flat map'); await p.click('#mPaper'); await p.click('#lang'); assert.ok((await p.locator('#tnow').innerText()) !== step); await p.click('#tfwd'); await p.waitForTimeout(1000); assert.ok((await rider()).on);
  }),
  check('paper: phone, with your position on it', { ...phone, permissions: ['geolocation'], geolocation: { latitude: 45.4485, longitude: 6.93, accuracy: 12 } }, '#route-one-day-val', async (p, c) => {
    const q = await p.evaluate(async () => { const g = await (await fetch('resorts/tignes-valdisere/data/guide.json')).json(), l = g.pistes.find((x) => x.id === 'orange').lines[0]; return l[Math.floor(l.length * 0.6)]; }); await c.setGeolocation({ latitude: q[1], longitude: q[0], accuracy: 12 });
    await p.tap('#mPaper'); await p.waitForFunction(() => skiPaper.smart); await p.waitForTimeout(900); await noOverflow(p, 'paper'); const bar = await p.locator('#trip').boundingBox(), note = await p.locator('#paperNote').boundingBox(), sheet = await p.locator('#panel').boundingBox(); assert.ok(bar.y + bar.height <= note.y + 1 && note.y < sheet.y, 'step bar, credit, sheet'); assert.ok(await p.locator('#key').isVisible());
    await p.tap('#locate'); await p.waitForFunction(() => /Orange/.test(document.querySelector('#where').innerText)); await p.waitForTimeout(900); const off = await p.evaluate(async () => { const e = document.querySelector('#paper .me').getBoundingClientRect(), s = document.querySelector('#paper').getBoundingClientRect(), d = await (await fetch('resorts/tignes-valdisere/maps/paper.json')).json(), t = new DOMMatrix(getComputedStyle(document.querySelector('#paperImg')).transform), x = (e.x + e.width / 2 - s.x - t.e) / t.a, y = (e.y + e.height / 2 - s.y - t.f) / t.a, l = d.pistes.orange.ink[0]; let b = 1e9; for (let i = 0; i < l.length; i += 2) b = Math.min(b, Math.hypot(l[i] - x, l[i + 1] - y)); return { b, y: e.y }; }); assert.ok(off.b < 45, `your dot is on the printed piste (${Math.round(off.b)} px away)`); assert.ok(off.y > 60 && off.y < sheet.y, 'and in sight');
  }),
  check('paper: only the picture, when nothing is known about it', desk, '#routes', async (p) => {
    await p.route('**/paper.json', (r) => r.fulfill({ status: 404, body: '' })); await p.click('#mPaper'); await p.waitForFunction(() => document.body.classList.contains('plainpaper') && document.querySelector('#paperImg').style.transform); for (const id of ['key', 'locate', 'food']) assert.equal(await p.locator('#' + id).isVisible(), false, id);
    const s = () => p.locator('#paperImg').evaluate((e) => e.style.transform), a = await s(); await p.click('#zin'); assert.notEqual(await s(), a); await p.click('#m3d'); assert.ok(await p.locator('#key').isVisible());
  }, true),
  check('phone: sheet drags, every tab fits 390 px', phone, '#routes', async (p) => {
    const y = () => p.locator('#panel').evaluate((e) => e.getBoundingClientRect().top), a = await y(); await p.mouse.move(195, a + 12); await p.mouse.down(); await p.mouse.move(195, 120, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400); assert.ok((await y()) < a - 200, 'sheet opens');
    for (const t of ['pistes', 'best', 'info', 'routes']) { await p.click('#tab-' + t); await noOverflow(p, t); } await p.click('.rt'); await noOverflow(p, 'route'); await p.waitForTimeout(400); assert.ok((await y()) > 300, 'map shows for a route'); const bar = await p.locator('#trip').boundingBox(); assert.ok(bar.y + bar.height <= (await y()) - 6 && bar.x >= 0 && bar.x + bar.width <= 390, 'the step bar sits above the sheet');
    await p.click('#play'); await p.waitForTimeout(500); assert.ok((await y()) > 700, 'playing makes room for the map'); await p.click('#tplay'); await p.mouse.move(195, (await y()) + 12); await p.mouse.down(); await p.mouse.move(195, 120, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
    await p.locator('#view').evaluate((e) => { e.scrollTop = e.scrollHeight; }); const end = await p.locator('#view > :last-child').evaluate((e) => e.getBoundingClientRect().bottom); assert.ok(end <= 844, `end of guide reachable (${end})`);
  }),
  check('small phone 360 px and phone on its side', { ...phone, viewport: { width: 360, height: 640 } }, '#day-2', async (p) => { await noOverflow(p, 'day'); await p.setViewportSize({ width: 800, height: 360 }); await p.waitForTimeout(200); await noOverflow(p, 'landscape'); assert.ok(await p.evaluate(() => document.querySelector('#map').clientHeight <= 360)); }),
  check('iPad upright', { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }, '#piste-sache', async (p) => { await noOverflow(p, 'piste'); assert.ok(await p.evaluate(() => document.querySelector('#map').clientWidth > 450)); }),
  ...[[1360, 850], [1720, 780], [1180, 820], [820, 1180], [390, 844], [800, 360]].map(([width, height]) => check(`opening view shows every piste, ${width} x ${height}`, { viewport: { width, height } }, '#routes', opening)),
  check('language: switches in place and is remembered', desk, '#route-sache', async (p) => {
    await p.click('.laps [data-step="4"]'); await settled(p); await p.locator('#view').evaluate((e) => { e.scrollTop = 260; });
    const cam = () => p.evaluate(() => [skiMap.map.getCenter().lng, skiMap.map.getCenter().lat, skiMap.map.getZoom()].map((n) => n.toFixed(5)).join()), before = await cam();
    assert.equal(await p.locator('#lang').innerText(), '中文'); await p.click('#lang');
    assert.equal(await p.locator('.title h2').innerText(), 'La Sache 到 Les Brévières'); assert.equal(await p.locator('html').getAttribute('lang'), 'zh-Hans'); assert.equal(await p.title(), "Tignes – Val d'Isère · Pistechio"); assert.match(await p.locator('#tnow').innerText(), /^[滑乘]/);
    assert.equal(await p.locator('.st.on').getAttribute('data-step'), '4', 'chosen step stays'); assert.ok((await p.locator('#view').evaluate((e) => e.scrollTop)) > 150, 'scroll stays'); await p.waitForTimeout(500); assert.equal(await cam(), before, 'camera stays');
    await p.click('#food'); await p.waitForFunction(() => skiMap.map.getSource('places') && skiMap.map.querySourceFeatures('places').some((f) => f.properties.name === '厕所'), null, { timeout: 8000 });
    await p.reload(); await p.waitForSelector('.title h2'); assert.equal(await p.locator('.title h2').innerText(), 'La Sache 到 Les Brévières'); await p.waitForFunction(() => document.querySelector('#loading').hidden, null, { timeout: 20000 });
    await p.click('#tab-pistes'); await p.fill('#search', 'face'); await p.click('#lang'); assert.equal(await p.locator('#search').inputValue(), 'face'); assert.equal(await p.locator('#tab-best').innerText(), 'Must-ski'); assert.equal(await p.locator('.title h2').count(), 0);
  }),
  ...['zh-CN', 'en-GB'].map((locale) => check(`every page in ${locale}: complete and fits 360 px`, { ...phone, viewport: { width: 360, height: 700 }, locale }, '#day-1', async (p) => {
    const out = await everyPage(p, locale === 'zh-CN', KNOWN);
    assert.ok(out.n > 180); assert.deepEqual(out.bad.slice(0, 12), [], out.bad.slice(0, 12).join(' | '));
    const hit = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), l = r('#lang'), a = r('#viewmode'), b = r('#tools'); return [a.right, l.left, l.right, b.left, l.width, l.height]; });
    assert.ok(hit[0] <= hit[1] && hit[2] <= hit[3] && hit[4] >= 44 && hit[5] >= 40, `switch placement ${hit}`);
  })),
  check('offline: opening a resort stores it, and says so', { ...desk, serviceWorkers: 'allow' }, '#routes', async (p, c) => {
    const t = Date.now(); while (!(await p.evaluate(stored, 'tignes-valdisere'))) { assert.ok(Date.now() - t < 40000, 'stored for offline use within 40 s'); await p.waitForTimeout(300); } await p.waitForFunction(() => /works without signal/.test(document.querySelector('#toast').textContent), null, { timeout: 5000 });
    await c.setOffline(true); await p.goto(base + '?again#route-sache'); await p.waitForFunction(() => document.querySelector('#loading').hidden, null, { timeout: 25000 }); assert.equal(await p.locator('.title h2').innerText(), 'La Sache to Les Brévières');
  }),
  ...[['desktop', desk], ['phone', phone], ['phone on its side', { ...phone, viewport: { width: 800, height: 360 } }]].map(([name, opt]) => check(`offline: the resort's own page shows it too, ${name}`, { ...opt, serviceWorkers: 'allow' }, '#pistes', async (p, c) => {
    const row = p.locator('#keep'); await p.waitForFunction(() => /Saved\. Works without signal/.test(document.querySelector('#keep').innerText), null, { timeout: 40000 }); const r = await row.boundingBox(), tabs = await p.locator('#tabs').boundingBox(); assert.ok(r.y + r.height <= tabs.y + 1 && r.y >= 0, 'above the tabs'); await noOverflow(p, 'save line');
    await p.click('#lang'); assert.match(await row.innerText(), /已保存/); await p.click('#toHome'); await p.locator('#areaList .save').waitFor({ timeout: 5000 }); assert.match(await p.locator('#areaList .save').innerText(), /已保存/);
  })),
  check("offline: a button on the resort's own page, when saving stopped half way", { ...phone, serviceWorkers: 'allow' }, '#pistes', async (p) => {
    const says = (re) => p.waitForFunction((s) => new RegExp(s).test(document.querySelector('#keep').innerText), re.source, { timeout: 40000 }); await says(/Saved\./);
    const o = await p.evaluate(() => { const row = document.querySelector('#keep'), text = []; navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { id: 'tignes-valdisere', done: 40, all: 114, failed: true, mb: 21 } })); text.push(row.innerText); const b = row.querySelector('button'), h = b.getBoundingClientRect().height; b.click(); text.push(row.innerText); return { h, text }; });
    assert.match(o.text[0], /Not finished\. Continue saving/); assert.ok(o.h >= 44); assert.match(o.text[1], /Saving… 35%/); await says(/Saved\./);
  }),
  check('offline: save from the home page, carry on after a lost signal, then use it all without one', { ...phone, serviceWorkers: 'allow' }, '', async (p, c) => {
    const row = p.locator('#areaList .save'), says = (re) => p.waitForFunction((s) => new RegExp(s).test(document.querySelector('#areaList .save').innerText), re.source, { timeout: 40000 }); await says(PAPER ? /Save for offline \(21 MB\)/ : /Save for offline \((19|20) MB\)/); assert.ok((await row.locator('button').boundingBox()).height >= 44); assert.equal(await p.evaluate(stored, 'tignes-valdisere'), false);
    await c.setOffline(true); await row.locator('button').click(); await says(/Not finished/); await c.setOffline(false); await says(/Saved\. Works without signal/); assert.equal(await p.evaluate(stored, 'tignes-valdisere'), true, 'every file is there');
    await c.setOffline(true); await p.goto(base); await says(/Saved\. Works without signal/); await p.click('#areaList a'); await p.waitForFunction(() => window.skiMap && document.querySelector('#loading').hidden, null, { timeout: 25000 }); await settled(p); assert.equal(await p.locator('.rt[data-go^=route]').count(), 18);
    if (PAPER) { await p.click('#mPaper'); await p.waitForFunction(() => document.querySelector('#paperImg').naturalWidth > 4000 && skiPaper.smart, null, { timeout: 8000 }); }
  }, true),
  check('offline: says when the page cannot be saved, as inside another site', { ...desk, serviceWorkers: 'allow' }, '', async (p) => {
    await p.evaluate(() => { document.body.innerHTML = '<iframe style="width:900px;height:700px" src="./?framed"></iframe>'; }); const f = p.frameLocator('iframe'); assert.match(await f.locator('#areaList .save').innerText(), /can’t be saved/); assert.equal(await f.locator('.save button').count(), 0);
  }),
  check('themes: switch in place, map included, and remembered', desk, '#piste-ok', async (p) => {
    const head = () => p.locator('#toHome').evaluate((e) => getComputedStyle(e).backgroundColor), clip = { x: 640, y: 330, width: 560, height: 400 };
    const look = async () => { await settled(p); await p.waitForTimeout(400); return sharp(await p.screenshot({ clip })).removeAlpha().raw().toBuffer(); }, apart = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return t / a.length; };
    await settled(p); assert.equal(await head(), 'rgb(185, 214, 90)'); const cam = await p.evaluate(() => [skiMap.map.getCenter().lng, skiMap.map.getZoom()].join()), first = await look();
    await p.click('#paint'); assert.equal(await p.locator('#themeList button').count(), 9); assert.equal(await p.locator('#themeList [aria-pressed=true]').innerText(), 'Pistechio');
    await p.click('[data-palette=rose-pine-dawn]:not(html)'); assert.equal(await p.locator('#themes').isVisible(), true, 'stays open to compare'); await p.click('button[data-palette=dracula]'); await p.keyboard.press('Escape'); assert.equal(await p.locator('#themes').isVisible(), false);
    assert.equal(await head(), 'rgb(189, 147, 249)'); assert.equal(await p.evaluate(() => [skiMap.map.getCenter().lng, skiMap.map.getZoom()].join()), cam, 'camera stays'); await p.mouse.move(5, 5);
    const switched = await look(); assert.ok(apart(first, switched) > 40, 'map changes'); await p.reload(); await p.waitForFunction(() => document.querySelector('#loading').hidden, null, { timeout: 30000 });
    assert.equal(await head(), 'rgb(189, 147, 249)'); const d = apart(switched, await look()); assert.ok(d < 4, `map looks the same as after a fresh start (${d.toFixed(1)})`); // the relief once stayed one theme behind
  }),
  check('themes: picker fits a small phone, above the sheet', { ...phone, viewport: { width: 360, height: 640 } }, '#routes', async (p) => {
    await p.click('#paint'); const out = await p.evaluate(() => { const r = document.querySelector('#themes').getBoundingClientRect(); return { l: r.left, r: r.right, b: r.bottom, small: [...document.querySelectorAll('#themeList button')].filter((e) => e.offsetHeight < 44 || e.scrollWidth > e.clientWidth).length, top: [...document.querySelectorAll('#themeList button')].every((e) => { const q = e.getBoundingClientRect(); return q.bottom > innerHeight || e.contains(document.elementFromPoint(q.x + 20, q.y + 20)); }) }; });
    assert.ok(out.l >= 0 && out.r <= 360 && out.b <= 640 && !out.small && out.top, JSON.stringify(out)); await p.touchscreen.tap(20, 600); assert.equal(await p.locator('#themes').isVisible(), false, 'a tap outside closes it');
  }),
  check('home page: the bare address opens it, a card opens the resort, and there is a way back', desk, '', async (p) => {
    const atHome = async (yes) => { await p.waitForFunction((y) => document.querySelector('#areas').hidden !== y, yes, { timeout: 5000 }); assert.equal(await p.locator('#panel').isVisible(), !yes); };
    await atHome(true); assert.equal(await p.title(), 'Pistechio'); assert.deepEqual(await p.locator('#areaList h3').allInnerTexts(), ["Tignes – Val d'Isère"]); assert.match(await p.locator('#areaList a').innerText(), /145 pistes\s+77 lifts\s+1,559 to 3,455 m/); assert.equal(await p.evaluate(() => !!window.skiMap), false, 'no map is loaded yet'); assert.ok(await p.locator('#areaList img').evaluate((e) => e.decode().then(() => e.naturalWidth > 1000)), 'picture of the area');
    await p.click('#lang'); assert.equal(await p.locator('#areas h2').innerText(), '选择滑雪场'); await p.click('#lang'); await p.click('#paint'); await p.click('button[data-palette=nord]'); await p.keyboard.press('Escape');
    await p.click('#areaList a'); await atHome(false); await p.waitForFunction(() => window.skiMap && document.querySelector('#loading').hidden, null, { timeout: 30000 }); assert.equal(await p.locator('#name').innerText(), "Tignes – Val d'Isère"); assert.equal(await p.locator('.rt[data-go^=route]').count(), 18);
    await p.click('#tab-pistes'); await p.click('#toHome'); await atHome(true); assert.equal(await p.locator('#areaList em').count(), 0, 'nothing to mark with a single resort'); await p.goBack(); await atHome(false); assert.equal(await p.locator('#search').count(), 1, 'back to the same page'); await p.goto(base); await atHome(true);
  }),
  check('ticks and language from the earlier version are kept', desk, '#pistes', async (p) => {
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('tv-ski-guide.skied.v1', '["ok","sache"]'); localStorage.setItem('tv-ski-guide.lang', 'zh'); }); await p.reload(); await p.waitForSelector('#count');
    assert.match(await p.locator('#count').innerText(), /2 \/ 145/); assert.equal(await p.locator('html').getAttribute('lang'), 'zh-Hans'); assert.equal(await p.evaluate(() => localStorage.getItem('tv-ski-guide.skied.v1')), null);
  }),
  ...[[1280, 800], [820, 1180], [390, 844], [360, 640], [800, 360]].map(([width, height]) => check(`palette button beside the language button, ${width} x ${height}`, { viewport: { width, height } }, '', async (p) => {
    for (const where of ['', 'tignes-valdisere/pistes']) for (const lang of ['en', 'zh-Hans']) {
      await p.evaluate((h) => { location.hash = h; }, where); await p.waitForFunction((h) => document.querySelector('#areas').hidden === !!h && (!h || document.querySelector('#count')), where, { timeout: 8000 }); if ((await p.locator('html').getAttribute('lang')) !== lang) await p.click('#lang'); await noOverflow(p, where);
      const o = await p.evaluate(() => { const q = (s) => document.querySelector(s), r = (s) => q(s).getBoundingClientRect(), a = r('#lang'), b = r('#paint'), all = r('#prefs'), hits = (c) => c.width && c.left < all.right && c.right > all.left && c.top < all.bottom && c.bottom > all.top, others = q('#areas').hidden ? ['#viewmode', '#tools', '#key', '#toHome', '#name'] : ['#areas h1', '#areas h2'];
        return { gap: b.left - a.right, level: b.top - a.top, small: Math.min(a.width, a.height, b.width, b.height), over: others.filter((s) => { const e = document.createRange(); e.selectNodeContents(q(s)); return hits(e.getBoundingClientRect()); }), front: [a, b].every((c) => q('#prefs').contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2))), inside: all.left >= 0 && all.right <= innerWidth }; });
      assert.ok(o.gap >= 0 && o.gap <= 2 && Math.abs(o.level) < 1 && o.small >= 38 && !o.over.length && o.front && o.inside, `${where || 'home'} ${lang}: ${JSON.stringify(o)}`);
    }
  })),
  check('two resorts: choose, switch without a reload, remember, and keep ticks apart', { ...desk, at: two }, '#pistes', async (p) => {
    const ready = (id, title) => p.waitForFunction(([id, title]) => location.hash.startsWith(`#${id}/`) && document.title === title && window.skiMap && document.querySelector('#loading').hidden, [id, title], { timeout: 30000 });
    await p.evaluate(() => { window.sameVisit = true; }); await p.click('.runs .tick'); await p.click('#toHome'); await p.waitForSelector('#areaList a'); assert.deepEqual(await p.locator('#areaList h3').allInnerTexts(), ["Tignes – Val d'Isère", 'Testberg']); assert.equal(await p.locator('[data-area=tignes-valdisere] em').innerText(), 'Last opened'); await p.click('[data-area=testberg]'); await ready('testberg', 'Testberg · Pistechio'); await p.click('#tab-pistes');
    assert.equal(await p.locator('#tab-best').isVisible(), false); assert.equal(await p.locator('#mPaper').isVisible(), false); assert.equal(await p.locator('#runs .go').count(), 6); assert.equal(await p.locator('#grades button').count(), 3, 'no green button'); assert.equal(await p.locator('.maplibregl-canvas').count(), 1, 'the first map is gone');
    assert.match(await p.locator('#count').innerText(), /^0\b/); await p.click('#tab-info'); assert.match(await p.locator('#view').innerText(), /Not in the plan[^]*Lost/); await p.click('#tab-routes'); assert.match(await p.locator('#view').innerText(), /One day, every groomed run/); await p.click('.rt'); await p.waitForSelector('.laps');
    await p.evaluate(() => { location.hash = 'testberg/piste-1-2'; }); await p.waitForFunction(() => /Faces north\. Full sun/.test(document.querySelector('#view').innerText), null, { timeout: 3000 });
    await p.evaluate(() => { location.hash = 'tignes-valdisere/pistes'; }); await ready('tignes-valdisere', "Tignes – Val d'Isère · Pistechio"); assert.match(await p.locator('#count').innerText(), /^1\b/); assert.equal(await p.locator('#mPaper').isVisible(), PAPER); assert.equal(await p.evaluate(() => window.sameVisit), true, 'the page never reloaded');
    await p.evaluate(() => { location.hash = ''; }); await p.click('[data-area=testberg]'); await p.waitForTimeout(30); await p.click('#toHome'); await p.click('[data-area=tignes-valdisere]'); await ready('tignes-valdisere', "Tignes – Val d'Isère · Pistechio"); assert.equal(await p.locator('.rt[data-go^=route]').count(), 18, 'the resort chosen last wins');
    await p.goto(two + '?area=nowhere#pistes'); await p.waitForSelector('#search', { timeout: 8000 }); assert.match(await p.locator('#name').innerText(), /Tignes/); await p.goto(two + '?area=testberg'); await p.waitForFunction(() => location.hash === '#testberg/' && !location.search && document.title === 'Testberg · Pistechio' && document.querySelector('#loading').hidden, null, { timeout: 30000 });
  }),
  ...[[1280, 800], [820, 1180], [390, 844]].map(([width, height]) => check(`second resort: opening view, ${width} x ${height}`, { viewport: { width, height }, at: two }, '#testberg/pistes', opening)),
  ...['zh-CN', 'en-GB'].map((locale) => check(`second resort: every page in ${locale}`, { ...phone, viewport: { width: 360, height: 700 }, locale, at: two }, '#testberg/pistes', async (p) => {
    const out = await everyPage(p, locale === 'zh-CN', KNOWN); assert.ok(out.n >= 9); assert.deepEqual(out.bad, [], out.bad.join(' | ')); await p.evaluate(() => { location.hash = ''; }); await p.waitForSelector('#areaList a'); assert.ok(await p.locator('#areas').evaluate((e) => e.scrollWidth <= e.clientWidth), 'home page fits');
  })),
]);
server.close(); server2.close(); world.remove(); console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
