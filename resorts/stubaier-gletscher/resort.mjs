// Everything specific to the Stubai Glacier that is not a piste (catalogue.mjs), a route (routes.mjs) or a translation (zh.mjs).
// See resorts/README.md for what each setting does. Only name and bbox are required.

// Off the marked slopes this is a glacier with crevasses: unofficial runs are left out, and so are the long tours into the Ötztal.
const LEAVE_OUT = /^(Gaches Eck|Ötztal|Gamsgartenschuss|Jakobsleiter)$/;

export default {
  name: 'Stubai Glacier',
  bbox: [11.04, 46.95, 11.2, 47.05], // west, south, east, north
  season: '2026-27',
  official: { total: 36, blue: 17, red: 11, black: 1, lifts: 26 },
  grades: { novice: 'blue', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black' }, // Austria has no green
  grid: 96, // finer heights for the camera: the valley to Mutterberg is narrow, and with 48 its end is just off the screen
  bearing: 225, // looking south-west, the same way round as the printed map
  links: [['stubaier-gletscher.com', 'https://www.stubaier-gletscher.com/en/winter/']],
  patrol: [['Stubai Glacier', '0043 5226 8141 160', '+4352268141160']],
  emergency: '112',
  villages: [['Mutterberg', 11.1585, 47.0122], ['Fernau', 11.1412, 46.9973], ['Eisgrat', 11.1152, 46.9873], ['Gamsgarten', 11.1201, 46.9965]],
  peaksAbove: 3280,

  // ── tidying the OpenStreetMap data ──
  skip: (w) => LEAVE_OUT.test(w.tags['piste:name'] ?? w.tags.name ?? '') || w.tags['piste:type'] === 'skitour' || (!w.tags.name && w.tags['piste:difficulty'] === 'freeride') || /^(goods|station)$/.test(w.tags.aerialway ?? '') || (w.tags.aerialway && !w.tags.name),
  unlisted: /^(Kitz|Big Family Slopestyle|Grubenschuss|Eisjochferner|Skiweg Daunferner)$/, // not on the official map: drawn as thin links
  liftNames: {
    'Eisgratbahn 1': '3S Eisgrat I', 'Eisgratbahn 2': '3S Eisgrat II', 'Gamsgartenbahn I': 'Gamsgarten I', 'Gamsgarten 2': 'Gamsgarten II', Schaufeljochbahn: 'Schaufeljoch', '6er Sesselbahn Eisjoch': 'Eisjoch', '8er Sesselbahn Rotadl': 'Rotadl',
    '6er Sesselbahn Fernau': 'Fernau', 'Schlepplift Fernau': 'Fernau SL', '6er Sessellift Murmelebahn': 'Murmele', '4er Sesselbahn Daunjoch': 'Daunjoch', 'Doppelsesselbahn Pfaffengrat': 'Pfaffengrat', 'Doppelsesselbahn Wildspitz': 'Wildspitz',
    'Schlepplift Gaiskarferner': 'Gaiskarferner', 'Schlepplift Daunferner I': 'Daunferner I', 'Schlepplift Daunferner II': 'Daunferner II', 'Schlepplift Daunscharte': 'Daunscharte', 'ZOO-Shuttle': 'Zoo-Shuttle',
  },
  // On the official map but not in OpenStreetMap. The ends are read from that map and fit the heights and the length the resort gives (3,054 to 3,143 m, 378 m).
  addLifts: [{ name: 'Windachferner', kind: 't-bar', capacity: 1160, line: [[11.1039, 46.9773], [11.1085, 46.9758]] }],

  // ── lift hours: the resort gives one timetable for the gondolas and one for all other lifts. The last ride up from the valley is at 15:45, the last ride down at 16:15.
  // For riding up from the middle station it gives no time of its own, so the earlier one counts there too. ──
  hoursAsOf: '2026-12-31', status: 'https://www.stubaier-gletscher.com/en/stubai-live/open-facilities/',
  hours: {
    ...Object.fromEntries(['3s-eisgrat-i', '3s-eisgrat-ii', 'gamsgarten-i', 'gamsgarten-ii'].map((id) => [id, '8:30–15:45'])),
    ...Object.fromEntries(['schaufeljoch', 'rotadl', 'eisjoch', 'fernau', 'fernau-sl', 'murmele', 'daunjoch', 'pfaffengrat', 'wildspitz', 'gaiskarferner', 'windachferner', 'daunferner-i', 'daunferner-ii', 'daunscharte', 'kitzlift', 'ubungslift-gamsgarten', 'zoo-shuttle', 'zauberteppich-eisgrat'].map((id) => [id, '8:30–16:00'])),
  },
  hoursDown: Object.fromEntries(['3s-eisgrat-i', '3s-eisgrat-ii', 'gamsgarten-i', 'gamsgarten-ii'].map((id) => [id, '8:30–16:15'])),
  lastLifts: [['Mutterberg', ['3s-eisgrat-ii', 'gamsgarten-ii']]], // riding down: no groomed piste goes to the valley

  // ── "ski it all" ──
  avoidLifts: ['zoo-shuttle', 'kitzlift', 'ubungslift-gamsgarten', 'zauberteppich-eisgrat'], // snow park and practice lifts
  days: [
    { title: 'Eisgrat, Gaiskarferner & Fernau', start: '3s-eisgrat-i', sectors: ['eisgrat', 'fernau'] },
    { title: 'Gamsgarten, Daunferner & Mutterberg', start: 'gamsgarten-i', sectors: ['gamsgarten', 'daunferner', 'valley'] },
  ],

  // ── wording that only fits this resort ──
  text: {
    en: { ungroomed: 'Ski route: marked and protected against avalanches, but not groomed or patrolled. Only for people with alpine experience, or with an instructor.', extrasNote: 'Ski routes in the same area, for experienced skiers when they are open.', dashed: 'Dashed lines are ski routes.' },
    zh: { ungroomed: '滑雪路线（Skiroute）：有标识，也有雪崩防护，但不压雪、不巡逻。只适合有高山经验的人，或有教练带领的人。', extrasNote: '同一区域的滑雪路线，适合有经验的人在开放时去滑。', dashed: '虚线是滑雪路线（Skiroute）。' },
  },
  advice: {
    en: [
      'No groomed piste goes down to the valley. Ski routes 34 and 35 do. Everyone else rides a gondola down, and the last one leaves the top at 16:15. The last ride up from the valley is at 15:45.',
      'This is a glacier with crevasses. Stay on the marked pistes and ski routes, even where the snow beside them looks easy.',
      'The pistes start between 2,600 and 3,200 m. It is colder and windier than in the valley, and high lifts can stand still in strong wind.',
    ],
    zh: [
      '没有压雪道通到谷底，只有滑雪路线 34 和 35 可以滑到。其他人都坐厢式缆车下山，山上末班 16:15。从谷底上山的末班是 15:45。',
      '这里是有冰裂缝的冰川。请只在有标识的雪道和滑雪路线上滑，旁边的雪看起来再好滑也不要出去。',
      '雪道的起点在海拔 2,600 到 3,200 米之间，比山谷更冷、风更大。大风时，高处的缆车可能停开。',
    ],
  },
  credits: {
    en: 'Route advice draws on what the Stubai Glacier itself publishes about its runs.',
    zh: '路线建议参考了 Stubai Glacier 官方对各条雪道的介绍。',
  },
};
