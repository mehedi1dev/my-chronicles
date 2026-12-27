# Dhaka Ride

A 3D riding game covering the whole of Dhaka District as one continuous map: Dhaka city, Savar, Ashulia, Dhamrai, Keraniganj, Nawabganj and Dohar.
956,000 buildings, 97,000 road pieces, flyovers, the elevated expressway, metro line 6, 21 hand-made monuments and 8,036 real named places (mosques, temples, schools, hospitals, markets, fuel stations and more).

Go by bicycle, motorbike, on foot, by helicopter or by metro, and play 58 small missions.

## Run

    node tools/serve.mjs

Then open http://localhost:5177. Any static web host also works: upload the `game` folder.

## Controls

| Key | Does |
| --- | --- |
| W A S D or arrows, Shift | Move, go faster |
| E | Get off and walk, get back on, enter a metro station, board a train. In a flying helicopter: jump out |
| V | Change ride: bicycle, motorbike, helicopter |
| Space / X | Helicopter up / down |
| Space / F on foot | Jump / huge leap. While falling from the helicopter, Space opens the parachute (it opens by itself near the ground) |
| X in the metro | Leave the station, or skip the ride to your stop |
| 1 to 4 | Start one of the nearby missions at the top right |
| J / K | All missions / show other nearby missions |
| H | Bell, horn or whistle |
| C | Camera |

The small map always has north at the top. Drag it to look around, use its buttons to change its size, and click a road or a pin to jump there.

## Change the look (start here)

`game/js/config.js` holds draw distance, time-of-day light, colours, traffic amounts, how the bicycle and motorbike handle, drag-to-look speed, and sounds.

| To change | File |
| --- | --- |
| Light, colours, handling, sound files | `game/js/config.js` |
| Wall, road, water, ground and leaf textures and shaders | `game/js/materials.js` |
| Monuments, metro line and station halls | `game/js/landmarks.js` (one entry each) |
| National Martyrs' Memorial (Sriti Soudho) | `game/js/soudho.js` |
| Shopping malls, graveyards and Fantasy Kingdom on their real map outlines | `game/js/sites.js` |
| Metro entrances, platforms, train interior, riding | `game/js/metro.js` |
| Rickshaws, CNGs, buses, cars, people | `game/js/traffic.js` (`M`) |
| Bicycle and motorbike shapes | `game/js/bike.js` (`Bike`, `moto`) |
| Motorbike paint | `SIL` and `WHT` in `game/js/bike.js` |
| Working mirrors (on/off, quality) | `MIRROR` in `game/js/config.js`, code in `game/js/mirror.js` |
| Mosques, temples, schools and other real places, name boards | `game/js/places.js` |
| Helicopter shape | `game/js/heli.js` (handling in `RIDES.heli`, `config.js`) |
| Missions | `LIST` in `game/js/missions.js`, reward level in `MISSIONS`, `config.js` |
| Shop fronts, balconies, trees, streaming | `game/js/world.js` |
| Menu, controls, screen layout | `game/js/main.js`, `game/index.html`, `game/style.css` |
| Maps | `game/js/map.js` |

## Add your own sounds

Put recordings in `game/sounds/` and write the file name in `SOUNDS` in `config.js`, for example `talk: { file: ['talk1.mp3', 'talk2.mp3'], ... }`. There is no background sound until `background.file` is set. Engines and horns of nearby vehicles are built-in tones; `SOUNDS.traffic` turns them on or off and sets their volume.

## Rebuild the map

1. Put the Bangladesh file from download.geofabrik.de at `osm-data/bd/bd.osm.pbf`.
2. `node --max-old-space-size=7000 tools/extract.mjs` (about 25 s)
3. `node tools/heights-download.mjs` (about 400 MB, only needed once; needs `osm-data/google-tiles.json` and `osm-data/google/bands.json`)
4. `node --max-old-space-size=6000 tools/heights.mjs` (about 30 s) gives every building a height
5. `node tools/build-all.mjs` (about 30 s) writes `game/data`: `index.json` plus one file for each 6 km square, split into 2 km chunks, loaded as you ride, and `places.json` with every named place and area.

`tools/ride-test.js` has browser checks, including one that plays the missions by itself. Copy it to `game/test.js` to use it, and delete that copy before sharing.

Zones and thanas are listed in `tools/zones.json`. The map pins come from the same list and from the monuments in `landmarks.js`.

## Building heights

A height mapped in OpenStreetMap is used first. Every other building gets one from Google Open Buildings 2.5D Temporal (2023), a 4 m satellite estimate. `tools/heights.mjs` lines that layer up with the map and corrects it using about 30,000 buildings whose height is mapped. On areas it had not seen, the typical (mean) error was 4.4 m, against 6 to 7 m for the earlier guesses. Very tall towers are still the least exact.

## Real and invented

From OpenStreetMap: roads, flyovers, building outlines, water, parks, railway, metro, area names, and the position and name of mosques, temples, schools, hospitals, markets, fuel stations and other public places. The look of those buildings follows their kind (domes, spires, gates), not a photo of the real one. Flyover heights, other shop names, building colours and fronts, trees along roads and traffic are invented. Monuments are simplified models at their real positions. Sriti Soudho follows its mapped plan (tower, pool, ten graves, lawns, lake, bridge, helipads); the heights of its six lower walls, its paving levels, gate and altar are estimates from photographs or invented. Metro station entrances and interiors are invented. The metro is the part mapped as built.

## Credits to keep when you share the game

- Map data © OpenStreetMap contributors (ODbL).
- Building heights estimated from Google Open Buildings 2.5D Temporal (used under ODbL; contains modified Copernicus Sentinel data).
