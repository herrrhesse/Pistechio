# One folder per ski area

`npm run new` creates the folder and `resort.mjs`. Everything else is optional, and the app leaves out what is not there.

| File | Without it |
|---|---|
| `resort.mjs`: settings | required |
| `catalogue.mjs`: official piste names, colours and tips, copied by hand from the resort's map | names and colours come from OpenStreetMap |
| `routes.mjs`: recommended routes, and `MUST`, the best descents | only the day plan on the Routes tab, and no Must-ski tab |
| `zh.mjs`: Chinese for the routes, must-ski descents, tips and sectors | those stay in the language they were written in |
| `maps/`: the official map | no Paper button |
| `paper.mjs`: which line of the map's PDF is which piste or lift, read off by eye | the Paper view only pans and zooms |
| `raw/`, `data/`: downloaded and generated | made by `npm run fetch` and `npm run build` |

`tignes-valdisere/` uses all of them, so copy from there.

`npm run build` closes breaks of up to 30 m in a piste and names every piste that is still in more than one part. Often the missing stretch is there, but OpenStreetMap gives it only the name of the other piste that uses it: add it in `catalogue.mjs` as `+way:` and its number. The head of `tignes-valdisere/catalogue.mjs` lists all the forms.

## Settings in `resort.mjs`

| Setting | Meaning |
|---|---|
| `name`, `bbox` | Required. The box is `[west, south, east, north]`. It must hold every piste and lift, with a little room |
| `main: true` | Listed first on the home page |
| `relief: 'ign'` | France only: sharper relief from IGN. Everywhere else it comes from AWS Terrain Tiles |
| `grades` | Which colour each OpenStreetMap difficulty gets. The default is European: novice green, easy blue, intermediate red, advanced and expert black |
| `emergency`, `patrol` | Emergency number (112 if left out), and `[who, number as shown, number to dial]` for each patrol. `who` can also be `{ en, zh }` |
| `links` | `[text, address]` of the resort's own sites |
| `season`, `official` | Printed season, and the resort's own piste count by colour. `official.rest`, in `en` and `zh`, says what the pistes are that are not listed here, if it is not simply that they have no name |
| `map` | `image` for the Paper view; `lines` for what can be tapped on it; `file` to keep the original, from the address `source` (or `pdf`); `pdf`, the link under the Paper view: check that the site allows links; `credit`. Without the picture there is no Paper button |
| `bearing` | Direction the 3D view looks, in degrees. Set it to match the paper map. If left out, it looks up the slopes |
| `villages`, `peaksAbove` | Labels. If left out, they are chosen from OpenStreetMap |
| `valleys` | For an area of several valleys: `{ id: [[lon, lat], …] }`, an outline for each. A name in the catalogue then only matches lines in the valley of its sector (`valley: 'id'` in `SECTORS`), lifts with the same name in two valleys stay apart, and what lies outside all of them is left out |
| `osmBox`, `skip`, `unlisted`, `liftNames`, `trimLift` | Tidying: a smaller box for pistes, things to ignore, clearer lift names |
| `grid` | How many heights per side the camera plans with (48). Use 96 if the 3D opening view cuts off a piste in a narrow valley |
| `addLifts` | A lift that is on the official map but not in OpenStreetMap: `{ name, kind, capacity, line: [bottom, top] }`, with `kind` as OpenStreetMap writes it, such as `t-bar` |
| `days`, `bothWays`, `avoidLifts` | The day plan by sector, lifts that can be ridden both ways, lifts never to rely on. Without `days` the plan is worked out from the map |
| `hours`, `hoursAsOf` | Opening hours of each lift, `{ liftId: '9:00–16:30' }`, and the date they were read. Timetables wait for a lift to open and warn when it has closed |
| `status` | Address of the resort's live list of open lifts and pistes |
| `hoursDown` | The same for riding a lift down, where that ends at another time. Without it, `hours` counts both ways |
| `lastLifts` | The way home: `[[place, [liftIds]]]`. The times come from `hoursDown`, or else `hours` |
| `text`, `advice`, `credits` | Wording that only fits this resort, in `en` and `zh` |

## Routes

List lifts (`+id` up, `-id` down) and piste ids. The build threads the list through a graph of the real pistes and lifts, and stops if the pieces do not connect, need climbing, or are harder than the label. The ids are in `data/guide.json`. `at` is the time to set off, and `pick: true` puts a route at the top under "Start with these".

## A paper map you can tap

This works when the PDF draws its pistes as lines, not as one picture. `npm run build:paper -- <id> --show` writes a picture of all the lines with their numbers. Put the numbers next to the piste ids in `paper.mjs`, run `npm run build:paper -- <id>` and read what it says: it lists every piste that lies far from its printed line, which usually means two names were swapped. Then run `npm run build`.

## Check before you trust it

- Compare the piste list with the resort's map. OpenStreetMap can miss runs, and in some places many runs have no name.
- Look at the day plan. "Not in the plan" lists runs with no clear lift access, which often means a gap in the map data.
- Set `grades` for places with other colours. North America has no red, and OpenStreetMap difficulties vary.
- `npm test` checks every resort in this folder.
