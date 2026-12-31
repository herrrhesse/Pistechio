// Names and colours read by eye from the four official winter 2026-27 piste maps of the Compagnie du Mont-Blanc
// (Plan_Hiver_HCH.pdf, Plan_Hiver_BVT-FLG.pdf, Plan_Hiver_AGM.pdf, Plan_Hiver_BLM.pdf) and checked against the resort's live list
// (montblancnaturalresort.com/en/info-live, on 31 December 2026). The official colour always wins over OpenStreetMap's.
// The form of an entry is explained in resorts/tignes-valdisere/catalogue.mjs.
//
// Where the two sources differ:
// - The printed maps name each run once across its full length; where the live list and OpenStreetMap both split a run into upper/middle/lower
//   parts (Solonges, Esserts, Belle Place, Bochard, Les Aillouds, Mur des Épines, Kandahar), those parts stay separate here.
// - Liaison Plan Joran is on the printed Grands Montets map; the live list has Pradian (1955–1884 m, 283 m), which fits the lower branch to the foot of Tabé.
// - Friaz and Plan du Crêt Inférieur appear in the Les Houches live list, closed and with no printed line on the 2026-27 map; OpenStreetMap has only
//   a 62 m link for Friaz and no line for Plan du Crêt Inférieur.
// - None of the four printed maps distinguishes ungroomed pistes in its legend, and the live list reports only that day's grooming.
//   Only Pylônes (Grands Montets) is marked ungroomed here, from OpenStreetMap's backcountry tag.
// - Village beginner slopes with their own lifts (Planards, Savoy, Samaran, Le Tourchet, Chosalets) stay unlisted thin links in resort.mjs.
export const SECTORS = {
  bellevue: { name: 'Bellevue & Col de Voza', side: 'Les Houches' },
  prarion: { name: 'Prarion & Kandahar', side: 'Les Houches' },
  brevent: { name: 'Brévent', side: 'Brévent – Flégère' },
  flegere: { name: 'Flégère', side: 'Brévent – Flégère' },
  gmontets: { name: 'Les Grands Montets', side: 'Les Grands Montets' },
  balme: { name: 'Balme – Vallorcine', side: 'Balme – Vallorcine' },
  vormaine: { name: 'La Vormaine', side: 'Balme – Vallorcine' },
};

export const OFFICIAL = {
  bellevue: [
    ['Mont Blanc', 'green', []],
    ['Les Aillouds Supérieur Col de Voza', 'blue', ['Les Aillouds Supérieur Col de Voza', 'Aillouds'], { tip: 'The first part of the long blue from Prarion to Les Houches.' }],
    ['Piste à Léon', 'blue', ['Piste à Léon'], { tip: 'A blue with one steep pitch: 47%.' }],
    ['Bellevue', 'red', ['Bellevue']],
    ['Col de Voza', 'red', ['Col de Voza']],
    ['Grand Bois', 'red', ['Grands Bois']],
    ['Stade Grand Bois', 'red', ['Stade Grand Bois', 'Stade']],
    ['Praz Dru', 'red', ['Praz Dru']],
    ['Mur des Épines Supérieur', 'red', ['Mur des Épines Supérieur'], { tip: 'Leads on into Mur des Épines Intermédiaire and Mur des Épines Inférieur.' }],
    ['Mur des Épines Intermédiaire', 'red', ['Mur des Épines Intermédiaire', 'Variante']],
    ['Mur des Épines Inférieur', 'red', ['Mur des Épines Inférieur']],
    ['Schuss des Dames', 'black', ['Schuss des Dames']],
  ],
  prarion: [
    ['École', 'green', ['École'], { tip: 'A short green at the top of Prarion, with its own chair.' }],
    ['Prarion', 'green', []],
    ['Abbaye', 'blue', ['Abbaye']],
    ['Chamois (Les Houches)', 'blue', ['Chamois@<6.85', '!363905491']],
    ['La Cha', 'blue', ['La Cha', 'way:363905491', 'way:1483341119']],
    ['Mélèzes', 'blue', ['Mélèzes']],
    ['Les Aillouds Intermédiaire La Carbotte', 'blue', ['Les Aillouds Intermédiaire La Carbotte']],
    ['Les Aillouds Retour Télécabine', 'blue', ['Les Aillouds Retour Télécabine']],
    ['Jorland Retour Téléphérique', 'blue', ['Jorland retour Téléphérique', 'Jorland retour Coupe du Monde']],
    ['Fontaine', 'red', ['Fontaines']],
    ['Maisonneuve', 'red', ['Maison Neuve']],
    ['Plan du Crêt Supérieur', 'red', ['Plan du Cret Supérieur']],
    ['Plancerts', 'red', ['Plancerts', '!1483341119']],
    ['Stade Chamois', 'red', ['Stade Chamois']],
    ['Stade FIS', 'red', ['Stade FIS']],
    ["Table d'Orientation", 'red', ["Table d'Orientation", "Table d'orientation"]],
    ['Variante Hôtel', 'red', ['Variante Hôtel']],
    ['Kandahar Supérieur La Cassure', 'black', ['Kandahar Supérieur La Cassure'], { best: 'First thing', tip: 'The start of the World Cup downhill.' }],
    ['Kandahar Intermédiaire', 'black', ['Kandahar Intermédiaire']],
    ['Kandahar Inférieur Schuss Battendier', 'black', ['Kandahar Inférieur Schuss Battendier']],
  ],
  brevent: [
    ['Retour Planpraz Verte', 'green', ['Retour Planpraz Verte']],
    ['Verte 2000', 'green', ['Verte 2000'], { tip: 'Very short and almost flat, at about 2,000 m, with its own drag lift.' }],
    ['Accès Flégère', 'blue', ['Accès Flégère']],
    ['Blanchots (Brévent)', 'blue', ['Blanchots@<6.90'], { best: 'Morning', tip: 'SeeChamonix finds it shadier and less busy than the other blues, often with the best snow.' }],
    ['Combe Vioz', 'blue', ['Combe Vioz']],
    ['Retour Brévent Bleue', 'blue', ['Retour Brévent Bleue']],
    ['Sources', 'blue', ['Sources']],
    ['Stade Géant', 'blue', []],
    ['Tétras', 'blue', ['Tétras']],
    ['Charlanon', 'red', ['Charlanon']],
    ['Col Cornu', 'red', ['Col Cornu']],
    ['Les Lycopodes', 'red', ['Les Lycopodes']],
    ['Mélèze Rouge', 'red', ['Variante Vioz']],
    ['Bouquetins', 'black', ['Bouquetins', '+way:22876848@>6.8618@<6.86116@<6.86122']], // in between it runs on Charlanon
    ['Charles Bozon', 'black', ['Charles Bozon', '!1556405680'], { best: 'Morning', tip: 'From the very top of Brévent. It has a pitch of 60%.' }],
    ['Variante Charles Bozon', 'black', ['way:1556405680']],
    ['Nants', 'black', ['Nants'], { best: 'Morning', tip: 'A narrow track through the forest to Chamonix. It needs snow low down.' }],
  ],
  flegere: [
    ['Libellules', 'green', ['Libellules'], { tip: 'A green with banked turns and small features to play with.' }],
    ['Trappe', 'green', ['Trappe']],
    ['Chavanne', 'blue', ['Chavanne']],
    ['Évettes', 'blue', ['Evettes', 'Évettes']],
    ['Retour Flégère', 'blue', ['Retour Flégère']],
    ['Accès TK Floria', 'red', ['Accès TK Floria']],
    ['Crochues', 'red', ['Crochues', '+way:217813984@>6.88553', '+way:217813984@<6.88553@<6.88615']], // in between it runs on Remuaz Haut
    ['Index', 'red', ['Index']],
    ['Lachenal', 'red', ['Lachenal'], { best: 'Morning', tip: 'Steep and narrow at the top, and often well groomed.' }],
    ['Pylônes (Flégère)', 'red', ['Pylônes', 'Pylones']],
    ['Remuaz Bas', 'red', ['Remuaz Bas']],
    ['Remuaz Haut', 'red', ['Remuaz Haut']],
    ['Floria', 'black', ['Floria', '+way:51752652@>6.88137'], { tip: 'Often closed because of avalanche danger.' }], // in between it runs on Crochues
    ['François Bonlieu', 'black', ['François Bonlieu']],
    ['Les Praz', 'black', ['Les Praz'], { best: 'Morning', tip: 'Through the trees down to the Flégère gondola. It needs snow low down.' }],
  ],
  gmontets: [
    ['Croix de Lognan', 'green', ['Croix de Lognan']],
    ['Le Pré', 'green', ['Petit Marmotton']],
    ['Les Écuries', 'green', []],
    ['Arolles', 'blue', ['Arolles'], { tip: 'A blue with one steep pitch: 47%.' }],
    ['Coqs', 'blue', ['Coqs']],
    ['Liaison Plan Joran', 'blue', ['way:1442625766', 'way:875809024']],
    ['Marmottons', 'blue', ['Marmottons']],
    ['Pradian', 'blue', ['way:629993050']],
    ['Tabé', 'blue', ['Tabe']],
    ['Bochard Haut', 'red', ['Bochard Haut', 'way:217812976']],
    ['Bochard Bas', 'red', ['Bochard Bas']],
    ['Combes', 'red', ['Combes']],
    ['Pierre à Ric', 'red', ['Pierre à Ric'], { best: 'Morning', tip: 'The way home to Argentière. Crowded in the afternoon.' }],
    ['Blanchots (Grands Montets)', 'black', ['Blanchots@>6.90']],
    ['Chamois (Grands Montets)', 'black', ['Chamois@>6.90']],
    ['Pylônes (Grands Montets)', 'black', ['Pylônes Haut', 'Pylônes Bas'], { n: true }],
    ['Remuaz', 'black', ['Remuaz']],
    ["Variante de l'Hôtel", 'black', ['Variante Hotel']],
  ],
  balme: [
    ['Arve', 'blue', ['way:217801714', 'way:369385510', 'way:23186075@>6.9572', 'way:23186075@<6.9572']], // cut where its two starts meet, so that its length is that of the whole run
    ['Béchat', 'blue', ['Béchat']],
    ['Esserts Haut', 'blue', ['Esserts Haut']],
    ['Esserts Bas', 'blue', ['La Louve', 'way:123620950', 'way:123620956']],
    ['Le Col', 'blue', ['Col', 'Le Col']],
    ['Les Crèches', 'blue', ['way:252657423']],
    ['Les Posettes', 'blue', ['way:52124024']],
    ['Liaison Balme', 'blue', ['Liaison Balme'], { tip: 'Long and gentle: 19% at most.' }],
    ['Liaison Esserts', 'blue', ['Liaison Esserts']],
    ['Retour Charamillon', 'blue', ['Retour Charamillon']],
    ['Aiguillette', 'red', ['Aiguillette']],
    ['Belle Place Haut', 'red', ['Belle Place Haut']],
    ['Belle Place Bas', 'red', ['Belle Place Bas']],
    ['Écuries', 'red', ['Ecuries', '!217801722']],
    ['Forêt Verte', 'red', ['Forêt Verte'], { tip: 'Through the forest to Vallorcine.' }],
    ['Les Alpages', 'red', ['Alpages']],
    ['Les Caisets', 'red', ['Caisets']],
    ['Liaison Écuries', 'red', ['way:217801722']],
    ['Solonges Haut', 'red', ['Solonges Haut']],
    ['Solonges Bas', 'red', ['Solonges Bas']],
    ['Stade', 'red', ['Stade Balme']],
    ['Variante Esserts', 'red', ['Variante Esserts']],
    ['Marmottes', 'black', ['Béchat Esserts']],
  ],
  vormaine: [
    ['Grands Champs', 'green', ['Grands Champs']],
    ['Les Crys', 'green', ['Les Crys']],
    ['Mini Vormaine', 'green', []],
    ['La Moraine', 'blue', ['La Moraine']],
  ],
};
