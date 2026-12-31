// Numbers, names and colours read by eye from the resort's own list of pistes (map.kitzski.at, on 31 December 2026) and from its printed map, in a copy of February 2026.
// The official colour always wins over OpenStreetMap's. The form of an entry is explained in resorts/tignes-valdisere/catalogue.mjs.
// The signs show the numbers, and one name often covers several runs, so the numbers are part of the names. n: a ski route, which is not a piste.
// The resort gives its ski routes no colour. Theirs is OpenStreetMap's difficulty.
//
// Where the two sources differ: 39, 42, 11a, 67a and 70c are only on the printed map. The run with no number in the list is 68a on the map.
// Below the top of Pengelstein I the map has a short 30a, which the list does not know and OpenStreetMap has as part of 30.
export const SECTORS = {
  horn: { name: 'Kitzbüheler Horn', side: 'Kitzbühel' },
  bichlalm: { name: 'Bichlalm', side: 'Kitzbühel' },
  hahnenkamm: { name: 'Hahnenkamm & Streif', side: 'Kitzbühel' },
  steinbergkogel: { name: 'Steinbergkogel', side: 'Kitzbühel' },
  ehrenbachhoehe: { name: 'Ehrenbachhöhe & Fleckalm', side: 'Kirchberg' },
  pengelstein: { name: 'Pengelstein', side: 'Kirchberg' },
  gaisberg: { name: 'Gaisberg', side: 'Kirchberg' },
  jochberg: { name: 'Wurzhöhe & Bärenbadkogel', side: 'Jochberg' },
  resterhoehe: { name: 'Resterhöhe & Zweitausender', side: 'Pass Thurn' },
};

export const OFFICIAL = {
  horn: [
    ['1 Brunellenfeld', 'red', ['Brunellenfeld']],
    ['2 Lärchenhang', 'black', ['Larchenhang']],
    ['2a Pletzerwald', 'blue', ['Pletzerwald']],
    ['3 Hagstein', 'blue', ['Hagstein'], { best: 'Morning', tip: 'The long blue from the Kitzbüheler Horn to the town. It faces south-west.' }],
    ['4 Raintal', 'red', ['Raintal#intermediate']],
    ['4a Raintal', 'black', ['Raintal#advanced']],
    ['5 Unterberg', 'red', ['Unterberg'], { n: true }],
    ['6 Horn-Standard', 'black', ['Horn-Standard'], { n: true }],
    ['11 Hornköpfl direkt', 'black', ['way:720155231']],
    ['11a Hornköpfl direkt', 'black', ['way:622407117']],
    ['12 Rote Teufel Trainingsstrecke', 'red', ['Rote Teufel Trainingsstrecke']],
    ['13 Hornköpfl-Süd', 'red', ['Hornköpfl-Süd']],
    ['14 Hornköpfl', 'red', ['way:325289743', 'Alpenhaus']], // the resort counts the slope beside the Alpenhaus lift as part of 14
    ['15 Eggl', 'blue', ['Eggl']],
    ['Trattalmmulde', 'blue', ['Trattalm']],
  ],
  bichlalm: [
    ['50 Bichlalm-Standard', 'blue', ['Bichlalm-Standard']],
    ['51 Golf', 'black', ['Golf'], { n: true }],
    ['52 Stuckkogel', 'black', ['Stuckkogel'], { n: true }],
  ],
  hahnenkamm: [
    ['19 Kapellenabfahrt', 'red', ['Kapellenabfahrt']],
    ['20 Asten', 'blue', ['Asten'], { tip: 'The only blue from the Hahnenkamm down to Kitzbühel.' }],
    ['21 Streif-Familienabfahrt', 'red', ['Streif Familienabfahrt'], { best: 'First thing', tip: 'Runs beside the race course, but not down its steepest parts.' }],
    ['21 Streif-Rennstrecke', 'black', ['Streif-Rennstrecke', 'Streif-Rennstrecke (nur während Rennen präpariert)', '+way:956695993', '+way:229220049', '+way:956695997'], { n: true, tip: 'The race course: 3,312 m long, 860 m of descent, up to 85% steep. An extreme ski route, for experts only.' }], // in between it runs on 21 Walde and 21 Streif-Familienabfahrt
    ['21 Walde', 'blue', ['way:1005821141@>12.36839', 'way:956695992', 'way:956695995', 'way:956695994', 'way:956695993', 'way:319921374'], { tip: 'Gentle, with its own chair.' }],
    ['21a Waldehang', 'black', ['way:319923958']], // OpenStreetMap has a second piece further down. The resort's 350 m are this one
    ['21b Seidlalmhang', 'black', ['Seidlalmhang']],
    ['22 Kampen', 'red', ['Kampen']],
    ['36 Hahnenkamm', 'blue', ['Hahnenkamm']],
    ['37 Melkalm', 'blue', ['Melkalm']],
    ['Verbindung - Rasmusleiten', 'blue', ['Verbindung - Rasmusleiten']],
  ],
  steinbergkogel: [
    ['16a Streiteck', 'blue', ['way:1361000523', 'way:1361000524', 'way:1361000525', 'way:30900313']],
    ['16b Jufen-Steilhang', 'black', ['Jufen-Steilhang']],
    ['17 Powder Heaven', 'black', ['Powder Heaven']],
    ['23 Griesalm', 'black', ['Griesalm']],
    ['24 Jufen', 'red', ['Jufen']],
    ['33 Giggling', 'black', ['Skiroute Giggling'], { n: true, tip: 'More than 1,000 m of descent to the valley.' }],
    ['38 Direttissima', 'black', ['Direttissima', '!30900317'], { best: 'Morning', tip: 'The most difficult piste of the area, says skiresort.com.' }],
    ['38a Direttissima-Griesalm', 'black', ['way:30900317']],
    ['90 Sedlboden', 'black', ['Sedlboden'], { n: true, tip: 'Has a pitch of 72%.' }],
  ],
  ehrenbachhoehe: [
    ['18 Sonnenrast', 'blue', ['Sonnenrast']],
    ['25 Fleck', 'blue', ['Fleck#easy'], { tip: 'A long blue to the valley that faces north.' }],
    ['25a Fleck', 'red', ['Fleck#intermediate', '+way:77244852@>12.35718@<12.3573', '+way:77244852@>12.3573@>12.35696']], // in between it runs on 25
    ['25b Kaser-Fleck', 'blue', ['Kaser-Fleck']],
    ['26 Kaser', 'blue', ['way:47039743', 'way:320040031', 'way:1354443781']],
    ['26a Kaser', 'blue', ['way:372062822', 'way:1354443786']],
    ['35 Kaser-Krin', 'blue', ['way:364619007'], { n: true }], // no difficulty in OpenStreetMap either: it is almost flat
    ['39 Obwiesen', 'black', ['Obwiesen'], { n: true }],
    ['40 Kaser Nord', 'red', ['Kaser-Nord']],
    ['43 Ochsalm', 'black', ['Ochsalm']],
  ],
  pengelstein: [
    ['16 Streiteck', 'blue', ['way:30900319', 'way:364622316', 'way:1344553556', 'way:1344553557']],
    ['27 Brunn', 'blue', ['Brunn', '!150132241']],
    ['27a Brunn', 'blue', ['way:150132241']],
    ['27b Brunn-Kälberwald', 'red', ['Brunn-Kälberwald']],
    ['27c Brunn-Steilhang', 'black', ['Brunn-Steilhang']],
    ['28 Silberstube', 'blue', ['Silberstube', '!30902541']],
    ['28a Silberstube', 'blue', ['way:30902541']],
    ['29 Kasereck', 'blue', ['Kasereck', '!90647721']],
    ['29a Kasereck', 'blue', ['way:90647721']],
    ['30 Pengelstein II', 'blue', ['Pengelstein II', '!364619012', '!1346483587']],
    ['31 Schroll-Skirast', 'blue', ['Schroll-Skirast', 'way:1346483587']],
    ['32 Hieslegg', 'red', ['way:94961889@>12.33905', 'way:94961889@<12.33905', 'way:1577194171', 'way:1471122715@>12.33284', 'way:1471122715@<12.33284', 'way:364619009', 'way:364619010', 'way:474426157', 'way:364619012']], // cut for the same reason as 68
    ['32a Hieslegg', 'red', ['Skiroute 32a Hieslegg']], // a ski route in OpenStreetMap, a red piste for the resort
    ['34 Pengelstein-Süd', 'black', ['Pengelstein Süd'], { n: true, tip: 'Ends with about 1 km of flat forest road.' }],
    ['55 Hochsaukaser', 'black', ['Hochsaukaser', 'way:1354429706']],
    ['56 Schwarzkogel', 'black', ['Skiroute 56 Schwarzkogel'], { n: true }],
  ],
  gaisberg: [
    ['41 Gaisberg', 'red', ['Gaisberg#intermediate']],
    ['42 Gaisberg', 'black', ['Gaisberg#advanced']],
  ],
  jochberg: [
    ['60 Wagstätt/Wurzhöhe', 'red', ['Wagstätt/Wurzhöhe']],
    ['61 Talsen', 'red', ['Talsen', 'way:145012974']],
    ['62 Bärenbadkogel I', 'red', ['Bärenbadkogel I']],
    ['62a Alte Wacht', 'red', ['Skiroute Alte Wacht'], { n: true }],
    ['63 Bärenbadkogel II', 'black', ['way:115117565']],
    ['64 Bärenbadkogel II', 'blue', ['way:434343627']],
    ['64a Verbindung Bärenbadkogel I + II', 'blue', ['way:32267775']],
    ['65 Bärenbadkogel-Nord', 'red', ['Bärenbadkogel Nord', '+way:371929097']],
    ['66 Jägerwurz', 'blue', ['Jägerwurz', '!145012974', 'Talsenhöhe']],
    ['67 Wurzhöhe-Süd', 'blue', ['Wurzhöhe Süd', '!207469202']],
    ['67a Wurzhöhe-Süd', 'red', ['way:207469202']],
    ['Verbindung - Hausleiten', 'blue', ['Verbindung - Hausleiten']],
  ],
  resterhoehe: [
    ['68 Trattenbach', 'red', ['way:434343625@>12.36482', 'way:434343625@<12.36482', 'way:91081520', 'way:115117562', 'way:1354487310'], { tip: 'The way over to the Zweitausender chair. To come back, take the Trattenbach chair and 68a Verbindung - Trattenbach.' }], // cut where the run down to the Trattenbach chair turns off, so that its length and heights are those of the whole run
    ['68a Verbindung - Trattenbach', 'red', ['Verbindung - Trattenbach']],
    ['69 Rettenstein', 'black', ['Rettenstein'], { n: true }],
    ['70 Resterhöhe', 'red', ['Resterhöhe', '!1027313869', '!364619025', 'way:1346735918']],
    ['70a Resterhöhe/Resterkogel', 'red', ['Resterhöhe/ Resterkogel', '+way:1354487319', 'way:1027313869', 'way:364619025']],
    ['70b Resterkogel', 'blue', ['Resterkogel#easy']],
    ['70c Resterkogel', 'black', ['Skiroute Resterkogel'], { n: true }],
    ['71 Resterkogel', 'red', ['way:115117567', 'way:1584718394']],
    ['71a Resterkogel', 'red', ['way:534926758']],
    ['71b Resterkogel - Hanglalm', 'blue', ['Resterkogel-Hanglalm']],
    ['72 Hanglalm', 'blue', ['way:364619014', 'way:569722828']],
    ['72a Hanglalm', 'red', ['way:154523852']],
    ['72b Hanglalm - Resterkogel', 'blue', ['Hanglalm - Resterkogel']],
    ['72c Hanglalm - Hartkaser', 'blue', ['way:154523859']],
    ['73 Hartkaser', 'blue', ['way:154471864', 'way:364619015']],
    ['73a Verbindung - Hanglalm', 'blue', ['way:1361000530']],
    ['74 Hartkaser', 'red', ['Hartkaser mittel', 'way:1361000529', '+way:1361000527']],
    ['74a Hartkaser - Zweitausender', 'red', ['way:1361000527', 'way:154471866', 'way:115117575']],
    ['75 Zweitausender', 'red', ['way:154482953']],
    ['75a Zweitausender', 'black', ['way:154482954']],
    ['75 Zweitausender-Skiroute', 'black', ['way:364300049'], { n: true, tip: 'A ski route. The red piste with the same number is another run.' }], // on the map a second 75, with the sign of a ski route
    ['76 Pass Thurn Direktabfahrt', 'blue', ['way:85390112', 'way:115117560', 'way:115117571', 'way:154482958', 'way:534926763'], { tip: 'The longest piste of the area.' }],
    ['77 Breitmoos', 'red', ['Breitmoos']],
    ['Verbindung - Resterhöhe', 'blue', ['Pass Thurn']], // the slope beside the Pass Thurn drag lift
  ],
};
