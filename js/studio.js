// The page that turns what you have skied into a picture: pick a frame, change it, save it. js/picture.js does the drawing.
import { draw, swatch, FRAMES, SHAPES } from './picture.js';
import { skied, memory } from './store.js';
import { T } from './i18n.js';

const SHOW = { pistes: true, km: true, down: true, colours: true, rest: true, names: false }, FINE = 2; // the saved picture has 2160 pixels across
const stage = document.querySelector('#picture'), img = stage.querySelector('img'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
// iPhone and iPad put a picture in Photos through their share sheet, which needs a secure address. Elsewhere it is a file.
const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const way = () => { if (!apple) return 'file'; try { return navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }) ? 'sheet' : 'hold'; } catch { return 'hold'; } };

// What you chose last time; anything unknown falls back to the first of its kind.
function recall() {
  let m = {}; try { m = JSON.parse(memory.get('picture')) ?? {}; } catch { /* start afresh */ } const pick = (v, all) => (all.includes(v) ? v : all[0]);
  return { frame: pick(m.frame, Object.keys(FRAMES)), shape: pick(m.shape, Object.keys(SHAPES)), area: pick(m.area, ['all', 'mine']), looks: Object.fromEntries(Object.entries(FRAMES).map(([f, l]) => [f, pick(m.looks?.[f], Object.keys(l))])), show: Object.fromEntries(Object.entries(SHOW).map(([k, v]) => [k, typeof m.show?.[k] === 'boolean' ? m.show[k] : v])), said: m.said ?? {} };
}
let turn = 0, ready = null, url = '', o = null;
export function closeStudio() { if (stage.hidden) return; turn++; stage.hidden = true; ready = o = null; document.body.classList.remove('onpicture'); img.removeAttribute('src'); URL.revokeObjectURL(url); url = ''; }

// page: { view, id, home, guide, ctx, esc, back, toast }
export function studio(page) {
  const { view, id, guide, esc } = page, $ = (s) => view.querySelector(s), ids = new Set(guide.pistes.filter((p) => skied.has(p.id)).map((p) => p.id));
  if (!ids.size) { closeStudio(); view.innerHTML = `${page.back}<h2 class="group">${T.pictureOf}</h2><p>${T.pictureNone}</p><div class="row"><button class="primary" data-go="pistes">${T.pictureTick}</button></div>`; return; }
  const set = recall(), said = (set.said[id] ??= {}), words = T.onPicture, how = way(), today = T.today(now());
  const seg = (name, list, on, label) => `<div class="seg" data-set="${name}" role="group" aria-label="${label}">${list.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
  const looks = () => Object.keys(FRAMES[set.frame]).map((l) => `<button data-v="${l}" aria-pressed="${l === set.looks[set.frame]}"><i>${swatch(set.frame, l).map((c) => `<b style="background:${c}"></b>`).join('')}</i>${T.look[l]}</button>`).join('');
  view.innerHTML = `<div class="keepit">${page.back}<button class="primary" id="savePicture">${how === 'file' ? T.savePicture : T.savePhotos}</button></div><h2>${T.pictureOf}</h2><p class="note" id="saveHow"></p>
  <h3>${T.frames}</h3><div class="frames" data-set="frame" role="group" aria-label="${T.frames}">${Object.keys(FRAMES).map((f) => `<button data-v="${f}" aria-pressed="${f === set.frame}"><canvas style="background:${swatch(f, set.looks[f])[0]}"></canvas><span>${T.frame[f]}</span></button>`).join('')}</div>
  <h3>${T.colours}</h3><div class="pick" data-set="look" role="group" aria-label="${T.colours}">${looks()}</div>
  <h3>${T.shape}</h3>${seg('shape', Object.keys(SHAPES).map((s) => [s, T.shapes[s]]), set.shape, T.shape)}
  <h3>${T.words}</h3><label class="field"><span>${T.titleField}</span><input type="text" id="picTitle" maxlength="70" autocomplete="off" placeholder="${esc(guide.resort.name)}" value="${esc(said.title ?? '')}"></label><label class="field"><span>${T.lineField}</span><input type="text" id="picLine" maxlength="80" autocomplete="off" value="${esc(said.line ?? today)}"></label>
  <h3>${T.onIt}</h3><div class="chips" data-set="show" role="group" aria-label="${T.onIt}">${Object.keys(SHOW).map((k) => `<button class="chip" data-v="${k}" aria-pressed="${set.show[k]}">${T.shown[k]}</button>`).join('')}</div>
  <h3>${T.areaShown}</h3>${seg('area', [['all', T.areaAll], ['mine', T.areaMine]], set.area, T.areaShown)}`;
  o = { set, ids }; stage.hidden = false; document.body.classList.add('onpicture'); img.alt = T.pictureAlt(ids.size, guide.resort.name);

  const options = (more) => ({ guide, ctx: page.ctx, home: page.home, ids, frame: set.frame, look: set.looks[set.frame], shape: set.shape, area: set.area, show: set.show, title: said.title?.trim() ?? '', line: (said.line ?? today).trim(), words, ...more });
  const thumb = async (f) => { const c = $(`[data-set=frame] [data-v=${f}] canvas`); if (c) await draw(c, options({ frame: f, look: set.looks[f], shape: 'post', k: 0.2 })).catch(() => {}); };
  const make = async (k) => { const c = document.createElement('canvas'); await draw(c, options({ k })); const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.93)); c.width = c.height = 0; if (!b) throw new Error('no picture'); return b; }; // 0: iPhones are slow to free large canvases
  const put = (b) => { const old = url; url = URL.createObjectURL(b); img.src = url; if (old) setTimeout(() => URL.revokeObjectURL(old), 1000); };
  // First at screen size, so a change shows at once; then, when you pause, at full size.
  async function refresh(pause = 0) {
    const mine = ++turn; ready = null; stage.dataset.ready = ''; $('#saveHow').textContent = T.saveHow[how](...SHAPES[set.shape].map((n) => n * FINE)); memory.set('picture', JSON.stringify(set));
    try { await wait(pause); if (mine !== turn) return; const b = await make(1); if (mine !== turn) return; put(b); await wait(450); if (mine !== turn) return; const full = await make(FINE); if (mine !== turn) return; ready = full; put(full); stage.dataset.ready = 'yes'; } catch (e) { if (mine === turn) { console.error(e); page.toast(T.pictureFailed); } }
  }
  const press = (box, v) => { for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
  for (const box of view.querySelectorAll('[data-set]')) box.addEventListener('click', (e) => {
    const v = e.target.closest('button')?.dataset.v, what = box.dataset.set; if (!v) return;
    if (what === 'show') { set.show[v] = !set.show[v]; e.target.closest('button').setAttribute('aria-pressed', set.show[v]); } else { if (what === 'look') set.looks[set.frame] = v; else set[what] = v; press(box, v); if (what === 'frame') $('[data-set=look]').innerHTML = looks(); if (what === 'look') thumb(set.frame); }
    refresh();
  });
  $('#picTitle').oninput = (e) => { said.title = e.target.value; refresh(200); };
  $('#picLine').oninput = (e) => { if (e.target.value === today) delete said.line; else said.line = e.target.value; refresh(200); }; // the date stays today's until you write something else
  $('#savePicture').onclick = async (e) => {
    const b = e.currentTarget; if (how === 'hold') return page.toast(T.pictureHold); b.disabled = true;
    try {
      const mine = turn, blob = ready ?? (await make(FINE)), name = `pistechio-${id}-${now()}.jpg`; if (mine !== turn) return;
      if (how === 'sheet') await navigator.share({ files: [new File([blob], name, { type: 'image/jpeg' })] });
      else { const a = document.createElement('a'), to = URL.createObjectURL(blob); a.href = to; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(to), 20000); page.toast(T.pictureSaved); }
    } catch (err) { if (err.name !== 'AbortError') { console.error(err); page.toast(how === 'sheet' ? T.pictureHold : T.pictureFailed); } } finally { b.disabled = false; } // AbortError: you closed the share sheet
  };
  refresh().then(async () => { for (const f of [set.frame, ...Object.keys(FRAMES).filter((f) => f !== set.frame)]) { if (!view.contains(document.querySelector('.frames')) || stage.hidden) return; await thumb(f); await wait(20); } });
}
