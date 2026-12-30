// Elevation profile charts, drawn as SVG at the element's real width. Drag along one to move through the route.
import { T as TEXT } from './i18n.js';
const C = (g) => `var(--${g})`; // so a change of theme needs no redraw

// legs: [{ grade | null for a lift, len, z: [..] }]. onMove(leg, share) while dragging. Returns place(leg, share), which moves the cursor.
export function drawProfile(svg, legs, onMove) {
  const W = svg.clientWidth || 340, H = 132, L = 48, R = 7, T = 12, B = 20, width = (l) => (l.grade ? l.len : Math.max(180, l.len * 0.35)); // lifts take less room than skiing
  const total = legs.reduce((t, l) => t + width(l), 0), zs = legs.flatMap((l) => l.z), lo = Math.floor((Math.min(...zs) - 20) / 100) * 100, hi = Math.ceil((Math.max(...zs) + 10) / 100) * 100;
  const y = (z) => T + ((hi - z) / (hi - lo)) * (H - T - B), span = hi - lo, step = span > 1200 ? 500 : span > 500 ? 250 : 100, X = []; let out = '', x = L, skied = 0;
  for (let z = Math.ceil(lo / step) * step; z <= hi; z += step) out += `<path d="M${L} ${y(z)}H${W - R}" stroke="var(--rule)" stroke-width="1"/><text x="0" y="${y(z) + 4}">${TEXT.m(z)}</text>`;
  for (const l of legs) {
    const w = (width(l) / total) * (W - L - R), pts = l.z.map((z, k) => `${(x + (k / (l.z.length - 1)) * w).toFixed(1)} ${y(z).toFixed(1)}`); X.push([x, w]);
    if (l.grade) { out += `<path d="M${x} ${H - B}L${pts.join('L')}L${x + w} ${H - B}Z" fill="${C(l.grade)}" fill-opacity=".13" stroke="none"/>${l.grade === 'black' ? `<path d="M${pts.join('L')}" stroke="var(--black-o)" stroke-width="5.5"/>` : ''}<path d="M${pts.join('L')}" stroke="${C(l.grade)}" stroke-width="3"/>`; skied += l.len; }
    else out += `<path d="M${pts.join('L')}" stroke="var(--line)" stroke-width="1.6"/>`; x += w;
  }
  out += `<text x="${W - R}" y="${H - 4}" text-anchor="end">${TEXT.axisKm(skied)}</text>`; if (onMove) out += `<g class="at"><path d="M0 6V${H - B}" stroke="var(--mark)" stroke-width="2"/><circle cy="6" r="6" fill="var(--mark)" stroke="none"/></g>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = out; if (!onMove) return () => {};
  const at = (e) => { const b = svg.getBoundingClientRect(), v = ((e.clientX - b.left) / b.width) * W; let i = X.findIndex(([a, w]) => v < a + w); if (i < 0) i = X.length - 1; onMove(i, Math.max(0, Math.min(1, (v - X[i][0]) / X[i][1]))); };
  svg.onpointerdown = (e) => { svg.setPointerCapture(e.pointerId); at(e); svg.onpointermove = at; }; svg.onpointerup = svg.onpointercancel = () => { svg.onpointermove = null; onMove.end?.(); };
  return (i, share) => svg.querySelector('.at').setAttribute('transform', `translate(${(X[i][0] + X[i][1] * share).toFixed(1)} 0)`);
}
