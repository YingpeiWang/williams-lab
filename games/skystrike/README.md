# Skystrike

A standalone browser-based 3D jet combat game built with JavaScript and Three.js. Choose the Falcon or Wraith, raid three enemy bases, and defeat six interceptors. The current version includes detailed aircraft and base models, smoke and explosion effects, harder enemy defenses, and 6× player armor and weapon damage.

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
- `aircraft.js`: aircraft models and engine effects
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
