// Simplified Chinese for this resort. Keys are the ids and English phrases used in the catalogue and routes.
// `npm test` fails if a route, tip or phrase has no translation here, or if a number was dropped.
export const sectors = {
  horn: 'Kitzbüheler Horn', bichlalm: 'Bichlalm', hahnenkamm: 'Hahnenkamm 与 Streif', steinbergkogel: 'Steinbergkogel', ehrenbachhoehe: 'Ehrenbachhöhe 与 Fleckalm', pengelstein: 'Pengelstein', gaisberg: 'Gaisberg', jochberg: 'Wurzhöhe 与 Bärenbadkogel', resterhoehe: 'Resterhöhe 与 Zweitausender',
};

export const best = { 'First thing': '一早', Morning: '上午' };

export const routes = {
  'grand-tour': {
    title: '滑到 Zweitausender 再回来',
    pitch: '踩着雪板横穿整个雪区：翻过 Steinbergkogel 到 Pengelstein，坐 3S Bahn 到 Jochberg，沿 68 Trattenbach 滑到海拔 1,992 米的 Zweitausender 吊椅缆车，再一路滑回 Kitzbühel。',
    when: '晴天，早点出发。',
    tips: ['回程要坐两条缆车：Trattenbach 吊椅缆车 15:30 关，3S Bahn 15:45 关。从前一条到后一条约需 45 分钟，所以 15:00 之前要到 Trattenbach。', '时间不够？在 Bärenbadkogel II 掉头。从那里走 65 Bärenbadkogel-Nord 就能回到 Talsen 吊椅缆车。'],
  },
  streif: {
    title: '人人都能滑的 Streif',
    pitch: '21 Streif-Familienabfahrt 就在著名赛道旁边，但不走最陡的几段。然后再上山，滑 37 Melkalm 和 36 Hahnenkamm，最后走 20 Asten 回去。',
    when: '一早，趁刚压好雪。',
    tips: ['真正的赛道是 21 Streif-Rennstrecke：极限滑雪路线，只适合高手，最陡处 85%。这条路线不走它。', '它仍然是货真价实的红道，有一段坡度 48%。20 Asten 是下到 Kitzbühel 的蓝道。'],
  },
  resterhohe: {
    title: 'Pass Thurn 上方的轻松蓝道',
    pitch: '在 Resterkogel、Hanglalm 和 Hartkaser 三条吊椅缆车之间滑短蓝道，都在高处，最后沿 76 Pass Thurn Direktabfahrt 滑到山口。',
    when: '低处雪少时也可以：全程都在海拔 1,270 米以上。',
    tips: ['想滑完 76 Pass Thurn Direktabfahrt 全部 6.6 公里？从 Zweitausender 吊椅缆车顶站出发。', '从 Hollersbach 来？两段 Panoramabahn 厢式缆车通到同一片雪场。'],
  },
  'first-blues': {
    title: '在 Hahnenkamm 滑第一条蓝道',
    pitch: '先在 21 Walde 滑两趟，它有自己的吊椅缆车，再滑 37 Melkalm 和 36 Hahnenkamm。坡度都不超过 28%。',
    when: '随时都行。',
    tips: ['刚学滑雪？先去山谷里的 Mocking、Rasmusleiten 或 Ministreif。那里的练习缆车免费。', '从这里通到山谷的雪道都更长、更陡。请坐 Hahnenkammbahn 下山，末班 16:00。'],
  },
  fleck: {
    title: '通到 Kirchberg 的两条长蓝道',
    pitch: '先绕一圈，滑 18 Sonnenrast 和 16 Streiteck，再滑两趟到山谷，每趟落差约 900 米：一趟是 26 Kaser 接 26a Kaser，一趟是 25 Fleck。',
    when: '好雪一直铺到海拔 800 米的山谷时。',
    tips: ['26 Kaser 和 26a Kaser 朝西，下午有太阳。25 Fleck 朝北。', '低处雪薄的话，就留在 Ochsalm 吊椅缆车一带，再坐 Fleckalmbahn 下山，末班 16:00。'],
  },
  skirast: {
    title: 'Pengelstein，以及通到 Skirast 的长道',
    pitch: '先在 Pengelstein 山顶一带滑 29 Kasereck、27a Brunn 和 28 Silberstube，再沿 30 Pengelstein II 和 31 Schroll-Skirast 滑到缆车站：落差 1,000 米，全程蓝道。',
    when: '随时都行。',
    tips: ['厢式缆车不到山顶。从 Pengelstein I 的上站，要先往下滑到 Pengelstein II 吊椅缆车。', '山顶附近的 3S Bahn 通往 Jochberg。坐过去的话，请在 15:45 关闭之前回来。'],
  },
  jochberg: {
    title: 'Wurzhöhe 与 Bärenbadkogel',
    pitch: '先在 67 Wurzhöhe-Süd 热身，再滑四条红道：65 Bärenbadkogel-Nord、61 Talsen、62 Bärenbadkogel I，最后沿 60 Wagstätt/Wurzhöhe 滑到 Jochberg。',
    when: '上午。Wurzhöhe 一带的雪道朝东和东南。',
    tips: ['四条里最长的是 65 Bärenbadkogel-Nord，2.9 公里，朝北。', '60 Wagstätt/Wurzhöhe 落差将近 800 米。累了就坐 Wagstättbahn 下山，末班 16:00。'],
  },
  zweitausender: {
    title: 'Resterkogel 与 Zweitausender 之间的红道',
    pitch: '71 Resterkogel、72a Hanglalm、74a Hartkaser - Zweitausender，再滑两趟 75 Zweitausender。最后是整个雪区最长的雪道：76 Pass Thurn Direktabfahrt，6.6 公里。',
    when: '随时都行。这些红道朝北和东北，背着太阳。',
    tips: ['75 Zweitausender 和 72a Hanglalm 都有一段坡度 47%。', '黑道 75a Zweitausender 和 75 Zweitausender 从同一条吊椅缆车出发。'],
  },
  horn: {
    title: '绕 Kitzbüheler Horn 一圈',
    pitch: '从山顶滑 1 Brunellenfeld 和 4 Raintal，再到旁边滑 14 Hornköpfl 和 13 Hornköpfl-Süd，最后走 3 Hagstein：5.8 公里的蓝道，一直滑到 Kitzbühel。',
    when: '上午。这里的坡大多向阳。',
    tips: ['Horn 是 Kitzbühel 另一边的独立雪区。请专门留一天或半天。', 'Horngipfelbahn 没开的话，坐 Hornbahn II 可以到 Hornköpfl 和 Alpenhaus 吊椅缆车。'],
  },
  steinbergkogel: {
    title: 'Steinbergkogel 的黑道',
    pitch: '38 Direttissima、23 Griesalm、16b Jufen-Steilhang 和 17 Powder Heaven，都从 Steinbergkogel 吊椅缆车出发，最后走 20 Asten 回去。',
    when: '上午，刚压好雪。',
    tips: ['四条里最陡的是 38 Direttissima，有一段坡度 59%。', '四条都朝北，雪一直很冷，也可能又硬又结冰。'],
  },
  'ski-routes': {
    title: '两条滑雪路线，只适合高手',
    pitch: '先滑 90 Sedlboden，朝西北，有一段坡度 72%，再过到 Pengelstein，沿 34 Pengelstein-Süd 滑到 Jochberg：落差 1,000 米。',
    when: '雪厚而稳定，而且两条都开放的时候。',
    tips: ['滑雪路线有标识，但不压雪、不巡逻。请先看雪崩预报，不要单独去。', '34 Pengelstein-Süd 最后约 1 公里是平坦的林道。到了 Jochberg，坐公交车回 Kitzbühel。'],
  },
};

export const must = {
  streif: { title: '21 Streif-Familienabfahrt', when: '一早，刚压好雪', why: '人人都能滑的 Streif。它就在赛道旁边，一路看得到 Mausefalle、Hausbergkante 和终点。到 Kitzbühel 落差 890 米。' },
  'pass-thurn': { title: '76 Pass Thurn Direktabfahrt', when: '晴天', why: '整个雪区最长的雪道：6.6 公里的蓝道，从海拔 1,992 米的 Zweitausender 吊椅缆车顶站滑到 Pass Thurn。' },
  skirast: { title: '30 Pengelstein II 与 31 Schroll-Skirast', when: '随时都行', why: '从 Pengelstein 山顶到山谷的一条长蓝道，落差约 1,000 米。' },
  barenbadkogel: { title: '65 Bärenbadkogel-Nord', when: '随时都行：朝北', why: '背阴一侧的长红道：2.9 公里，落差 600 米，有一段坡度 44%。' },
  hagstein: { title: '3 Hagstein', when: '上午', why: '从 Kitzbüheler Horn 滑到镇上：5.8 公里的蓝道，落差超过 800 米。' },
  griesalm: { title: '23 Griesalm', when: '上午，刚压好雪', why: 'Steinbergkogel 一带最长的压雪黑道：2.2 公里。小镇的滑雪网页把它推荐给体力好的滑雪者。' },
  direttissima: { title: '38 Direttissima', when: '上午，刚压好雪', why: '从 Steinbergkogel 北坡直冲而下，有一段坡度 59%。skiresort.com 把它列为全区最难的雪道。' },
  'pengelstein-sud': { title: '34 Pengelstein-Süd', when: '雪厚而稳定，并且开放时', why: '从 Pengelstein 到 Jochberg 的滑雪路线，落差 1,000 米。有标识，但不压雪、不巡逻。最后一公里是平坦的林道。' },
};

export const tips = {
  '3-hagstein': '从 Kitzbüheler Horn 滑到镇上的长蓝道，朝西南。',
  '20-asten': '从 Hahnenkamm 滑到 Kitzbühel 的唯一一条蓝道。',
  '21-streif-familienabfahrt': '在赛道旁边，但不走最陡的几段。',
  '21-streif-rennstrecke': '真正的赛道：长 3,312 米，落差 860 米，最陡处 85%。极限滑雪路线，只适合高手。',
  '21-walde': '平缓，有自己的吊椅缆车。',
  '33-giggling': '滑到山谷，落差超过 1,000 米。',
  '90-sedlboden': '有一段坡度 72%。',
  '38-direttissima': 'skiresort.com 说这是全区最难的雪道。',
  '25-fleck': '朝北的长蓝道，一直滑到山谷。',
  '34-pengelstein-sud': '最后约 1 公里是平坦的林道。',
  '68-trattenbach': '通往 Zweitausender 吊椅缆车的路。回来时坐 Trattenbach 吊椅缆车，再走 68a Verbindung - Trattenbach。',
  '75-zweitausender-skiroute': '这是滑雪路线。同号的红道是另一条。',
  '76-pass-thurn-direktabfahrt': '整个雪区最长的雪道。',
};
