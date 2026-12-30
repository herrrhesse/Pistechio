// The mountain: MapLibre with our own terrain tiles and OSM piste geometry. No outside services.
import { T } from './i18n.js';
import { aim, heights, LIFTED } from './camera.js';
import { colour as c } from './theme.js';
import { bySteepness } from './journey.js';
const FONT = ['Barlow Semi Condensed'];
const line = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'LineString', coordinates } });
const fc = (features) => ({ type: 'FeatureCollection', features });
export const STEEP = ['#f4b26b', '#ea8330', '#cf5010', '#962f08', '#4c1504']; // under 15 %, 25, 35, 45, and more: the same in every theme
const w = (a, b, c) => ['interpolate', ['exponential', 1.5], ['zoom'], 11, a, 14, b, 17, c];
// Everything the theme colours. Called again when the theme changes.
const sky = () => ({ 'sky-color': c('m-sky'), 'horizon-color': c('m-horizon'), 'fog-color': c('m-fog'), 'fog-ground-blend': 0.75, 'horizon-fog-blend': 0.6, 'sky-horizon-blend': 0.7 });
const ROUND = { 'line-cap': 'round', 'line-join': 'round' }, LIFT = ['==', ['get', 'kind'], 'lift'], STEEPNESS = ['match', ['get', 'k'], 0, STEEP[0], 1, STEEP[1], 2, STEEP[2], 3, STEEP[3], STEEP[4]];
const DIM = { pistes: 0.32, nat: 0.32, steep: 0, casing: 0.3, lifts: 0.3, liftTicks: 0.3, links: 0.25, arrows: 0, pisteNames: 0.5, liftNames: 0.6, free: 0.3 }, FULL = { links: 0.55, casing: 0.8, free: 0.7 }; // when something is chosen the rest steps back
const layers = () => {
  const by = (...names) => ['match', ['get', 'grade'], 'green', c(names[0]), 'blue', c(names[1]), 'red', c(names[2]), c(names[3])];
  const color = by('p-green', 'p-blue', 'p-red', 'p-black'), words = by('green', 'blue', 'red', 'black-text'); // names and thin links have no pale edge, so they are lighter on dark themes
  return [
    { id: 'bg', type: 'background', paint: { 'background-color': c('m-far') } },
    { id: 'snow', type: 'fill', source: 'snow', paint: { 'fill-color': c('m-snow'), 'fill-antialias': false } },
    { id: 'glacier', type: 'fill', source: 'glacier', paint: { 'fill-color': c('m-ice'), 'fill-opacity': 0.75 } },
    { id: 'forest', type: 'fill', source: 'forest', paint: { 'fill-color': c('m-wood'), 'fill-opacity': 0.36 } },
    { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-shadow-color': c('m-shade'), 'hillshade-highlight-color': c('m-lit'), 'hillshade-accent-color': c('m-mid'), 'hillshade-exaggeration': +c('relief'), 'hillshade-illumination-direction': 315 } },
    { id: 'water', type: 'fill', source: 'water', paint: { 'fill-color': c('m-water') } },
    { id: 'road', type: 'line', source: 'road', paint: { 'line-color': c('m-road'), 'line-width': w(1, 2.5, 7) } },
    { id: 'areas', type: 'fill', source: 'areas', paint: { 'fill-color': color, 'fill-opacity': 0.09 } },
    { id: 'links', type: 'line', source: 'links', layout: { 'line-cap': 'round' }, paint: { 'line-color': words, 'line-width': w(0.6, 1.8, 5), 'line-opacity': 0.55 } },
    { id: 'free', type: 'line', source: 'free', minzoom: 12.5, paint: { 'line-color': c('m-off'), 'line-width': w(0.8, 1.6, 3), 'line-dasharray': [2, 3], 'line-opacity': 0.7 } },
    { id: 'casing', type: 'line', source: 'pistes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': c('case'), 'line-width': w(3, 7, 17), 'line-opacity': 0.8 } },
    { id: 'pistes', type: 'line', source: 'pistes', filter: ['!', ['get', 'nat']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w(1.7, 4.2, 11) } },
    { id: 'nat', type: 'line', source: 'pistes', filter: ['get', 'nat'], paint: { 'line-color': color, 'line-width': w(1.7, 4.2, 11), 'line-dasharray': [1.1, 0.8] } },
    { id: 'lifts', type: 'line', source: 'lifts', paint: { 'line-color': c('m-lift'), 'line-width': w(1, 2, 4) } },
    { id: 'liftTicks', type: 'line', source: 'lifts', minzoom: 12, paint: { 'line-color': c('m-lift'), 'line-width': w(3, 7, 12), 'line-dasharray': [0.25, 4] } },
    { id: 'steep', type: 'line', source: 'steep', layout: { 'line-join': 'round', visibility: 'none' }, paint: { 'line-color': STEEPNESS, 'line-width': w(2.2, 5, 12) } },
    // what is chosen: a coloured line with a pale edge, lifts dark, and an orange band around the step you are on
    { id: 'now', type: 'line', source: 'now', layout: ROUND, paint: { 'line-color': c('mark'), 'line-width': w(10, 19, 36) } },
    { id: 'pickEdge', type: 'line', source: 'pick', filter: ['!', LIFT], layout: ROUND, paint: { 'line-color': c('case'), 'line-width': w(6, 12, 25) } },
    { id: 'pickLift', type: 'line', source: 'pick', filter: LIFT, layout: ROUND, paint: { 'line-color': c('m-lift'), 'line-width': w(2, 3.4, 6) } },
    { id: 'pickRun', type: 'line', source: 'pick', filter: ['!', LIFT], layout: ROUND, paint: { 'line-color': ['case', ['has', 'k'], STEEPNESS, color], 'line-width': w(3, 6.5, 15) } },
    { id: 'hit', type: 'line', source: 'pistes', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 24 } },
    { id: 'hitLift', type: 'line', source: 'lifts', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 18 } },
    { id: 'arrows', type: 'symbol', source: 'pistes', minzoom: 13.2, layout: { 'symbol-placement': 'line', 'symbol-spacing': 110, 'icon-image': 'arrow', 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 16, 0.8], 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
    { id: 'pickArrows', type: 'symbol', source: 'pick', filter: ['!', LIFT], minzoom: 12.2, layout: { 'symbol-placement': 'line', 'symbol-spacing': 90, 'icon-image': 'arrow', 'icon-size': ['interpolate', ['linear'], ['zoom'], 12, 0.4, 16, 0.9], 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
    { id: 'pisteNames', type: 'symbol', source: 'pistes', minzoom: 12.4, layout: { 'symbol-placement': 'line', 'symbol-spacing': 420, 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 12, 16, 17], 'text-offset': [0, -0.95], 'text-max-angle': 38 }, paint: { 'text-color': words, 'text-halo-color': c('m-halo'), 'text-halo-width': 2 } },
    { id: 'liftNames', type: 'symbol', source: 'lifts', minzoom: 12.8, filter: ['!', ['get', 'minor']], layout: { 'symbol-placement': 'line-center', 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 11.5, 'text-offset': [0, 0.95] }, paint: { 'text-color': c('m-lift'), 'text-halo-color': c('m-halo'), 'text-halo-width': 1.8 } },
    { id: 'peaks', type: 'symbol', source: 'labels', filter: ['==', ['get', 'kind'], 'peak'], layout: { 'text-field': ['concat', ['get', 'name'], '\n', ['to-string', ['get', 'ele']]], 'text-font': FONT, 'text-size': 12.5, 'symbol-sort-key': ['-', ['get', 'ele']], 'text-padding': 12 }, paint: { 'text-color': c('m-peak'), 'text-halo-color': c('m-halo'), 'text-halo-width': 1.6 } },
    { id: 'places', type: 'symbol', source: 'places', layout: { visibility: 'none', 'icon-image': ['concat', 'p-', ['get', 'kind']], 'icon-size': 0.5, 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 14.2, ['get', 'name']], 'text-font': FONT, 'text-size': 12.5, 'text-anchor': 'top', 'text-offset': [0, 0.9], 'text-optional': true }, paint: { 'text-color': c('m-text'), 'text-halo-color': c('m-halo'), 'text-halo-width': 1.6 } },
    { id: 'villages', type: 'symbol', source: 'labels', filter: ['==', ['get', 'kind'], 'village'], layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 15, 'text-padding': 3, 'symbol-sort-key': 0, 'icon-image': 'sign', 'icon-text-fit': 'both', 'icon-text-fit-padding': [2, 6, 3, 6] }, paint: { 'text-color': c('bg') } }, // like a village sign
  ];
};
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let live = null, turn = 0; // one mountain at a time: the map on screen, and which request it belongs to
export function closeMap() { turn++; live?.remove(); live = null; }
const never = () => new Promise(() => {}); // another resort was chosen meanwhile, so this one has nothing left to do

// home: the resort's folder
export async function createMap(el, home, guide, ctx, on) {
  closeMap(); const mine = turn;
  const tiles = new URL(home + 'data/terrain/', document.baseURI).href, ranges = await (await fetch(tiles + 'ranges.json')).json();
  const { bounds: SKI, bearing, relief } = guide.resort, LAND = ranges.land; // how far the coarsest relief tiles reach
  const ground = heights(guide.resort.ground), around = (l) => l.reduce(([a, b], [x, y]) => [[Math.min(a[0], x), Math.min(a[1], y)], [Math.max(b[0], x), Math.max(b[1], y)]], [[180, 90], [-180, -90]]);
  // What the opening view has to show: the pistes and the lifts among them. A lift that only comes up from a far valley may run off the screen, or the pistes end up tiny.
  const slopes = guide.pistes.flatMap((p) => p.lines.flat()), [A, B] = around(slopes), over = [0, 1].map((k) => (B[k] - A[k]) * 0.1), runs = [...slopes, ...guide.lifts.flatMap((l) => l.line).filter((c) => [0, 1].every((k) => c[k] > A[k] - over[k] && c[k] < B[k] + over[k]))], FRAME = around(runs);
  const inset = (a, b, k) => [a + (b - a) * k, b - (b - a) * k], [w0, e0] = inset(LAND[0], LAND[2], 0.08), [s0, n0] = inset(LAND[1], LAND[3], 0.16), KX = 111319 * Math.cos((((SKI[0][1] + SKI[1][1]) / 2) * Math.PI) / 180);
  // detailed tiles exist only around the resort; elsewhere MapLibre stretches the coarser ones
  maplibregl.addProtocol('relief', async ({ url }, abort) => {
    const [z, x, y] = url.split('://')[1].split('/').map(Number), r = ranges[z];
    if (!r || x < r[0] || y < r[1] || x > r[2] || y > r[3]) throw new Error('outside');
    const res = await fetch(`${tiles}${z}/${x}/${y}.webp`, { signal: abort.signal }); if (!res.ok) throw new Error(`terrain ${res.status}`);
    return { data: await res.arrayBuffer() };
  });
  await Promise.race([document.fonts?.load('600 16px "Barlow Semi Condensed"'), new Promise((ok) => setTimeout(ok, 1500))]);
  if (mine !== turn) return never();
  const poly = (list) => fc(list.map((c) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: c } })));
  const pistes = fc(guide.pistes.flatMap((p) => p.lines.map((l) => line(l, { id: p.id, name: p.name, grade: p.grade, nat: !!p.ungroomed, off: p.official }))));
  const places = () => fc(ctx.places.map((l) => ({ type: 'Feature', properties: { kind: l.kind, name: T.place[l.name] ?? l.name, z: l.z }, geometry: { type: 'Point', coordinates: l.p } })));
  const map = new maplibregl.Map({
    container: el, center: [(SKI[0][0] + SKI[1][0]) / 2, (SKI[0][1] + SKI[1][1]) / 2], zoom: 11.5, pitch: on.tilted ? 58 : 0, bearing: on.tilted ? bearing : 0, maxBounds: [[w0, s0], [e0, n0]], minZoom: 9.6, maxZoom: 17, maxPitch: 75, attributionControl: false, fadeDuration: calm ? 0 : 200,
    localIdeographFontFamily: false,
    style: {
      version: 8, transition: { duration: 0, delay: 0 }, // with 3D terrain a colour that fades in stops at its first frame
      sources: {
        dem: { type: 'raster-dem', tiles: ['relief://{z}/{x}/{y}'], tileSize: 512, minzoom: 9, maxzoom: 13, encoding: 'terrarium', bounds: LAND },
        shade: { type: 'raster-dem', tiles: ['relief://{z}/{x}/{y}'], tileSize: 512, minzoom: 9, maxzoom: 13, encoding: 'terrarium', bounds: LAND },
        snow: { type: 'geojson', data: poly([[[[LAND[0], LAND[1]], [LAND[2], LAND[1]], [LAND[2], LAND[3]], [LAND[0], LAND[3]], [LAND[0], LAND[1]]]]]) },
        glacier: { type: 'geojson', data: poly(ctx.glacier) }, forest: { type: 'geojson', data: poly(ctx.forest) }, water: { type: 'geojson', data: poly(ctx.water) },
        road: { type: 'geojson', data: fc(ctx.road.map((l) => line(l))) },
        areas: { type: 'geojson', data: fc(guide.areas.map((a) => ({ type: 'Feature', properties: { grade: a.grade }, geometry: { type: 'Polygon', coordinates: [a.ring] } }))) },
        links: { type: 'geojson', data: fc(guide.links.map((l) => line(l.line, { grade: l.grade }))) },
        free: { type: 'geojson', data: fc(guide.freeride.flatMap((f) => f.lines.map((l) => line(l, { name: f.name ?? '' })))) },
        pistes: { type: 'geojson', data: pistes },
        lifts: { type: 'geojson', data: fc(guide.lifts.map((l) => line(l.line, { id: l.id, name: l.name.toUpperCase(), minor: /carpet|Rope/.test(l.kind) }))) },
        pick: { type: 'geojson', data: fc([]) }, now: { type: 'geojson', data: fc([]) },
        steep: { type: 'geojson', data: fc(guide.pistes.flatMap((p) => p.lines.flatMap((l, i) => bySteepness(l, p.steep[i], KX).map(([k, part]) => line(part, { k, grade: p.grade }))))) },
        labels: { type: 'geojson', data: fc(ctx.labels.map((l) => ({ type: 'Feature', properties: { kind: l.kind, name: l.name, ele: l.ele ?? 0 }, geometry: { type: 'Point', coordinates: l.p } }))) },
        places: { type: 'geojson', data: places() },
      },
      sky: sky(), layers: layers(),
    },
  });
  live = map; let credit, bubble;
  const credits = () => {
    if (credit) map.removeControl(credit);
    map.addControl((credit = new maplibregl.AttributionControl({ compact: true, customAttribution: `© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · ${T.relief} © ${relief === 'ign' ? 'IGN, ' : ''}Mapzen` })));
    const b = el.querySelector('.maplibregl-ctrl-attrib-button'); b?.setAttribute('aria-label', T.credits); b?.setAttribute('title', T.credits); map.getCanvas().setAttribute('aria-label', T.mapArea);
    el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  };
  credits();
  map.touchZoomRotate.enableRotation();
  const paintIcons = icons(map);
  map.on('error', (e) => { if (e.error?.message !== 'outside') console.error(e.error); });
  await new Promise((ok) => map.once('load', ok));

  credits(); // the library opens the credits on load; start with them folded
  const padding = () => on.padding();
  const look = (points, pad, tilts, max) => aim(points, { width: el.clientWidth, height: el.clientHeight, pad, bearing, ground, land: LAND, max }, tilts);
  const extra = (p, x, y) => ({ top: p.top + y, bottom: p.bottom + y, left: p.left + x, right: p.right + x });
  // Seen from straight above, north up. Not the library's fitBounds: that adds the padding of the view before, so on a phone nothing fits and it does not move at all.
  const flat = ([a, b], p, max = 17) => { const at = maplibregl.MercatorCoordinate.fromLngLat, q = at(a), o = at(b), wide = Math.max(40, el.clientWidth - p.left - p.right), high = Math.max(40, el.clientHeight - p.top - p.bottom); return { center: new maplibregl.MercatorCoordinate((q.x + o.x) / 2, (q.y + o.y) / 2).toLngLat(), zoom: Math.min(max, Math.log2(Math.min(wide / Math.max(1e-9, o.x - q.x), high / Math.max(1e-9, q.y - o.y)) / 512)), pitch: 0, bearing: 0, padding: p }; };
  let threeD = false, marker = null, tween = 0, shown = 'black,blue,green,red', sloped = false, chosen = [];
  const dimmed = () => { for (const l in DIM) { const kind = map.getLayer(l).type, v = chosen.length ? DIM[l] : FULL[l] ?? 1; for (const k of kind === 'symbol' ? ['text-opacity', 'icon-opacity'] : ['line-opacity']) map.setPaintProperty(l, k, v); } };
  const api = {
    map, frame: FRAME,
    async start(yes = true) { // terrain must be in before the camera moves, or it aims at sea level
      api.set3D(yes); if (!yes) api.overview(0);
      await new Promise((ok) => { map.once('idle', ok); setTimeout(ok, 6000); });
      if (mine !== turn) return never(); api.overview(0);
    },
    set3D(yes) {
      threeD = yes; for (const by of [map.touchPitch, map.dragRotate]) by[yes ? 'enable' : 'disable'](); // flat stays flat
      map.setTerrain(yes ? { source: 'dem', exaggeration: LIFTED } : null);
    },
    overview(ms = calm ? 0 : 900) {
      const p = padding(); if (!threeD) return move(flat(FRAME, p), ms);
      move({ ...look(runs, extra(p, 6, 6), [58, 52, 46, 40, 34], 14), padding: p }, ms);
    },
    fit(lines) {
      const b = new maplibregl.LngLatBounds(); lines.flat().forEach((c) => b.extend(c));
      const p = padding(), dur = calm ? 0 : 900;
      if (!threeD) return move(flat(b.toArray(), p, 15), dur);
      const w = el.clientWidth - p.left - p.right, h = el.clientHeight - p.top - p.bottom;
      move({ ...look(lines.flat(), extra(p, w * 0.07, h * 0.1), [52, 46, 40, 34]), padding: p }, dur);
    },
    pick(items) { // [{ line, grade | lift, steep }]: these stand out, the rest steps back
      chosen = items; const f = items.flatMap((i) => (i.lift ? [line(i.line, { kind: 'lift' })] : sloped && i.steep ? bySteepness(i.line, i.steep, KX).map(([k, part]) => line(part, { grade: i.grade, k })) : [line(i.line, { grade: i.grade ?? 'blue' })]));
      map.getSource('pick').setData(fc(f)); dimmed();
    },
    now(steps) { map.getSource('now').setData(fc(steps.map((s) => line(s.line)))); },
    slope(yes) { sloped = yes; map.setLayoutProperty('steep', 'visibility', yes ? 'visible' : 'none'); api.pick(chosen); },
    grades(set) {
      const key = [...set].sort().join(); if (key === shown) return; shown = key; // re-filtering rebuilds tap targets, so only when needed
      const f = ['in', ['get', 'grade'], ['literal', [...set]]];
      map.setFilter('pistes', ['all', ['!', ['get', 'nat']], f]); map.setFilter('nat', ['all', ['get', 'nat'], f]);
      for (const l of ['casing', 'hit', 'arrows', 'pisteNames', 'links', 'areas', 'steep']) map.setFilter(l, f);
    },
    repaint() { // after a change of theme: colours only, so the view, the filters and the highlight stay
      for (const l of layers()) for (const [k, v] of Object.entries(l.paint ?? {})) if (/color|exaggeration/.test(k)) map.setPaintProperty(l.id, k, v);
      map.setSky(sky()); paintIcons();
    },
    relabel() { bubble?.remove(); credits(); map.getSource('places').setData(places()); }, // after a language switch
    places(yes) { map.setLayoutProperty('places', 'visibility', yes ? 'visible' : 'none'); },
    rider(p) { // the dot that travels along a route
      if (!p) { marker?.remove(); marker = null; return; } if (!marker) { const el = quiet('rider'); marker = new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map); } else marker.setLngLat(p);
    },
    approach(p) { move({ center: p, zoom: Math.max(13.4, Math.min(14.2, map.getZoom())), pitch: threeD ? 60 : 0, padding: padding() }, 850); },
    follow(p, bearing) { map.jumpTo({ center: p, bearing: threeD ? bearing : 0 }); },
    centre(p) { move({ center: p, zoom: Math.max(13.8, map.getZoom()), padding: padding() }, calm ? 0 : 600); },
    me(p, head = null, acc = 0) { // your own position, with a pointer when you are moving
      if (!p) { api.pin?.remove(); api.pin = null; return; }
      if (!api.pin) { const el = quiet('me'); el.append(document.createElement('i')); api.pin = new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map); }
      api.pin.setLngLat(p); const el = api.pin.getElement(), i = el.firstChild; i.hidden = head == null; if (head != null) i.style.transform = `rotate(${head - map.getBearing()}deg)`; el.classList.toggle('rough', acc > 60);
    },
    bearing: () => map.getBearing(),
    inside: ([x, y]) => x > SKI[0][0] - 0.05 && x < SKI[1][0] + 0.05 && y > SKI[0][1] - 0.03 && y < SKI[1][1] + 0.03,
  };
  const quiet = (name) => { const el = document.createElement('div'); el.className = name; el.setAttribute('aria-hidden', true); el.setAttribute('aria-label', ''); return el; }; // the text beside the map already says where it is
  // MapLibre's own easing drifts when terrain is on (it re-solves the zoom at the end), so tween with jumps
  function move(to, ms) {
    const id = ++tween; if (!ms) return map.jumpTo(to);
    const c = map.getCenter(), from = { x: c.lng, y: c.lat, zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), pad: map.getPadding() };
    const end = { zoom: from.zoom, pitch: from.pitch, bearing: from.bearing, padding: from.pad, ...to }, ec = to.center ? maplibregl.LngLat.convert(to.center) : c;
    const turn = ((end.bearing - from.bearing + 540) % 360) - 180; let t0;
    requestAnimationFrame(function step(t) {
      if (id !== tween) return; t0 ??= t; const u = Math.min(1, (t - t0) / ms), k = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, mix = (a, b) => a + (b - a) * k;
      map.jumpTo({ center: [mix(from.x, ec.lng), mix(from.y, ec.lat)], zoom: mix(from.zoom, end.zoom), pitch: mix(from.pitch, end.pitch), bearing: from.bearing + turn * k, padding: Object.fromEntries(['top', 'bottom', 'left', 'right'].map((s) => [s, mix(from.pad[s] ?? 0, end.padding[s] ?? 0)])) });
      if (u < 1) requestAnimationFrame(step);
    });
  }
  for (const e of ['pointerdown', 'wheel']) map.getCanvasContainer().addEventListener(e, () => tween++, { passive: true });
  map.on('render', () => { for (const m of [marker, api.pin]) m?.setLngLat(m.getLngLat()); }); // the ground under a marker is only known once its relief has loaded
  for (const e of ['dragstart', 'wheel']) map.on(e, (ev) => { if (ev.originalEvent) on.moved(); });

  const popup = (at, title, text) => { const n = document.createElement('div'), b = document.createElement('b'); b.textContent = title; n.append(b, text); bubble = new maplibregl.Popup({ closeButton: false, maxWidth: '260px' }).setLngLat(at).setDOMContent(n).addTo(map); };
  const pick = (layer, q) => map.queryRenderedFeatures(q, { layers: [layer] })[0] ?? map.queryRenderedFeatures([[q.x - 9, q.y - 9], [q.x + 9, q.y + 9]], { layers: [layer] })[0];
  map.on('click', (e) => {
    const box = [[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]];
    const place = map.getLayoutProperty('places', 'visibility') !== 'none' && map.queryRenderedFeatures(box, { layers: ['places'] })[0];
    if (place) return popup(place.geometry.coordinates, place.properties.name, T.m(place.properties.z));
    const p = pick('hit', e.point); if (p) return on.piste(p.properties.id);
    const l = pick('hitLift', e.point); if (!l) return;
    const lift = guide.lifts.find((q) => q.id === l.properties.id);
    popup(e.lngLat, lift.name, on.lift(lift));
  });
  for (const l of ['hit', 'hitLift', 'places']) { map.on('mouseenter', l, () => (map.getCanvas().style.cursor = 'pointer')); map.on('mouseleave', l, () => (map.getCanvas().style.cursor = '')); }
  return api;
}

function icons(map) {
  const make = (n, draw) => { const e = document.createElement('canvas'); e.width = e.height = n; const g = e.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g); return g.getImageData(0, 0, n, n); };
  const glyph = { food: 'M17 10v28M11 10v8a6 6 0 0 0 12 0v-8M34 38V26m0 0c-4 0-6-4-6-9s3-9 6-9z', wc: 'M10 16l5 18 5-14 5 14 5-18M38 20a5 5 0 1 0 0 12', view: 'M6 24q18-20 36 0q-18 20-36 0zM24 19a5 5 0 1 0 .1 0', picnic: 'M12 16h24M6 26h36M16 16l-6 22M32 16l6 22' };
  const draw = () => ({
    sign: make(24, (g) => { g.fillStyle = c('ink'); g.beginPath(); g.roundRect ? g.roundRect(0, 0, 24, 24, 7) : g.rect(0, 0, 24, 24); g.fill(); }),
    arrow: make(28, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(9, 6); g.lineTo(18, 14); g.lineTo(9, 22); g.stroke(); }),
    ...Object.fromEntries(Object.entries(glyph).map(([k, d]) => ['p-' + k, make(48, (g) => { g.fillStyle = c('m-text'); g.beginPath(); g.roundRect ? g.roundRect(1, 1, 46, 46, 12) : g.rect(1, 1, 46, 46); g.fill(); g.strokeStyle = c('m-halo'); g.lineWidth = 3.4; g.stroke(new Path2D(d)); })])),
  });
  let all = draw(); map.on('styleimagemissing', (e) => { if (all[e.id] && !map.hasImage(e.id)) map.addImage(e.id, all[e.id], e.id === 'sign' ? { pixelRatio: 2, stretchX: [[8, 16]], stretchY: [[8, 16]], content: [2, 2, 22, 22] } : {}); });
  return () => { all = draw(); for (const k in all) if (map.hasImage(k)) map.updateImage(k, all[k]); };
}
