// Read by eye from the official "Stubai Glacier piste map 2026/27" and checked against the resort's own count: 17 blue, 11 red, 1 black and 7 ski routes.
// The official colour always wins over OpenStreetMap's. The form of an entry is explained in resorts/tignes-valdisere/catalogue.mjs.
// The signs show the numbers, so they are part of the names. n: a ski route, marked and secured but never groomed.
export const SECTORS = {
  eisgrat: { name: 'Eisgrat & Schaufeljoch', side: '' },
  gamsgarten: { name: 'Gamsgarten & Daunjoch', side: '' },
  daunferner: { name: 'Daunferner & Rotadl', side: '' },
  fernau: { name: 'Fernau & Gaiskarferner', side: '' },
  valley: { name: 'Down to Mutterberg', side: '' },
};

export const OFFICIAL = {
  eisgrat: [
    ['1 Seeblick', 'blue', ['Seeblick'], { tip: 'The main blue from Eisgrat to Gamsgarten. It has a steeper middle part.' }],
    ['2 Steilhang', 'red', ['Eisjochzunge']],
    ['3 Seeschuss', 'blue', ['Seeschuss']],
    ['4 Schaufelschuss', 'blue', ['Schaufelschuss'], { tip: 'Starts just below the top station of the Schaufeljoch gondola. A steady slope from top to bottom.' }],
    ['5 Eisjoch', 'blue', ['Eisjoch']],
    ['10 Windachferner Nord', 'red', ['Windachferner Nord']],
    ['11 Windachferner Süd', 'red', ['Windachferner Süd']],
    ['38 Bildstöckljoch', 'red', ['Skiroute Bildstöckljoch'], { n: true }],
  ],
  gamsgarten: [
    ['22 Gamsgarten', 'red', ['Gamsgarten']],
    ['23 BIG Family Schuss', 'blue', ['Big Family Schuss'], { tip: 'Short and wide, beside the Murmele chair. Good for the first turns of the day.' }],
    ['24 Skiweg Murmele', 'blue', ['Skiweg Murmele'], { tip: 'A flat road from the Daunjoch chair to the foot of Murmele.' }],
    ['27 Daunhill', 'black', ['Daunhill'], { best: 'Morning', tip: 'The resort calls it its steepest piste, at up to 60%.' }],
  ],
  daunferner: [
    ['6 Skiweg Eisgrat', 'blue', ['Skiweg Eisgrat']],
    ['7 Daunferner', 'blue', ['Daunferner'], { tip: 'The longest groomed run here. Wide and even, on cold snow.' }],
    ['8 Daunenhang', 'blue', ['Daunenhang']],
    ['9 Kogelferner', 'red', ['Kogelferner']],
    ['25 Süd-Ost Tangente', 'blue', ['Süd-Ost-Tangente']],
    ['26 Daunfernerschuss', 'blue', ['Daunfernerschuss']],
    ['29 Rotadl', 'red', ['Eisnase', 'Rotadl']],
    ['36 Schartenschuss', 'red', ['Schartenschuss'], { n: true }],
    ['37 Steile Zunge', 'red', ['Skiroute Steile Zunge'], { n: true }],
  ],
  fernau: [
    ['12 Gaiskarferner', 'red', ['way:1173386655', 'way:572154993@<11.1111', 'way:572154993@>11.1111@<11.1147', 'way:572154993@>11.1147', 'way:1335037975', 'Gaißkarferner Süd']],
    ['13 Sonnenhang', 'red', ['Sonnenhang']],
    ['14 Fernauferner', 'blue', ['Fernauferner']],
    ['15 Fernauschuss', 'blue', ['Fernauschuss']],
    ['16 Pfaffenschneid', 'red', ['Pfaffenschneid'], { tip: 'Gentle at first. The steep pitch comes near the end.' }],
    ['17 Zufahrt Fernau', 'blue', ['Zufahrt Fernau']],
    ['18 Bödele Schuss', 'blue', ['Bödele Schuss']],
    ['19 Obere Silberschneid', 'red', ['Obere Silberschneid'], { best: 'First thing', tip: 'Runs straight on into 20 Untere Silberschneid, down to the middle station.' }],
    ['20 Untere Silberschneid', 'red', ['Untere Silberschneid']],
    ['21 Falwesuna', 'blue', ['Falwesuna']],
    ['39 Kanonenrohr', 'red', ['Skiroute Kanonenrohr'], { n: true }],
    ['40 Fernau Mauer', 'red', ['Skiroute Fernau-Mauer'], { n: true, tip: 'Leaves the Fernau slopes at the top and joins 21 Falwesuna far below. Commit only if it is open.' }],
  ],
  valley: [
    ['28 Skiweg Mutterberg', 'blue', ['Skiweg Mutterberg'], { tip: 'Only links the two valley stations. You reach it from ski routes 34 and 35.' }],
    ['34 Fernau', 'black', ['Skiroute Fernau'], { n: true, tip: 'Marked as an extreme ski route: narrow, with a danger of falling. Only for experienced skiers with alpine skills.' }],
    ['35 Wilde Grube', 'red', ["Skiroute Wilde Grub'n", "14 Wilde Grub'n", '+way:200813088@>11.1151', '+way:431834923@<11.1162'], { n: true, tip: "The signs may also say Wilde Grub'n. With 7 Daunferner above it and 28 Skiweg Mutterberg below, it is the longest run here." }],
  ],
};
