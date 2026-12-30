// The "skied" tracker and small choices. They live in this browser only; the app works without storage.
export const memory = {
  get(k) { try { return localStorage.getItem('ski-guide.' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('ski-guide.' + k, v); } catch { /* private mode */ } },
};
// Ask the browser not to clear this site when the device runs low on space. Once a visit, and only after a tap: some browsers ask you first.
let asked = false;
export const protect = () => { if (asked || navigator.userActivation?.hasBeenActive === false) return; asked = true; navigator.storage?.persist?.().catch(() => {}); };
// earlier versions knew one resort and used other names
try { for (const [was, now] of [['tv-ski-guide.skied.v1', 'ski-guide.skied.tignes-valdisere'], ['tv-ski-guide.lang', 'ski-guide.lang']]) { const v = localStorage.getItem(was); if (v != null) { if (localStorage.getItem(now) == null) localStorage.setItem(now, v); localStorage.removeItem(was); } } } catch { /* private mode */ }

let set = new Set(), key = ''; const subs = [];
const DAY = 864e5; // how long "Clear all ticks" can be undone, also after a refresh
export const skied = {
  open(resort) { key = 'skied.' + resort; try { set = new Set(JSON.parse(memory.get(key)) ?? []); } catch { set = new Set(); } },
  has: (id) => set.has(id),
  toggle(id) { set.has(id) ? set.delete(id) : set.add(id); this.save(); },
  addAll(ids) { ids.forEach((i) => set.add(i)); this.save(); },
  remove(ids) { ids.forEach((i) => set.delete(i)); this.save(); },
  clear() { memory.set('cleared.' + key, JSON.stringify({ at: Date.now(), ids: [...set] })); set = new Set(); this.save(); },
  cleared() { try { const c = JSON.parse(memory.get('cleared.' + key)); return Date.now() - c.at < DAY && Array.isArray(c.ids) ? c.ids : []; } catch { return []; } },
  restore() { const ids = this.cleared(); memory.set('cleared.' + key, ''); this.addAll(ids); }, // what was ticked since stays ticked
  save() { memory.set(key, JSON.stringify([...set])); protect(); subs.forEach((f) => f()); },
  onChange(f) { subs.push(f); },
};
