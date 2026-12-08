# Skystrike

A standalone browser-based 3D jet combat game built with JavaScript and Three.js. Choose the A-10 Warthog, F-22 Raptor, F-35 Lightning II, Falcon, or Wraith; raid three enemy bases and defeat twelve interceptors. The current version includes detailed aircraft and base models, smoke and explosion effects, harder enemy defenses, and 6× player armor and weapon damage.

## Play in your browser

[Play Skystrike](https://yingpeiwang.github.io/williams-lab/games/skystrike/) — no installation required.

Click **Take Off** to start the runway roll and climb. Press **R** to return on autopilot, land, brake, repair, and rearm. Esc can pause and resume these animations. Audio begins after the Take Off click; the **Sound On / Off** control mutes engine, weapon, explosion, and warning sounds.

Missiles acquire targets within 3.2 km in 0.25 seconds with a wider targeting cone and steadier lock. Enemies make short attack passes and break away rather than continuously tailing you.

The heading-up radar shows a sweeping beam, 1 km range rings (4 km total), heading, north, base squares, aircraft triangles, incoming missiles, a highlighted locked target, and a blue home-base marker.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000
```

Then open **http://localhost:8000/games/skystrike/** in a desktop browser with WebGL enabled. Serve the files over HTTP; opening `index.html` directly as a `file://` URL will not load JavaScript modules correctly.

No build step, package installation, account, or API key is required. Three.js is included locally. Game progress lasts for the current page session.

## Aircraft

Choose an aircraft before takeoff or after landing at home base. The aircraft menu shows its role and loadout; aircraft changes are disabled while a flight is paused.

| Aircraft | Game role | Bombs | Missiles |
| --- | --- | --- | --- |
| A-10 Warthog | Armored ground attack, powerful rotary cannon | 18 | 8 |
| F-22 Raptor | Fast, agile air superiority | 8 | 18 |
| F-35 Lightning II | Balanced multirole | 12 | 14 |
| Falcon | Original agile multirole | 12 | 12 |
| Wraith | Original armored strike | 12 | 12 |

All aircraft retain 6× armor and firepower. Flight speeds, handling, weapon rates, and loadouts are arcade balancing choices, not real-world specifications. The F-35 model represents the conventional-takeoff F-35A; there is no hover mode.

The procedural models draw on these visual references: [USAF A-10 fact sheet](https://www.af.mil/Portals/1/documents/aboutus/FactSheets/A10_Thunderbolt_II.pdf), [National Museum of the USAF F-22](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196040/AFmuseum/lockheed-martin-f-22a-raptor/), and [USAF F-35A fact sheet](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/478441/f-35a-lightning-ii/).

## Controls

| Key | Action |
| --- | --- |
| W / S | Pitch up / down |
| A / D | Turn left / right |
| Q / E | Roll left / right |
| Shift | Hold for speed boost |
| Space | Machine guns |
| B | Drop bomb |
| M | Fire heat-seeking missile after target lock |
| Esc | Menu / resume |
| R | Automatic return, animated landing, repair, and rearm |

Destroy radar towers to stop their homing missiles. Boost and turn sharply when the incoming-missile warning appears. The amber ground marker shows predicted bomb impact. Returning to base preserves destroyed-target progress.

## Files

- `index.html`: game screen, menu, and controls
- `game.js`: gameplay and player controls
- `aircraft.js`: five distinct aircraft models and engine effects
- `aircraft-profiles.js`: aircraft selection and arcade performance/loadouts
- `aircraft.test.mjs`: model and profile regression checks (run with `node aircraft.test.mjs`)
- `bases.js`: airfield models and radar animation
- `enemy-ai.js`: interceptor attack passes and breakaways
- `flight-systems.js`: missile targeting and landing/takeoff paths
- `radar.js`: heading-up radar display
- `sound.js`: synthesized flight and combat audio
- `flight-systems.test.mjs`: targeting, animation continuity, and breakaway checks (run with `node flight-systems.test.mjs`)
- `effects.js`: weapons, smoke, and explosions
- `environment.js`: lighting, sky, and terrain appearance
- `three.module.js`: vendored Three.js 0.170.0

## Third-party license

Three.js is distributed under the MIT license. Its full notice is in [THREE-LICENSE.txt](THREE-LICENSE.txt).

## Scenery and aircraft finish

Original procedural coastal scenery inspired by the landscape presentation in [GeoFS](https://www.geo-fs.com/): continuous rolling terrain, irregular beaches, agricultural color patches, tree clusters, soft cumulus clouds, horizon haze, animated ocean ripples, and sunlight reflected in canopies and metal exhausts. All five aircraft have subtly weathered paint. This is fictional scenery; no GeoFS imagery or assets are included. Airport pads remain flat for takeoff and landing, and the surrounding hills have terrain collision.

## Difficulty tuning

Extreme difficulty doubles the defenders to twelve interceptors with 420 hull each. Hangars, fuel targets, and radar towers have 1200/1000/1500 hull, so raids require repeated hits. Enemy guns fire every 0.42 seconds on the ground and 0.28 seconds during aircraft attack passes; gun hits deal 30 damage before aircraft damage reduction.

Radar batteries launch every 3.5–5.5 seconds within 3.2 km. Interceptors can launch missiles while facing the player during an attack pass, every 6–8 seconds within 2.6 km. There are at most six enemy missiles active. They deal 90 damage, fly at 440 game units per second, and turn at 0.6 radians per second. Radar destruction stops ground launches; surviving interceptors remain a missile threat.

Interceptors attack at 340 game units per second and regroup for 4.5–6 seconds between passes. They still break off after 1.5 seconds of close tail pursuit. Player 6× armor and firepower, missile sensitivity, takeoff protection, and repair/rearm at base are preserved. Enemy gun projectiles expire after four seconds to bound rendering cost under heavier fire.
