// Simplified Chinese for this resort. Keys are the ids and English phrases used in the catalogue and routes.
// `npm test` fails if a route, tip or phrase has no translation here, or if a number was dropped.
// What belongs to Val Thorens and Orelle comes from resorts/val-thorens, with the ids this map uses.
import * as thorens from '../val-thorens/zh.mjs';

const { arolles, tetras, ...thorensTips } = thorens.tips;
const pick = (all, ...ids) => Object.fromEntries(ids.map((id) => [id, all[id]]));

export const sectors = {
  saulire: 'Saulire、Vizelle 与 Verdons', creux: 'Creux、Pralong 与 Chanrossa', loze: 'Chenus 与 Col de la Loze', praz: 'Le Praz、Village 与 La Tania', moriond: 'Moriond',
  burgin: 'Saulire 与 Burgin', altiport: 'Altiport 与 Pic Bleu', tougnete: 'Tougnète 与 Roc de Fer', mottaret: 'Mottaret 与 3 Marches', vallon: 'Mont Vallon 与 Col de la Chambre',
  martin: 'Saint-Martin', marches: '3 Marches 与 Bettex', bruyeres: 'Mont de la Chambre 与 Bruyères', masse: 'La Masse', ...thorens.sectors,
};

export const best = { ...thorens.best, Morning: '上午', 'Late afternoon': '傍晚前' };

export const routes = {
  'val-thorens-courchevel': {
    title: '从 Val Thorens 到 Courchevel 往返',
    pitch: '上午穿过 Méribel 到 Courchevel，绕 Col de la Loze 一圈，再经 Saulire 和 Côte Brune 回家。',
    when: '选晴朗无风的日子，坐头班缆车。大风会让山谷之间的缆车停运。',
    tips: ['请在 15:45 前赶到 Plattières 厢式缆车。回家的最后一条缆车 Côte Brune 16:15 停。', '时间紧？跳过 Chenus 和 Col de la Loze，直接坐 Verdons 厢式缆车上山。', 'Ours 几乎是平的，穿过自然保护区时要保持速度。'],
  },
  'courchevel-val-thorens': {
    title: '从 Courchevel 到 Val Thorens 往返',
    pitch: '坐四趟缆车到全区海拔最高的村子，从 Péclet 山顶滑大红道 Christine，再沿轻松的蓝道回到 Mottaret，坐缆车回家。',
    when: '选晴朗无风的日子，坐头班缆车。',
    tips: ['请在 15:00 前离开 Val Thorens。回家要靠 Mottaret 的 Pas du Lac 厢式缆车，16:20 停。', '从 Péclet 下来也可以滑蓝道 Tête Ronde。'],
  },
  'meribel-three-valleys': {
    title: '从 Méribel 出发，一天滑遍三座山谷',
    pitch: 'Méribel 在正中间，一天就能滑到两边：趁雪新鲜先去 Courchevel，中午到 Val Thorens，最后一路轻松滑回家。',
    when: '选晴朗无风的日子。坐 Saulire 厢式缆车上山，能赶在 Courchevel 的人群之前。',
    tips: ['离开 Val Thorens 的最后一条缆车是 3 Vallées chair（吊椅缆车），16:30 停。到顶之后一路下坡，直到 Méribel。', '时间紧？从 Saulire 山顶沿 Marcassin 和 Aigle 直接滑到 Mottaret，跳过 Courchevel。'],
  },
  'menuires-courchevel': {
    title: '从 Les Menuires 到 Courchevel 往返',
    pitch: '去程沿长长的蓝道经过 Saint-Martin 和 Méribel，滑下著名的 Combe de la Saulire，回程翻过 Côte Brune。',
    when: '选晴朗无风的日子，坐头班缆车。',
    tips: ['坐 Saulire 大型缆车可以从 Courchevel 直接回到山顶，16:30 停。但请在 15:45 前赶到 Mottaret：Côte Brune 16:15 停。', '没赶上 Côte Brune？从 Mottaret 坐 Combes 1、Combes 2 和 Roc de Tougne，开到 16:30，再沿 Teppes 和 La Violette 滑回 Les Menuires。'],
  },
  'saint-martin-val-thorens': {
    title: '从 Saint-Martin 到 Val Thorens，全程蓝道',
    pitch: '从头到尾滑遍整座 Belleville 山谷再回来，一条红道都不用滑。',
    when: '选晴天。这里的山坡又高又开阔，看得清路才好滑。',
    tips: ['能不能回家取决于 Roc 2，它 16:25 停。', 'Boulevard Cumin 又长又平，放开滑，别减速。'],
  },
  'four-valleys': {
    title: '一天四座山谷',
    pitch: 'Courchevel、Val Thorens、Orelle、Les Menuires 和 Saint-Martin，从 Méribel 出发，回到 Méribel。只适合体力好、不怎么停下来休息的人。',
    when: '冬末晴朗无风的日子，那时缆车开得更晚。',
    tips: ['节奏由两条缆车决定：Grand Fond 16:00 停，Rosaël 16:10 停。请在中午前到 Val Thorens。', '到 Val Thorens 时已经晚了？跳过 Orelle，坐 3 Vallées chair（吊椅缆车）回 Méribel。'],
  },
  'courchevel-reds': {
    title: 'Courchevel 上方的大红道',
    pitch: '先滑 Combe de la Saulire，再滑 Marmottes、Jean Pachod 和 Park City，都在村子上方，彼此挨着。',
    when: '一早。Combe de la Saulire 上午过半就人多了。',
    tips: ['这几条红道里，Marmottes 最陡。', 'Saulire 大型缆车 9:10 开。要是排队，就坐旁边的 Vizelle 厢式缆车。'],
  },
  'courchevel-blues': {
    title: 'Courchevel 蓝道之旅',
    pitch: '从 Vizelle 山顶滑长长的 Creux，再去安静的 Moriond，回程经过小机场。',
    when: '早点出发：Creux 在人群到来之前最好滑。',
    tips: ['Creux 开头最陡，之后就很轻松了。', '在 Altiport 可以看飞机降落在又短又斜的跑道上。'],
  },
  'la-tania-forest': {
    title: '穿过树林到 La Tania',
    pitch: '两条穿过树林的长雪道通到 La Tania，一条蓝道、一条绿道，然后上 Col de la Loze 看风景。',
    when: '阴天或下雪时：在树林之间仍然看得清雪面。',
    tips: ['天气差时，跳过 Dou des Lanches 吊椅缆车。Col de la Loze 没有遮挡，风很大。', 'Plan Fontaine 是将近 4 公里的绿道，适合全家一起滑。'],
  },
  moriond: {
    title: '安静的 Moriond',
    pitch: '有趣的红道和起伏的蓝道，在 Courchevel 的另一侧，从别的山谷来的人大多滑不到这里。',
    when: '哪天都行，假期也可以。这里比 1850 上方的山坡安静。',
    tips: ['Chapelets 和 Rochers 从同一条吊椅缆车出发，两条都滑。', '去 Pyramides 要坐很长的拖牵，一共有两条。'],
  },
  'blacks-to-le-praz': {
    title: '通往 Le Praz 的长黑道',
    pitch: "两条黑道穿过树林，直下最低的村子：Jean Blanc，以及 2023 年世锦赛的滑降赛道 L'Éclipse。",
    when: '低处雪况好的时候。两条的终点都在海拔 1,500 米以下。',
    tips: ["L'Éclipse 要趁刚压好雪时滑，陡坡很长。", 'Jean Blanc 上常有大雪包。'],
  },
  'saulire-blacks': {
    title: 'Saulire 周边的黑道',
    pitch: 'Piste M、Suisses 和 Chanrossa，最后滑 Combe des Pylônes，中间的缆车都很短。',
    when: '上午过半以后。Chanrossa 顶部要晒一会儿太阳才会变软。',
    tips: ['先在缆车上看清楚再滑。没压雪的时候会长出雪包。', '想绕开 Chanrossa，就滑红道 Jean Pachod。'],
  },
  'saulire-west': {
    title: 'Saulire 从顶滑到底',
    pitch: 'Mauduit 一路滑到村里，落差超过 1,000 米，然后再从同一座山换两种滑法下来。',
    when: '一早趁刚压好雪，或者下午这一侧有太阳的时候。',
    tips: ['Lapin 通到海拔 1,420 米的 Méribel Village。坐 Golf 吊椅缆车回来，16:30 停。', 'Couloir Tournier 也从山顶出发，坡度超过 70 %，留给高手。'],
  },
  'mont-vallon': {
    title: 'Mont Vallon，滑两遍',
    pitch: '一条缆车，一座巨大的山谷，还有 Méribel 最好的红道。滑完坐上去，再滑一遍。',
    when: '上午，趁雪包还没长出来。',
    tips: ['开头又窄又陡，几百米之后就开阔了。', 'Mont Vallon 9:30 开，16:05 停。', '从 Plattières 到缆车下站，也可以走蓝道 Bouvreuil Bleu。'],
  },
  'roc-de-fer': {
    title: 'Tougnète 与 Roc de Fer',
    pitch: '沿山脊滑行，两边山谷尽收眼底，再滑世锦赛雪道 Roc de Fer，最后以 Faon 收尾。',
    when: '上午：这些坡面朝东，最先见到太阳。',
    tips: ['作为蓝道，Roc de Fer 有几小段比较陡。', '黑道 Face 也从同一条吊椅缆车出发，它是 1992 年冬奥会的女子滑降赛道。'],
  },
  'meribel-greens': {
    title: '树林里的绿道',
    pitch: 'Altiport 周围的轻松绿道，其中两条专为孩子设计，上山下山都坐厢式缆车。',
    when: '10:00 以后，等滑雪学校的人上了山。天气不好时也合适。',
    tips: ['最长的是 Blanchot：从 Altiport 吊椅缆车顶站出发，约 2.5 公里。', '这里没有绿道通到村里。请在 16:50 前坐 Rhodos 厢式缆车下山。'],
  },
  'la-masse': {
    title: 'La Masse，安静的一侧',
    pitch: '坐一趟厢式缆车到海拔 2,785 米，就在村子对面。长红道 Fred Covili、蓝道 Bouquetin，雪质也保持得好。',
    when: '什么时候都行。坡面朝北，雪一直是冷的。',
    tips: ['滑得好的人可以试试黑道 Dame Blanche，从 Masse 拖牵顶站出发。', '厢式缆车 16:05 停。'],
  },
  'menuires-blues': {
    title: 'Les Menuires 蓝道之旅',
    pitch: '村子上方宽阔向阳的山坡：3 Marches、长绿道 La Violette，以及从山脊滑下来的 Mont de la Chambre。',
    when: '上午晚些时候一直到末班缆车。这些山坡下午有太阳。',
    tips: ['La Violette 是 Les 3 Vallées 最长的绿道之一。', '在 Mont de la Chambre 山顶，请走 Les Menuires 这一侧。Pluviomètre 通往 Val Thorens，Lac de la Chambre 通往 Méribel。'],
  },
  'saint-martin-quiet': {
    title: 'Jérusalem 与 Pramint',
    pitch: '全区最受喜爱的两条雪道，穿过开阔的草坡，滑到一座古老的石头村庄。',
    when: '雪况好的时候都行。春天要赶在雪变软之前。',
    tips: ['只滑蓝道？跳过 Pramint，把 Jérusalem 滑两遍。', '从 Saint-Martin Express 顶站沿山脊走一小段，才是 Jérusalem 的起点。'],
  },
  'caron-to-menuires': {
    title: '从 Cime Caron 滑到 Les Menuires',
    pitch: '约 9 公里不用坐缆车：从海拔将近 3,200 米的 Cime Caron，一路滑到海拔 1,730 米的 Les Menuires。',
    when: '9:30 的头班大型缆车。',
    tips: ['最后一段 Boulevard Cumin 又长又平，放开滑，别减速。', '要回 Val Thorens，请在 16:25 前坐上 Mont de la Chambre 吊椅缆车。'],
  },
  ...pick(thorens.routes, 'one-day-orelle', 'caron-three-ways', 'fourth-valley', 'lory', 'boismint', 'first-greens', 'antide-green'),
};

export const tips = {
  ...thorensTips, 'arolles-val-thorens': arolles, 'tetras-val-thorens': tetras,
  'combe-de-la-saulire': '趁刚压好雪时最好滑，上午过半就人多了。从 Méribel 上来的头班厢式缆车，比 Courchevel 的人群到得早。',
  'grand-couloir': '从不压雪，顶部坡度超过 70 %。只适合高手，而且要雪况好。',
  'piste-m': '在 Vizelle 下方，又长又陡。没压雪的时候会长出雪包。',
  verdons: '宽阔的绿道，所有人都沿它回 Courchevel 1850，所以傍晚前人很多。',
  creux: '全长超过 4 公里，开头最陡。傍晚前人多，雪面也乱。',
  suisses: '坡面朝东北，雪质保持得好。局部坡度超过 50 %。',
  chanrossa: '等太阳把顶部晒软再滑。想绕开就走红道 Jean Pachod。',
  'dou-des-lanches': '又陡又快，就在同名吊椅缆车旁边。',
  'l-eclipse': '2023 年世锦赛的滑降赛道，一直通到 Le Praz。',
  'jean-blanc': '穿过树林，又长又陡，常有大雪包。终点在海拔 1,500 米以下，低处雪况好才能滑。',
  loze: '开头有起伏，接着一面陡墙，最后是穿过冷杉林的平缓长坡。',
  'petit-dou': '短而多变，离 Courchevel 1850 很近，通常人不多。',
  folyeres: '在树林之间滑到 La Tania。高处看不清时，这里仍然好滑。',
  'plan-fontaine': '将近 4 公里的轻松绿道，穿过树林到 La Tania。',
  murettes: '穿过树林到 Le Praz 的安静红道。',
  chapelets: '旺季也很安静。开头较陡，之后就轻松了。',
  'rochers-courchevel': '地形有趣，常常几乎没人。',
  mauduit: '落差超过 1,000 米，从 Saulire 山顶附近一直滑到 Méribel 村中心。',
  'couloir-tournier': 'Méribel 一侧最陡的雪道：顶部超过 70 %，进去之后就没有别的出路。只适合高手。',
  biche: '从 Saulire 山顶下来的蓝道，接 Marmotte 就能往村里滑。',
  'blanchot-meribel': '从 Altiport 吊椅缆车顶站出发的宽阔绿道，约 2.5 公里。适合第一次滑长雪道。',
  'pic-bleu': '从 Col de la Loze 下来的安静雪道，两旁是树林。',
  lapin: '在树林里蜿蜒而下，通到 Méribel Village。能见度差时也好滑。',
  'piste-des-animaux': '给孩子玩的趣味雪道。',
  'piste-des-inuits': '给孩子玩的趣味雪道。',
  'roc-de-fer': '从 Olympic 吊椅缆车顶站出发。作为蓝道，有几段比较陡。',
  face: '1992 年冬奥会的女子滑降赛道。开头非常陡，常有雪包。',
  choucas: '坡面朝东北，雪质保持得好。',
  faon: '平顺而蜿蜒，适合热身，下面接 Lièvre。',
  raffort: '安静，两旁是树林和老木屋，通到小村 Le Raffort。坐 Olympe 厢式缆车回 Méribel。',
  villages: '超过 4 公里，通往 Les Allues，终点海拔 1,130 米。低处有雪才能滑。坐 Olympe 厢式缆车回来。',
  bartavelle: '又陡，又特意不压雪，雪包很多。坡面朝北，到傍晚雪质仍然不错。',
  truite: '从 Mottaret 到 Méribel 的轻松绿道。',
  'combe-du-vallon': '开头在海拔 2,900 米附近，又窄又陡，之后变宽。晚些时候常有雪包。',
  ours: '几乎是平的，穿过 Tuéda 自然保护区到 Mottaret。要保持速度。',
  'lac-de-la-chambre': '从 Val Thorens 去 Méribel 的轻松走法，将近 5 公里。',
  jerusalem: '在开阔的草坡上起伏，远离缆车。起点要沿山脊走一小段。',
  pramint: '常被忽略。比 Jérusalem 更陡更窄，雪质也保持得更好。',
  'la-violette': '将近 4 公里的轻松绿道。坡面朝西，能晒到一天里最后的太阳。',
  allamands: '有弯道，有长长的快速路段，还有几小段陡坡。',
  '4-vents': '适合刻滑长弯，还能看到勃朗峰。',
  'mont-de-la-chambre': '又宽又缓，从山脊滑到 Les Menuires。',
  'leo-lacroix': '开头很陡，落差超过 640 米。只适合高手。',
  'fred-covili': '沿 Combe de la Masse 而下的长弯红道，适合刻滑。',
  bouquetin: '从 La Masse 山顶下来的蓝道。',
  'dame-blanche': '从头陡到尾，从 Masse 拖牵顶站出发。',
};

export const must = {
  saulire: { title: 'Combe de la Saulire', when: '头班缆车', why: '来 Courchevel 必滑的红道：2.5 公里，沿一个巨大的开阔雪盆而下。顶部最陡。要赶在人群之前去。' },
  'combe-du-vallon': { title: 'Combe du Vallon', when: '上午', why: 'Méribel 最好的长红道：从 Mont Vallon 山顶出发，3 公里，落差约 950 米，独占一座山谷。' },
  creux: { title: 'Creux', when: '一早', why: '超过 4 公里的蓝道，从 Saulire 山顶出发，沿宽阔起伏的山谷滑进树林。' },
  mauduit: { title: 'Mauduit', when: '一早，或者傍晚前', why: '落差超过 1,000 米，从 Saulire 山顶附近的开阔雪坡出发，穿过树林滑到 Méribel。' },
  jerusalem: { title: 'Jérusalem', when: '雪况好的时候都行', why: '3.6 公里的蓝道，在开阔的草坡上起伏着滑向 Saint-Martin，远离缆车和人群。' },
  'l-eclipse': { title: "L'Éclipse", when: '刚压好雪时', why: '2023 年世锦赛的滑降赛道：到 Le Praz 落差超过 800 米，几乎从头陡到尾。只适合高手。' },
  'fred-covili': { title: 'Fred Covili 与 Bouquetin', when: '什么时候都行：坡面朝北', why: '一条红道和一条蓝道，都从 La Masse 同一个山顶出发。两条都很长，弯道很多，整座山谷尽收眼底。' },
  'roc-de-fer': { title: 'Roc de Fer', when: '上午', why: '可以当蓝道来滑的比赛雪道：3 公里，落差 700 米，为 2023 年世锦赛重新修整过。' },
  'lac-de-la-chambre': { title: 'Lac de la Chambre', when: '晴天都行', why: '从 Val Thorens 去 Méribel 的轻松走法，也是最长的蓝道之一：从山脊出发，将近 5 公里。' },
  chapelets: { title: 'Chapelets', when: '一早', why: 'Courchevel 最边上的雪道，旁边是原始的 Avals 山谷。2 公里的平顺红道，假期也很安静。' },
  'dame-blanche': { title: 'Dame Blanche', when: '雪况好的时候都行', why: 'La Masse 的黑道：从头陡到尾，局部超过 50 %，雪质保持得好。' },
  face: { title: 'Face', when: '上午，刚压好雪时', why: '1992 年冬奥会的女子滑降赛道。开头非常陡，越往下越轻松。常有雪包。' },
  'plan-fontaine': { title: 'Plan Fontaine', when: '什么时候都行，天气差也可以', why: '将近 4 公里的绿道，穿过树林到 La Tania。Courchevel 最适合初学者的长雪道。' },
  'la-violette': { title: 'La Violette', when: '傍晚前', why: 'Les Menuires 上方将近 4 公里的绿道。坡面朝西，能晒到一天里最后的太阳。' },
  ...pick(thorens.must, 'audzin', 'combe-de-caron', 'lory', 'tetras'),
};
