// Saving a ski area on this device, for places without signal. sw.js stores the files and reports how far it is.
// Not possible when the page sits inside another site, or without HTTPS.
const sw = self === top && /^https?:$/.test(location.protocol) ? navigator.serviceWorker : null, state = {}, heard = [];
let works = !!sw, tries = 0, wait;
const tell = (m) => sw?.ready.then((r) => r.active.postMessage(m)), note = (id, s) => { const was = state[id]; state[id] = s; for (const f of heard) f(id, s, was); };
export const saveState = (id) => (works ? state[id] ?? {} : { no: true }), onSave = (fn) => heard.push(fn);
export const isSaved = (s) => !!s?.all && s.done === s.all;
export function save(id, asked = false) {
  if (!works) return;
  if (asked) { navigator.storage?.persist?.().catch(() => {}); note(id, { ...state[id], busy: true, failed: false }); } // ask the browser not to clear it
  tell({ keep: id });
}
export function startSaving(open) { // open(): the resort on screen, which is stored without asking
  if (!sw) return;
  sw.addEventListener('message', (e) => { const s = e.data; if (!s?.id) return; if (s.done > (state[s.id]?.done ?? 0)) tries = 0; note(s.id, s); if (s.failed && navigator.onLine && tries < 6) { clearTimeout(wait); wait = setTimeout(retry, 1000 * 2 ** tries++); } }); // "online" often comes before downloads really work, so try a few times
  sw.addEventListener('controllerchange', () => { tell({ ask: true }); if (open()) save(open()); }); // a new version took over
  const retry = () => { for (const id in state) if (state[id].failed) save(id, true); };
  addEventListener('online', () => { tries = 0; retry(); }); // carry on when the signal is back
  sw.register('sw.js').then(() => tell({ ask: true })).catch(() => { works = false; note('', {}); });
}
