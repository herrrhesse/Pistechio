<img src="icons/icon.svg" width="96" alt="">

# Pistechio

Piste maps and guided ski routes, for phone, iPad and desktop. It can hold any ski area. **Tignes – Val d'Isère**, **Val Thorens – Orelle** and the **Stubai Glacier** are loaded. A static web app: no build step to run it, no accounts, no outside services, and a ski area is available offline once it is downloaded.

- **Home page** to choose the ski area. It lists whatever is in `resorts/`, today three cards.
- **Flat and 3D**: a map of every piste and lift that opens flat, with 3D one tap away. The resort's own paper map belongs to the resort, so it is not in this repo. If you may use it, you can add it and get a third view, **Paper**, that works like the other two. All of them do the same: tap a piste, filter by colour, follow a route, see where you are, or press **Slope** to colour every piste by how steep it really is.
- **Routes** (18 for Tignes – Val d'Isère, 12 for Val Thorens – Orelle, 8 for the Stubai Glacier), starting with two for people who only have one day. Each has a timetable from the time you set off, last rides, an elevation profile you can drag along, and a bar on the map that takes you through it step by step or plays it.
- **Every groomed run in a few days**: a day plan that covers all 130 groomed pistes of Tignes – Val d'Isère in six days, all 76 of Val Thorens – Orelle in four and all 29 of the Stubai Glacier in two, in the same step-by-step form. Each block fills up as you tick pistes off.
- **Must-ski**: the best descents (14, 8 and 6), when to ski them, and why.
- **Every piste**: search, filter by area and colour, sort by length, steepness or height, and tick off. What you have ticked stands out on the map, in every view. Each resort keeps its own ticks. "Clear all ticks" asks first and can be undone for a day.
- **A picture of what you have skied**: "Make a picture" on the Pistes page draws the ticked pistes in one of five frames (goggles, lift pass, topo map, poster, lines), each in several colours and three shapes, with your own title and line. It is drawn on the device, also offline, from the terrain and piste lines in this repo, never from the official map. It is saved as a JPEG 2160 pixels wide; on iPhone and iPad it goes to Photos through the share sheet, which needs HTTPS. Without that, press and hold the picture.
- **Your position** on the map, with the name of the piste you are on. With a route open, the steps move on as you ski. It is worked out on the device, and nothing is sent.
- **Offline**: "Download for offline" on the home page stores a ski area on the device (20 MB for Tignes – Val d'Isère, 18 MB for Val Thorens – Orelle, 12 MB for the Stubai Glacier), and shows when it is complete. Opening an area stores it too. Downloaded maps and ticks stay after a refresh or a restart, and the app asks the browser to protect them. They belong to one browser and one address, and clearing site data removes them. "Remove" on an area's card takes its map off the device and keeps the ticks. After that, opening the area no longer stores it, until "Download for offline" is tapped again.
- **English and Chinese** (简体中文): switch with one button. Piste, lift and village names stay as they are on the signs.
- **Nine colour themes** for the guide and the map: Pistechio's own, and eight from open-source palettes: Open Color, Nord, Solarized Light, Gruvbox Light, Catppuccin Latte, Rosé Pine Dawn, and the dark Dracula and Gruvbox Dark. Pistes stay green, blue, red and black in all of them.

It does **not** know what is open today. Lift hours are from one day (30 December 2026 for Tignes – Val d'Isère, 31 December for the other two) and change. Check the resort's app before you set off.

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

Both villages share a lift pass, so they are one map here. The resort counts 84 pistes, and the app has 79 of the names on its map, including all 8 blacks. Two are on the paper map but have no line of their own in OpenStreetMap: the beginner strip "Espace Débutant" and the event run "Stade Chloé Trespeuch". The other three have no name that could be found on it. The colours were read by eye from the official map of winter 2026-27. There is no Paper view, because the owner of the map does not allow copies. No patrol number is published on the official sites, so the app shows only 112.

The routes come from published guides and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet.

## How complete is the Stubai Glacier?

All 36 runs of the official map are here: 17 blue, 11 red, 1 black and the 7 ski routes, which are marked but never groomed. The names start with the number on the signs. The colours were read by eye from the official map of winter 2026-27, and there is no Paper view, because the owner of the map does not allow copies.

OpenStreetMap does not have the Windachferner drag lift. It is drawn from its place on the official map and from the height and length the resort gives. Magic carpets without a name are left out, and so are runs that only OpenStreetMap has: off the marked slopes this is a glacier with crevasses. The resort gives one timetable for the gondolas and one for all other lifts, so the app does too. The eight routes were put together for this guide and are checked against the lines, heights and lift hours. Nobody has skied them for this guide yet.

## Licence

The code is under the [MIT License](LICENSE). The Pistechio name and logo are not: if you publish your own version, give it another name and logo. Map data, relief, fonts and other sources keep their own terms, listed in [`NOTICE.md`](NOTICE.md).
