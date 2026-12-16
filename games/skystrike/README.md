# Skystrike

A standalone browser-based 3D air combat game built with JavaScript and Three.js. Choose from 102 flyable aircraft, including 24 original future concepts. Team Battle pairs you with 8 AI wingmen against 24 enemy jets and 6 enemy bases. Solo Raid retains 12 enemies and 3 bases. The current version includes detailed aircraft and base models, smoke and explosion effects, harder enemy defenses, and 6× player armor and weapon damage.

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
| XB-70 Valkyrie | Supersonic bomber prototype | 54 | 0 |
| X-43A Hyper-X | Hypersonic research aircraft | 6 | 8 |
| F-86 Sabre | Light dogfighter | 6 | 10 |
| F-100 Super Sabre | Light dogfighter | 6 | 10 |
| F-101 Voodoo | Heavy multirole | 16 | 12 |
| F-102 Delta Dagger | Delta-wing fighter | 10 | 12 |
| F-105 Thunderchief | Agile multirole | 8 | 12 |
| F-106 Delta Dart | Delta-wing fighter | 10 | 12 |
| F-8 Crusader | Armored attack | 26 | 8 |
| A-4 Skyhawk | Armored attack | 26 | 8 |
| F-111 Aardvark | Fleet interceptor | 10 | 20 |
| YF-23 Black Widow II | Stealth air superiority | 10 | 20 |
| Boeing X-32 | Stealth strike | 24 | 6 |
| KAI FA-50 Golden Eagle | Agile multirole | 8 | 12 |
| KAI KF-21 Boramae | Stealth air superiority | 10 | 20 |
| HAL Tejas | Delta-wing fighter | 10 | 12 |
| JF-17 Thunder | Agile multirole | 8 | 12 |
| Mirage III | Delta-wing fighter | 10 | 12 |
| Mirage F1 | Light dogfighter | 6 | 10 |
| Super Etendard | Armored attack | 26 | 8 |
| Saab 35 Draken | Delta-wing fighter | 10 | 12 |
| Saab 37 Viggen | Light multirole | 8 | 14 |
| Hawker Hunter | Light dogfighter | 6 | 10 |
| SEPECAT Jaguar | Coastal strike | 18 | 10 |
| Su-17 Fitter | Light delta interceptor | 6 | 8 |
| Su-24 Fencer | Low-level strike | 24 | 10 |
| Su-25 Frogfoot | Close air support | 20 | 10 |
| Su-47 Berkut | Long-range fighter | 10 | 20 |
| MiG-15 | Light delta interceptor | 6 | 8 |
| MiG-17 | Light delta interceptor | 6 | 8 |
| MiG-19 | Light delta interceptor | 6 | 8 |
| MiG-23 Flogger | Low-level strike | 24 | 10 |
| MiG-25 Foxbat | Heavy interceptor | 8 | 24 |
| MiG-35 | Front-line dogfighter | 8 | 14 |
| XF-70 Aurora | Fictional advanced fighter | 14 | 22 |
| XF-71 Specter | Fictional advanced fighter | 18 | 24 |
| XF-72 Valkyrie | Fictional advanced fighter | 22 | 26 |
| XF-73 Nightshade | Fictional advanced fighter | 26 | 18 |
| XF-74 Phoenix | Fictional advanced fighter | 14 | 20 |
| XF-75 Tempest | Fictional advanced fighter | 18 | 22 |
| XF-76 Eclipse | Fictional advanced fighter | 22 | 24 |
| XF-77 Nova | Fictional advanced fighter | 26 | 26 |
| XF-78 Obsidian | Fictional advanced fighter | 14 | 18 |
| XF-79 Starling | Fictional advanced fighter | 18 | 20 |
| XF-80 Revenant | Fictional advanced fighter | 22 | 22 |
| XF-81 Thunderbolt X | Fictional advanced fighter | 26 | 24 |
| XF-82 Aether | Fictional advanced fighter | 14 | 26 |
| XF-83 Sentinel | Fictional advanced fighter | 18 | 18 |
| XF-84 Ghostwing | Fictional advanced fighter | 22 | 20 |
| XF-85 Vortex | Fictional advanced fighter | 26 | 22 |
| XF-86 Nighthalo | Fictional advanced fighter | 14 | 24 |
| XF-87 Stratos | Fictional advanced fighter | 18 | 26 |
| XF-88 Peregrine | Fictional advanced fighter | 22 | 18 |
| XF-89 Nebula | Fictional advanced fighter | 26 | 20 |
| XF-90 Silverfang | Fictional advanced fighter | 14 | 22 |
| XF-91 Firecrest | Fictional advanced fighter | 18 | 24 |
| XF-92 Voidrunner | Fictional advanced fighter | 22 | 26 |
| XF-93 Zenith | Fictional advanced fighter | 26 | 18 |
| A-10 Warthog | Armored ground attack | 18 | 8 |
| F-22 Raptor | Fast air superiority | 8 | 18 |
| F-35 Lightning II | Balanced multirole | 12 | 14 |
| Falcon | Agile multirole | 12 | 12 |
| Wraith | Armored strike | 12 | 12 |

All 102 aircraft have distinct procedural geometry, including aircraft-specific wing planforms, canards, tail arrangements, engine layouts, and cockpit proportions. F-14 and Tornado wings sweep progressively with airspeed, using smooth hydraulic-style motion and automatic extension for takeoff and landing. The grouped hangar selector is generated from the aircraft catalog, and models load when first selected.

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
| 1 | Switch chase / cockpit view |
| F | Deploy player-only flares |
| B | Drop bomb |
| M | Fire heat-seeking missile after target lock |
| Esc | Menu / resume |
| R | Automatic return, animated landing, repair, and rearm |

Destroy radar towers to stop their homing missiles. Boost and turn sharply when the incoming-missile warning appears. The amber ground marker shows predicted bomb impact. Returning to base preserves destroyed-target progress.

## Files

- `index.html`: game screen, menu, and controls
- `game.js`: gameplay and player controls
- `aircraft.js`, `aircraft-special.js`, `aircraft-expansion.js`: 102 aircraft models and engine effects
- `mission.js`, `squadron.js`: mission modes, factions, lightweight AI models, and wingmen
- `viewpoints.js`: chase / cockpit camera switching
- `countermeasures.js`: player-only flare inventory, decoys, and visuals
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

Solo Raid has twelve interceptors; Team Battle has twenty-four. Each has 420 hull. Hangars, fuel targets, and radar towers have 1200/1000/1500 hull, so raids require repeated hits. Enemy guns fire every 0.42 seconds on the ground and 0.28 seconds during aircraft attack passes; gun hits deal 30 damage before aircraft damage reduction.

Radar batteries launch every 3.5–5.5 seconds within 3.2 km. Interceptors can launch missiles while facing the player during an attack pass, every 6–8 seconds within 2.6 km. There are at most six enemy missiles active in Solo Raid and ten in Team Battle. They deal 90 damage, fly at 440 game units per second, and turn at 0.6 radians per second. Radar destruction stops ground launches; surviving interceptors remain a missile threat.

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
| XB-70 Valkyrie | Valkyrie white / dark engine pack |
| X-43A Hyper-X | Hyper-X charcoal / bronze belly |
| F-86 Sabre | Representative tactical tan / green camouflage |
| F-100 Super Sabre | Representative tactical tan / green camouflage |
| F-101 Voodoo | Representative southeast asia tan / two greens |
| F-102 Delta Dagger | Representative french blue / gray camouflage |
| F-105 Thunderchief | Representative three-tone tactical gray |
| F-106 Delta Dart | Representative french blue / gray camouflage |
| F-8 Crusader | Representative navy gull gray over white |
| A-4 Skyhawk | Representative navy gull gray over white |
| F-111 Aardvark | Representative classic gull gray / white, black and yellow tails |
| YF-23 Black Widow II | Representative gray digital camouflage |
| Boeing X-32 | Representative matte black stealth finish |
| KAI FA-50 Golden Eagle | Representative three-tone tactical gray |
| KAI KF-21 Boramae | Representative gray digital camouflage |
| HAL Tejas | Representative french blue / gray camouflage |
| JF-17 Thunder | Representative three-tone tactical gray |
| Mirage III | Representative french blue / gray camouflage |
| Mirage F1 | Representative tactical tan / green camouflage |
| Super Etendard | Representative navy gull gray over white |
| Saab 35 Draken | Representative french blue / gray camouflage |
| Saab 37 Viggen | Representative swedish two-tone gray |
| Hawker Hunter | Representative tactical tan / green camouflage |
| SEPECAT Jaguar | Representative jasdf green / tan camouflage |
| Su-17 Fitter | Representative natural metal / green intake cone |
| Su-24 Fencer | Representative raf green / gray wraparound |
| Su-25 Frogfoot | Representative marine gray / green camouflage |
| Su-47 Berkut | Representative classic three-tone flanker blue |
| MiG-15 | Representative natural metal / green intake cone |
| MiG-17 | Representative natural metal / green intake cone |
| MiG-19 | Representative natural metal / green intake cone |
| MiG-23 Flogger | Representative raf green / gray wraparound |
| MiG-25 Foxbat | Representative interceptor gray |
| MiG-35 | Representative gray / green fulcrum camouflage |
| XF-70 Aurora | Original future-concept finish |
| XF-71 Specter | Original future-concept finish |
| XF-72 Valkyrie | Original future-concept finish |
| XF-73 Nightshade | Original future-concept finish |
| XF-74 Phoenix | Original future-concept finish |
| XF-75 Tempest | Original future-concept finish |
| XF-76 Eclipse | Original future-concept finish |
| XF-77 Nova | Original future-concept finish |
| XF-78 Obsidian | Original future-concept finish |
| XF-79 Starling | Original future-concept finish |
| XF-80 Revenant | Original future-concept finish |
| XF-81 Thunderbolt X | Original future-concept finish |
| XF-82 Aether | Original future-concept finish |
| XF-83 Sentinel | Original future-concept finish |
| XF-84 Ghostwing | Original future-concept finish |
| XF-85 Vortex | Original future-concept finish |
| XF-86 Nighthalo | Original future-concept finish |
| XF-87 Stratos | Original future-concept finish |
| XF-88 Peregrine | Original future-concept finish |
| XF-89 Nebula | Original future-concept finish |
| XF-90 Silverfang | Original future-concept finish |
| XF-91 Firecrest | Original future-concept finish |
| XF-92 Voidrunner | Original future-concept finish |
| XF-93 Zenith | Original future-concept finish |
| A-10 Warthog | European One green / charcoal |
| F-22 Raptor | Two-tone Raptor gray |
| F-35 Lightning II | Dark gray with lighter panel edging |
| Falcon | Original Falcon gray |
| Wraith | Original Wraith charcoal |

F-14 sweep ranges from an approximately 20° extended planform toward 68°; Tornado from 25° toward 67°. The Tomcat stays fully spread in normal flight and starts sweeping only after high-speed boost builds; releasing Shift commands smooth extension even while slowing down. Both wings share one critically damped motion state. Takeoff and landing command extension, pause freezes the mechanism, and the Tornado weapon pylons counter-rotate to stay aligned with the fuselage.

Proportion and finish references include the [USAF F-15 fact sheet](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104501/f-15-eagle/level/f-15-eagle/), [USAF aircraft facility dimensions](https://nibs-s3-wbdg3-production.s3.us-east-1.amazonaws.com/FFC/AF/AFMAN/afman32-1084.pdf), [Rafale dimensions](https://www.dassault-aviation.com/en/defense/rafale/specifications-and-performance-data/), [museum F-4 camouflage photographs](https://www.nationalmuseum.af.mil/Upcoming/Photos/igphoto/2000271009/), [Smithsonian aircraft camouflage](https://airandspace.si.edu/air-and-space-quarterly/issue-19/military-aircraft-camouflage), and [Tornado airworthiness review](https://data.parliament.uk/DepositedPapers/Files/DEP2014-0690/20140502-Tornado_Airworthiness_Review_Team_report-REDACTED.pdf). All paint and geometry is generated locally; no reference images are redistributed.

## Smooth flight handling

All 102 aircraft use filtered pitch, yaw, and roll rates with responsiveness based on their arcade agility profiles. Inputs ramp in, reverse, and settle smoothly; bank follows the turn rate. Boost gently broadens turns, and throttle changes ramp up rather than jumping. Manual rolls still follow Q/E, and releasing pitch holds the established climb or descent.

Enemy aircraft bank into their existing attack and breakaway paths. Return-to-base autopilot levels the aircraft progressively. The chase camera follows the actual climb direction with a small bank tilt and a smoothed look-ahead point; pause freezes it. These changes improve the feel of the arcade model rather than simulating real aircraft aerodynamics.

Run `node flight-handling.test.mjs` to check all 102 profiles at 30, 60, and 120 fps, input reversals, release settling, pitch limits, pause, and camera tracking.

## Fitted cockpit canopies

Crewed aircraft have individual canopy dimensions; the uncrewed X-43 uses a virtual flight deck. Each cockpit samples its own fuselage surface so the rim skirts meet the skin, with a proportionate glass arch raised another 20% on the jet fighters and thin window seals. Tandem aircraft have divided glazing and two seat silhouettes, the A-6 has a wider side-by-side cockpit, and the F-117 retains angular glazing. The windshield ends and underside are closed, and reflective tinted glass distinguishes the cockpit from its airframe.

Run `node cockpit-fit.test.mjs` to check every aircraft for connected rim geometry, outward-facing rim normals, and canopy proportions. `node aircraft.test.mjs` and `node wing-animation.test.mjs` cover model geometry, draw-call limits, landing gear, and variable-sweep wings.

## Expanded hangar

Four Japanese jets (F-1, F-2A, F-15J, F-4EJ Kai) and six additional Chinese jets (J-7, J-8II, J-11B, J-15, J-16, JH-7A) have individual dimensions, canopies, national markings, and representative liveries. The Spitfire and Hurricane use dedicated models with elliptical versus tapered wings, three animated propeller blades, tailwheel landing gear, and a pulsing piston-engine sound. Propellers freeze during pause. The B-2 is a wide tailless flying wing with recessed intakes and flat outlets; the SR-71 has long chines, inlet spikes, separated engine pods, and inward-canted fins.

Run `node special-aircraft.test.mjs` for propeller animation, pause, tailwheel layout, distinct warbird wings, B-2 proportions and loadout, and SR-71 engine checks.

Additional visual references: [JASDF equipment](https://www.mod.go.jp/asdf/adc/syuyousoubihin/butaisyoukai-.html), [Mitsubishi F-1 specifications](https://www.milavia.net/aircraft/f-1/f-1_specs.htm), [Chinese aircraft identification](https://www.designation-systems.net/non-us/china.html), [BAE Spitfire heritage](https://www.baesystems.com/heritage/page/vickers-supermarine-spitfire), [Hurricane historical aircraft](https://www.canada.ca/en/air-force/services/aircraft/hawker-hurricane.html), [USAF B-2](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104482/b-2-spirit/), and [USAF Museum SR-71](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/198054/AFmuseum/lockheed-sr-71a/). These inform original procedural models; no reference images or manufacturer assets are bundled.

## Team Battle, cockpit view, and flares

The hangar now contains 102 aircraft: 58 additions include 34 more real-aircraft interpretations and 24 explicitly fictional XF-series designs. Future concepts use varied angular, forward-swept, tailless, canard, and variable-sweep layouts, illuminated trim, and colored exhaust. New interpretations use approximate game proportions rather than engineering dimensions.

| Mode | Friendly AI | Enemy aircraft | Enemy bases | Victory |
| --- | --- | --- | --- | --- |
| Solo Raid | 0 | 12 | 3 / 9 installations | Destroy all installations |
| Team Battle | 8 | 24 | 6 / 18 installations | Destroy all installations and enemy jets |

Choose a mode before starting a new sortie. Team Battle is single-player with AI wingmen, not online multiplayer. Wingmen attack enemy jets and installations, enemies can target wingmen, and shots cannot damage their own team. Cyan radar contacts identify your wingmen. AI aircraft use lightweight shared geometry to keep the larger battle affordable. Mission and squadron damage persist during a return to base.

Press **1** to switch between the existing chase camera and a cockpit camera mounted at each aircraft's pilot position. The cockpit camera follows pitch, yaw, and roll, with canopy framing and live airspeed, altitude, attitude, and hull instruments. The exterior player model is hidden in cockpit view to prevent clipping. Both views work during takeoff, landing, and pause.

Press **F** to release a six-decoy flare salvo. Only the player can deploy flares: AI aircraft cannot use them, and player decoys do not protect AI-targeted missiles. You have 12 salvos, a 1.8-second cooldown, and a full refill when landing at base. Nearby incoming missiles can be distracted toward the burning decoys; once a captured decoy expires, the missile coasts without reacquiring you. Keep turning or boosting—flares do not grant invulnerability.

Run `node team-features.test.mjs` for all 102 cockpit cameras, flare cooldown/inventory/capture/expiry, mission objectives, faction collision filters, wingman movement, and flattened base pads. Run `node game-integration.test.mjs` for startup, keyboard controls, mission setup, wingman firing, flare diversion, pause, rearming, aircraft switching, and victory through the actual game controller with mocked rendering/DOM/audio adapters. That test does not replace a browser WebGL playtest.

Additional historical aircraft references: [USAF Museum Cold War gallery](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Cold-War-Gallery/) and [RAF Museum aircraft collection update](https://www.rafmuseum.org.uk/news/aircraft-clean/). Fictional future concepts are original designs.

## XB-70 Valkyrie and X-43A Hyper-X

The XB-70 has a long white fuselage, canards, delta wing, six exhausts, twin fins, and independently hinged outer wingtips. The tips progressively fold downward toward 65 degrees at high game speeds, flatten for takeoff/landing, and freeze during pause. Its bomb-only payload is an arcade choice.

The X-43A uses a dark wedge body, small fins, and bronze-colored belly scramjet surfaces. It has no physical cockpit canopy: pressing 1 opens a virtual remote flight deck. Its weapons, landing gear, repeatable runway takeoff, and flight performance are fictional adaptations for this game.

References: [NASA XB-70 folding wingtips](https://www.nasa.gov/image-article/north-american-aviation-xb-70-valkyrie/), [USAF Museum XB-70](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195767/north-american-xb-70-valkyrie/), and [NASA X-43A](https://www.nasa.gov/reference/x-43a/). `node special-aircraft.test.mjs` covers XB-70 tip folding, pause/landing extension, and the uncrewed X-43 flight deck.

## Refined aircraft surfaces

Rounded fuselages now use smooth, shape-preserving cross sections. Main fighter wings and the A-10 wings have curved airfoil sections with thin edges. Catalog jet intakes have modeled lips and recessed ducts; nose-intake aircraft have an open front instead of a pointed nose behind a floating ring. The MiG-15/17/19 family includes a nose-inlet divider.

Canopy arches have smoother longitudinal profiles, clearer reflective glazing, and small pilot helmet silhouettes. Aircraft paint adds subtle panel joints and fasteners that fade at distance. Supported tail surfaces carry small original game serial stencils. Cruise exhaust is restrained; boost produces a stronger plume. Existing swing-wing and XB-70 tip-fold animations remain functional.

Nearby team aircraft use detailed F-15/F-18 and MiG-29/Su-27 models. Beyond 850 game units, they switch to lightweight shared models with hysteresis to avoid rapid toggling. The aircraft are still original stylized interpretations, not exact replicas.

Run `node realism.test.mjs` for shape-preserving smoothing, airfoil normals and thickness, recessed inlet depth, tail stencil support, cruise/boost exhaust, paint shader composition, and nearby/distant aircraft detail switching. Related reference: [NASA wing geometry](https://www.nasa.gov/aeronautics/aeronautics-stem/bga/wing-geometry/).

Arrow-key steering: ↑ climbs, ↓ descends, ← turns left, → turns right. WASD remains available. Arrow keys prevent page scrolling during active flight and retain normal menu behavior.


## Flight systems and terrain update — December 14, 2026

The hangar now contains 105 aircraft, including U-2 Dragon Lady, NASA ER-2 and NASA WB-57 interpretations. The F-35 entry is now the F-35B STOVL variant. Research aircraft weapons and the rear turret are explicitly fictional game upgrades.

- Pitch/yaw/roll act around aircraft-local axes using a normalized quaternion. Rolling 90 degrees then pulling up turns the nose sideways. Substepped velocity integrates world gravity (9.81 m/s²), body-oriented lift, thrust, drag and sideslip damping. Lift varies with speed, density and angle of attack; low speed or excessive angle of attack reduces lift. These are simplified, assisted, game-balanced dynamics—not validated aerodynamic coefficients or a training simulator. The old attitude helper remains only for legacy tests; the player uses advanced-flight.js.
- Animated ailerons/elevators/rudders respond to the same control commands. Moving wing controls follow variable-sweep wings. These are representative articulated surfaces, not exact control linkages for every airframe.
- Cockpit view adds a 3D coaming, display bezels, side consoles, switches, stick and canopy arch, plus a green HUD combiner, pitch ladder and permanent gun boresight. The boresight is fixed, not a computed lead indicator. Cockpit layout is shared and stylized, not a replica of each type.
- N cycles IR, radar and ground-strike missiles; M launches after lock. IR is agile, radar has longer range and slower lock/turning, and strike accepts only ground targets. Aircraft have separate limited stocks. Terrain blocks acquisition/guidance. Missiles have finite angular steering rates and responding fins; no real seeker signatures or radar propagation are simulated.
- G enters/exits the fictional rear gunner. Autopilot levels and steers the aircraft with terrain look-ahead. WASD/arrows aim the rear turret, Space fires, M launches, and N selects IR/radar. Six rear-defense missiles are supplied separately. Autopilot cannot prevent every collision, especially when engaged too low or without fuel.
- H toggles assisted F-35B hover, smoothly reducing forward motion and opening the lift-fan door while its rear nozzle pivots down. In hover, up/down commands vertical movement and left/right commands yaw. Hover consumes extra fuel. It uses a simplified stabilized thrust model, not a full STOVL simulation.
- Fuel is finite: typical internal capacity is 900 abstract units, reconnaissance 1500. Base cruise consumes about 1 unit/sec; boost 3.2; hover 2.5, modified by aircraft efficiency. Empty tanks cause engine-out flight. Two optional printed-in-game external tanks supply 450 additional units and increase drag; select in the hangar, J jettisons them. Returning to base refuels. Scripted return remains an arcade recovery aid even after fuel exhaustion.
- Reconnaissance aircraft have 22 km nominal ceilings. The former 2.2 km altitude clamp is removed; air density and thrust taper affect high-altitude flight. Altitude also reduces haze and darkens the upper sky.
- Procedural broken mountain rings screen valley bases, with a clear home departure corridor and up to 6,500 instanced conifer crowns plus trunks. Ground impact and terrain line-of-sight prevent shots passing through ridges. Terrain is fictional and procedural, not satellite imagery.

Visual reference supplied by the user: https://www.geo-fs.com/geofs.php?v=3.9 and its public media gallery https://www.geo-fs.com/pages/media.php . GeoFS is a direction for conventional cockpit instruments, subdued aircraft finishes and terrain scale. No GeoFS models, textures or satellite imagery are bundled; this does not reproduce its aircraft one-for-one. The interactive reference and browser preview could not be opened through the current browser connection; source/controller tests and CPU geometry previews are used instead.
F-35B lift-system reference: https://www.rolls-royce.com/products-and-services/defence/aerospace/combat-jets/rolls-royce-liftsystem
Reconnaissance research reference: https://www.nasa.gov/aeronautics/er-2-aircraft/

Validation: advanced-flight.test.mjs covers banked pitch, gravity, engine-out behavior, fuel exhaustion, jettison, hover, altitude, timestep consistency, control surfaces, missile target classes, terrain occlusion and 60-second rear-autopilot departures. game-integration.test.mjs covers N/G/H/J, rearward firing, aim controls, refueling and pause. Existing aircraft/cockpit/wing/team suites remain in place.

December 15: Su-57-only photo-inspired light-silver livery with mirrored dark-silver pixel-edged patches across the dorsal spine, wings and tailplanes. Pale underside and wing margins retained. Other aircraft retain their existing palettes.

December 15 cockpit reference update: a procedural, photo-inspired pilot panel replaces the floating gauge strip. Features a metal canopy bow, three live displays (attitude, tactical radar and local terrain map), keypad, labeled side consoles, analog gauges, olive seat bolsters, caution handle and moving stick. The center gun boresight remains fixed. Instrument rendering is capped at 12.5 Hz and pixel ratio 1.5, with a cached static panel. All pilot cockpit modes share this interpreted layout; it is not a photorealistic or aircraft-specific instrument replica. Artwork was checked from recorded Canvas drawing commands at landscape and portrait dimensions; the game-controller integration test passes. Browser preview remains unavailable.

December 15 landscape update: four irregular inland lakes and six smaller ponds sit in carved terrain basins with refined shoreline meshes. Their surfaces ripple independently of the sea. World collision/clearance checks use water level, and the cockpit terrain map marks inland water. Golden-green prairie areas include grass clumps; mixed forests add up to 11,000 conifers and 6,000 broadleaf trees with trunks, plus 1,200 shoreline/highland boulders. Vegetation excludes water, base clearings and the departure corridor. Geometry uses instancing and shared materials. Local shoreline patches replace coarse terrain triangles; patch edges interpolate the surrounding mesh to prevent gaps. landscape.test.mjs checks shore heights, water surface collision, safe base pads, vegetation exclusion and finite geometry.

Su-57 visibility fix: renamed the digital-camouflage edge variable so it no longer conflicts with the weathering shader’s edge vector. That duplicate declaration prevented the combined painted-surface shader from compiling. Livery regression check reproduces the old failure and checks declaration uniqueness and opaque paint materials for all 105 aircraft. The dark-silver camouflage remains unchanged.
