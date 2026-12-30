// The bar on the map that takes you through a route: this step, what comes next, back, play, forward.
import { T } from './i18n.js';
import { pointAt } from './journey.js';
import { calm } from './map.js';
const $ = (s) => document.querySelector(s), bar = $('#trip');
const PLAY = 'M7 4.5v15l12-7.5z', PAUSE = 'M6.5 5h3.5v14H6.5zM14 5h3.5v14H14z', RUN = 230, RIDE = 460; // metres a second at speed 1
let on = {}, j = null, step = 0, pos = 0, playing = false, frame = 0, last = 0, speed = 1, cam = null;

export const trip = {
  get step() { return step; }, get open() { return !!j; }, get playing() { return playing; }, get speed() { return speed; }, get journey() { return j; },
  // hooks: map(), words(i) → { now, next }, step(i, byPlay), place(i, share), play(yes)
  start(journey, hooks, at = 0) { trip.close(); j = journey; on = hooks; bar.hidden = false; document.body.classList.add('touring'); $('#tplay').hidden = calm; go(at, true); },
  close() { stop(); j = null; bar.hidden = true; document.body.classList.remove('touring'); on.map?.()?.now([]); on.map?.()?.rider(null); on = {}; },
  go(i) { stop(); go(i); }, play() { playing ? stop() : play(); }, stop,
  at(i, share) { stop(); const moved = i !== step, s = j.S[i]; step = i; pos = s.a + (s.b - s.a) * share; show(!moved); if (moved) on.step(i, true); }, // the profile was dragged
  follow(i, m) { if (playing) return; const moved = i !== step; step = i; pos = m; show(); if (moved) on.step(i, true); }, // your own position moved along
  faster() { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; return speed; },
  hook(h) { on = h; show(); button(); on.step(step, true); }, // the page was drawn again, in another language
  refresh() { if (j) { show(); button(); } }, // after the map has loaded, or a change of language
};
const button = () => { $('#tplay path').setAttribute('d', playing ? PAUSE : PLAY); $('#tplay').setAttribute('aria-label', playing ? T.pause : T.play); };
function show(moving = false) {
  const m = on.map(), q = pointAt(j, pos); m?.rider([q[0], q[1]], j.steps[q[2]].line, q[3]); on.place(step, Math.max(0, Math.min(1, (pos - j.S[step].a) / (j.S[step].b - j.S[step].a || 1)))); if (moving) return;
  const w = on.words(step); $('#tnow').textContent = w.now; $('#tnext').textContent = w.next; $('#tprev').disabled = !step; $('#tfwd').disabled = step === j.steps.length - 1;
  m?.now([j.steps[step]]);
}
function go(i, quiet = false) { step = Math.max(0, Math.min(j.steps.length - 1, i)); pos = j.S[step].a; show(); button(); on.step(step, quiet); if (!quiet) on.map()?.fit([j.steps[step].line]); }
function stop() { cancelAnimationFrame(frame); if (!playing) return; playing = false; button(); on.play?.(false); }
function play() {
  const m = on.map(); if (!m) return; if (pos >= j.length - 5) { step = 0; pos = 0; } playing = true; last = 0; button(); on.play(true); show(); cam = m.bearing();
  const q = pointAt(j, pos); m.approach([q[0], q[1]], j.steps[q[2]].line, q[3]); let wait = performance.now() + 900;
  frame = requestAnimationFrame(function tick(t) {
    if (!playing) return; if (t < wait) { frame = requestAnimationFrame(tick); return; }
    const dt = last ? Math.min(60, t - last) : 16; last = t; pos = Math.min(j.length, pos + (dt / 1000) * speed * (j.steps[step].lift ? RIDE : RUN));
    const q = pointAt(j, pos), ahead = pointAt(j, Math.min(j.length, pos + 220)); if (q[2] !== step) { step = q[2]; show(); on.step(step, true); } else show(true);
    const want = (Math.atan2((ahead[0] - q[0]) * j.kx, (ahead[1] - q[1]) * 111319) * 180) / Math.PI; if (ahead[0] !== q[0] || ahead[1] !== q[1]) cam += ((((want - cam) % 360) + 540) % 360 - 180) * 0.012;
    m.follow([q[0], q[1]], cam, j.steps[q[2]].line, q[3]); if (pos >= j.length) { stop(); on.done?.(); return; } frame = requestAnimationFrame(tick);
  });
}
$('#tprev').onclick = () => trip.go(step - 1); $('#tfwd').onclick = () => trip.go(step + 1); $('#tplay').onclick = () => trip.play();
addEventListener('keydown', (e) => { if (!j || e.altKey || e.ctrlKey || e.metaKey || /INPUT|SELECT|CANVAS/.test(e.target.tagName) || !/^Arrow(Left|Right)$/.test(e.key)) return; trip.go(step + (e.key === 'ArrowRight' ? 1 : -1)); });
