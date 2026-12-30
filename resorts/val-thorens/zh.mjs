// Simplified Chinese for this resort. Keys are the ids and English phrases used in the catalogue and routes.
// `npm test` fails if a route, tip or phrase has no translation here, or if a number was dropped.
export const sectors = {
  peclet: 'Péclet 与 Cascades', village: '村边与 2 Lacs', chambre: 'Plein Sud 与 Col de la Chambre', thorens: 'Moraine 与 Col de Thorens',
  fond: 'Grand Fond 与 Plateau', caron: 'Cime Caron 与 Boismint', orelle: 'Orelle',
};

export const best = { 'First thing': '一早', Midday: '中午前后', 'Late morning': '上午晚些时候' };

export const routes = {
  'one-day': {
    title: '一日精华，从 Val Thorens 出发',
    pitch: '只有一天就滑这条：先上 Cime Caron，再滑 Boismint 的长蓝道，然后翻过山脊，去坐 Les 3 Vallées 最高的缆车，最后以 Péclet 收尾。',
    when: '选晴天，坐头班缆车。Cime Caron 9:30 开，正好赶上。',
    tips: ['Cime Caron 没开？从山谷同一侧坐 Grand Fond，先去滑 Orelle。', '时间不够？跳过 Bouchet 吊椅缆车，那是全天最慢的一段。'],
  },
  'one-day-orelle': {
    title: '一日精华，从 Orelle 出发',
    pitch: '两段厢式缆车把你从谷底送到海拔 3,200 米。翻到 Val Thorens 一侧滑 Moraine、Péclet 和 Cime Caron，再从容地翻回来。',
    when: '选晴天，坐头班缆车。',
    tips: ['回程靠 Grand Fond 缆车，末班 16:00，2027 年 2 月 6 日起为 16:30。', '雪道只到海拔 2,350 米的 Plan Bouchet，所有人都坐厢式缆车下到谷底。'],
  },
  'caron-three-ways': {
    title: 'Cime Caron 的三种滑法',
    pitch: "一座海拔 3,200 米的山顶，3 条大落差雪道：红道 Col de l'Audzin、背阴的黑道 Combe de Caron，以及 Orelle 一侧向阳的黑道 Combe de Rosaël。",
    when: '从头班缆车开始。Combe de Rosaël 朝南，等雪变软了再滑。',
    tips: ['先在缆车上看清 Combe de Caron，再决定滑不滑。', 'Orelle 一侧雪况不好？不滑 Combe de Rosaël，改滑 Cime。'],
  },
  'fourth-valley': {
    title: 'Orelle，第四座山谷',
    pitch: "翻过山脊到向阳的一侧：先滑 Mauriennaise，再从海拔约 3,230 米的 Bouchet 吊椅缆车顶站滑两条红道，最后是长长的绿道 Croix d'Antide。",
    when: '选大晴天。这一侧朝南，雪最先变软。',
    tips: ['要回 Val Thorens，请在 16:10 前赶到 Rosaël 吊椅缆车。', 'Bouchet 吊椅缆车顶站是 Les 3 Vallées 坐缆车能到的最高点。多带一件衣服。'],
  },
  'blue-tour': {
    title: '全程蓝道大环线',
    pitch: 'Péclet、荒野的 Lory 山谷、Cime Caron 山顶的风景，还有安静的 Boismint，一条红道都不用滑。',
    when: '选晴天，早点出发：Orelle-Caron 和 Cime Caron 都在 15:45 关闭。',
    tips: ['Cime Caron 山顶没有蓝道，这条路线坐缆车下山。', '滑完 Lory 就累了？坐 Rosaël 吊椅缆车回 Val Thorens，再沿蓝道 Niverolle 和 Fond 回村。'],
  },
  lory: {
    title: 'Lory，安静的冰川山谷',
    pitch: '一条长长的蓝道，旁边没有缆车，从 Col de Thorens 一路滑进 Orelle，回程也很轻松。',
    when: '上午晚些时候，等阳光照进山谷。',
    tips: ['Lory 从 Thorens 厢式缆车顶站出发，在山脊的另一侧。', 'Lory 开头和快到底时都很平，要保持速度。'],
  },
  boismint: {
    title: 'Boismint 与长蓝道 Tétras',
    pitch: '从村里坐 Cairn 厢式缆车下去，整个上午都在宽阔起伏的蓝道上滑，大多数人都没留意这里。',
    when: '趁早。这一侧最先见到太阳，人也一直不多。',
    tips: ["Tétras 的终点海拔 1,820 米，是 Val Thorens 一侧的最低点。坐 Plan de l'Eau 吊椅缆车回来，16:10 停。", 'Cairn 回村的缆车开到 16:35。'],
  },
  'peclet-reds': {
    title: 'Péclet 的大红道',
    pitch: '缆车就从村子中间出发，一趟趟滑 4 条长红道：Béranger、Lac Blanc、Adrien Théaux 和 Christine。',
    when: '一早，趁刚压好雪。',
    tips: ['Adrien Théaux 穿过比赛场地，可能因此关闭。旁边的红道是 Croissant。', 'Péclet 的车厢挂在 2 根缆索上，比普通厢式缆车更抗风。'],
  },
  'chambre-sun': {
    title: 'Plein Sud 与 Col de la Chambre',
    pitch: '村子上方向阳的山坡，一直上到通往 Méribel 的山口。',
    when: '中午前后，等朝南的雪变软。',
    tips: ['从 Col de la Chambre 还能滑去 Méribel 和 Les Menuires。坐那边的缆车需要 Les 3 Vallées 的全区雪票。', 'Pluviomètre 也通往 Les Menuires。请跟着 Val Thorens 的路牌转入 Traversée de Montaulever。'],
  },
  'moraine-laps': {
    title: '高海拔的轻松蓝道',
    pitch: '3 条宽阔的蓝道，海拔在 2,400 到 2,800 米之间，适合练技术。',
    when: '什么时候都行。这里朝北，雪质保持得好。',
    tips: ['从 Moraine 顶站出发的两条蓝道里，Génépi 更长。', '最后都会汇入回村的绿道 Combe de Thorens，傍晚前人最多。'],
  },
  'first-greens': {
    title: '第一次滑长绿道',
    pitch: '从魔毯升级到真正的下坡：2 Combes 是一条宽阔的绿道，从海拔 2,560 米蜿蜒回村。',
    when: '10:00 以后，等第一波人上山了再去。',
    tips: ['到了 Cascades 吊椅缆车顶站，跟着 2 Combes 的路牌走。黑道 Cascades 也从那里开始。', '第一次滑雪？先去村里的魔毯：Campagnols、Musaraigne 和 Castor Pollux。'],
  },
  'antide-green': {
    title: 'Orelle 的观景绿道',
    pitch: "Croix d'Antide 是山脊向阳一侧的长绿道，半路上有个拍照点。",
    when: '上午晚些时候，等太阳把雪晒软。',
    tips: ['Plan Bouchet 旁边的 Tourbière 和 Marmottons 魔毯，适合第一次练转弯。', '没有雪道通到谷底。请在 16:30 前坐 Orelle 厢式缆车下山。'],
  },
};

export const tips = {
  christine: '在顶部附近从 Tête Ronde 分出来，坡度均匀，一直滑到 Moraine 厢式缆车下站。',
  beranger: '从 Péclet 顶站直奔村子，落差将近 600 米。',
  'adrien-theaux': '穿过比赛场地，训练或比赛时可能关闭。',
  cascades: '又短又陡，就在 Cascades 吊椅缆车旁边。同一个顶站也可以走绿道 2 Combes 下来。',
  '2-combes': '村子这一侧最长的轻松下山道，从 Cascades 吊椅缆车顶站出发。',
  'combe-de-thorens': '回村的主要雪道。傍晚前人多，初学者也多，请放慢速度。',
  arolles: 'Moutière 吊椅缆车附近一段又短又陡的下坡，到底后汇入 Hermine。',
  goitschel: '也叫 Marielle Goitschel。朝南，早上雪很硬。',
  pluviometre: '从 Col de la Chambre 回来的蓝道。要回 Val Thorens，请在底部转入 Traversée de Montaulever。',
  chasse: "从 Boulevard des Échauds 分出，终点在海拔 1,900 米以下。坐 Plan de l'Eau 吊椅缆车回来。",
  lagopede: '从 Deux Lacs 顶站通往 Grand Fond 和 Cime Caron 大型缆车的连接道。',
  'col-de-l-audzin': '这里最长的雪道，从海拔 3,200 米出发。先是轻松的横切，越往下越陡。',
  cristaux: "在半山腰从 Col de l'Audzin 分出，直线滑向大型缆车下站。",
  gentiane: '从大型缆车下站滑到 Boismint 吊椅缆车和 Cairn 厢式缆车。',
  armoise: '全区最陡的雪道，局部超过 60 %。',
  tetras: "超过 650 米落差的起伏蓝道，一直滑到海拔 1,820 米。坐 Plan de l'Eau 吊椅缆车回来。",
  'plan-de-l-eau': '几乎全程坡度一致，超过 30 %。',
  'combe-de-rosael': '朝南：早上又硬又滑，之后变软。只在雪况好的时候滑。',
  mauriennaise: '下半段有一处陡坡。想绕开就走蓝道 Gentianes。',
  lory: '从 Thorens 厢式缆车顶站出发。开头和快到底时都很平，要保持速度。',
  'croix-d-antide': '从 Peyron 吊椅缆车顶站出发的长绿道，途中有个拍照点。',
  bouchet: '从海拔约 3,230 米出发，是 Les 3 Vallées 坐缆车能到的最高起点。',
};

export const must = {
  audzin: { title: "Col de l'Audzin", when: '9:30 的头班大型缆车', why: '综合第一。从 Cime Caron 山顶出发，全长约 3.7 公里，落差超过 850 米。先是轻松的横切，再绕到山背后往下滑，较陡的坡在下半段。' },
  'combe-de-caron': { title: 'Combe de Caron', when: '什么时候都行：坡面朝北', why: '最有名的黑道：先是一面陡墙，再是狭窄的沟槽，最后是开阔的山谷。雪整天都是冷的。只适合高手。' },
  lory: { title: 'Lory', when: '上午晚些时候', why: '约 3.5 公里的蓝道，穿过空旷的冰川山谷，看不到一座缆车。这里最美的轻松雪道。' },
  tetras: { title: 'Tétras', when: '趁早，赶在人多之前', why: '又长又起伏的蓝道，落差超过 650 米，在山谷安静的一侧。适合家庭，也适合想放松巡航的人。' },
  mauriennaise: { title: 'Mauriennaise', when: '上午晚些时候：全天有太阳', why: 'Orelle 的主力红道，就在 Rosaël 吊椅缆车下方，2.4 公里全程向阳。最陡的一段在下半段。' },
  bouchet: { title: 'Bouchet 与 Coraïa', when: '上午晚些时候，天气晴朗时', why: 'Les 3 Vallées 最高缆车下的两条红道，官方地图标注顶站海拔 3,230 米。滑完一条，再坐上去滑另一条。' },
  'tete-ronde': { title: 'Tête Ronde', when: '上午', why: '从海拔将近 3,000 米的 Péclet 缆车顶站出发，弯道宽阔轻松。最适合当假期的第一条蓝道。' },
  'combe-de-rosael': { title: 'Combe de Rosaël', when: '中午前后，只在雪况好时', why: '从 Cime Caron 出发的另一条黑道，沿南坡滑进 Orelle，又野又陡。结冰或雪薄时不要滑。' },
};
