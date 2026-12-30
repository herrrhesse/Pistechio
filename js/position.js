// Your own position: a dot on the map, a note of the piste you are on, and your place on the open route.
// Everything is worked out on this device. Nothing is sent or stored.
import { T } from './i18n.js';
import { follower, nearest } from './journey.js';
import { trip } from './trip.js';
const $ = (s) => document.querySelector(s), button = $('#locate'), note = $('#where'), R = 111319.49;
// Shown inside another site, the browser never asks: that site has to pass the permission on, and most do not.
const framed = self !== top, barred = () => framed && (document.permissionsPolicy ?? document.featurePolicy)?.allowsFeature?.('geolocation') === false;
let on = false, watch = null, fix = null, centre = false, away = false, said = '', place = null, F = null, ctx = null; // ctx: { map(), guide() }

export const position = {
  setup(c) { ctx = c; button.onclick = press; addEventListener('visibilitychange', () => { if (on && !document.hidden) { navigator.geolocation.clearWatch(watch); listen(); } }); },
  route(j) { F = j ? follower(j) : null; place = null; draw(); }, // a route was opened or closed
  chosen(i) { F?.jump(i); place = null; centre = false; paint(); }, // a step was chosen by hand
  dragged() { if (centre) { centre = false; paint(); } },
  relabel: () => paint(), off,
};
function press() {
  if (on) { if (fix && !away && !centre) { centre = true; draw(); } else off(); return paint(); }
  if (barred()) { said = said ? '' : 'noFrame'; return paint(); } // a second tap puts the note away
  if (!navigator.geolocation || !isSecureContext) { said = 'noGeo'; return paint(); }
  trip.stop(); on = centre = true; fix = place = null; said = ''; if (trip.open) F = follower(trip.journey); listen(); paint();
}
function off() { if (watch != null) navigator.geolocation.clearWatch(watch); on = centre = away = false; watch = fix = place = null; said = ''; ctx?.map()?.me(null); paint(); }
function listen() {
  watch = navigator.geolocation.watchPosition((g) => { const c = g.coords; said = ''; fix = { p: [c.longitude, c.latitude], acc: c.accuracy || 30, head: c.speed > 1 && Number.isFinite(c.heading) ? c.heading : null, speed: c.speed || 0, z: c.altitude != null && c.altitudeAccuracy != null && c.altitudeAccuracy <= 40 ? c.altitude : null, t: g.timestamp || Date.now() }; draw(); },
    (e) => { if (e.code === 1) { off(); said = framed ? 'noFrame' : 'noPermission'; } else if (!fix) said = 'noPosition'; paint(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function draw() {
  const m = ctx?.map(); if (!on || !fix || !m) return paint();
  away = !m.inside(fix.p); if (away) { m.me(null); return paint(); }
  m.me(fix.p, fix.head, fix.acc); if (F && !trip.playing) { place = F.fix(fix); if (place.step != null) trip.follow(place.step, place.m); }
  if (centre && !trip.playing) m.centre(fix.p); paint();
}
function where() { // the piste or lift you are on
  const { pistes, links, lifts } = ctx.guide(), kx = R * Math.cos((fix.p[1] * Math.PI) / 180); let run = { d: 1e9 }, up = { d: 1e9 };
  for (const p of pistes) for (const l of p.lines) { const n = nearest(l, fix.p, kx); if (n.d < run.d) run = { d: n.d, p }; }
  for (const l of links) { const n = nearest(l.line, fix.p, kx); if (n.d < run.d - 4) run = { d: n.d, p: null }; }
  for (const l of lifts) { const n = nearest(l.line, fix.p, kx); if (n.d < up.d) up = { d: n.d, l }; }
  return { run, up };
}
function paint() {
  button.setAttribute('aria-pressed', on); button.classList.toggle('centred', on && centre && !away); const label = !on ? T.locate : fix && !away && !centre ? T.locateBack : T.locateOff; button.setAttribute('aria-label', label); button.title = label;
  note.hidden = !on && !said; if (note.hidden) return; const line = (dot, title, more = '') => { note.textContent = ''; const b = document.createElement('b'), s = document.createElement('span'); if (dot) { const i = document.createElement('i'); i.className = 'dot ' + dot; b.append(i); } b.append(title); s.textContent = more; note.append(b, ...(more ? [s] : [])); };
  if (said) return line('', T[said]); if (!fix) return line('', T.locating);
  if (away) { const [[w, s], [e, n]] = ctx.guide().resort.bounds, k = R * Math.cos((s * Math.PI) / 180); return line('', T.farAway(Math.round(Math.hypot((fix.p[0] - (w + e) / 2) * k, (fix.p[1] - (s + n) / 2) * R) / 1000))); }
  const { run, up } = where(), reach = Math.max(35, Math.min(80, fix.acc)), at = place?.step != null && trip.open ? trip.journey.steps[place.step] : null, riding = at ? !!at.lift : up.d < 15 && run.d > 30, lift = at?.lift ? ctx.guide().lifts.find((l) => l.id === at.lift) : up.l;
  const more = []; if (fix.z != null) more.push(T.altitude(Math.round(fix.z / 10) * 10)); if (fix.speed > 0.7) more.push(T.speedNow(Math.round(fix.speed * 3.6))); if (fix.acc > 50) more.push(T.accuracy(Math.round(fix.acc)));
  if (place) more.push(place.step != null ? T.nextIn(T.len(place.left)) : T.offRoute(T.len(place.off)));
  if (riding && lift) line('', lift.name, [T.onLift, ...more].join(' · ')); else if (run.d <= reach) line(run.p ? run.p.grade : '', run.p ? run.p.name : T.shortLink, more.join(' · ')); else line('', T.offPiste, [run.p ? T.nearestRun(run.p.name, T.len(run.d)) : '', ...more].filter(Boolean).join(' · '));
}
