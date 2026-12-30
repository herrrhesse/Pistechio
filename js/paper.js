// The resort's own paper map as a third view: pan and zoom, and the same pistes, routes and position as on the other two.
// paper.json (scripts/build-paper.mjs) says where each piste, lift and route step is on the picture. Without it the picture only pans and zooms.
// Its methods take the same places and lines as js/map.js, so the rest of the app need not know which view is open.
import { colour as c } from './theme.js';
import { nearest } from './journey.js';
import { calm, STEEP } from './map.js';
const R = 111319.49, VEIL = 'rgba(255,255,255,.66)', GRADES = ['green', 'blue', 'red', 'black'];

export function paperMap(box, img, on) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'); canvas.setAttribute('aria-hidden', true); img.after(canvas);
  const dotted = (name) => { const el = document.createElement('div'); el.className = name + ' onpicture'; el.setAttribute('aria-hidden', true); el.hidden = true; canvas.after(el); return el; }, riderEl = dotted('rider'), meEl = dotted('me'), bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.hidden = true; canvas.after(bubble);
  let s = 1, x = 0, y = 0, drawn = false, tween = 0, waiting = null, dirty = false; // picture pixels × s + (x, y) = pixels in the box
  let data = null, guide = null, places = new Map(), prints = new Map(), printed = [], known = [], KX = 1; // places: line in the guide → [[x, y, share in thousandths]…]; prints: line of a piste → all that is printed of that piste
  let chosen = [], current = [], shown = new Set(GRADES), sloped = false, rider = null, me = null, said = null; const pts = new Map();
  const W = () => img.naturalWidth || data?.size[0] || 0, H = () => img.naturalHeight || data?.size[1] || 0, pad = () => on.padding();
  const free = () => { const p = pad(), w = box.clientWidth, h = box.clientHeight; return { x: p.left, y: p.top, w: Math.max(80, w - p.left - p.right), h: Math.max(80, h - p.top - p.bottom) }; }; // what the panel and the buttons leave open
  const least = () => { const f = free(); return Math.min(box.clientWidth / W(), f.h / H()); };
  const ready = () => drawn && box.clientWidth > 0;

  // ── where things are on the picture ──
  const at = (line, share) => { // a point of the picture, for a share of the way along a line
    const l = places.get(line); if (!l) return null; const v = share * 1000; let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; l[m][2] <= v ? (a = m) : (b = m); }
    const f = Math.max(0, Math.min(1, (v - l[a][2]) / (l[b][2] - l[a][2] || 1))); return [l[a][0] + (l[b][0] - l[a][0]) * f, l[a][1] + (l[b][1] - l[a][1]) * f];
  };
  const locate = (p, reach = 40) => { // any place: on the nearest piste or lift if there is one, else judged from the known places around it
    let best = { d: Infinity }; for (const k of printed) for (const [line, len] of k.real) { const n = nearest(line, p, KX); if (n.d < best.d) best = { d: n.d, line, share: n.m / len }; } if (best.d <= reach) return at(best.line, best.share);
    const near = known.map((q) => [((q[0] - p[0]) * KX) ** 2 + ((q[1] - p[1]) * R) ** 2, q]).sort((a, b) => a[0] - b[0]).slice(0, 24); let S = 0, sx = 0, sy = 0; for (const [d, q] of near) { const w = 1 / (d + 400); S += w; sx += w * q[2]; sy += w * q[3]; } return S ? [sx / S, sy / S] : null;
  };
  function learn() {
    places = new Map(); prints = new Map(); printed = []; known = []; const three = (a) => { const o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; }, two = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
    const [[w, so], [e, n]] = guide.resort.bounds; KX = R * Math.cos((((so + n) / 2) * Math.PI) / 180); const len = (l) => l.slice(1).reduce((t, q, i) => t + Math.hypot((q[0] - l[i][0]) * KX, (q[1] - l[i][1]) * R), 0);
    const add = (kind, item, lines, pics, ink) => {
      lines.forEach((l, i) => places.set(l, pics[i])); if (!ink) return; const xs = ink.flat().map((p) => p[0]), ys = ink.flat().map((p) => p[1]); const one = { path: trace(ink), ink: ink.map(even), of: lines.length }; if (kind === 'piste') for (const l of lines) prints.set(l, one); printed.push({ kind, item, ink, path: one.path, real: lines.map((l) => [l, len(l)]), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
      for (const l of lines) { const n = Math.max(1, Math.round(len(l) / 150)); for (let k = 0; k <= n; k++) { const f = k / n, q = along(l, f * len(l)), p = at(l, f); if (p) known.push([...q, ...p]); } }
    };
    const along = (l, m) => { for (let i = 1; i < l.length; i++) { const d = Math.hypot((l[i][0] - l[i - 1][0]) * KX, (l[i][1] - l[i - 1][1]) * R); if (m <= d || i === l.length - 1) { const f = d ? Math.min(1, m / d) : 0; return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f]; } m -= d; } return l[0]; };
    for (const p of guide.pistes) { const o = data.pistes[p.id]; if (o) add('piste', p, p.lines, o.lines.map(three), o.ink?.map(two)); } for (const l of guide.lifts) if (data.lifts[l.id]) add('lift', l, [l.line], [three(data.lifts[l.id])], [three(data.lifts[l.id])]);
    for (const [key, t] of [...guide.routes.map((r) => ['route-' + r.id, r]), ...guide.tour.map((d, i) => ['day-' + (i + 1), d])]) data.journeys[key]?.forEach((l, i) => t.steps[i] && places.set(t.steps[i].line, three(l)));
  }
  const even = (l) => { const m = [0]; for (let i = 1; i < l.length; i++) m.push(m[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return l.map((q, i) => [q[0], q[1], (m[i] / (m.at(-1) || 1)) * 1000]); };
  const trace = (lines) => { const p = new Path2D(); for (const l of lines) l.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); return p; };

  // ── drawing: the picture is covered with a veil, which is cut away along the lines that matter ──
  const paint = () => { if (!dirty) { dirty = true; requestAnimationFrame(draw); } };
  function draw() {
    dirty = false; if (!ready()) return; const w = box.clientWidth, h = box.clientHeight, r = Math.min(3, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); place(riderEl, rider && at(...rider)); place(meEl, me?.at); if (said) { place(bubble, said); } if (!data) return;
    const lay = (i) => { const o = i.whole && prints.get(i.line), one = o && o.ink.length === 1 && o.of === 1; return { ...i, l: one ? o.ink[0] : places.get(i.line), print: o || null }; }, picked = chosen.map(lay).filter((i) => i.l), some = shown.size < GRADES.filter((k) => guide.pistes.some((p) => p.grade === k)).length, list = picked.length ? picked : some || sloped ? printed.filter((k) => k.kind === 'piste' && shown.has(k.item.grade)).flatMap((k) => (sloped ? k.item.lines.map((line, i) => lay({ line, whole: true, grade: k.item.grade, steep: k.item.steep[i] })) : [{ grade: k.item.grade, path: k.path }])) : [];
    if (!list.length && !(some && !picked.length)) return;
    g.fillStyle = VEIL; g.fillRect(0, 0, canvas.width, canvas.height); g.setTransform(r * s, 0, 0, r * s, r * x, r * y); g.lineCap = g.lineJoin = 'round';
    const px = (min, own, max = 1e3) => Math.min(max, Math.max(min / s, own)), stroke = (p, col, wide, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = wide; g.stroke(p); g.globalAlpha = 1; };
    for (const i of list) i.path ??= i.print?.path ?? trace([i.l]); // a piste as a whole: everything that is printed of it
    const nows = current.map((l) => places.get(l)).filter(Boolean).map((l) => trace([l])), line = px(picked.length ? 4.5 : 3, picked.length ? 13 : 10), clear = Math.max(line * 1.5, picked.length ? 44 : 26), close = Math.max(0, Math.min(1, (s - 0.3) / 0.3)); // close by, the lines let the printed names shine through
    g.globalCompositeOperation = 'destination-out'; for (const i of list) stroke(i.path, '#000', i.lift ? clear * 0.7 : clear); g.globalCompositeOperation = 'source-over';
    if (picked.length && nows.length) { for (const n of nows) stroke(n, c('mark'), clear + px(6, 14)); g.globalCompositeOperation = 'destination-out'; for (const n of nows) stroke(n, '#000', clear * 0.9); g.globalCompositeOperation = 'source-over'; } // the step you are on, between two bands
    if (picked.length && s < 0.5) for (const i of list) if (!i.lift) stroke(i.path, c('case'), line + px(3, 4), 1 - close);
    const once = new Set(); for (const i of list) {
      if (i.lift) { stroke(i.path, c('m-lift'), px(2.6, 7)); continue; } if (sloped && i.steep) { const d = i.steep, n = d.length; for (let k = 0, e; k < n; k = e) { for (e = k; e < n && d[e] === d[k];) e++; stroke(trace([part(i.l, k / n, e / n)]), STEEP[+d[k]], line, 1 - 0.3 * close); } continue; }
      if (!once.has(i.path)) stroke(i.path, c(i.grade ?? 'blue'), line, 1 - 0.55 * close); once.add(i.path); // two coats would be darker
    }
    if (picked.length) arrows(list.filter((i) => !i.lift).flatMap((i) => i.print?.ink ?? [i.l]));
  }
  const part = (l, a, b) => { const v = (f) => { const k = f * 1000; let i = 1; while (i < l.length - 1 && l[i][2] < k) i++; const t = Math.max(0, Math.min(1, (k - l[i - 1][2]) / (l[i][2] - l[i - 1][2] || 1))); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t]; }; return [v(a), ...l.filter((q) => q[2] > a * 1000 && q[2] < b * 1000), v(b)]; };
  function arrows(list) { // the way down, about every 90 pixels of the screen
    const step = 2 ** Math.round(Math.log2(90 / s)), k = 1 / s; g.lineWidth = 2.6 * k; g.strokeStyle = '#fff'; const seen = [];
    for (const l of list) { let m = step / 2, sum = 0; for (let i = 1; i < l.length; i++) { const dx = l[i][0] - l[i - 1][0], dy = l[i][1] - l[i - 1][1], d = Math.hypot(dx, dy); while (d && m <= sum + d) { const f = (m - sum) / d, px = l[i - 1][0] + dx * f, py = l[i - 1][1] + dy * f, u = dx / d, v = dy / d; m += step; if (seen.some((q) => Math.hypot(q[0] - px, q[1] - py) < step / 3)) continue; seen.push([px, py]); const a = 3.4 * k, b = 3.6 * k; for (const [col, w] of [['rgba(0,0,0,.5)', 4.6], ['#fff', 2.4]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(px - u * a - v * b, py - v * a + u * b); g.lineTo(px + u * a, py + v * a); g.lineTo(px - u * a + v * b, py - v * a - u * b); g.stroke(); } } sum += d; } }
  }
  const place = (el, p) => { el.hidden = !p; if (p) el.style.transform = `translate(${p[0] * s + x}px,${p[1] * s + y}px) translate(-50%,${el === bubble ? 'calc(-100% - 12px)' : '-50%'})`; };

  // ── moving about ──
  const clamp = () => { // the edges of the picture stay behind the buttons and the panel, not under them
    const f = free(), iw = W() * s, ih = H() * s, full = box.clientWidth, k = Math.max(0, Math.min(1, (iw - full) / (full * 0.3))); x = iw <= full ? (full - iw) / 2 : Math.min(f.x * k, Math.max(full - (full - f.x - f.w) * k - iw, x)); y = ih < f.h ? f.y + (f.h - ih) / 2 : Math.min(f.y, Math.max(f.y + f.h - ih, y));
    img.style.transform = `translate(${x}px,${y}px) scale(${s})`; paint();
  };
  const zoom = (k, cx, cy) => { tween++; const n = Math.min(2.5, Math.max(least(), s * k)); x = cx - ((cx - x) * n) / s; y = cy - ((cy - y) * n) / s; s = n; clamp(); };
  function move(p, n, ms) { // put the point p of the picture in the middle of the open part, at scale n
    const f = free(), to = Math.min(2.5, Math.max(least(), n)), mx = f.x + f.w / 2, my = f.y + f.h / 2, id = ++tween, from = { s, p: [(mx - x) / s, (my - y) / s] }, put = (k, q) => { s = k; x = mx - q[0] * k; y = my - q[1] * k; clamp(); }; if (!ms || calm) return put(to, p);
    let t0; requestAnimationFrame(function go(t) { if (id !== tween) return; t0 ??= t; const u = Math.min(1, (t - t0) / ms), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, k = from.s * (to / from.s) ** e, z = to === from.s ? e : (1 / from.s - 1 / k) / (1 / from.s - 1 / to); put(k, [from.p[0] + (p[0] - from.p[0]) * z, from.p[1] + (p[1] - from.p[1]) * z]); if (u < 1) requestAnimationFrame(go); });
  }
  const later = (f) => (...a) => { if (ready() && (data || !guide)) f(...a); else waiting = () => f(...a); }; // asked before the picture is there
  const start = () => { if (!img.naturalWidth || !box.clientWidth) return; drawn = true; const f = waiting; waiting = null; f ? f() : clamp(); };
  img.addEventListener('load', () => { drawn = true; s = Math.max(least(), Math.min(1, (box.clientHeight * 0.8) / H())); x = (box.clientWidth - W() * s) / 2; y = 0; clamp(); if (data || !guide) start(); });
  new ResizeObserver(() => { if (drawn && box.clientWidth) { s = Math.max(s, least()); clamp(); if (waiting && (data || !guide)) start(); } }).observe(box);

  // ── fingers and mouse ──
  const spot = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const under = ([cx, cy], touch) => { // the piste or lift there: the nearest line within reach, pistes first
    const p = [(cx - x) / s, (cy - y) / s], reach = (touch ? 20 : 12) / s; let best = null, d = Infinity;
    for (const k of printed) { const more = k.kind === 'lift' ? 4 / s : 0, b = k.box; if (k.kind === 'piste' && !shown.has(k.item.grade)) continue; if (p[0] < b[0] - reach || p[0] > b[2] + reach || p[1] < b[1] - reach || p[1] > b[3] + reach) continue; for (const l of k.ink) for (let i = 1; i < l.length; i++) { const ax = l[i - 1][0], ay = l[i - 1][1], dx = l[i][0] - ax, dy = l[i][1] - ay, q = dx * dx + dy * dy, f = q ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / q)) : 0, e = Math.hypot(ax + dx * f - p[0], ay + dy * f - p[1]) + more; if (e < d) { d = e; best = { ...k, p }; } } }
    return d <= reach ? best : null;
  };
  const hush = () => { said = null; bubble.hidden = true; };
  let down = null;
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('a')) return; tween++; box.setPointerCapture(e.pointerId); pts.set(e.pointerId, spot(e)); down = pts.size === 1 ? { at: spot(e), t: performance.now() } : null; });
  box.addEventListener('pointermove', (e) => {
    const a = pts.get(e.pointerId), b = spot(e); if (!a) { if (e.pointerType === 'mouse') box.style.cursor = under(b) ? 'pointer' : ''; return; }
    if (down && Math.hypot(b[0] - down.at[0], b[1] - down.at[1]) < 6) return; if (down) on.moved(); down = null; box.style.cursor = 'grabbing';
    if (pts.size === 1) { x += b[0] - a[0]; y += b[1] - a[1]; clamp(); }
    else { const o = [...pts].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); x += (b[0] - a[0]) / 2; y += (b[1] - a[1]) / 2; if (d0 > 5) zoom(d1 / d0, (b[0] + o[0]) / 2, (b[1] + o[1]) / 2); }
    pts.set(e.pointerId, b);
  });
  box.addEventListener('pointerup', (e) => {
    const tap = down && pts.size === 1 && performance.now() - down.t < 700; pts.delete(e.pointerId); down = null; box.style.cursor = ''; if (!tap) return; hush();
    const k = under(spot(e), e.pointerType !== 'mouse'); if (!k) return; if (k.kind === 'piste') return on.piste(k.item.id);
    bubble.textContent = ''; const b = document.createElement('b'); b.textContent = k.item.name; bubble.append(b, on.lift(k.item)); said = k.p; paint();
  });
  box.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); down = null; });
  box.addEventListener('wheel', (e) => { e.preventDefault(); on.moved(); zoom(Math.exp(-e.deltaY * 0.0016), ...spot(e)); }, { passive: false });
  box.addEventListener('dblclick', (e) => { if (!under(spot(e))) zoom(1.8, ...spot(e)); });

  const api = {
    get smart() { return !!data; },
    async open(home, of) { // show the picture, and fetch what is on it the first time
      const m = of.resort.map, src = home + m.image; if (guide === of) { if (ready()) clamp(); return; } guide = of; drawn = false; data = null; img.style.transform = ''; img.src = src;
      try { if (!m.lines) throw 0; const r = await fetch(home + m.lines); if (!r.ok) throw 0; const got = await r.json(); if (guide !== of) return; data = got; learn(); if (me) api.me(me.p, null, me.acc); } catch (e) { if (e) console.error(e); if (guide === of) { on.plain(); guide = null; } }
      start();
    },
    close() { guide = data = waiting = rider = me = null; drawn = false; places = new Map(); prints = new Map(); printed = []; chosen = []; current = []; shown = new Set(GRADES); img.removeAttribute('src'); hush(); riderEl.hidden = meEl.hidden = true; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); },
    zoom: (k) => { const f = free(); zoom(k, f.x + f.w / 2, f.y + f.h / 2); },
    overview: later(() => move([W() / 2, H() / 2], 0, 700)),
    fit: later((lines) => {
      const p = lines.flatMap((l) => prints.get(l)?.ink.flat() ?? places.get(l) ?? []); if (!p.length) return; const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), a = [Math.min(...xs), Math.min(...ys)], b = [Math.max(...xs), Math.max(...ys)], f = free();
      move([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.min(1.1, (f.w * 0.9) / (b[0] - a[0] + 60), (f.h * 0.86) / (b[1] - a[1] + 60)), 800);
    }),
    pick(items) { chosen = items; paint(); }, now(steps) { current = steps.map((q) => q.line); paint(); }, slope(yes) { sloped = yes; paint(); }, grades(set) { shown = new Set(set); paint(); }, repaint: paint, relabel: hush,
    rider(p, line, share) { rider = p && line ? [line, share] : null; paint(); },
    approach: later((p, line, share) => { const q = at(line, share); if (q) move(q, Math.max(0.5, Math.min(0.9, s)), 850); }),
    follow(p, bearing, line, share) { const q = ready() && at(line, share); if (!q) return; tween++; const f = free(), k = 0.12; x += (f.x + f.w / 2 - q[0] * s - x) * k; y += (f.y + f.h / 2 - q[1] * s - y) * k; clamp(); },
    centre: later((p) => { const q = locate(p, 80); if (q) move(q, Math.max(0.55, s), 600); }),
    me(p, head, acc = 0) { me = p ? { p, acc, at: data ? locate(p, Math.max(40, Math.min(80, acc))) : null } : null; meEl.classList.toggle('rough', acc > 60); paint(); },
    point: (line, share) => { const q = at(line, share); return q && [q[0] * s + x, q[1] * s + y]; }, // in pixels of the box, for the tests
  };
  return api;
}
