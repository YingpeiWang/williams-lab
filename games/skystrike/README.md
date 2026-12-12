# Skystrike

A standalone browser-based 3D air combat game built with JavaScript and Three.js. Choose from 44 flyable aircraft; raid three enemy bases and defeat twelve interceptors. The current version includes detailed aircraft and base models, smoke and explosion effects, harder enemy defenses, and 6× player armor and weapon damage.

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
| F-14 Tomcat | Fleet interceptor | 10 | 20 |
| F-15 Eagle | Heavy air superiority | 10 | 22 |
| F-16 Fighting Falcon | Agile multirole | 8 | 12 |
| F/A-18E Super Hornet | Carrier multirole | 14 | 16 |
| F-4 Phantom II | Heavy multirole | 16 | 12 |
| F-5 Tiger II | Light dogfighter | 6 | 10 |
| F-104 Starfighter | High-speed interceptor | 6 | 10 |
| F-117 Nighthawk | Stealth strike | 24 | 6 |
| AV-8B Harrier II | Close air support | 20 | 10 |
| A-6 Intruder | Heavy attack | 30 | 6 |
| A-7 Corsair II | Armored attack | 26 | 8 |
| Su-27 Flanker | Long-range fighter | 10 | 20 |
| Su-33 Flanker-D | Carrier fighter | 14 | 20 |
| Su-35 Flanker-E | Supermaneuverable fighter | 10 | 22 |
| Su-57 Felon | Stealth air superiority | 10 | 20 |
| MiG-21 Fishbed | Light delta interceptor | 6 | 8 |
| MiG-29 Fulcrum | Front-line dogfighter | 8 | 14 |
| MiG-31 Foxhound | Heavy interceptor | 8 | 24 |
| Dassault Rafale | Canard multirole | 16 | 16 |
| Eurofighter Typhoon | Agile interceptor | 10 | 20 |
| Saab JAS 39 Gripen | Light multirole | 8 | 14 |
| Mirage 2000 | Delta-wing fighter | 10 | 12 |
| Panavia Tornado | Low-level strike | 24 | 10 |
| Chengdu J-10 | Canard multirole | 12 | 14 |
| Chengdu J-20 | Heavy stealth fighter | 12 | 22 |
| Mitsubishi F-1 | Coastal strike | 18 | 10 |
| Mitsubishi F-2A | Maritime multirole | 14 | 16 |
| Mitsubishi F-15J | Air-defense interceptor | 10 | 22 |
| Mitsubishi F-4EJ Kai | Phantom multirole | 16 | 12 |
| Chengdu J-7 | Light interceptor | 6 | 8 |
| Shenyang J-8II | High-speed interceptor | 8 | 14 |
| Shenyang J-11B | Heavy air superiority | 10 | 20 |
| Shenyang J-15 | Carrier multirole | 18 | 20 |
| Shenyang J-16 | Heavy strike fighter | 28 | 20 |
| Xian JH-7A Flying Leopard | Heavy strike | 30 | 12 |
| Supermarine Spitfire | Elliptical-wing fighter | 8 | 0 |
| Hawker Hurricane | Rugged fighter-bomber | 12 | 0 |
| B-2 Spirit | Flying-wing stealth bomber | 60 | 0 |
| SR-71 Blackbird | High-speed reconnaissance | 6 | 8 |
| A-10 Warthog | Armored ground attack | 18 | 8 |
| F-22 Raptor | Fast air superiority | 8 | 18 |
| F-35 Lightning II | Balanced multirole | 12 | 14 |
| Falcon | Agile multirole | 12 | 12 |
| Wraith | Armored strike | 12 | 12 |

All 44 aircraft have distinct procedural geometry, including aircraft-specific wing planforms, canards, tail arrangements, engine layouts, and cockpit proportions. F-14 and Tornado wings sweep progressively with airspeed, using smooth hydraulic-style motion and automatic extension for takeoff and landing. The grouped hangar selector is generated from the aircraft catalog, and models load when first selected.

All aircraft retain 6× armor and firepower. These are stylized original models with arcade performance and loadouts, not exact aircraft simulations. The Harrier and F-35 use runway takeoff only; there is no hover mode. The F-117 and SR-71 receive fictional combat weapons for gameplay. The Spitfire and Hurricane use guns and bombs without missiles; the B-2 carries 60 bombs and has no gun or missiles. Aircraft speeds and payload counts are arcade choices.

Visual references include the [US Navy F-14 collection](https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/f/f-14a-tomcat.html), [Lockheed Martin F-16](https://www.lockheedmartin.com/en-us/products/f-16.html), [Dassault Rafale design](https://www.dassault-aviation.com/fr/defense/rafale/concevoir-et-optimiser/), and [Saab Gripen](https://www.saab.com/products/gripen-e-series). No manufacturer models or textures are included.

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
- `aircraft.js`: 44 distinct aircraft models and engine effects
- `aircraft-reference.js`: representative proportions and classic color schemes
- `aircraft-finishes.js`: procedural camouflage and paint shaders
- `wing-animation.js`: synchronized, frame-rate-independent wing sweep
- `wing-animation.test.mjs`: wing motion, landing extension, pause, and pylon alignment tests
- `aircraft-catalog.js`: expanded aircraft roster, shape parameters, and arcade profiles
- `aircraft-profiles.js`: aircraft selection and arcade performance/loadouts
- `aircraft.test.mjs`: model and profile regression checks (run with `node aircraft.test.mjs`)
- `bases.js`: airfield models and radar animation
- `enemy-ai.js`: interceptor attack passes and breakaways
- `flight-handling.js`: smooth angular response and chase-camera motion
- `flight-handling.test.mjs`: all-aircraft handling and camera regression checks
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

Original procedural coastal scenery inspired by the landscape presentation in [GeoFS](https://www.geo-fs.com/): continuous rolling terrain, irregular beaches, agricultural color patches, tree clusters, soft cumulus clouds, horizon haze, animated ocean ripples, and sunlight reflected in canopies and metal exhausts. All aircraft have subtly weathered paint. This is fictional scenery; no GeoFS imagery or assets are included. Airport pads remain flat for takeoff and landing, and the surrounding hills have terrain collision.

## Difficulty tuning

Extreme difficulty doubles the defenders to twelve interceptors with 420 hull each. Hangars, fuel targets, and radar towers have 1200/1000/1500 hull, so raids require repeated hits. Enemy guns fire every 0.42 seconds on the ground and 0.28 seconds during aircraft attack passes; gun hits deal 30 damage before aircraft damage reduction.

Radar batteries launch every 3.5–5.5 seconds within 3.2 km. Interceptors can launch missiles while facing the player during an attack pass, every 6–8 seconds within 2.6 km. There are at most six enemy missiles active. They deal 90 damage, fly at 440 game units per second, and turn at 0.6 radians per second. Radar destruction stops ground launches; surviving interceptors remain a missile threat.

Interceptors attack at 340 game units per second and regroup for 4.5–6 seconds between passes. They still break off after 1.5 seconds of close tail pursuit. Player 6× armor and firepower, missile sensitivity, takeoff protection, and repair/rearm at base are preserved. Enemy gun projectiles expire after four seconds to bound rendering cost under heavier fire.

## Classic aircraft appearance

The real-aircraft models use corrected span-to-length proportions, revised tailplane and canard sizes, national-style wing markings, and representative classic finishes. F-22/F-35 wing proportions are narrowed, the F-117 has an angular glazed canopy, and the MiG-21 has a green intake cone. These remain original stylized models, not exact replicas of particular airframes. Falcon and Wraith are fictional.

| Aircraft | Representative finish |
| --- | --- |
| F-14 Tomcat | Classic gull gray / white, black and yellow tails |
| F-15 Eagle | Ghost gray air superiority |
| F-16 Fighting Falcon | Three-tone tactical gray |
| F/A-18E Super Hornet | US Navy ghost gray |
| F-4 Phantom II | Southeast Asia tan / two greens |
| F-5 Tiger II | Tactical tan / green camouflage |
| F-104 Starfighter | Natural metal with white wings |
| F-117 Nighthawk | Matte black stealth finish |
| AV-8B Harrier II | Marine gray / green camouflage |
| A-6 Intruder | Navy gull gray over white |
| A-7 Corsair II | Navy gull gray over white |
| Su-27 Flanker | Classic three-tone Flanker blue |
| Su-33 Flanker-D | Naval blue camouflage |
| Su-35 Flanker-E | Blue-gray Flanker camouflage |
| Su-57 Felon | Gray digital camouflage |
| MiG-21 Fishbed | Natural metal / green intake cone |
| MiG-29 Fulcrum | Gray / green Fulcrum camouflage |
| MiG-31 Foxhound | Interceptor gray |
| Dassault Rafale | French blue-gray |
| Eurofighter Typhoon | RAF air-defense gray |
| Saab JAS 39 Gripen | Swedish two-tone gray |
| Mirage 2000 | French blue / gray camouflage |
| Panavia Tornado | RAF green / gray wraparound |
| Chengdu J-10 | PLAAF tactical gray |
| Chengdu J-20 | Two-tone stealth gray |
| Mitsubishi F-1 | JASDF green / tan camouflage |
| Mitsubishi F-2A | JASDF two-tone ocean blue |
| Mitsubishi F-15J | JASDF air-defense gray |
| Mitsubishi F-4EJ Kai | JASDF maritime blue camouflage |
| Chengdu J-7 | PLAAF natural metal / green cone |
| Shenyang J-8II | PLAAF light interceptor gray |
| Shenyang J-11B | PLAAF pale tactical gray |
| Shenyang J-15 | PLAN carrier gray |
| Shenyang J-16 | PLAAF dark tactical gray |
| Xian JH-7A Flying Leopard | PLAAF blue-gray strike finish |
| Supermarine Spitfire | RAF dark earth / dark green over sky |
| Hawker Hurricane | RAF temperate land camouflage |
| B-2 Spirit | Dark charcoal stealth finish |
| SR-71 Blackbird | Blackbird iron-black finish |
| A-10 Warthog | European One green / charcoal |
| F-22 Raptor | Two-tone Raptor gray |
| F-35 Lightning II | Dark gray with lighter panel edging |
| Falcon | Original Falcon gray |
| Wraith | Original Wraith charcoal |

F-14 sweep ranges from an approximately 20° extended planform toward 68°; Tornado from 25° toward 67°. The Tomcat stays fully spread in normal flight and starts sweeping only after high-speed boost builds; releasing Shift commands smooth extension even while slowing down. Both wings share one critically damped motion state. Takeoff and landing command extension, pause freezes the mechanism, and the Tornado weapon pylons counter-rotate to stay aligned with the fuselage.

Proportion and finish references include the [USAF F-15 fact sheet](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104501/f-15-eagle/level/f-15-eagle/), [USAF aircraft facility dimensions](https://nibs-s3-wbdg3-production.s3.us-east-1.amazonaws.com/FFC/AF/AFMAN/afman32-1084.pdf), [Rafale dimensions](https://www.dassault-aviation.com/en/defense/rafale/specifications-and-performance-data/), [museum F-4 camouflage photographs](https://www.nationalmuseum.af.mil/Upcoming/Photos/igphoto/2000271009/), [Smithsonian aircraft camouflage](https://airandspace.si.edu/air-and-space-quarterly/issue-19/military-aircraft-camouflage), and [Tornado airworthiness review](https://data.parliament.uk/DepositedPapers/Files/DEP2014-0690/20140502-Tornado_Airworthiness_Review_Team_report-REDACTED.pdf). All paint and geometry is generated locally; no reference images are redistributed.

## Smooth flight handling

All 44 aircraft use filtered pitch, yaw, and roll rates with responsiveness based on their arcade agility profiles. Inputs ramp in, reverse, and settle smoothly; bank follows the turn rate. Boost gently broadens turns, and throttle changes ramp up rather than jumping. Manual rolls still follow Q/E, and releasing pitch holds the established climb or descent.

Enemy aircraft bank into their existing attack and breakaway paths. Return-to-base autopilot levels the aircraft progressively. The chase camera follows the actual climb direction with a small bank tilt and a smoothed look-ahead point; pause freezes it. These changes improve the feel of the arcade model rather than simulating real aircraft aerodynamics.

Run `node flight-handling.test.mjs` to check all 44 profiles at 30, 60, and 120 fps, input reversals, release settling, pitch limits, pause, and camera tracking.

## Fitted cockpit canopies

All 44 aircraft have individual canopy dimensions. Each cockpit samples its own fuselage surface so the rim skirts meet the skin, with a proportionate glass arch raised another 20% on the jet fighters and thin window seals. Tandem aircraft have divided glazing and two seat silhouettes, the A-6 has a wider side-by-side cockpit, and the F-117 retains angular glazing. The windshield ends and underside are closed, and reflective tinted glass distinguishes the cockpit from its airframe.

Run `node cockpit-fit.test.mjs` to check every aircraft for connected rim geometry, outward-facing rim normals, and canopy proportions. `node aircraft.test.mjs` and `node wing-animation.test.mjs` cover model geometry, draw-call limits, landing gear, and variable-sweep wings.

## Expanded hangar

Four Japanese jets (F-1, F-2A, F-15J, F-4EJ Kai) and six additional Chinese jets (J-7, J-8II, J-11B, J-15, J-16, JH-7A) have individual dimensions, canopies, national markings, and representative liveries. The Spitfire and Hurricane use dedicated models with elliptical versus tapered wings, three animated propeller blades, tailwheel landing gear, and a pulsing piston-engine sound. Propellers freeze during pause. The B-2 is a wide tailless flying wing with recessed intakes and flat outlets; the SR-71 has long chines, inlet spikes, separated engine pods, and inward-canted fins.

Run `node special-aircraft.test.mjs` for propeller animation, pause, tailwheel layout, distinct warbird wings, B-2 proportions and loadout, and SR-71 engine checks.

Additional visual references: [JASDF equipment](https://www.mod.go.jp/asdf/adc/syuyousoubihin/butaisyoukai-.html), [Mitsubishi F-1 specifications](https://www.milavia.net/aircraft/f-1/f-1_specs.htm), [Chinese aircraft identification](https://www.designation-systems.net/non-us/china.html), [BAE Spitfire heritage](https://www.baesystems.com/heritage/page/vickers-supermarine-spitfire), [Hurricane historical aircraft](https://www.canada.ca/en/air-force/services/aircraft/hawker-hurricane.html), [USAF B-2](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104482/b-2-spirit/), and [USAF Museum SR-71](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/198054/AFmuseum/lockheed-sr-71a/). These inform original procedural models; no reference images or manufacturer assets are bundled.
