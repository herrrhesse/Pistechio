// Every word of the interface, in English and Chinese. `T` is the current language; views read it when they draw.
// Piste, lift and village names are never translated: they are what the signs, the paper map and ski patrol use.
// Nothing here may be true of one resort only. A resort's own wording comes with its data (`text`, `advice`, `credits`
// in resorts/<id>/resort.mjs, translations in <lang>.mjs). Entries that are functions of `r` get the resort's settings.
import { memory } from './store.js';

const km = (m) => (m / 1000).toFixed(1), ten = (m) => Math.round(m / 10) * 10, num = (n) => n.toLocaleString('en-GB');
const RELIEF = { ign: 'IGN RGE ALTI, AWS Terrain Tiles (Mapzen)', aws: 'AWS Terrain Tiles (Mapzen)' };
const RELIEF_SHORT = { ign: ['IGN', 'Mapzen'], aws: ['Mapzen'] };
const MONTHS = 'January February March April May June July August September October November December'.split(' '), date = { en: (d) => `${+d.slice(8)} ${MONTHS[d.slice(5, 7) - 1]} ${d.slice(0, 4)}`, zh: (d) => `${d.slice(0, 4)} 年 ${+d.slice(5, 7)} 月 ${+d.slice(8)} 日` };
const link = (u, t) => `<a href="${u}" rel="noopener">${t}</a>`;

export const TEXT = {
  en: {
    // page furniture (index.html, data-t and data-label)
    title: (r) => (r.name ? `${r.name} · Pistechio` : 'Pistechio'), other: '中文', otherLabel: '切换到中文',
    mapArea: 'Map', guideArea: 'Guide', viewGroup: 'Map view', flat: 'Flat', paper: 'Paper', paperArea: (r) => `Official piste map ${r.season ?? ''}`.trim(),
    paperNote: (r) => `Official map ${r.season ? r.season + ' ' : ''}© ${r.map?.credit ?? r.name}`, paperPdf: 'Resort PDF',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', home: 'Show the whole ski area', locate: 'Show my position', locateOff: 'Stop showing my position', locateBack: 'Back to my position', food: 'Show restaurants, toilets and viewpoints',
    grip: 'Expand or collapse the guide', routes: 'Routes', best: 'Must-ski', pistes: 'Pistes', info: 'Good to know', credits: 'Map credits', themes: 'Colour theme', themesNote: 'Piste colours keep their meaning in every theme, to match the signs.', tagline: 'Piste maps and guided ski routes', areas: 'Choose a ski area', allMaps: 'All maps', brand: 'Pistechio, all maps', areaLead: (p, l, a, b) => `${p} pistes and ${l} lifts between ${num(a)} and ${num(b)}\u00a0m.`, save: (mb) => `Download for offline${mb ? ` (${mb} MB)` : ''}`, saving: (p) => `Downloading… ${p}%`, saveDone: 'Available offline', remove: 'Remove', removeLabel: (name) => `Remove the download of ${name}`, removeAsk: (name, mb) => `Remove ${name} (${mb}\u00a0MB) from this device? Your ticks stay.`, removeOffline: 'You have no connection now, so you could not open it until you do.', removeYes: 'Remove', removeNo: 'Keep', removed: 'Removed from this device.', saveMore: (mb) => `Download incomplete${mb ? ` (${mb}\u00a0MB)` : ''}. Continue`, saveNo: 'Needs a connection. Maps can’t be downloaded from this page.', saveHttp: 'Can’t be downloaded from this address. Offline use needs https, or localhost on the computer that runs it.', saveApple: 'First add this page to the Home Screen, then open it there and download. Safari can clear downloaded maps after a week.', savedToast: 'This map is now available offline.', areaNow: 'Last opened', areaFacts: (p, l) => [`${p} pistes`, `${l} lifts`], areaHeights: (a, b) => `${num(a)} to ${num(b)} m`,
    loading: 'Loading the mountain…', noWebgl: 'The map needs WebGL, which this browser has turned off. The guide still works.', noData: 'The guide could not load its data. Check your connection and reload.',
    // units
    m: (n) => `${num(n)} m`, climb: (a, b) => `${num(a)} → ${num(b)} m`, len: (m) => (m > 950 ? `${km(m)} km` : `${ten(m)} m`), km: (m) => `${km(m)} km`,
    // grades
    grade: { green: 'Green', blue: 'Blue', red: 'Red', black: 'Black' }, dot: { green: 'green', blue: 'blue', red: 'red', black: 'black' },
    level: { green: 'Easy (green)', blue: 'Moderate (blue)', red: 'Difficult (red)', black: 'Very difficult (black)' },
    // routes
    from: (p) => `From ${p}`, fromAny: 'Anywhere', fromLabel: 'Where you start', startWith: 'Start with these', easier: 'Greens and blues', reds: 'Reds', blacks: 'Blacks', allRoutes: 'All routes',
    big: (min) => (min < 60 ? [min, 'min'] : [`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, 'hours']), down: (n) => `${num(n)} m down`, liftCount: (n) => `${n} ${n === 1 ? 'lift' : 'lifts'}`, runCount: (n) => `${n} ${n === 1 ? 'run' : 'runs'}`, doneBy: (t) => `done by about ${t}`, tooLong: 'too long for one day',
    onSkis: 'km on skis', mDown: 'm down', lifts: 'lifts', moving: (min) => (min < 60 ? 'minutes moving' : 'hours moving'), routeProfile: (t) => `Elevation profile of ${t}. Drag to move along the route.`,
    play: 'Play route', pause: 'Pause', speed: (n) => `Speed ${n}×`, markAll: 'Mark all skied', unmarkAll: 'Unmark all', marked: (n) => `${n} pistes marked as skied`,
    setOff: 'Set off at', timesNote: 'Times count 4 minutes to queue and board each lift, 15% for short breaks and, on a long day, 45 minutes for lunch. Tap a step to see it on the map.', lunch: 'Lunch, 45 minutes', closedAt: (t) => `closed ${t}`, lastRide: (t) => `last ${t}`, late: (name, t) => `At this pace you miss the last ride on ${name} at ${t}. Set off earlier, or leave something out.`,
    take: (n, kind, down) => (down ? `Ride ${n} back down` : `Take ${n}`), ski: (n, len) => `Ski ${n}${len ? `, ${len}` : ''}`, upTo: (z, last) => `Up to ${num(z)} m${last ? `, last ride ${last}` : ''}. `, downTo: (z) => `Down to ${num(z)} m. `, runNote: (g, drop) => `${g ? g + ', ' : ''}${num(drop)} m down. `, next: (t) => `Next: ${t[0].toLowerCase()}${t.slice(1)}`, atEnd: 'End of the route', back: 'Previous step', forward: 'Next step', stepBar: 'Steps of this route',
    shortLink: 'Short link', comma: ', ', mapLoading: 'The map is still loading',
    // must-ski
    mustTitle: (n) => `The ${n} best descents`, mustNote: (last) => `In order of recommendation${last ? ', blacks last' : ''}.`, whenTo: 'When: ', source: 'Source: ', total: (t) => `${t} in all`, steep100: (n) => `steepest 100 m ${n}%`, onMap: 'Show on map',
    // slope colours
    slope: 'Slope', slopeLabel: 'Colour the pistes by how steep they are', slopeKey: ['<15%', '15–25', '25–35', '35–45', '>45%'],
    // pistes
    search: (n) => `Search ${n} pistes`, searchLabel: 'Search pistes', showGrades: 'Show grades', skiedOne: (n) => `Skied ${n}`,
    notOnMap: 'Not named on the resort map', notOnMapNote: 'These come from OpenStreetMap. Some are local names for links and practice areas.', noMatch: 'No piste matches. Try another spelling or turn a colour back on.',
    allPistes: 'All pistes', pisteLead: (...parts) => parts.filter(Boolean).join(', ') + '.', long: (m) => (m > 950 ? [km(m), 'km long'] : [ten(m), 'm long']), drop: 'm drop', average: 'average', steepest: 'steepest 100 m',
    allSectors: 'All areas', sectorLabel: 'Area', sortLabel: 'Sort', sorts: { area: 'By area', len: 'Longest first', max: 'Steepest first', top: 'Highest first', name: 'By name', todo: 'Not skied first' }, max: (n) => `max ${n}%`, filterNote: 'The colour buttons on the map also filter this list.',
    pisteProfile: (a, b) => `Elevation profile, ${a} to ${b} m`, bestTime: (b) => `Best time: ${b}`, ungroomed: 'Not groomed: expect moguls, crust or powder.',
    face: { N: 'Faces north.', NE: 'Faces north-east.', E: 'Faces east.', SE: 'Faces south-east.', S: 'Faces south.', SW: 'Faces south-west.', W: 'Faces west.', NW: 'Faces north-west.' },
    sun: { // for the northern hemisphere; js/app.js swaps north and south below the equator
      N: 'Shaded, so the snow stays cold and firm.', NE: 'Early sun, then shade. Snow keeps well.', E: 'Morning sun.', SE: 'Morning sun. Can soften by midday in spring.',
      S: 'Full sun. Firm early, soft later.', SW: 'Afternoon sun. Often hard first thing.', W: 'Afternoon sun. Often hard first thing.', NW: 'Mostly shaded, with late sun.',
    },
    inferred: 'The name is on the resort map but not in OpenStreetMap, so its exact line here is our best reading.', unofficial: (r) => `This name is not on the ${r.season ? r.season + ' ' : ''}resort map. The colour comes from OpenStreetMap.`,
    skied: 'Skied', markSkied: 'Mark as skied', onRoutes: 'On these routes', offRoutes: 'Not on a recommended route', axisKm: (m) => `${km(m).replace(/\.0$/, '')} km skied`,
    // ski it all
    progress: (n, all) => `${n} of ${all} pistes skied`, plan: (n) => `${['One day', 'Two days', 'Three days', 'Four days', 'Five days', 'Six days', 'Seven days', 'Eight days', 'Nine days', 'Ten days'][n - 1] ?? n + ' days'}, every groomed run`,
    planNote: (n, wide) => `${wide ? 'Each block is as wide as the pistes that day adds' : 'Each block is one day'}. Together they cover all ${n} groomed pistes, and a block fills up as you tick them off.`, hardNote: 'For strong skiers: every day includes reds and blacks.',
    dayWord: 'Day', done: (n) => `${n} skied`, startAt: (name, kind) => `Start at the ${name} ${kind.toLowerCase()}`, dayLead: (runs) => `Skis all ${runs} groomed pistes of this part of the area, in an order that keeps lift rides to a minimum.`,
    coverage: (m, named, missing) => `The resort counts ${m.official.total} pistes. ${named} have a name on its map that we could place${m.mapped.red === m.official.red && m.mapped.black === m.official.black ? `, including all ${m.official.red} reds and ${m.official.black} blacks` : ''}. ${missing.length ? `${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${missing.length > 1 ? 'are' : 'is'} named on the paper map but ${missing.length > 1 ? 'have' : 'has'} no mapped line yet. ` : ''}${m.official.rest?.en ?? 'The rest have no name on it.'} Short links between pistes are drawn as thin lines.`,
    coverageNamed: (n) => `The ${n} runs listed here have the names and colours of the resort’s own map. Their lines come from OpenStreetMap, which can lag behind it, so take that map along too.`,
    coverageOsm: 'The pistes come from OpenStreetMap. It can miss runs or lag behind the resort’s own map, so take that map along too.', unlinked: 'Not in the plan', unlinkedNote: 'These have no clear lift access in the map data. You may need to walk or traverse to reach them.',
    day: (n, t) => `Day ${n}${t ? ': ' + t : ''}`, dayTitle: (t) => t,
    extras: 'Ungroomed extras', extrasNote: 'Runs in the same area that are not groomed, for when they are open and the snow is good.',
    // the picture of what you have skied, and starting again
    makePicture: 'Make a picture', clearAll: 'Clear all ticks', clearAsk: (n) => (n === 1 ? 'Clear your one tick?' : `Clear all ${n} ticks?`), clearYes: 'Clear them', clearNo: 'Keep them', cleared: (n) => `${n} ${n === 1 ? 'tick' : 'ticks'} cleared.`, undo: 'Undo',
    pictureOf: 'Your picture', pictureNone: 'The picture shows the pistes you have skied. Tick a few in the list first.', pictureTick: 'Go to the list', pictureAlt: (n, resort) => `Picture for sharing: ${n} skied ${n === 1 ? 'piste' : 'pistes'} in ${resort}`,
    savePicture: 'Save picture', savePhotos: 'Save to Photos', saveHow: { file: (w, h) => `Saved as a JPEG, ${w} × ${h} pixels.`, sheet: () => 'Opens the share sheet. Choose “Save Image” to put it in Photos.', hold: () => 'Press and hold the picture, then choose “Save to Photos”.' },
    pictureHold: 'Press and hold the picture, then choose “Save to Photos”.', pictureSaved: 'The picture is in your downloads.', pictureFailed: 'The picture could not be made. Try again.',
    frames: 'Frame', frame: { nut: 'Goggles', pass: 'Lift pass', topo: 'Topo map', poster: 'Poster', lines: 'Lines' }, colours: 'Colours', look: { pistachio: 'Pistachio', snow: 'Snow', sunset: 'Sunset', night: 'Night', patrol: 'Patrol', glacier: 'Glacier', black: 'Black', paper: 'Paper', blueprint: 'Blueprint', slate: 'Slate', bluebird: 'Bluebird', dawn: 'Dawn', dusk: 'Dusk', alpine: 'Alpine', ink: 'Ink', orange: 'Orange', blue: 'Blue' },
    shape: 'Shape', shapes: { post: 'Portrait 4:5', square: 'Square 1:1', story: 'Tall 9:16' }, words: 'Text', titleField: 'Title', lineField: 'Your line, such as a date or names', onIt: 'On the picture', shown: { pistes: 'Pistes skied', km: 'Kilometres', down: 'Metres down', colours: 'By colour', rest: 'Other pistes', names: 'Piste names' }, areaShown: 'Area', areaAll: 'Whole resort', areaMine: 'Around my pistes', today: date.en,
    onPicture: { pistes: (n, all) => [num(n), all ? `of ${num(all)} pistes` : n === 1 ? 'piste' : 'pistes'], km: (m) => [m < 9950 ? km(m) : num(Math.round(m / 1000)), 'km of pistes'], down: (m) => [num(ten(m)), 'm down'], grade: { green: 'green', blue: 'blue', red: 'red', black: 'black' }, credit: (relief) => ['© OpenStreetMap', ...(relief ? RELIEF_SHORT[relief] : [])].join(', ') },
    // safety
    patrol: 'Ski patrol', patrolNote: 'Give the piste name and the number on the nearest marker pole.', emergency: (r) => (r.emergency === '112' ? 'European emergency' : 'Emergency'), before: 'Before you set off', lastLifts: 'Last lifts home', lastNote: (d) => `From the resort’s status page on ${date.en(d)}. Hours change and lifts can close early, so leave at least 30 minutes to spare.`, openNow: 'See what is open now', lastTo: (to, lifts) => `${to ? `To ${to}: ` : ''}${lifts}`, counted: 'What is counted',
    beforeTips: (r, offPiste) => [
      `This guide does not know what is open today. Check lifts, pistes and grooming on the resort’s app or website${r.links.length ? `: ${r.links.map(([t, u]) => link(u, t)).join(', ')}` : ''}.`,
      ...(r.advice.en ?? ['Look up the last lift home each morning. Runs down to the valley are busiest and hardest at closing time.']),
      ...(offPiste ? ['Orange dotted lines are off-piste itineraries. They are not marked, secured or patrolled. Go only with a transceiver, shovel, probe and someone who knows the terrain, ideally a guide.'] : []),
    ],
    avalanche: 'Avalanche risk scale', risk: ['Low', 'Moderate', 'Considerable. Most fatal accidents happen here', 'High', 'Very high'], reading: 'Reading the map',
    looking: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' }, dashed: 'Dashed lines are runs that are not groomed.',
    using: 'Using your position',
    usingTips: ['Tap the target button on the map: the purple dot is you. With a route open, the steps move on as you ski, and you can still change them by hand.', 'It pauses when the screen locks and carries on when you come back.', 'Expect to be 5 to 20 m off, and more in tunnels and forest. At junctions, follow the signs on the mountain.', 'Your position stays on this device.'],
    readingTips: (r, dir) => [
      `The map opens flat, with north at the top. In 3D you look ${T.looking[dir]}${r.map?.sameWay ? ', the same way round as the printed piste map' : ''}: tilt with two fingers, or right-drag with a mouse.`,
      `${T.dashed} Thin lines are unnamed links. Dark lines with ticks are lifts.`,
      'The Slope button colours every piste by how steep it really is. That tells you more than its official colour.',
      ...(r.map?.lines ? ['The Paper view works like the other two: tap a piste or a lift, filter by colour, or follow a route on it. It is a drawing, so your position on it is approximate.'] : []),
      'On a phone, use your browser’s “Add to Home Screen”. After one full visit, the guide is also available offline.',
    ],
    sources: 'Where the data comes from', contact: 'Contact us', contactNote: 'Found a mistake, or missing something? Tell us which ski area and which piste. On GitHub, open an issue.', email: 'Email',
    sourceNotes: (r, date) => [
      ...(r.listed ? [`Names and colours: official piste map${r.season ? `, winter ${r.season}` : ''}, © ${r.map?.credit ?? r.name}.${r.patrol.length ? ' Rescue numbers: published by the resort.' : ''}`] : []),
      `${r.listed ? 'Lines' : 'Names, colours, lines'}, lifts and restaurants: © OpenStreetMap contributors, ODbL, as of ${date}. Relief: ${RELIEF[r.relief]}. Lengths, gradients and slope directions are calculated from those two, so treat them as close estimates.`,
      `${r.credits.en ? r.credits.en + ' ' : ''}This is an independent guide, not a resort product.`,
    ],
    // map
    lift: { 'Cable car': 'Cable car', Chairlift: 'Chairlift', 'Drag lift': 'Drag lift', Funicular: 'Funicular', Gondola: 'Gondola', 'Magic carpet': 'Magic carpet', 'Rope tow': 'Rope tow' },
    liftFacts: (kind, a, b, min, seats) => `${kind}, ${a} to ${b} m, about ${min} min${seats ? `, ${seats} seats` : ''}`, place: {}, relief: 'relief',
    noGeo: 'Your position needs a secure (https) page and a browser that can share it.', noPosition: 'No position yet. Check that location is switched on, and wait a moment in the open.', noPermission: 'Location is blocked for this page. Allow it in the site settings beside the address bar, and in your phone’s location settings, then tap again.', noFrame: 'Location can’t work here: the site that shows this page does not let it ask. Open Pistechio at its own web address to use it.', locating: 'Looking for your position…',
    farAway: (km) => `You are about ${num(km)} km from this ski area. Your position appears here once you arrive.`, onLift: 'on the lift', offPiste: 'Off the pistes', nearestRun: (n, d) => `nearest: ${n}, ${d}`, altitude: (z) => `about ${num(z)} m`, speedNow: (v) => `${v} km/h`, accuracy: (a) => `±${a} m`, nextIn: (d) => `next step in ${d}`, offRoute: (d) => `${d} from the route`,
  },
  zh: {
    title: (r) => (r.name ? `${r.name} · Pistechio` : 'Pistechio'), other: 'EN', otherLabel: 'Switch to English',
    mapArea: '地图', guideArea: '指南', viewGroup: '地图视图', flat: '平面', paper: '纸质', paperArea: (r) => `${r.season ? r.season + ' 雪季' : ''}官方雪道图`,
    paperNote: (r) => `${r.season ? r.season + ' 雪季' : ''}官方雪道图 © ${r.map?.credit ?? r.name}`, paperPdf: '雪场 PDF',
    zoomIn: '放大', zoomOut: '缩小', home: '显示整个雪场', locate: '显示我的位置', locateOff: '关闭定位', locateBack: '回到我的位置', food: '显示餐厅、厕所和观景点',
    grip: '展开或收起指南', routes: '路线', best: '必滑', pistes: '雪道', info: '须知', credits: '地图来源', themes: '配色主题', themesNote: '在所有主题中，雪道颜色的含义都不变，与雪场标识一致。', tagline: '雪道地图与导滑路线', areas: '选择滑雪场', allMaps: '全部地图', brand: 'Pistechio，全部地图', areaLead: (p, l, a, b) => `${p} 条雪道，${l} 条缆车，海拔 ${num(a)} 至 ${num(b)}\u00a0米。`, save: (mb) => `下载离线地图${mb ? `（${mb} MB）` : ''}`, saving: (p) => `正在下载… ${p}%`, saveDone: '可离线使用', remove: '删除', removeLabel: (name) => `删除已下载的 ${name}`, removeAsk: (name, mb) => `从这台设备上删除 ${name}（${mb}\u00a0MB）？已滑记录会保留。`, removeOffline: '现在没有网络，删除后要等有网络才能再打开。', removeYes: '删除', removeNo: '保留', removed: '已从这台设备上删除。', saveMore: (mb) => `下载未完成${mb ? `（${mb}\u00a0MB）` : ''}，继续`, saveNo: '需要联网。在此页面无法下载离线地图。', saveHttp: '从这个地址无法下载。离线使用需要 https 网址，或在运行它的电脑上用 localhost 打开。', saveApple: '请先将此页面添加到主屏幕，再从主屏幕打开并下载。Safari 可能会在一周后清除已下载的地图。', savedToast: '这张地图现在可以离线使用了。', areaNow: '上次打开', areaFacts: (p, l) => [`${p} 条雪道`, `${l} 条缆车`], areaHeights: (a, b) => `${num(a)} 至 ${num(b)}\u00a0米`,
    loading: '正在加载雪山……', noWebgl: '地图需要 WebGL，但此浏览器已将其关闭。指南仍可使用。', noData: '无法加载指南数据。请检查网络后刷新页面。',
    m: (n) => `${num(n)}\u00a0米`, climb: (a, b) => `${num(a)} → ${num(b)}\u00a0米`, len: (m) => (m > 950 ? `${km(m)}\u00a0公里` : `${ten(m)}\u00a0米`), km: (m) => `${km(m)}\u00a0公里`,
    grade: { green: '绿道', blue: '蓝道', red: '红道', black: '黑道' }, dot: { green: '绿道', blue: '蓝道', red: '红道', black: '黑道' },
    level: { green: '简单（绿道）', blue: '中等（蓝道）', red: '困难（红道）', black: '非常困难（黑道）' },
    from: (p) => `${p} 出发`, fromAny: '不限', fromLabel: '从哪里出发', startWith: '先滑这几条', easier: '绿道和蓝道', reds: '红道', blacks: '黑道', allRoutes: '所有路线',
    big: (min) => (min < 60 ? [min, '分钟'] : [`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, '小时']), down: (n) => `下降 ${num(n)}\u00a0米`, liftCount: (n) => `${n} 趟缆车`, runCount: (n) => `${n} 条雪道`, doneBy: (t) => `约 ${t} 滑完`, tooLong: '一天滑不完',
    onSkis: '公里滑行', mDown: '米下降', lifts: '趟缆车', moving: (min) => (min < 60 ? '分钟，不含休息' : '小时，不含休息'), routeProfile: (t) => `${t}的海拔剖面图，拖动可沿路线移动`,
    play: '播放路线', pause: '暂停', speed: (n) => `速度 ${n}×`, markAll: '全部标为已滑', unmarkAll: '全部取消标记', marked: (n) => `已将 ${n} 条雪道标为已滑`,
    setOff: '出发时间', timesNote: '时间按每趟缆车排队和上车 4 分钟、另加 15% 短暂休息估算，全天路线再加 45 分钟午饭。点任一步，地图就跳到那里。', lunch: '午饭，45 分钟', closedAt: (t) => `${t} 已关`, lastRide: (t) => `末班 ${t}`, late: (name, t) => `按这个速度会错过 ${name} 在 ${t} 的末班。请早点出发，或少滑一段。`,
    take: (n, kind, down) => (down ? `乘 ${n} 下山` : `乘 ${n}`), ski: (n, len) => `滑 ${n}${len ? `，${len}` : ''}`, upTo: (z, last) => `上到 ${num(z)}\u00a0米${last ? `，末班 ${last}` : ''}。`, downTo: (z) => `下到 ${num(z)}\u00a0米。`, runNote: (g, drop) => `${g ? g + '，' : ''}下降 ${num(drop)}\u00a0米。`, next: (t) => `接着${t}`, atEnd: '到终点', back: '上一步', forward: '下一步', stepBar: '路线步骤',
    shortLink: '短连接道', comma: '，', mapLoading: '地图仍在加载',
    mustTitle: (n) => `最值得滑的 ${n} 段`, mustNote: (last) => `按推荐程度排列${last ? '，黑道在最后' : ''}。`, whenTo: '什么时候滑：', source: '依据：', total: (t) => `合计 ${t}`, steep100: (n) => `最陡百米 ${n}%`, onMap: '在地图上看',
    slope: '坡度', slopeLabel: '按陡峭程度给雪道上色', slopeKey: ['<15%', '15–25', '25–35', '35–45', '>45%'],
    search: (n) => `搜索 ${n} 条雪道（原文名称）`, searchLabel: '搜索雪道', showGrades: '显示的难度', skiedOne: (n) => `已滑 ${n}`,
    notOnMap: '官方雪道图上没有的名称', notOnMapNote: '这些名称来自 OpenStreetMap，其中一些是连接道和练习区的当地叫法。', noMatch: '没有匹配的雪道。请换个拼写，或重新打开某个颜色。',
    allPistes: '所有雪道', pisteLead: (level, sector, side) => `${level}，${sector}${side ? `，${side} 一侧` : ''}。`, long: (m) => (m > 950 ? [km(m), '公里长'] : [ten(m), '米长']), drop: '米落差', average: '平均坡度', steepest: '最陡百米',
    allSectors: '全部区域', sectorLabel: '区域', sortLabel: '排序', sorts: { area: '按区域', len: '最长的在前', max: '最陡的在前', top: '最高的在前', name: '按名称', todo: '没滑的在前' }, max: (n) => `最陡 ${n}%`, filterNote: '地图上的颜色按钮也会筛选这份清单。',
    pisteProfile: (a, b) => `海拔剖面图，从 ${a} 米到 ${b}\u00a0米`, bestTime: (b) => `最佳时间：${b}`, ungroomed: '不压雪：可能遇到雪包、硬壳雪或粉雪。',
    face: { N: '朝北。', NE: '朝东北。', E: '朝东。', SE: '朝东南。', S: '朝南。', SW: '朝西南。', W: '朝西。', NW: '朝西北。' },
    sun: {
      N: '背阴，雪温低，雪面较硬实。', NE: '清晨有阳光，之后背阴，雪质保持得好。', E: '上午有阳光。', SE: '上午有阳光，春季到中午可能变软。',
      S: '全天日照，早上偏硬，之后变软。', SW: '下午有阳光，清早雪面常常很硬。', W: '下午有阳光，清早雪面常常很硬。', NW: '大部分时间背阴，傍晚有阳光。',
    },
    inferred: '官方雪道图上有这个名称，但 OpenStreetMap 上没有，所以这里画的具体走向是我们的推断。', unofficial: (r) => `${r.season ? r.season + ' 雪季' : ''}官方雪道图上没有这个名称，颜色来自 OpenStreetMap。`,
    skied: '已滑', markSkied: '标为已滑', onRoutes: '包含此雪道的路线', offRoutes: '没有排进推荐路线', axisKm: (m) => `滑行 ${km(m).replace(/\.0$/, '')}\u00a0公里`,
    progress: (n, all) => `已滑 ${n} / ${all} 条雪道`, plan: (n) => `${'一两三四五六七八九十'[n - 1] ?? n + ' '}天滑完所有压雪道`,
    planNote: (n, wide) => `${wide ? '每一格的宽度是当天新增的雪道长度' : '每一格是一天'}。加起来正好是全部 ${n} 条压雪道，滑过并打勾后，格子会逐渐填满。`, hardNote: '适合水平较高的滑雪者：每天都有红道和黑道。',
    dayWord: '行程', done: (n) => `已滑 ${n} 条`, startAt: (name, kind) => `起点：${name} ${kind}`, dayLead: (runs) => `滑完这一片全部 ${runs} 条压雪道，顺序按少坐缆车来排。`,
    coverage: (m, named, missing) => `雪场官方统计共有 ${m.official.total} 条雪道。官方图上有名称、并且我们能在地图上定位的有 ${named} 条${m.mapped.red === m.official.red && m.mapped.black === m.official.black ? `，包括全部 ${m.official.red} 条红道和 ${m.official.black} 条黑道` : ''}。${missing.length ? `${missing.join('、').replace(/、([^、]*)$/, ' 和 $1')} 在纸质图上有名称，但还没有测绘线路。` : ''}${m.official.rest?.zh ?? '其余在图上没有名称。'}雪道之间的短连接道用细线表示。`,
    coverageNamed: (n) => `这里列出的 ${n} 条雪道，名称和颜色都来自雪场自己的雪道图。线路来自 OpenStreetMap，可能比官方图旧，请同时带上官方雪道图。`,
    coverageOsm: '雪道数据来自 OpenStreetMap，可能有遗漏，也可能比雪场官方图旧，请同时带上官方雪道图。', unlinked: '未列入计划', unlinkedNote: '地图数据中没有明确的缆车可以到达这些雪道，可能需要步行或横切才能到。',
    day: (n, t) => `第 ${n} 天${t ? '：' + t : ''}`, dayTitle: (t) => t.replace(' & ', ' 与 '),
    extras: '不压雪的附加雪道', extrasNote: '同一区域内不压雪的雪道，适合在开放且雪况好的时候去滑。',
    // 已滑雪道的图片，以及清除勾选
    makePicture: '生成图片', clearAll: '清除全部勾选', clearAsk: (n) => `要清除全部 ${n} 个勾选吗？`, clearYes: '清除', clearNo: '保留', cleared: (n) => `已清除 ${n} 个勾选。`, undo: '撤销',
    pictureOf: '我的图片', pictureNone: '图片上会显示你滑过的雪道。请先在列表里勾选几条。', pictureTick: '去雪道列表', pictureAlt: (n, resort) => `分享图片：在 ${resort} 滑过的 ${n} 条雪道`,
    savePicture: '保存图片', savePhotos: '存到照片', saveHow: { file: (w, h) => `保存为 JPEG，${w} × ${h} 像素。`, sheet: () => '会打开共享菜单，选“存储图像”即可存入“照片”。', hold: () => '长按图片，然后选“存储到‘照片’”。' },
    pictureHold: '长按图片，然后选“存储到‘照片’”。', pictureSaved: '图片已保存到下载文件夹。', pictureFailed: '图片没有生成，请再试一次。',
    frames: '边框', frame: { nut: '雪镜', pass: '雪票', topo: '地形图', poster: '海报', lines: '线条' }, colours: '配色', look: { pistachio: '开心果', snow: '雪白', sunset: '日落', night: '夜色', patrol: '巡逻橙', glacier: '冰川蓝', black: '黑色', paper: '纸色', blueprint: '蓝图', slate: '石板', bluebird: '晴空', dawn: '黎明', dusk: '黄昏', alpine: '山林', ink: '墨色', orange: '橙色', blue: '蓝色' },
    shape: '比例', shapes: { post: '竖版 4:5', square: '方形 1:1', story: '长图 9:16' }, words: '文字', titleField: '标题', lineField: '自己写一行，例如日期或同伴', onIt: '显示内容', shown: { pistes: '雪道数', km: '公里数', down: '落差', colours: '各级数量', rest: '其他雪道', names: '雪道名称' }, areaShown: '范围', areaAll: '整个雪场', areaMine: '我滑过的一带', today: date.zh,
    onPicture: { pistes: (n, all) => [num(n), all ? `条雪道，共 ${num(all)} 条` : '条雪道'], km: (m) => [m < 9950 ? km(m) : num(Math.round(m / 1000)), '公里雪道'], down: (m) => [num(ten(m)), '米落差'], grade: { green: '绿道', blue: '蓝道', red: '红道', black: '黑道' }, credit: (relief) => ['© OpenStreetMap', ...(relief ? RELIEF_SHORT[relief] : [])].join(', ') },
    patrol: '雪道救援', patrolNote: '请报出雪道名称，以及最近一根标志杆上的编号。', emergency: (r) => (r.emergency === '112' ? '欧洲通用急救电话' : '急救电话'), before: '出发前', lastLifts: '回程的末班缆车', lastNote: (d) => `来自雪场 ${date.zh(d)}的开放表。时间会变，也可能提前关，请至少留出 30 分钟。`, openNow: '查看现在开放的缆车', lastTo: (to, lifts) => `${to ? `回 ${to}：` : ''}${lifts}`, counted: '哪些算进去了',
    beforeTips: (r, offPiste) => [
      `本指南不知道今天哪些设施开放。请在雪场的 App 或网站查看缆车、雪道和压雪情况${r.links.length ? `：${r.links.map(([t, u]) => link(u, t)).join('、')}` : ''}。`,
      ...(r.advice.zh ?? ['请每天早上查好返程的末班缆车。通往山谷的雪道在收车前后人最多，也最难滑。']),
      ...(offPiste ? ['橙色点线是道外滑雪路线，没有标识、没有安全防护、也没有巡逻。只有带齐雪崩信号收发器、雪铲和探杆，并与熟悉地形的人（最好是向导）同行时才能去。'] : []),
    ],
    avalanche: '雪崩危险等级', risk: ['低', '中等', '显著。大多数死亡事故发生在这一级', '高', '极高'], reading: '如何看地图',
    looking: { N: '北', NE: '东北', E: '东', SE: '东南', S: '南', SW: '西南', W: '西', NW: '西北' }, dashed: '虚线是不压雪的雪道。',
    using: '定位怎么用',
    usingTips: ['点地图上的准星按钮，紫色圆点就是你。打开一条路线后，步骤会跟着你往前走，也可以随时手动翻。', '锁屏时定位会暂停，回到本页后自动继续。', '误差通常有 5 到 20 米，隧道和林间更大。岔路口请以现场路牌为准。', '你的位置只留在这台设备上。'],
    readingTips: (r, dir) => [
      `地图打开时是平面图，上方为北。切换到 3D 后朝${T.looking[dir]}看${r.map?.sameWay ? '，与雪场印制的雪道图方向一致' : ''}，用双指或按住鼠标右键拖动可以调整倾斜角度。`,
      `${T.dashed}细线是没有名称的连接道。带短横的深色线是缆车。`,
      '“坡度”按钮会按实际陡峭程度给每条雪道上色，比官方颜色更能说明难度。',
      ...(r.map?.lines ? ['“纸质”视图和另外两种一样能用：点雪道或缆车、按颜色筛选、跟着路线走。它是手绘图，所以你在上面的位置只是大概。'] : []),
      '在手机上可使用浏览器的“添加到主屏幕”。完整打开过一次之后，也可以离线使用。',
    ],
    sources: '数据来源', contact: '联系我们', contactNote: '发现错误，或者想要新功能？请告诉我们是哪个滑雪场、哪条雪道。在 GitHub 上可以提交 issue。', email: '邮箱',
    sourceNotes: (r, date) => [
      ...(r.listed ? [`雪道名称和颜色：${r.season ? r.season + ' 雪季' : ''}官方雪道图，© ${r.map?.credit ?? r.name}。${r.patrol.length ? '救援电话：雪场公布的号码。' : ''}`] : []),
      `${r.listed ? '线路' : '名称、颜色、线路'}、缆车和餐厅：© OpenStreetMap 贡献者，ODbL，截至 ${date}。地形：${RELIEF[r.relief]}。长度、坡度和朝向由这两项数据计算得出，请当作近似值。`,
      `${r.credits.zh ?? ''}本指南为独立制作，并非雪场官方产品。`,
    ],
    lift: { 'Cable car': '大型缆车', Chairlift: '吊椅缆车', 'Drag lift': '拖牵', Funicular: '缆索铁路', Gondola: '厢式缆车', 'Magic carpet': '魔毯', 'Rope tow': '拉绳拖牵' },
    liftFacts: (kind, a, b, min, seats) => `${kind}，海拔 ${a} 到 ${b}\u00a0米，约 ${min}\u00a0分钟${seats ? `，每车 ${seats} 座` : ''}`, place: { Toilets: '厕所', Viewpoint: '观景点', 'Picnic area': '野餐区' }, relief: '地形',
    noGeo: '定位需要安全的 https 页面，以及支持定位的浏览器。', noPosition: '还没有收到位置。请确认定位已打开，到开阔处稍等一会儿。', noPermission: '此页面的定位被禁止。请在地址栏旁的网站设置和手机的定位设置中允许，然后再点一次。', noFrame: '这里用不了定位：显示本页的网站不允许它请求位置。请用 Pistechio 自己的网址打开。', locating: '正在定位……',
    farAway: (km) => `你离这个雪场约 ${num(km)}\u00a0公里。到了之后，这里会显示你的位置。`, onLift: '在缆车上', offPiste: '不在雪道上', nearestRun: (n, d) => `最近的是 ${n}，${d}`, altitude: (z) => `海拔约 ${num(z)}\u00a0米`, speedNow: (v) => `时速 ${v}\u00a0公里`, accuracy: (a) => `误差约 ${a}\u00a0米`, nextIn: (d) => `离下一步 ${d}`, offRoute: (d) => `离路线 ${d}`,
  },
};

let resort = { name: '' }, words = {}, guideWords = {};
const pick = () => { T = { ...TEXT[lang], ...resort.text?.[lang] }; words = guideWords[lang] ?? {}; };
export let lang = TEXT[memory.get('lang')] ? memory.get('lang') : /^zh\b/i.test(globalThis.navigator?.language ?? '') ? 'zh' : 'en';
export let T = TEXT[lang];
export function setLang(l) { lang = l; memory.set('lang', l); pick(); }
export function setResort(r, translations = {}) { resort = r; guideWords = translations; pick(); }
export const say = (key, ...more) => (typeof T[key] === 'function' ? T[key](resort, ...more) : T[key]); // an entry about the resort

// Guide text in the current language. Anything not translated falls back to what the resort was written in.
export const routeText = (r) => ({ ...r, ...words.routes?.[r.id] });
export const pisteText = (p) => ({ ...p, tip: p.tip && (words.tips?.[p.id] ?? p.tip), best: p.best && (words.best?.[p.best] ?? p.best) });
export const mustText = (x) => ({ ...x, ...words.must?.[x.id] });
export const sectorName = (id, s) => words.sectors?.[id] ?? s.name;

// Fill in the fixed parts of the page: data-t is text, data-label is an aria-label.
export function translatePage(doc = document) {
  doc.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en'; doc.title = say('title');
  for (const el of doc.querySelectorAll('[data-t]')) el.textContent = say(el.dataset.t);
  for (const el of doc.querySelectorAll('[data-title]')) el.title = say(el.dataset.title);
  for (const el of doc.querySelectorAll('[data-label]')) el.setAttribute('aria-label', say(el.dataset.label));
}
