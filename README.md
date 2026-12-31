<img src="icons/icon.svg" width="96" alt="">

# Pistechio

Piste maps and guided ski routes, for phone, iPad and desktop. It can hold any ski area. **Tignes – Val d'Isère**, **Les 3 Vallées**, **Val Thorens – Orelle**, **Chamonix**, **Kitzbühel – Kirchberg** and the **Stubai Glacier** are loaded. A static web app: no build step to run it, no accounts, no outside services, and a ski area is available offline once it is downloaded.

- **Home page** to choose the ski area. It lists whatever is in `resorts/`, today five cards.
- **Flat and 3D**: a map of every piste and lift that opens flat, with 3D one tap away. The resort's own paper map belongs to the resort, so it is not in this repo. If you may use it, you can add it and get a third view, **Paper**, that works like the other two. All of them do the same: tap a piste, filter by colour, follow a route, see where you are, or press **Slope** to colour every piste by how steep it really is.
- **Routes** (18 for Tignes – Val d'Isère, 27 for Les 3 Vallées, 12 for Val Thorens – Orelle, 12 for Chamonix, 11 for Kitzbühel – Kirchberg, 8 for the Stubai Glacier), with the ones to start with at the top. Each has a timetable from the time you set off, last rides, an elevation profile you can drag along, and a bar on the map that takes you through it step by step or plays it.
- **Every groomed run in a few days**: a day plan that covers all 130 groomed pistes of Tignes – Val d'Isère in six days, all 305 of Les 3 Vallées in 19, all 76 of Val Thorens – Orelle in four, all 103 of Chamonix in six, all 87 of Kitzbühel – Kirchberg in eight and all 29 of the Stubai Glacier in two, in the same step-by-step form. Each block fills up as you tick pistes off.
- **Must-ski**: the best descents (between 6 and 14 for each area), when to ski them, and why.
- **Every piste**: search, filter by area and colour, sort by length, steepness or height, and tick off. What you have ticked stands out on the map, in every view. Each resort keeps its own ticks. "Clear all ticks" asks first and can be undone for a day.
- **A picture of what you have skied**: "Make a picture" on the Pistes page draws the ticked pistes in one of five frames (goggles, lift pass, topo map, poster, lines), each in several colours and three shapes, with your own title and line. It is drawn on the device, also offline, from the terrain and piste lines in this repo, never from the official map. It is saved as a JPEG 2160 pixels wide; on iPhone and iPad it goes to Photos through the share sheet, which needs HTTPS. Without that, press and hold the picture.
- **Your position** on the map, with the name of the piste you are on. With a route open, the steps move on as you ski. It is worked out on the device, and nothing is sent.
- **Offline**: "Download for offline" on the home page stores a ski area on the device (20 MB for Tignes – Val d'Isère, 21 MB for Les 3 Vallées, 18 MB each for Val Thorens – Orelle and Chamonix, 19 MB for Kitzbühel – Kirchberg, 12 MB for the Stubai Glacier), and shows when it is complete. Opening an area stores it too. Downloaded maps and ticks stay after a refresh or a restart, and the app asks the browser to protect them. They belong to one browser and one address, and clearing site data removes them. A card shows the size of its download, before and after it is stored, and "Remove" beside it takes the map off the device and keeps the ticks. After that, opening the area no longer stores it, until "Download for offline" is tapped again.
- **English and Chinese** (简体中文): switch with one button. Piste, lift and village names stay as they are on the signs.
- **Nine colour themes** for the guide and the map: Pistechio's own, and eight from open-source palettes: Open Color, Nord, Solarized Light, Gruvbox Light, Catppuccin Latte, Rosé Pine Dawn, and the dark Dracula and Gruvbox Dark. Pistes stay green, blue, red and black in all of them.

It does **not** know what is open today. Lift hours are from one day (30 December 2026 for Tignes – Val d'Isère, 31 December for the others) and change. Check the resort's app before you set off.

## Run it

```sh
npm start        # http://localhost:8080, plus an address for other devices on your Wi-Fi
```

On this computer, open it once and tap "Download for offline". After that `http://localhost:8080` opens even when the server is off, and Chrome's install button in the address bar gives it its own window. Other devices on the Wi-Fi get the map and routes, but not position or offline use, because their address is not secure.

Position and offline use need HTTPS (or localhost), and offline use does not work when the app is shown inside another site. On iPhone and iPad, add the page to the Home Screen and download from there: Safari can clear downloaded maps after a week. Any static host works, including GitHub Pages: serve the repository root. Sources and licences are in `NOTICE.md`.

## Put it online

```sh
npm run build:web    # dist/pistechio-web-<version>.zip, and the same as a folder
```

Upload the zip or the folder to a static host. It holds only what the app needs, with `index.html` at the top. The script stops if a resort has an official map in `maps/`, because most of those may not be published.

On Cloudflare Pages: Workers & Pages, Create application, Get started, Drag and drop your files. For an update, make a new deployment in the same project: ticks and downloaded maps belong to the address, so people keep them only if it stays the same.

## Add a ski area

```sh
npm install
npm run new   -- arolla "Arolla" 7.42 45.99 7.52 46.05   # id, name, box: west south east north
npm run fetch -- arolla                                  # OpenStreetMap and relief
npm run build -- arolla                                  # data, 3D terrain, offline list
npm test
```

That is enough for a working map, piste list and day plan, anywhere in the world that OpenStreetMap covers well. It gets its own card on the home page, and `#arolla/` links straight to it. Recommended routes, must-ski descents, lift hours, tips, the official map and Chinese write-ups are added by hand: see [`resorts/README.md`](resorts/README.md).

## What is where

| Path | Contents |
|---|---|
| `index.html`, `css/`, `js/` | The app. Nothing in it is about one resort |
| `resorts/<id>/` | Everything about one resort: settings, piste list, routes, translations, maps, data |
| `resorts/index.json`, `sw.js` | Lists of resorts and of offline files (generated) |
| `scripts/` | The tools that fetch and build a resort |
| `tests/` | Checks for every resort, and an invented one that is built from nothing |

## Change something

```sh
npm run build -- tignes-valdisere   # after changing a resort's files
npm run build:sw                    # after changing the app
npm run build:card -- tignes-valdisere  # new picture for the home page (needs Chrome), then build:sw
npm run build:icons                 # after changing the logo in index.html, then build:sw
npm test                            # data checks
npm run test:ui                     # drives the app in Chrome, a few checks at a time (AT_ONCE=2 on a slow computer)
```

Every command needs the resort's name. Interface text for both languages is in `js/i18n.js`. Colour themes are in `css/themes.css`, with a note on how to add one. The frames of the picture are in `js/picture.js` (colours at the top, one function for each frame), its page in `js/studio.js`. Timetables, slope colours and following your position are worked out in `js/journey.js`, which needs no browser to test. Saved data still uses the name the app had before, `ski-guide`, so nobody loses their ticks.

## How complete is Tignes – Val d'Isère?

The resort counts 160 pistes. The app has 145 of the names on its map, including all 41 reds and all 29 blacks. "Les Chartreux" is on the paper map but not yet in OpenStreetMap. The rest are short unnamed links and beginner strips, which the map draws as thin lines. The exact lines of "Balmes" and "Bergerie" are inferred. Lengths and gradients are calculated from map and relief data, so they are close estimates.

## How complete is Val Thorens – Orelle?

Both villages share a lift pass, so they are one map here. The resort counts 84 pistes, and the app has 79 of the names on its map, including all 8 blacks. Two are on the paper map but have no line of their own in OpenStreetMap: the beginner strip "Espace Débutant" and the event run "Stade Chloé Trespeuch". The other three have no name that could be found on it. The colours were read by eye from the official map of winter 2026-27. There is no Paper view, because the owner of the map does not allow copies. This card shows only 112. The patrol numbers of both villages are on the Les 3 Vallées card.

The routes come from published guides and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet.

## How complete is Les 3 Vallées?

This is the whole area: Courchevel, La Tania, Méribel, Brides-les-Bains, Saint-Martin, Les Menuires, Val Thorens and Orelle. Val Thorens – Orelle also has a smaller card of its own, and ticks on one card do not count on the other.

The app has 317 pistes and 147 lifts. The four live lists of the lift companies add up to 362 pistes, because they count the upper and lower halves of many pistes separately, and also snow parks, racing courses and beginner areas. Those are left out here, or drawn as part of the piste. Four names have no line in OpenStreetMap: "Sapins", "Liberty Ride Masse", "Espace Débutant" and "Stade Chloé Trespeuch". Names and colours come from the live lists of 31 December 2026, and were compared with the printed maps of winter 2026-27. When a name exists in two valleys, the valley is added behind it, such as "Chamois (Méribel)". There is no Paper view, because the maps are protected by copyright.

The rescue numbers come from the official walking map of October 2026. Lift hours are from 31 December 2026 and can change during the winter: the Grand Fond funitel, the way back to Orelle, runs until 16:30 instead of 16:00 from 6 February 2027. The routes come from published guides and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet.

## How complete is the Stubai Glacier?

All 36 runs of the official map are here: 17 blue, 11 red, 1 black and the 7 ski routes, which are marked but never groomed. The names start with the number on the signs. The colours were read by eye from the official map of winter 2026-27, and there is no Paper view, because the owner of the map does not allow copies.

OpenStreetMap does not have the Windachferner drag lift. It is drawn from its place on the official map and from the height and length the resort gives. Magic carpets without a name are left out, and so are runs that only OpenStreetMap has: off the marked slopes this is a glacier with crevasses. The resort gives one timetable for the gondolas and one for all other lifts, so the app does too. The eight routes were put together for this guide and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet.

## How complete is Chamonix?

Four separate ski areas, joined by bus and train, are one map here: Les Houches, Brévent – Flégère, Les Grands Montets and Balme – Vallorcine. The app has 104 pistes with the names and colours printed on the four official maps of winter 2026-27. Five more names on them have no line in OpenStreetMap: Les Écuries, Mini Vormaine, Mont Blanc, Prarion and Stade Géant. The resort's live list counts 143 slopes, but without names, so nobody can tell from it which ones are missing. Beginner slopes in the villages are drawn as thin lines. Freeride runs such as the Vallée Blanche are left out: they lead over glaciers and are not marked.

The last rides of the gondolas come from the winter timetable for 12 December to 5 February; after that they are later. The other lifts have the closing times of the live page on 31 December 2026. High lifts often open later than the app says, above all after a snowfall.

## How complete is Kitzbühel – Kirchberg?

The app has 102 runs of the official map: 87 pistes and 15 ski routes, which are marked but not groomed or patrolled. The names start with the number on the signs. The resort gives its ski routes no colour, so theirs is the difficulty in OpenStreetMap. Two runs have the number 75, as on the map: a red piste and a ski route. The small practice lifts at Reith are not here. The resort publishes hours for every lift, and the app has those that count until the end of January. No number of a piste patrol is published, so the app shows the one the resort gives for mountain rescue, 140, beside 112.

The routes in both areas were put together from published guides and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet. Neither area has a Paper view, because the maps are not free to copy.

## Licence

The code is under the [MIT License](LICENSE). The Pistechio name and logo are not: if you publish your own version, give it another name and logo. Map data, relief, fonts and other sources keep their own terms, listed in [`NOTICE.md`](NOTICE.md).
