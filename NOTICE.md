# Sources and licences

The code is under the [MIT License](LICENSE). That covers everything in this repo except what is listed here, which keeps its own terms:

| What | Where in this repo | Source | Terms |
|---|---|---|---|
| Piste and lift lines, restaurants, forests, lakes | `resorts/*/raw/`, `resorts/*/data/*.json` | [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL 1.0. Derived data stays under ODbL. |
| Relief inside the ski area (Tignes – Val d'Isère) | `resorts/tignes-valdisere/data/terrain/` | [IGN RGE ALTI](https://geoservices.ign.fr/rgealti) | Licence Ouverte / Etalab 2.0 |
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
