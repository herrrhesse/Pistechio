// Simplified Chinese for this resort. Keys are the ids and English phrases used in the catalogue and routes.
// `npm test` fails if a route, tip or phrase has no translation here, or if a number was dropped.
export const sectors = {
  eisgrat: 'Eisgrat 与 Schaufeljoch', gamsgarten: 'Gamsgarten 与 Daunjoch', daunferner: 'Daunferner 与 Rotadl', fernau: 'Fernau 与 Gaiskarferner', valley: '下到 Mutterberg',
};

export const best = { 'First thing': '一早', Morning: '上午' };

export const routes = {
  'one-day': {
    title: '一日精华，滑遍各座冰川',
    pitch: '全程压雪的红道和蓝道，走遍各座冰川：先滑 Gaiskarferner，再滑两条通到中间站的长雪道，然后上到海拔 3,210 米，滑 Daunferner 和 Daunscharte。',
    when: '选晴天，坐 8:30 的头班缆车。',
    tips: ['大风关了高处的缆车？改从 Eisgrat 滑 19 Obere Silberschneid 和 20 Untere Silberschneid，它们的位置更低。', '请在 16:00 前回到 Gamsgarten。下山的末班缆车 16:15 开。'],
  },
  'to-the-valley': {
    title: '一路滑到谷底的长下坡',
    pitch: '从海拔 3,210 米的 Wildspitz 吊椅缆车顶站，一直滑到 Mutterberg 停车场：7 Daunferner、滑雪路线 35 Wilde Grube，再接 28 Skiweg Mutterberg。雪场说这是全区最长的一条，有 10 公里。',
    when: '只有滑雪路线 35 开放时才能滑。出发前先看 Gamsgarten 的告示牌。',
    tips: ['Wilde Grube 是滑雪路线：有标识，但不压雪、不巡逻。雪场要求有高山经验，或有教练带领。', '临时改主意？7 Daunferner 也通到 Gamsgarten，从那里坐缆车下山。'],
  },
  'glacier-blues': {
    title: '高海拔蓝道，一座冰川接一座冰川',
    pitch: '从 Schaufeljoch、Fernau 吊椅缆车、Rotadl 和 Eisjoch 出发的十条蓝道，一条红道都不用滑。',
    when: '选晴天。Schaufeljoch 和 Eisjoch 的雪道起点在海拔 3,100 米以上，云里几乎什么都看不见。',
    tips: ['4 Schaufelschuss 从头到尾坡度均匀。觉得太陡，就留在 Gamsgarten 较低的雪道上滑。', '1 Seeblick 中段较陡。请放宽弯道，或者留到上午快结束时再滑。'],
  },
  'first-blues': {
    title: '第一条长蓝道',
    pitch: '先在 Murmele 吊椅缆车旁滑几趟又短又缓的蓝道，再来一次真正的下山：从 Rotadl 顶站滑 6 Skiweg Eisgrat 和 1 Seeblick。',
    when: '随时都行。最后一趟下山之前，一直都在 Gamsgarten 缆车站附近。',
    tips: ['刚学滑雪？先去 Gamsgarten 缆车站旁的练习区，那里有 Kitzlift 和魔毯。', '1 Seeblick 中段较陡。还没准备好？在 Murmele 再滑一趟，然后坐缆车下山。'],
  },
  daunferner: {
    title: 'Daunferner 与 Daunscharte',
    pitch: '冰川深处的三条拖牵，旁边是宽阔的蓝道和红道 9 Kogelferner。坡面背着太阳，雪一直很冷。',
    when: '随时都行。这里的坡大多朝北和东北。',
    tips: ['除了 Rotadl，这里的缆车都是拖牵。滑单板的话，记得安排休息。', '26 Daunfernerschuss 是直接回 Gamsgarten 的路，到坡底再走 25 Süd-Ost Tangente 就到缆车。'],
  },
  silberschneid: {
    title: '通往中间站的红道',
    pitch: '19 Obere Silberschneid 和 20 Untere Silberschneid 从 Eisgrat 一路下到中间站，落差将近 600 米。22 Gamsgarten 也通到同一个地方，16 Pfaffenschneid 则从 Fernau 吊椅缆车顶站下来与它们会合。',
    when: '一早，趁刚压好雪。',
    tips: ['两条 Silberschneid 都有超过 40% 的陡坡。天冷人多时会结冰。', '到了中间站，可以再上 Eisgrat，也可以上 Gamsgarten。'],
  },
  steep: {
    title: 'Daunhill 与陡红道',
    pitch: '先滑两趟 27 Daunhill，这里唯一的黑道，再滑两条陡红道：29 Rotadl 和 2 Steilhang。',
    when: '上午。Daunhill 朝东南，最先晒到太阳。',
    tips: ['雪场标的 Daunhill 最大坡度是 60%。最陡的一段在出发后不久。', 'Daunjoch 吊椅缆车就在雪道旁边，上山途中先看一看，再决定滑不滑。'],
  },
  'ski-routes': {
    title: '五条滑雪路线，只适合高手',
    pitch: '一天滑完七条滑雪路线里的五条：40 Fernau Mauer、36 Schartenschuss、37 Steile Zunge、39 Kanonenrohr，最后从 34 Fernau 滑到谷底。',
    when: '雪厚而稳定，而且五条都开放的时候。',
    tips: ['34 Fernau 被标为极限滑雪路线：很窄，有摔落危险。没有把握就坐缆车下山。', '滑雪路线不压雪、不巡逻。请先看雪崩预报，不要单独去，也不要滑出标识：旁边可能有冰裂缝。'],
  },
};

export const must = {
  daunhill: { title: '27 Daunhill', when: '上午', why: '唯一的黑道。雪场说这是最陡的一条，最大坡度 60%。它有自己的吊椅缆车，可以一趟接一趟地滑。' },
  valley: { title: '7 Daunferner、35 Wilde Grube 与 28 Skiweg Mutterberg', when: '滑雪路线 35 开放时', why: '从海拔 3,210 米一口气滑到谷底，落差约 1,500 米。中间一段是不压雪的滑雪路线，适合有高山经验的人。' },
  silberschneid: { title: '19 与 20 Silberschneid', when: '一早，刚压好雪', why: '两条红道首尾相接，从 Eisgrat 滑到中间站，落差将近 600 米，每条都有一段陡坡。' },
  pfaffenschneid: { title: '16 Pfaffenschneid', when: '上午', why: '最长的压雪红道：从 Fernau 吊椅缆车顶站出发，全长 2.2 公里。大部分路段起伏平缓，快到底时突然变陡。' },
  daunferner: { title: '7 Daunferner', when: '随时都行：一直背阴', why: '最长的压雪道：3.1 公里的蓝道，从 Wildspitz 吊椅缆车顶站穿过冰川，滑到 Gamsgarten。' },
  gaiskarferner: { title: '12 Gaiskarferner', when: '上午，天气晴朗时', why: '从 Schaufeljoch 翻过山脊，在向阳一侧的红道。秋天，Stubai Zoo 单板公园也在这里。' },
};

export const tips = {
  '1-seeblick': '从 Eisgrat 到 Gamsgarten 的主要蓝道。中段较陡。',
  '4-schaufelschuss': '起点就在 Schaufeljoch 厢式缆车顶站下方，从上到下坡度均匀。',
  '7-daunferner': '这里最长的压雪道，又宽又匀，雪也冷。',
  '16-pfaffenschneid': '开头平缓，快到底时才有陡坡。',
  '19-obere-silberschneid': '下面直接接 20 Untere Silberschneid，一路滑到中间站。',
  '23-big-family-schuss': '又短又宽，就在 Murmele 吊椅缆车旁边，适合用来热身。',
  '24-skiweg-murmele': '一条平路，从 Daunjoch 吊椅缆车通到 Murmele 的底站。',
  '27-daunhill': '雪场说这是最陡的雪道，最大坡度 60%。',
  '28-skiweg-mutterberg': '只连接谷底的两个缆车站。要从滑雪路线 34 和 35 才能到。',
  '34-fernau': '被标为极限滑雪路线：很窄，有摔落危险。只适合有高山技能的老手。',
  '35-wilde-grube': "指示牌上也可能写作 Wilde Grub'n。上接 7 Daunferner，下接 28 Skiweg Mutterberg，是这里最长的一条。",
  '40-fernau-mauer': '从 Fernau 雪坡的顶部离开，到很低的地方才汇入 21 Falwesuna。确定开放了再下去。',
};
