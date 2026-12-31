import { createMap, closeMap, STEEP } from './map.js';
import { drawProfile } from './profile.js';
import { journey, timetable, steepness, clockText, minutesOf, hoursOf } from './journey.js';
import { trip } from './trip.js';
import { position } from './position.js';
import { paperMap } from './paper.js';
import { save, remove, saveState, isSaved, onSave, startSaving } from './offline.js';
import { skied, memory } from './store.js';
import { REPO, EMAIL } from './contact.js';
import { THEMES, theme } from './theme.js';
import { T, lang, setLang, setResort, say, translatePage, routeText, pisteText, mustText, sectorName } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/(\d) (km|m|h)\b/g, '$1\u00a0$2'); // numbers stay with their unit
const ALL = ['green', 'blue', 'red', 'black']; let GRADES = ALL; // those the resort uses, once its guide is in
const PATHS = { down: 'M12 4v11M7 11l5 5 5-5M5 20h14', ok: 'M5 13l4 4 10-11', back: 'M15 5l-7 7 7 7', lift: 'M3 6l18-3M12 4.5V10M6 10h12v9H6zM6 14.5h12', link: 'M3 12h16M14 7l5 5-5 5' }, icon = (k, c = '') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const dot = (g, nat) => `<span class="dot ${g}${nat ? ' nat' : ''}" role="img" aria-label="${T.dot[g]}"></span>`, stat = ([v, label]) => `<div><b>${v}</b><span>${label}</span></div>`, facts = (list) => `<span class="facts">${list.filter(Boolean).map((t) => `<span>${t}</span>`).join('')}</span>`;
const hardest = (l) => ALL[Math.max(...l.map((g) => ALL.indexOf(g)))];

const view = $('#view'), panel = $('#panel');
const phone = matchMedia('(max-width:699px) and (min-height:481px), (max-width:559px)'), hovers = matchMedia('(hover:hover)');
let areas = [], here = '', home = '', guide, ctx, map, P = {}, L = {}, tab = '', side = '', q = '', sector = '', sort = 'area', grades = new Set(GRADES), sloped = false, still = false;
let onMap = () => {}, onTick = () => {}; const setOff = {}; // what the open page shows on the map, and what it does when a piste is ticked; chosen start times

const json = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); };

// ── bottom sheet (phones) ───────────────────────────────────────────────────────────────
const sheet = {
  pos: 'half',
  y(p = this.pos) { const h = panel.offsetHeight; return p === 'full' ? 0 : p === 'half' ? h * 0.46 : h - 62; },
  to(p) { this.pos = p; panel.style.setProperty('--y', this.y(p) + 'px'); view.style.paddingBottom = phone.matches ? this.y(p) + 28 + 'px' : ''; document.documentElement.style.setProperty('--seen', this.visible() + 'px'); },
  visible() { return phone.matches ? panel.offsetHeight - this.y() : 0; },
};
{
  let start = null, dragged = -1e3;
  const down = (e) => { if (phone.matches) start = { y: e.clientY, from: sheet.y(), moved: false }; };
  const move = (e) => { if (!start) return; const d = e.clientY - start.y; if (!start.moved && Math.abs(d) < 6) return; if (!start.moved) { start.moved = true; panel.classList.add('drag'); } panel.style.setProperty('--y', Math.max(0, Math.min(sheet.y('peek'), start.from + d)) + 'px'); start.last = start.from + d; };
  const up = () => { if (!start) return; const s = start; start = null; panel.classList.remove('drag'); if (!s.moved) return; dragged = performance.now(); const d = s.last - s.from, order = ['full', 'half', 'peek'], near = order.reduce((a, b) => (Math.abs(sheet.y(b) - s.last - Math.sign(d) * 60) < Math.abs(sheet.y(a) - s.last - Math.sign(d) * 60) ? b : a)); sheet.to(near); };
  for (const el of [$('#grip'), $('#panel header')]) el.addEventListener('pointerdown', down);
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); // on window: a fast drag outruns the handle
  $('#grip').addEventListener('click', () => performance.now() - dragged > 350 && sheet.to(sheet.pos === 'full' ? 'half' : sheet.pos === 'half' ? 'peek' : 'half'));
  addEventListener('resize', () => sheet.to(sheet.pos));
  sheet.justDragged = () => performance.now() - dragged < 350;
  sheet.to('half');
}
const toast = (t) => { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 4200); };

// ── navigation: the bare address is the home page; #<resort>/ and then routes, best, pistes, picture, info, route-x, piste-x, day-1 ──
// A page without a resort in front (an older link) opens in the resort on screen, or the last one opened, or the first in the list.
const known = (id) => (areas.some((a) => a.id === id) ? id : null);
const place = () => { const h = location.hash.slice(1), i = h.indexOf('/'); return { id: i < 0 ? null : known(h.slice(0, i)), h: h.slice(i + 1) }; };
const go = (h, id = here) => { const to = `#${id}/${h}`; if (location.hash === to) route(); else location.hash = to; };
function route() {
  const { id, h } = place(); showHome(!id && !h); if (!id && !h) return;
  const want = id ?? (here || known(memory.get('area')) || areas[0].id); if (want === here) { if (guide) render(); } else openArea(want);
}
let frame = null; const show = (lines) => { frame = lines; if (!still) live.fit(lines); };
const asPick = (steps) => steps.map((s) => (s.lift ? { line: s.line, lift: true } : { line: s.line, grade: P[s.piste]?.grade ?? 'blue', steep: s.z?.length > 1 && s.len ? steepness(s.z, s.len) : null })), ofPiste = (p) => p.lines.map((line, i) => ({ line, grade: p.grade, steep: p.steep[i], whole: true }));
function render() {
  const { h } = place(), [, kind, id] = /^(route|piste|day)-(.+)$/.exec(h) ?? []; frame = null; onTick = () => {}; onMap = () => live.pick([]); if (!still) { trip.close(); position.route(null); } if (h !== 'picture') studioParts?.closeStudio();
  if (kind === 'route' && guide.routes.some((r) => r.id === id)) { tab = 'routes'; routeView(guide.routes.find((r) => r.id === id)); }
  else if (kind === 'day' && guide.tour[id - 1]) { tab = 'routes'; dayView(guide.tour[id - 1], +id); }
  else if (kind === 'piste' && P[id]) { if (tab !== 'routes' && tab !== 'best') tab = 'pistes'; pisteView(P[id]); }
  else if (h === 'picture') { tab = 'pistes'; pictureView(); }
  else { tab = { routes: 'routes', all: 'routes', best: 'best', pistes: 'pistes', info: 'info' }[h] ?? 'routes'; if ((tab === 'routes' && !guide.routes.length && !guide.tour.length) || (tab === 'best' && !guide.must.length)) tab = 'pistes'; ({ routes: routesView, best: bestView, pistes: pistesView, info: infoView })[tab](); }
  if (map || mode === 'paper') onMap(); for (const b of $$('#tabs button')) b.setAttribute('aria-selected', b.id === 'tab-' + tab);
  if (still) return; view.scrollTop = h === 'all' ? ($('#plan')?.offsetTop ?? 0) - view.offsetTop : 0; if ((kind || h === 'picture') && phone.matches) sheet.to('half');
}
// Switch language in place: same page, same scroll position, same camera.
function relabel() { label(); live.relabel(); position.relabel(); $('#toast').hidden = true; if (!guide) return; const top = view.scrollTop; still = true; render(); still = false; view.scrollTop = top; }
$('#lang').onclick = () => { setLang(lang === 'zh' ? 'en' : 'zh'); relabel(); };
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || (phone.matches && sheet.justDragged())) return; if (sheet.pos === 'peek') sheet.to('half'); go(b.id.slice(4)); });
addEventListener('hashchange', route);
$('#toHome').onclick = (e) => { if (phone.matches && sheet.justDragged()) e.preventDefault(); }; $('#toHome').draggable = false;
const back = (to, text) => `<button class="back" data-go="${to}">${icon('back')}${text}</button>`;
view.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tick]'); if (t) { skied.toggle(t.dataset.tick); for (const b of $$(`[data-tick="${t.dataset.tick}"]`)) b.setAttribute('aria-pressed', skied.has(t.dataset.tick)); if (t.dataset.label) t.textContent = skied.has(t.dataset.tick) ? T.skied : T.markSkied; return; }
  const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go);
});
let peek = 0; const preview = (steps) => { clearTimeout(peek); peek = setTimeout(() => (steps ? live.pick(asPick(steps)) : onMap()), steps ? 140 : 60); }; // pointing at a route in the list shows it on the map

// ── home page: choosing a ski area ───────────────────────────────────────────────────────
function label() { // everything on the page that is not a view
  translatePage(); const a = areas.find((x) => x.id === here), atHome = !$('#areas').hidden, last = areas.length > 1 && (here || memory.get('area'));
  if (a) { $('#name').innerHTML = `<span>${esc(a.name)}</span>`; $('#lead').textContent = T.areaLead(a.pistes, a.lifts, a.low, a.top); }
  const keep = $('#keep'); keep.hidden = !here; keep.dataset.save = here; // the same line as on the home page
  if (atHome || !guide) document.title = T.title(atHome ? {} : a ?? {});
  $('#grades').innerHTML = GRADES.map((g) => `<button data-g="${g}" aria-pressed="${grades.has(g)}" aria-label="${T.grade[g]}">${dot(g)}<b>${T.grade[g]}</b></button>`).join(''); $('#slopeKey').innerHTML = STEEP.map((c, i) => `<span style="--c:${c}">${T.slopeKey[i]}</span>`).join('');
  if (atHome) $('#areaList').innerHTML = areas.map((r) => `<li><a href="#${r.id}/" data-area="${r.id}">${r.picture ? `<img src="resorts/${r.id}/data/card.webp" width="1200" height="600" alt="">` : `<svg viewBox="0 0 ${r.shape.size.join(' ')}" aria-hidden="true">${['case', ''].map((c) => ALL.map((g) => (r.shape[g] ? `<path class="${c || g}" d="${r.shape[g]}"/>` : '')).join('')).join('')}</svg>`}
    <div><h3>${esc(r.name)}</h3>${facts([...T.areaFacts(r.pistes, r.lifts), T.areaHeights(r.low, r.top)])}${r.id === last ? `<em>${T.areaNow}</em>` : ''}</div></a><p class="save" data-save="${r.id}"></p></li>`).join('');
  saveRows();
}
const tellQuietly = (t) => { const p = $('#said'); if (p) p.textContent = t; }; // for screen readers. Just after an update the page can still be the old one, without this line
let removing = ''; // the area whose card asks "remove?"
const cardOf = (id) => areas.find((a) => a.id === id);
function saveRow(id, home) { // removing is only offered on the home page, so that nobody loses the map they are skiing with
  const s = saveState(id); if (s.no) return isSecureContext ? T.saveNo : T.saveHttp;
  const drop = home && s.kept ? `<button class="drop" data-keep="ask" aria-label="${T.removeLabel(esc(cardOf(id).name))}">${T.remove}</button>` : '';
  if (isSaved(s)) return `${icon('ok')}<b>${T.saveDone}</b>${s.mb ? `<span>${s.mb}\u00a0MB</span>` : ''}${drop}`; if (s.busy) return T.saving(s.all ? Math.floor((s.done / s.all) * 100) : 0);
  return `<button data-keep="get">${icon('down')}${s.failed ? T.saveMore(s.mb) : T.save(s.mb)}</button>${drop}`;
}
// The question lies over the lower part of the card. The row stays as it is underneath, so the card keeps its size.
const question = (id) => `<div class="ask" role="alertdialog" aria-label="${T.removeLabel(esc(cardOf(id).name))}"><p>${T.removeAsk(esc(cardOf(id).name), saveState(id).mb)}${navigator.onLine ? '' : ' ' + T.removeOffline}</p><div><button class="primary" data-keep="drop">${T.removeYes}</button><button class="ghost" data-keep="no">${T.removeNo}</button></div></div>`;
function saveRows(id) { // no id: all of them
  for (const p of $$('.save')) if (!id || p.dataset.save === id) {
    const home = p.id !== 'keep', card = p.closest('li'), had = (card ?? p).contains(document.activeElement); p.innerHTML = saveRow(p.dataset.save, home); if (!home) continue;
    const asks = removing === p.dataset.save && saveState(removing).kept; card.querySelector('.ask')?.remove(); if (asks) card.insertAdjacentHTML('beforeend', question(removing)); for (const e of [p, card.querySelector('a')]) e.inert = asks;
    if (had && !card.contains(document.activeElement)) $(asks ? '[data-keep=no]' : 'button', card)?.focus({ preventScroll: true });
  }
  const note = $('#appleNote'); if (note) note.hidden = !(navigator.standalone === false && navigator.maxTouchPoints > 1) || !!saveState('').no; // Safari may clear a site after a week, but not a Home Screen app
}
addEventListener('click', (e) => {
  const b = e.target.closest('[data-keep]'); if (!b) return; const card = b.closest('li'), id = (card?.querySelector('.save') ?? b.closest('.save')).dataset.save, what = b.dataset.keep, was = removing; removing = what === 'ask' ? id : '';
  if (what === 'get') save(id, true); if (what === 'drop') { remove(id); tellQuietly(T.removed); } if (was && was !== id) saveRows(was); saveRows(id); if (what !== 'get') $(`[data-keep=${what === 'ask' ? 'no' : 'ask'}]`, card)?.focus({ preventScroll: true, focusVisible: e.detail === 0 });
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && removing) { const was = removing; removing = ''; saveRows(was); } });
onSave((id, now, was) => { saveRows(id); if (id === here && was?.busy && isSaved(now)) toast(T.savedToast); });
function showHome(yes) {
  const was = !$('#areas').hidden; document.body.classList.remove('starting'); if (yes) { trip.stop(); position.off(); } if (was === yes) return;
  removing = ''; tellQuietly(''); $('#areas').hidden = !yes; document.body.classList.toggle('home', yes); for (const s of ['#stage', '#panel']) $(s).inert = yes; label(); (yes ? here && $('#areas') : view)?.focus?.({ preventScroll: true });
}

// ── routes and the day plan ─────────────────────────────────────────────────────────────
const sideOf = (steps) => guide.sectors[P[steps.find((s) => s.piste && !s.via)?.piste]?.sector]?.side ?? '';
const finish = (t) => { const { end, late } = timetable(journey(t.steps), L, setOff[t.id] ?? minutesOf(t.at ?? '9:00')); return late.size ? `<span class="late">${T.tooLong}</span>` : T.doneBy(clockText(end)); };
function routesView() {
  const sides = [...new Set(guide.routes.map((r) => sideOf(r.steps)))].filter(Boolean).sort(); if (!sides.includes(side)) side = '';
  const of = (f) => guide.routes.filter((r) => f(r) && (!side || sideOf(r.steps) === side)).map(routeText), len = (d) => d.stops.reduce((t, s) => t + P[s.piste].len, 0), days = guide.tour.map((d, i) => ({ ...d, id: 'day-' + (i + 1) }));
  const row = (r) => { const [v, unit] = T.big(r.minutes); return `<button class="rt" data-go="route-${r.id}"><span class="num">${v}<small>${unit}</small></span><h3>${dot(r.level)}${esc(r.title)}</h3><p>${esc(r.pitch)}</p>${facts([T.km(r.distance), T.down(r.descent), T.liftCount(r.lifts), r.minutes > 200 && finish(r)])}</button>`; };
  const group = (title, l) => (l.length ? `<h2 class="group">${title}</h2>${l.map(row).join('')}` : '');
  const day = (d, i) => `<button class="rt" data-go="${d.id}"><span class="num"><small>${T.dayWord}</small>${i + 1}</span><h3>${d.title ? esc(T.dayTitle(d.title)) : T.day(i + 1, '')}</h3>${facts([T.runCount(d.stops.length), T.km(d.distance), T.down(d.descent), T.liftCount(d.lifts), finish(d)])}</button>`;
  const cover = () => days.map((d, i) => { const n = d.stops.filter((s) => skied.has(s.piste)), w = Math.round((100 * n.reduce((t, s) => t + P[s.piste].len, 0)) / len(d)); return `<button data-go="${d.id}" style="flex:${len(d)};--w:${w}%" aria-label="${T.day(i + 1, esc(T.dayTitle(d.title)))}: ${T.done(n.length)}"><span>${i + 1}</span></button>`; }).join('');
  const strong = days.length && days.every((d) => { const g = new Set(d.stops.map((s) => P[s.piste].grade)); return g.has('red') && g.has('black'); });
  view.innerHTML = (sides.length > 1 ? `<div class="seg${sides.length > 3 ? ' many' : ''}" role="group" aria-label="${T.fromLabel}">${['', ...sides].map((s) => `<button data-side="${esc(s)}" aria-pressed="${s === side}">${s ? T.from(esc(s)) : T.fromAny}</button>`).join('')}</div>` : '')
    + group(T.startWith, of((r) => r.pick))
    + (days.length ? `<h2 class="group" id="plan">${T.plan(days.length)}</h2><p class="note">${T.planNote(days.reduce((t, d) => t + d.stops.length, 0), days.length <= 10)}${strong ? ' ' + T.hardNote : ''}</p><div class="cov${days.length > 10 ? ' many' : ''}">${cover()}</div>${days.map(day).join('')}` : '')
    + group(T.easier, of((r) => !r.pick && /green|blue/.test(r.level))) + group(T.reds, of((r) => !r.pick && r.level === 'red')) + group(T.blacks, of((r) => !r.pick && r.level === 'black'));
  const seg = $('.seg', view); if (seg) seg.onclick = (e) => { const b = e.target.closest('button'); if (b) { side = b.dataset.side; memory.set('side.' + here, side); routesView(); } };
  if (hovers.matches) for (const b of $$('.rt', view)) { const [, kind, id] = /^(route|day)-(.+)$/.exec(b.dataset.go), steps = kind === 'day' ? guide.tour[id - 1].steps : guide.routes.find((r) => r.id === id).steps; b.onmouseenter = () => preview(steps); b.onmouseleave = () => preview(null); }
}

function routeView(route) { const r = routeText(route); tourView({ ...r, title: `${esc(r.title)}`, mark: dot(r.level), box: `<p><b>${T.whenTo}</b>${esc(r.when)}</p>${r.tips.map((t) => `<p>${esc(t)}</p>`).join('')}`, back: back('routes', T.allRoutes) }); }
function dayView(d, n) {
  tourView({ ...d, id: 'day-' + n, title: T.day(n, esc(T.dayTitle(d.title))), mark: '', pitch: T.dayLead(d.stops.length), box: '', back: back('routes', T.allRoutes),
    after: d.optional.length ? `<h2 class="group">${T.extras}</h2><p class="note">${T.extrasNote}</p><ul class="runs">${d.optional.map((id) => runRow(P[id])).join('')}</ul>` : '' });
}
// One page for a route or a day: numbers, profile, timetable, and the step bar on the map.
function tourView(r) {
  const j = journey(r.steps), ids = [...new Set(r.steps.filter((s) => s.piste && !s.via).map((s) => s.piste))], first = minutesOf(r.at ?? '9:00'), start = () => setOff[r.id] ?? first, up = L[r.steps.find((s) => s.lift)?.lift], [big] = T.big(r.minutes);
  const name = (s, len = true) => (s.lift ? T.take(L[s.lift].name, L[s.lift].kind, s.down) : s.piste ? T.ski(P[s.piste].name, len && T.len(s.len)) : T.shortLink), last = (s) => { const h = hoursOf(L[s.lift], s.down); return h && clockText(h[1]); };
  const words = (i) => { const s = r.steps[i], n = r.steps[i + 1]; return { now: name(s), next: (s.lift ? (s.to < s.from ? T.downTo(s.to) : T.upTo(s.to, last(s))) : T.runNote(s.piste && T.grade[P[s.piste].grade], Math.max(0, s.from - s.to))) + (n ? T.next(name(n, false)) : T.atEnd) }; };
  const chip = (i, when, late) => { const s = r.steps[i], here = s.lift && hoursOf(L[s.lift], s.down), tight = here && when > here[1] - 45; return s.lift ? `<button class="st lift" data-step="${i}">${icon('lift')}${esc(L[s.lift].name)}${late.has(i) ? `<small class="late">${T.closedAt(last(s))}</small>` : tight ? `<small>${T.lastRide(last(s))}</small>` : ''}</button>` : s.piste ? `<button class="st${s.via ? ' via' : ''}" data-step="${i}">${dot(P[s.piste].grade, P[s.piste].ungroomed)}${esc(P[s.piste].name)}<small>${T.len(s.len)}</small>${!s.via && skied.has(s.piste) ? icon('ok', 'ok') : ''}</button>` : `<button class="st via" data-step="${i}">${icon('link')}${T.shortLink}</button>`; };
  view.innerHTML = `${r.back}<div class="title">${r.mark}<h2>${r.title}</h2></div><p>${esc(r.pitch)}</p>
  <div class="stats">${[[(r.distance / 1000).toFixed(1), T.onSkis], [r.descent.toLocaleString('en-GB'), T.mDown], [r.lifts, T.lifts], [big, T.moving(r.minutes)]].map(stat).join('')}</div>
  <svg class="profile live" role="img" aria-label="${T.routeProfile(r.title)}"></svg>
  ${up || r.box ? `<div class="box">${up ? `<p><b>${T.startAt(esc(up.name), T.lift[up.kind])}</b></p>` : ''}${r.box}</div>` : ''}
  <div class="row"><button class="primary" id="play">${T.play}</button><button class="ghost" id="speed">${T.speed(trip.speed)}</button><button class="ghost" id="all"></button></div>
  <label class="setoff">${T.setOff}<select id="setoff">${[...new Set([first, ...Array.from({ length: 14 }, (_, i) => 540 + i * 30)])].sort((a, b) => a - b).map((t) => `<option value="${t}"${t === start() ? ' selected' : ''}>${clockText(t)}</option>`).join('')}</select><span id="end"></span></label>
  <p class="note">${T.timesNote}</p><div id="late"></div><ol class="laps"></ol>${r.after ?? ''}`;
  const table = () => {
    const { laps, late, end } = timetable(j, L, start()), bad = [...late][0];
    $('.laps', view).innerHTML = j.laps.map((lap, k) => `${laps[k].lunch ? `<li class="lap pause"><span></span>${T.lunch}</li>` : ''}<li class="lap"><time>${clockText(laps[k].t)}</time><div>${lap.map((i) => chip(i, laps[k].t, late)).join('')}</div></li>`).join('');
    $('#end').innerHTML = late.size ? `<span class="late">${T.tooLong}</span>` : T.doneBy(clockText(end)); $('#late').innerHTML = late.size ? `<p class="box late">${T.late(esc(L[r.steps[bad].lift].name), last(r.steps[bad]))}</p>` : '';
    if (trip.open) mark(trip.step); $('#all').textContent = ids.every((id) => skied.has(id)) ? T.unmarkAll : T.markAll;
  };
  const mark = (i, follow) => { $$('.st', view).forEach((b) => b.classList.toggle('on', +b.dataset.step === i)); if (follow) $('.st.on', view)?.scrollIntoView({ block: 'nearest', behavior: trip.playing ? 'smooth' : 'auto' }); };
  const move = drawProfile($('.profile', view), r.steps.map((s) => ({ grade: s.lift ? null : P[s.piste]?.grade ?? 'blue', len: s.len, z: s.z ?? [s.from, s.to] })), Object.assign((i, share) => trip.at(i, share), { end: () => live.fit([r.steps[trip.step].line]) }));
  const hooks = { map: () => (seen() ? live : null), words, place: move, step: (i, quiet) => { mark(i, !phone.matches && (!quiet || trip.playing)); if (quiet) return; showMap(); position.chosen(i); if (phone.matches && sheet.pos === 'full') sheet.to('half'); },
    play: (yes) => { $('#play').textContent = yes ? T.pause : T.play; if (yes) { showMap(); if (phone.matches) sheet.to('peek'); } }, done: () => { if (phone.matches) sheet.to('half'); live.fit(r.steps.map((s) => s.line)); } };
  if (still && trip.open) trip.hook(hooks); else { trip.start(j, hooks); position.route(j); } if (trip.playing) $('#play').textContent = T.pause; table(); onTick = table;
  $('.laps', view).onclick = (e) => { const b = e.target.closest('[data-step]'); if (b) trip.go(+b.dataset.step); };
  $('#play').onclick = () => (seen() ? trip.play() : toast(T.mapLoading)); $('#speed').onclick = (e) => { e.target.textContent = T.speed(trip.faster()); }; $('#setoff').onchange = (e) => { setOff[r.id] = +e.target.value; table(); };
  $('#all').onclick = () => { if (ids.every((id) => skied.has(id))) skied.remove(ids); else { skied.addAll(ids); toast(T.marked(ids.length)); } };
  onMap = () => { live.pick(asPick(r.steps)); trip.refresh(); }; show(r.steps.map((s) => s.line));
}

// ── the best descents ───────────────────────────────────────────────────────────────────
function bestView() {
  const list = guide.must.map(mustText), through = (ids) => guide.routes.map((r) => [r, ids.filter((id) => r.steps.some((s) => s.piste === id && !s.via)).length]).filter(([, n]) => n === ids.length || n > 2).sort((a, b) => !!a[0].pick - !!b[0].pick || b[1] - a[1]).filter(([r], i) => i < 2 && (!r.pick || !i)).map(([r]) => routeText(r)); // the one-day routes pass nearly all of these, so name them only where nothing else does
  view.innerHTML = `<h2 class="group">${T.mustTitle(list.length)}</h2><p class="note">${T.mustNote(blacksLast(guide.must))}</p>` + list.map((x, i) => { const p = x.pistes.map((id) => P[id]), m = p.reduce((t, a) => t + a.len, 0); return `<article class="must"><h3>${dot(hardest(p.map((a) => a.grade)))}<span>${i + 1}. ${esc(x.title)}</span></h3><p>${esc(x.why)}</p>${facts([p.length > 1 ? T.total(T.len(m)) : T.len(m), T.climb(Math.max(...p.map((a) => a.top)), Math.min(...p.map((a) => a.bottom))), T.steep100(Math.max(...p.map((a) => a.max)))])}
    <p class="note">${T.whenTo}${esc(x.when)}${x.source ? ` · ${T.source}<a href="${esc(x.source[1])}" rel="noopener">${esc(x.source[0])}</a>` : ''}</p><div class="chips"><button class="chip" data-show="${i}">${T.onMap}</button>${through(x.pistes).map((r) => `<button class="chip" data-go="route-${r.id}">${esc(r.title)}</button>`).join('')}</div></article>`; }).join('');
  let one = null; onMap = () => live.pick(list.filter((_, i) => one == null || i === one).flatMap((x) => x.pistes.flatMap((id) => ofPiste(P[id]))));
  for (const b of $$('[data-show]', view)) b.onclick = () => { one = +b.dataset.show; if (!map) return toast(T.mapLoading); showMap(); if (phone.matches && sheet.pos === 'full') sheet.to('half'); onMap(); show(list[one].pistes.flatMap((id) => P[id].lines)); };
}

// ── pistes ──────────────────────────────────────────────────────────────────────────────
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').toLowerCase();
const runRow = (p, grouped) => `<li><button class="tick" data-tick="${p.id}" aria-pressed="${skied.has(p.id)}" aria-label="${T.skiedOne(esc(p.name))}"><i>${icon('ok')}</i></button><button class="go" data-go="piste-${p.id}"><b>${dot(p.grade, p.ungroomed)}${esc(p.name)}</b><span class="len">${T.len(p.len)}<small>${T.max(p.max)}</small></span><small class="at">${grouped ? T.climb(p.top, p.bottom) : esc(sectorName(p.sector, guide.sectors[p.sector]))}</small></button></li>`;
const blacksLast = (must) => { const b = must.map((m) => m.pistes.some((id) => P[id].grade === 'black')), i = b.indexOf(true); return i > 0 && b.slice(i).every(Boolean); };
const chips = () => GRADES.map((g) => `<button class="chip" data-g="${g}" aria-pressed="${grades.has(g)}">${dot(g)}${T.grade[g]}</button>`).join('');
let relist = () => {}; const setGrade = (g) => { grades.has(g) ? grades.delete(g) : grades.add(g); for (const b of $$(`[data-g=${g}]`)) b.setAttribute('aria-pressed', grades.has(g)); live.grades(grades); if (tab === 'pistes') { relist(); if ($('#runs')) onMap(); } };
const highlight = () => live.pick(guide.pistes.filter((p) => skied.has(p.id) && grades.has(p.grade)).flatMap(ofPiste)); // what you have skied stands out, the rest steps back, as on a route
function pistesView() {
  const option = (v, t, now) => `<option value="${v}"${v === now ? ' selected' : ''}>${esc(t)}</option>`, sectors = Object.entries(guide.sectors), many = sectors.length > 1, listed = guide.pistes.filter((p) => p.official), length = listed.reduce((t, p) => t + p.len, 0);
  view.innerHTML = `<h2 class="group" id="count"></h2><div class="prog"></div><div id="mine"></div>
  <div class="find"><input id="search" type="search" placeholder="${T.search(guide.pistes.length)}" aria-label="${T.searchLabel}" autocomplete="off" value="${esc(q)}">${many ? `<select id="sector" aria-label="${T.sectorLabel}">${option('', T.allSectors, sector)}${sectors.map(([id, s]) => option(id, sectorName(id, s), sector)).join('')}</select>` : ''}<select id="sort" aria-label="${T.sortLabel}">${Object.entries(T.sorts).filter(([k]) => many || k !== 'area').map(([k, t]) => option(k, t, sort)).join('')}</select>
  <div class="chips" role="group" aria-label="${T.showGrades}">${chips()}</div></div><p class="note">${T.filterNote}</p><div id="runs"></div>`;
  const count = () => { $('#count').textContent = T.progress(listed.filter((p) => skied.has(p.id)).length, listed.length); $('.prog', view).innerHTML = GRADES.map((g) => `<i class="${g}" style="--w:${(100 * listed.filter((p) => p.grade === g && skied.has(p.id)).reduce((t, p) => t + p.len, 0)) / length}%"></i>`).join(''); };
  const by = { area: (a, b) => ALL.indexOf(a.grade) - ALL.indexOf(b.grade), len: (a, b) => b.len - a.len, max: (a, b) => b.max - a.max, top: (a, b) => b.top - a.top, name: () => 0, todo: (a, b) => skied.has(a.id) - skied.has(b.id) || b.len - a.len };
  relist = () => {
    const hit = guide.pistes.filter((p) => grades.has(p.grade) && (!sector || p.sector === sector) && fold(p.name).includes(fold(q.trim()))).sort((a, b) => by[sort](a, b) || a.name.localeCompare(b.name, undefined, { numeric: true })), on = hit.filter((p) => p.official), off = hit.filter((p) => !p.official), ul = (l, grouped) => `<ul class="runs">${l.map((p) => runRow(p, grouped)).join('')}</ul>`;
    $('#runs').innerHTML = (sort === 'area' && many ? sectors.map(([id, s]) => { const l = on.filter((p) => p.sector === id); return l.length ? `<div class="sector"><h3>${esc(sectorName(id, s))}</h3><small>${s.side === s.name ? '' : s.side}</small></div>${ul(l, true)}` : ''; }).join('') : on.length ? ul(on) : '')
      + (off.length ? `<div class="sector"><h3>${T.notOnMap}</h3></div><p class="note">${T.notOnMapNote}</p>${ul(off)}` : '') || `<p style="padding:20px 0">${T.noMatch}</p>`;
  };
  $('#search').oninput = (e) => { q = e.target.value; relist(); }; if (many) $('#sector').onchange = (e) => { sector = e.target.value; relist(); }; $('#sort').onchange = (e) => { sort = e.target.value; relist(); }; $('.find .chips', view).onclick = (e) => { const b = e.target.closest('button'); if (b) setGrade(b.dataset.g); };
  onMap = highlight;
  // A picture of what you have skied, and starting again: clearing asks first, and can be undone for a day.
  let asking = false; const mine = () => {
    const n = guide.pistes.filter((p) => skied.has(p.id)).length, gone = skied.cleared().length; asking &&= n > 0;
    $('#mine').innerHTML = asking ? `<p role="alert">${T.clearAsk(n)}</p><div class="row"><button class="primary" data-do="clear">${T.clearYes}</button><button class="ghost" data-do="keep">${T.clearNo}</button></div>`
      : `${gone ? `<div class="row gone"><p role="status">${T.cleared(gone)}</p><button class="ghost" data-do="undo">${T.undo}</button></div>` : ''}<div class="row"><button class="ghost" data-go="picture">${T.makePicture}</button>${n ? `<button class="ghost" data-do="ask">${T.clearAll}</button>` : ''}</div>`;
  };
  $('#mine').onclick = (e) => { const what = e.target.closest('button')?.dataset.do; if (!what) return; asking = what === 'ask'; if (what === 'clear') skied.clear(); if (what === 'undo') skied.restore(); if (what === 'clear' || what === 'undo') relist(); mine(); $(what === 'ask' ? '[data-do=keep]' : what === 'clear' ? '[data-do=undo]' : '[data-do=ask]', view)?.focus({ focusVisible: e.detail === 0 }); };
  if (!many && sort === 'area') sort = 'len'; count(); mine(); relist(); onTick = () => { count(); mine(); onMap(); };
}

const sunSide = (f) => (guide.resort.south ? f.replace(/[NS]/, (c) => (c === 'N' ? 'S' : 'N')) : f); // south of the equator the sun is in the north
function pisteView(piste) {
  const p = pisteText(piste), s = guide.sectors[p.sector], routes = guide.routes.filter((r) => r.steps.some((x) => x.piste === p.id && !x.via)).map(routeText);
  view.innerHTML = `${back(...(tab === 'routes' ? ['routes', T.allRoutes] : tab === 'best' ? ['best', T.best] : ['pistes', T.allPistes]))}
  <div class="title">${dot(p.grade, p.ungroomed)}<h2>${esc(p.name)}</h2></div><p class="lead">${T.pisteLead(T.level[p.grade], esc(sectorName(p.sector, s)), s.side === s.name ? '' : s.side)}</p>
  <div class="stats">${[T.long(p.len), [p.drop, T.drop], [p.avg + '%', T.average], [p.max + '%', T.steepest]].map(stat).join('')}</div>
  <svg class="profile" role="img" aria-label="${T.pisteProfile(p.top, p.bottom)}"></svg>
  <div class="box">${[p.tip && esc(p.tip), p.best && `<b>${T.bestTime(esc(p.best))}</b>`, T.face[p.face] + (lang === 'zh' ? '' : ' ') + T.sun[sunSide(p.face)], p.ungroomed && T.ungroomed, p.inferred && T.inferred, !p.official && say('unofficial')].filter(Boolean).map((t) => `<p>${t}</p>`).join('')}</div>
  <div class="row"><button class="ghost" data-tick="${p.id}" data-label="1" aria-pressed="${skied.has(p.id)}">${skied.has(p.id) ? T.skied : T.markSkied}</button></div>
  ${guide.routes.length ? (routes.length ? `<h3>${T.onRoutes}</h3><div class="chips">${routes.map((r) => `<button class="chip" data-go="route-${r.id}">${dot(r.level)}${esc(r.title)}</button>`).join('')}</div>` : `<p class="note">${T.offRoutes}</p>`) : ''}`;
  drawProfile($('.profile', view), [{ grade: p.grade, len: p.len, z: p.profile.map((a) => a[1]) }]);
  onMap = () => live.pick(ofPiste(p)); show(p.lines);
}

// ── the picture of what you have skied ──
let studioParts; function pictureView() {
  onMap = highlight; const page = { view, id: here, home, guide, ctx, esc, back: back('pistes', T.allPistes), toast }; if (studioParts) return studioParts.studio(page);
  view.innerHTML = page.back; import('./studio.js').then((m) => { studioParts = m; if (here === page.id && place().h === 'picture') { view.scrollTop = 0; pictureView(); } }, (e) => { console.error(e); toast(T.pictureFailed); });
}

// ── good to know ────────────────────────────────────────────────────────────────────────
function infoView() {
  const r = guide.resort, m = guide.meta, dir = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(r.bearing / 45) % 8], list = (l) => `<ul class="tips">${l.map((t) => `<li>${t}</li>`).join('')}</ul>`, COLORS = ['#b9e08a', '#ffe94a', '#ff9d2e', '#e3202c;--t:#fff', '#14181d;--t:#fff'], n = guide.pistes.filter((p) => p.official).length;
  view.innerHTML = `<div class="info"><h2>${T.patrol}</h2><p class="note">${T.patrolNote}</p>
  ${[...r.patrol, [say('emergency'), r.emergency, r.emergency]].map(([who, shown, dial]) => `<p class="phone"><span>${esc(who[lang] ?? who)}</span><a href="tel:${esc(dial)}">${esc(shown)}</a></p>`).join('')}
  ${r.lastLifts.length ? `<h2>${T.lastLifts}</h2><p class="note">${T.lastNote(r.hoursAsOf)}${r.status ? ` <a href="${esc(r.status)}" rel="noopener">${T.openNow}</a>` : ''}</p><div class="times">${r.lastLifts.map(([to, ids]) => `<span>${T.lastTo(esc(to), ids.map((id) => esc(L[id].name)).join(T.comma))}</span><b>${clockText(Math.min(...ids.map((id) => hoursOf(L[id], true)[1])))}</b>`).join('')}</div>` : ''}
  <h2>${T.before}</h2>${list(say('beforeTips', guide.freeride.length > 0))}
  <h2>${T.avalanche}</h2><ol class="scale">${T.risk.map((t, i) => `<li><b style="--c:${COLORS[i]}">${i + 1}</b>${t}</li>`).join('')}</ol>
  <h2>${T.reading}</h2>${list(say('readingTips', dir))}<h2>${T.using}</h2>${list(T.usingTips)}
  <h2>${T.counted}</h2><p class="fine">${r.listed && m.official ? T.coverage(m, n, m.unmapped.map((u) => esc(u.name))) : r.listed ? T.coverageNamed(n) : T.coverageOsm}</p>
  ${guide.unlinked.length ? `<h2>${T.unlinked}</h2><p class="note">${T.unlinkedNote}</p><ul class="runs">${guide.unlinked.map((id) => runRow(P[id])).join('')}</ul>` : ''}
  <h2>${T.sources}</h2><div class="fine">${say('sourceNotes', m.osmDate).map((t) => `<p>${t}</p>`).join('')}</div>
  <h2>${T.contact}</h2><p class="note">${T.contactNote}</p>
  ${[['GitHub', REPO, REPO.split('/').slice(-2).join('/')], ...(EMAIL ? [[T.email, 'mailto:' + EMAIL, EMAIL]] : [])].map(([what, to, shown]) => `<p class="phone web"><span>${what}</span><a href="${esc(to)}" target="_blank" rel="noopener">${esc(shown)}</a></p>`).join('')}</div>`;
}

// ── map controls ────────────────────────────────────────────────────────────────────────
let mode = '2d'; // flat first, 3D one tap away
const lift = (l) => T.liftFacts(T.lift[l.kind], l.bottom, l.top, Math.max(1, Math.round(l.minutes)), l.seats), dragged = () => { trip.stop(); position.dragged(); };
const room = () => { const v = sheet.visible(), h = $('#stage').clientHeight, wide = innerWidth > 1060, bar = (trip.open ? 78 : 0) + (mode === 'paper' ? 16 : 0); return { top: (wide ? 66 : 118) + (sloped && !wide ? 44 : 0), left: 20, right: 62, bottom: phone.matches ? Math.min(v + 14 + bar, h - 210) : 26 + bar }; }; // what the buttons and the sheet cover
const paper = paperMap($('#paper'), $('#paperImg'), { piste: (id) => go('piste-' + id), lift, moved: dragged, padding: room, plain: () => { document.body.classList.add('plainpaper'); if (mode === 'paper') trip.stop(); } });
window.skiPaper = paper; const seen = () => (mode === 'paper' ? (paper.smart ? paper : null) : map);
// Both views at once: what is shown goes to both, so switching keeps it, and moving the camera goes to the one on screen.
const live = { bearing: () => map?.bearing() ?? 0, inside: ([x, y]) => { const [[w, s], [e, n]] = guide.resort.bounds; return x > w - 0.05 && x < e + 0.05 && y > s - 0.03 && y < n + 0.03; } };
for (const k of ['pick', 'now', 'slope', 'grades', 'repaint', 'relabel', 'rider', 'me']) live[k] = (...a) => { map?.[k](...a); paper[k](...a); };
for (const k of ['fit', 'overview', 'approach', 'follow', 'centre']) live[k] = (...a) => (mode === 'paper' ? paper : map)?.[k](...a);
function setMode(m) {
  if ((m === 'paper') !== (mode === 'paper')) trip.stop();
  mode = m; for (const [id, v] of [['m2d', '2d'], ['m3d', '3d'], ['mPaper', 'paper']]) $('#' + id).setAttribute('aria-pressed', v === m);
  $('#paper').hidden = m !== 'paper'; document.body.classList.toggle('onpaper', m === 'paper');
  if (m === 'paper') { paper.open(home, guide); if (!map) onMap(); /* the 3D map may still be loading, or not work here at all */ if (phone.matches && !frame) sheet.to('peek'); if (frame) paper.fit(frame); } else if (map) { map.set3D(m === '3d'); frame ? map.fit(frame) : map.overview(); }
}
const showMap = () => { if (mode === 'paper' && document.body.classList.contains('plainpaper')) setMode('2d'); };
$('#m3d').onclick = () => setMode('3d'); $('#m2d').onclick = () => setMode('2d'); $('#mPaper').onclick = () => setMode('paper');
$('#zin').onclick = () => (mode === 'paper' ? paper.zoom(1.5) : map?.map.zoomIn()); $('#zout').onclick = () => (mode === 'paper' ? paper.zoom(1 / 1.5) : map?.map.zoomOut());
$('#home').onclick = () => { trip.stop(); live.overview(); };
$('#food').onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); map?.places(on); };
$('#grades').onclick = (e) => { const b = e.target.closest('button'); if (b) setGrade(b.dataset.g); };
$('#slope').onclick = () => { sloped = !sloped; $('#slope').setAttribute('aria-pressed', sloped); $('#slopeKey').hidden = !sloped; document.body.classList.toggle('sloped', sloped); live.slope(sloped); };
position.setup({ map: () => (seen() ? live : null), guide: () => guide });

// ── colour themes ───────────────────────────────────────────────────────────────────────
const themes = $('#themes'), paint = $('#paint');
$('#themeList').innerHTML = THEMES.map(([id, name]) => `<button data-palette="${id}"><i><b></b><b></b><b></b><b></b><b></b></i><span>${name}</span></button>`).join('');
const showThemes = (yes) => { themes.hidden = !yes; paint.setAttribute('aria-expanded', yes); for (const b of $$('#themeList button')) b.setAttribute('aria-pressed', b.dataset.palette === theme.now); };
paint.onclick = () => { showThemes(themes.hidden); if (!themes.hidden) $('[aria-pressed=true]', themes).focus({ focusVisible: false }); };
$('#themeList').onclick = (e) => { const b = e.target.closest('button'); if (b) { theme.set(b.dataset.palette); showThemes(true); } }; // stays open, so you can compare
addEventListener('pointerdown', (e) => { if (!themes.hidden && !themes.contains(e.target) && !paint.contains(e.target)) showThemes(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !themes.hidden) { showThemes(false); paint.focus(); } });
theme.onChange(() => live.repaint());

// ── opening a ski area, and starting ─────────────────────────────────────────────────────
const notice = (key) => { const el = $('#loading'); el.dataset.t = key; el.textContent = T[key]; el.hidden = false; };
async function openArea(id) {
  studioParts?.closeStudio(); trip.close(); position.off(); position.route(null); closeMap(); paper.close(); document.body.classList.remove('plainpaper'); map = window.skiMap = null; guide = ctx = null; frame = null; tab = q = sector = ''; sort = 'area'; view.innerHTML = ''; $('#toast').hidden = true;
  here = id; home = `resorts/${id}/`; side = memory.get('side.' + id) ?? ''; memory.set('area', id); setResort({ name: '' }); label(); setMode('2d'); $('#mPaper').hidden = true; $('#food').setAttribute('aria-pressed', false); notice('loading');
  const stale = () => here !== id;
  try {
    const data = await Promise.all([json(home + 'data/guide.json'), json(home + 'data/context.json')]); if (stale()) return; [guide, ctx] = data;
    setResort(guide.resort, guide.i18n); skied.open(id); GRADES = ALL.filter((g) => guide.pistes.some((p) => p.grade === g)); grades = new Set(GRADES); label(); save(id);
    const sheetMap = guide.resort.map?.image && guide.resort.map, pdf = guide.resort.map?.pdf; $('#tab-routes').hidden = !guide.routes.length && !guide.tour.length; $('#tab-best').hidden = !guide.must.length; $('#mPaper').hidden = !sheetMap; // no Paper in a copy without the official map
    $('#paperImg').alt = sheetMap ? say('paperArea') : ''; $('#paperPdf').hidden = !pdf; if (pdf) $('#paperPdf').href = pdf;
    P = Object.fromEntries(guide.pistes.map((p) => [p.id, p])); L = Object.fromEntries(guide.lifts.map((l) => [l.id, l]));
    render(); // the guide is usable even before, or without, the 3D map
  } catch (e) { if (!stale()) { console.error(e); here = ''; notice('noData'); } return; }
  try {
    const m = await createMap($('#map'), home, guide, ctx, {
      piste: (id) => go('piste-' + id), lift, moved: dragged, padding: room, tilted: mode === '3d',
    });
    map = m; await m.start(mode === '3d'); $('#loading').hidden = true; window.skiMap = m; // handy in the console, and used by the UI test
    live.grades(grades); if (sloped) live.slope(true); onMap(); if (frame) m.fit(frame);
  } catch (e) { if (!stale()) { console.error(e); notice('noWebgl'); if (guide.resort.map?.image) setMode('paper'); } }
}
startSaving(() => here);
skied.onChange(() => onTick());
translatePage(); position.relabel();
try {
  areas = await json('resorts/index.json'); const old = known(new URLSearchParams(location.search).get('area')); if (old) history.replaceState(null, '', `${location.pathname}#${old}/${location.hash.slice(1)}`); // links from before the home page
  route();
} catch (e) { console.error(e); document.body.classList.remove('starting'); notice('noData'); }
