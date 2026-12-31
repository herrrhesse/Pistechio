# Sources and licences

The code is under the [MIT License](LICENSE). That covers everything in this repo except what is listed here, which keeps its own terms:

| What | Where in this repo | Source | Terms |
|---|---|---|---|
| Piste and lift lines, restaurants, forests, lakes | `resorts/*/raw/`, `resorts/*/data/*.json` | [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL 1.0. Derived data stays under ODbL. |
| Relief inside the French ski areas | `resorts/*/data/terrain/` | [IGN RGE ALTI](https://geoservices.ign.fr/rgealti) | Licence Ouverte / Etalab 2.0 |
| Surrounding relief, and all relief outside France | `resorts/*/data/terrain/` | [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen; EU-DEM, SRTM and others) | See the [attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| MapLibre GL JS 5.24.1 | `vendor/maplibre/` | [maplibre.org](https://maplibre.org) | BSD 3-Clause |
| Colour themes, adapted | `css/themes.css` | [Open Color](https://github.com/yeun/open-color), [Nord](https://github.com/nordtheme/nord), [Solarized](https://github.com/altercation/solarized), [Gruvbox](https://github.com/morhetz/gruvbox), [Catppuccin](https://github.com/catppuccin/palette), [Rosé Pine](https://github.com/rose-pine/palette), [Dracula](https://github.com/dracula/dracula-theme) | MIT |
| Pistechio name, mascot, wordmark and icons | `index.html`, `icons/`, and the goggles frame in `js/picture.js` | Designed by the owner of this repo | All rights reserved |
| Barlow and Barlow Condensed typefaces | `vendor/fonts/` | [Fontsource](https://fontsource.org/fonts/barlow) | SIL OFL 1.1 |

Lift hours in `resorts/tignes-valdisere/resort.mjs` were read from the [resort's status page](https://en.tignes.net/skiing/ski-area/lifts-and-pistes-live-opening) on 30 December 2026 for the first Pistechio design. The must-ski list comes from that design too.

Route advice for Tignes – Val d'Isère was written for this guide after reading published piste guides:
[Telegraph on Val d'Isère](https://uk.style.yahoo.com/val-d-apos-piste-guide-100000285.html),
[Telegraph on Tignes](https://www.yahoo.com/lifestyle/tignes-piste-guide-083000217.html),
[SeeTignes](https://www.seetignes.com/ski-area/about-advanced-runs-in-tignes-67898),
[Ski Solutions on Tignes](https://skisolutions.com/blog/best-ski-runs-in-tignes) and
[on Val d'Isère](https://www.skisolutions.com/blog/best-ski-runs-in-val-d-isere),
[New Generation](https://www.skinewgen.com/ski-blog/ski-resorts/the-best-pistes-in-val-disere/) and
[Inghams](https://www.inghams.co.uk/ski-holidays/inspiration/insider-guides/top-5-pistes-in-val-d-isere).

**The official piste map is not in this repo.** It is © Tignes and Val d'Isère, all rights reserved. [Open it at valdisere.com](https://www.valdisere.com/app/uploads/valdisere/2026/10/TI-x-VI-PlanDesPistes-RECTO-2026-v02.pdf). Piste names, colours and the season's counts were read from it.

For Val Thorens – Orelle, piste names, colours and printed heights were checked by eye against the official map of winter 2026-27 (© SETAM / Val Thorens). No part of that map is in this repo. Lift hours in `resorts/val-thorens/resort.mjs` were read from the [live status page of Les 3 Vallées](https://www.les3vallees.com/en/live/lifts-and-trails-opening/val-thorens) on 31 December 2026. Route advice was written for this guide after reading [Les 3 Vallées on easy itineraries](https://les3vallees.com/en/experiences/4-easy-and-great-itineraries-from-val-thorens) and [on the longest slopes](https://www.les3vallees.com/en/experiences/the-longest-slopes), [Snowcarbon](https://snowcarbon.co.uk/ski-resorts/val-thorens/ski-area) and [Pocket Wanderings](https://pocketwanderings.com/val-thorens-ski-resort-guide).

For the Stubai Glacier, piste names, colours, the rescue number and the hours were read from the official map of winter 2026-27 (© Wintersport Tirol AG & Co Stubaier Bergbahnen KG) and the resort's [list of lifts and slopes](https://www.stubaier-gletscher.com/en/stubai-live/open-facilities/) on 31 December 2026. No part of that map is in this repo. Route advice was written for this guide after reading the resort's own [page on its runs](https://www.stubaier-gletscher.com/en/winter/skiing/). Relief there includes Austrian terrain data, © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich.

For Kitzbühel – Kirchberg, piste numbers, names and colours were read by eye from the resort's [interactive map](https://map.kitzski.at/en/winter/) on 31 December 2026 and from its [printed map](https://www.alpenjoy.de/wp-content/uploads/2026/02/pistenplan-kitzbuehel-kirchberg-pass-thurn.pdf), in a copy of February 2026 (© Bergbahn AG Kitzbühel). No part of those maps is in this repo. Relief there includes Austrian terrain data, © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich.

For Chamonix, piste names and colours were read by eye from the four winter 2026-27 piste maps of the Compagnie du Mont-Blanc ([Les Houches](https://www.compagniedumontblanc.fr/Marketing/plans/hiver/Plan_Hiver_HCH.pdf), [Brévent – Flégère](https://www.compagniedumontblanc.fr/Marketing/plans/hiver/Plan_Hiver_BVT-FLG.pdf), [Les Grands Montets](https://www.compagniedumontblanc.fr/Marketing/plans/hiver/Plan_Hiver_AGM.pdf) and [Balme](https://www.compagniedumontblanc.fr/Marketing/plans/hiver/Plan_Hiver_BLM.pdf), © Compagnie du Mont-Blanc) and checked against the resort's [live list of pistes](https://www.montblancnaturalresort.com/en/info-live) on 31 December 2026. No part of those maps is in this repo.
