// Everything specific to KitzSki, the ski area of Kitzbühel and Kirchberg. See resorts/README.md for what each setting does. Only name and bbox are required.
// First version: names and colours still come from OpenStreetMap. To do: catalogue.mjs, routes.mjs, zh.mjs and lift hours.

// OpenStreetMap also has the neighbours inside this box: the SkiWelt in the west (with the Ki-West gondola), St. Johann and Oberndorf in
// the north, and the Wildkogel in the south-west. This is the edge of KitzSki, from Kirchberg and the Kitzbüheler Horn down to Mittersill.
const inKitzSki = ({ minlon, maxlon, minlat, maxlat }) => {
  const x = (minlon + maxlon) / 2, y = (minlat + maxlat) / 2;
  return y > 47.28 && y < 47.48 && x > (y > 47.34 ? 12.3 : 12.335) && !(y > 47.47 && x < 12.39);
};

const SKI_ROUTE = /^Skiroute/; // marked but never groomed, and most end at a bus stop. OpenStreetMap has them as groomed pistes: left out until catalogue.mjs can mark them with n: true
const NEIGHBOURS = /^Ki-West/; // the run beside the Ki-West gondola, which belongs to the SkiWelt

export default {
  name: 'Kitzbühel – Kirchberg',
  bbox: [12.285, 47.27, 12.48, 47.49], // west, south, east, north
  grades: { novice: 'blue', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black' }, // Austria has no green
  links: [['kitzski.at', 'https://www.kitzski.at/en/']],
  emergency: '112',
  villages: [['Kitzbühel', 12.3911, 47.4464], ['Kirchberg', 12.3144, 47.4476], ['Aschau', 12.3105, 47.3824], ['Jochberg', 12.4180, 47.3805], ['Hollersbach', 12.4195, 47.2752]],

  // ── tidying the OpenStreetMap data ──
  skip: (w) => !w.bounds || !inKitzSki(w.bounds) || NEIGHBOURS.test(w.tags.name ?? '') || SKI_ROUTE.test(w.tags['piste:name'] ?? w.tags.name ?? '') || w.tags['piste:type'] === 'skitour' || /^(goods|station|explosive)$/.test(w.tags.aerialway ?? ''),
  unlisted: /^(32|70|74|Schatzer|Sun Kid Aschau)$/, // pieces with only a number, and two practice slopes at Kirchberg and Aschau: drawn as thin links

  // ── "ski it all" ──
  bothWays: ['3s-bahn'],
  days: [
    { title: 'Kitzbüheler Horn', start: 'hornbahn-i', pistes: [
      'alpenhaus', 'brunellenfeld', 'eggl', 'hagstein', 'horn-standard', 'hornkopfl-7txoiw', 'hornkopfl-direkt', 'hornkopfl-sud', 'larchenhang', 'pletzerwald', 'raintal',
      'rote-teufel-trainingsstrecke', 'trattalm', 'unterberg',
    ] },
    { title: 'Bichlalm', start: 'bichlalmlift', pistes: [
      'bichlalm-standard', 'bichlalm-sud', 'golf', 'stuckkogel',
    ] },
    { title: 'Gaisberg', start: 'gaisberg', pistes: [
      'gaisberg',
    ] },
    { title: 'Pass Thurn & Mittersill', start: 'panoramabahn-kitzbuheler-alpen-i', pistes: [
      'barenbadkogel-ii', 'breitmoos', 'hanglalm', 'hanglalm-resterkogel', 'hartkaser', 'hartkaser-mittel', 'pass-thurn', 'pass-thurn-direktabfahrt', 'resterhohe', 'resterhohe-resterkogel',
      'resterkogel', 'resterkogel-hanglalm', 'rettenstein', 'trattenbach', 'verbindung-trattenbach', 'zweitausender',
    ] },
    { title: 'Jochberg & Bärenbadkogel', start: 'wagstattbahn', pistes: [
      'barenbadkogel-i', 'barenbadkogel-nord', 'jagerwurz', 'pengelstein-sud', 'talsen', 'talsenhohe', 'verbindung-hausleiten', 'wagstatt-wurzhohe', 'wurzhohe-sud',
    ] },
    { title: 'Kirchberg: Pengelstein', start: 'pengelstein-i', pistes: [
      'brunn', 'brunn-kalberwald', 'brunn-steilhang', 'griesalm', 'hieslegg', 'hochsaukaser', 'jufen', 'jufen-steilhang', 'kasereck', 'pengelstein-ii', 'schroll-skirast', 'silberstube', 'streiteck',
    ] },
    { title: 'Kirchberg: Fleckalm & Ehrenbachhöhe', start: 'fleckalmbahn', pistes: [
      'direttissima', 'fleck', 'hahnenkamm', 'kapellenabfahrt', 'kaser', 'kaser-fleck', 'kaser-nord', 'obwiesen', 'ochsalm', 'skimovie-strecke', 'sonnenrast',
    ] },
    { title: 'Kitzbühel: Hahnenkamm & Streif', start: 'hahnenkammbahn', pistes: [
      'asten', 'ganslernhang', 'kampen', 'marchenwald', 'melkalm', 'powder-heaven', 'rasmusleiten', 'sedlboden', 'seidlalmhang', 'streif-familienabfahrt', 'streif-rennstrecke',
      'streif-rennstrecke-2', 'streif-rennstrecke-nur-wahrend-rennen-prapariert', 'walde', 'waldehang',
    ] },
  ],
};
