// Simplified Chinese for this resort. Keys are the ids and English phrases used in the catalogue and routes.
// `npm test` fails if a route, tip or phrase has no translation here, or if a number was dropped.
export const sectors = {
  bellevue: 'Bellevue 与 Col de Voza', prarion: 'Prarion 与 Kandahar', brevent: 'Brévent', flegere: 'Flégère', gmontets: 'Les Grands Montets', balme: 'Balme 与 Vallorcine', vormaine: 'La Vormaine',
};

export const best = { 'First thing': '一早', Morning: '上午' };

export const routes = {
  balcony: {
    title: 'Brévent 与 Flégère 往返',
    pitch: '一圈滑遍两片向阳的雪区：先在 Combe Vioz 和 Blanchots (Brévent) 热身，再滑红道 Charlanon，过到 Flégère，从 Index 顶站滑长长的红道 Lachenal，最后回到 Planpraz。',
    when: '晴朗的上午。坡面朝东和朝南，春天雪软得早。',
    tips: ['Lachenal 上段又陡又窄，有一段超过 50%。看了觉得不行，就坐 Index 吊椅缆车下来。', 'Brévent 与 Flégère 之间的连接缆车 16:15 关。没赶上的话，坐厢式缆车下山，再坐公交车回去。'],
  },
  'les-grands-montets': {
    title: 'Les Grands Montets 的红道',
    pitch: '先在 Coqs、Arolles 和 Marmottons 热身，再从最高的缆车滑 Bochard Haut 和 Bochard Bas，从 La Herse 滑 Combes，最后沿 Pierre à Ric 一路滑到 Argentière。',
    when: '随时都行。这里的雪道大多朝北和西北，背着太阳。',
    tips: ['下午 Pierre à Ric 人很多。赶在别人回家之前滑，或者坐厢式缆车下山。', 'Arolles 是蓝道，但有一段陡坡，超过 45%。'],
  },
  balme: {
    title: 'Le Tour 上方的轻松蓝道',
    pitch: '山谷尽头又宽又开阔的坡，全程蓝道：Liaison Balme、Les Posettes、Béchat、Retour Charamillon 和 Arve。',
    when: '晴朗无风的日子。这里的坡很开阔，大风时整个雪区都可能关闭。',
    tips: ['Aiguillette 和 Plan des Reines 是拖牵。滑单板的话，记得安排休息。', '通到 Le Tour 的雪道只有红道 Les Caisets。请坐厢式缆车下山，末班 16:30。'],
  },
  kandahar: {
    title: 'Les Houches 的世界杯速降赛道',
    pitch: '先滑一趟上半段，再从头到尾滑完整条赛道：Kandahar Supérieur La Cassure、Kandahar Intermédiaire 和 Kandahar Inférieur Schuss Battendier，落差约 900 米。',
    when: '一早，趁刚压好雪。',
    tips: ['它也叫 La Verte des Houches（“绿道”），其实是黑道。', '它的难点是长，不是陡：最陡的 100 米坡度 46%。用比赛的速度滑，就是另一回事了。'],
  },
  'balcony-blues': {
    title: 'Brévent 与 Flégère 的蓝道',
    pitch: '在连接缆车两边都滑蓝道：Combe Vioz、Accès Flégère、Retour Flégère、Chavanne、Évettes 和 Sources，最后是一小段绿道。',
    when: '任何晴天。',
    tips: ['Blanchots (Brévent) 也从 Parsa 吊椅缆车出发，也是蓝道。SeeChamonix 说它比其他蓝道更背阴，人也更少。', '通到山谷的两条雪道都是黑道。请坐厢式缆车下山，Planpraz 末班 16:45。'],
  },
  'first-greens': {
    title: '在 Flégère 滑第一条绿道',
    pitch: '在 Trappe 吊椅缆车旁的两条绿道上来回滑：Trappe 和 Libellules，每条约 1 公里长。',
    when: '随时都行。',
    tips: ['从没滑过雪？先去山谷里的坡，比如 Chamonix 的 Savoy，或 Le Tour 的 La Vormaine。', '请坐厢式缆车下山。通到山谷的唯一一条雪道是黑道。'],
  },
  'houches-blues': {
    title: 'Prarion 一带的蓝道',
    pitch: '先在山的另一侧滑 La Cha 和 Abbaye，再沿 Les Aillouds 分三段滑到缆车站：落差约 870 米。',
    when: '阴天也可以：这里很多雪道两旁都有树。',
    tips: ['最后一段 Les Aillouds Retour Télécabine 海拔低。雪少的话，坐 Prarion 厢式缆车下山，末班 16:30。', '还滑不了蓝道？Prarion 顶上的 École 是一条短绿道，有自己的吊椅缆车。'],
  },
  'mur-des-epines': {
    title: 'Col de Voza 与 Mur des Épines',
    pitch: "先滑红道 Col de Voza 到 Bellevue 一侧，再把 Mur des Épines 的三段全部滑完，坐吊椅缆车回来滑 Table d'Orientation，最后走蓝道回去。",
    when: '随时都行。Mur des Épines 朝北，背着太阳。',
    tips: ['黑道 Schuss des Dames 和 Mur des Épines 从同一条吊椅缆车出发。', 'Bellevue 一侧还有别的红道：Praz Dru 和 Grand Bois。Bellevue 缆车载人下山，末班 16:30。'],
  },
  vallorcine: {
    title: '通到 Vallorcine 的长红道',
    pitch: '先滑蓝道到 Tête de Balme 吊椅缆车，滑两趟 Belle Place Haut，再沿 Forêt Verte 穿过树林到 Vallorcine：最后一趟落差将近 1,000 米。',
    when: '雪一直铺到海拔 1,260 米的 Vallorcine 时。',
    tips: ['Belle Place Bas 是通到 Vallorcine 的另一条红道，长 3.8 公里。', 'Forêt Verte 没开的话，坐厢式缆车下山，末班 16:30。'],
  },
  'charles-bozon': {
    title: 'Charles Bozon，一路滑到 Chamonix',
    pitch: '从 Brévent 顶上滑两趟 Charles Bozon。第二趟接着走 Nants，穿过树林滑到 Chamonix：落差约 1,400 米。',
    when: '上午，并且 Nants 一直开放到山谷时。',
    tips: ['Charles Bozon 有一段坡度 60%。靠近山顶的 Variante Charles Bozon 平缓一些，最陡 27%。', 'Nants 的难点是窄，不是陡，而且低处要有雪。没开的话，坐 Planpraz 厢式缆车下山，末班 16:45。'],
  },
  floria: {
    title: 'Floria，再滑回 Les Praz',
    pitch: '先滑红道 Pylônes (Flégère)，再从最高的拖牵滑 Floria，然后滑 François Bonlieu，最后走 Lachenal 和 Les Praz：约 1,300 米落差，直到缆车站。',
    when: '天气稳定时。Floria 常因雪崩危险而关闭。',
    tips: ['其中最陡的是 François Bonlieu，有一段坡度 64%。', 'Les Praz 从树林里穿过，低处要有雪。没开的话，坐厢式缆车下山，末班 16:45。'],
  },
  'montets-steep': {
    title: 'Les Grands Montets 的黑道',
    pitch: "从 Bochard 顶站滑 Chamois (Grands Montets)，接又短又陡的 Remuaz，再从 La Herse 滑 Blanchots (Grands Montets)，下到 Argentière 的路上滑 Variante de l'Hôtel。",
    when: '寒冷、能见度好的日子。',
    tips: ['四条都有超过 50% 的陡坡。最陡的是 Remuaz，68%。', 'Pylônes (Grands Montets) 也从 La Herse 出发，也是黑道。OpenStreetMap 标为不压雪，所以没有放进来。'],
  },
};

export const must = {
  'pierre-a-ric': { title: '从 Bochard 滑到 Argentière', when: '上午，趁人还不多', why: '从 Les Grands Montets 最高的缆车滑到山谷，三条红道首尾相接，落差约 1,500 米。The Telegraph 推荐在清静的上午滑最后一段 Pierre à Ric。' },
  lachenal: { title: 'Lachenal', when: '上午，刚压好雪', why: '接近黑道的红道：上段又陡又窄，常常压得很好。从 Index 顶站下来，落差 660 米。' },
  aillouds: { title: 'Les Aillouds', when: '阴天也可以', why: 'Les Houches 的长蓝道，分三段：从 Prarion 山顶到山谷的缆车站，落差约 870 米。' },
  'foret-verte': { title: 'Belle Place Haut 与 Forêt Verte', when: '雪铺到 Vallorcine 时', why: '从 Tête de Balme 的开阔坡面滑进树林，一直到 Vallorcine。全程红道，落差将近 1,000 米。' },
  blanchots: { title: 'Blanchots (Brévent)', when: '上午', why: 'SeeChamonix 最喜欢的蓝道：比其他蓝道稍微背阴，人也更少，雪常常最好。' },
  kandahar: { title: 'Kandahar，也叫 La Verte des Houches', when: '一早，刚压好雪', why: '人人都能滑的世界杯速降赛道。Chamonix.net 给出的数据：赛道长 3,343 米，落差 870 米。' },
  'charles-bozon': { title: 'Charles Bozon 与 Nants', when: '上午，Nants 开放时', why: '从 Brévent 顶上一口气滑到 Chamonix：先是有 60% 陡坡的黑道，再是穿过树林的窄道。落差约 1,400 米。' },
  floria: { title: 'Floria', when: '开放而且天气稳定时', why: '又长又陡，从 Flégère 最高的拖牵出发。它常因雪崩危险而关闭，开了就别错过。' },
};

export const tips = {
  'les-aillouds-superieur-col-de-voza': '从 Prarion 到 Les Houches 的长蓝道，这是第一段。',
  'piste-a-leon': '蓝道，但有一段陡坡：47%。',
  'mur-des-epines-superieur': '下面接 Mur des Épines Intermédiaire 和 Mur des Épines Inférieur。',
  ecole: 'Prarion 顶上的短绿道，有自己的吊椅缆车。',
  'kandahar-superieur-la-cassure': '世界杯速降赛道的起点。',
  'verte-2000': '很短，几乎是平的，在海拔约 2,000 米处，有自己的拖牵。',
  'blanchots-brevent': 'SeeChamonix 说它比其他蓝道更背阴，人也更少，雪常常最好。',
  'charles-bozon': '从 Brévent 最高处出发。有一段坡度 60%。',
  nants: '穿过树林通到 Chamonix 的窄道。低处要有雪。',
  libellules: '绿道，有带坡边的弯道和可以玩的小地形。',
  lachenal: '上段又陡又窄，常常压得很好。',
  floria: '常因雪崩危险而关闭。',
  'les-praz': '穿过树林，滑到 Flégère 厢式缆车站。低处要有雪。',
  arolles: '蓝道，但有一段陡坡：47%。',
  'pierre-a-ric': '回 Argentière 的路。下午人很多。',
  'liaison-balme': '又长又缓：最陡 19%。',
  'foret-verte': '穿过树林通到 Vallorcine。',
};
