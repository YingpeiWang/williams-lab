# Skystrike

A standalone browser-based 3D jet combat game built with JavaScript and Three.js. Choose the Falcon or Wraith, raid three enemy bases, and defeat six interceptors. The current version includes detailed aircraft and base models, smoke and explosion effects, harder enemy defenses, and 6× player armor and weapon damage.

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
| R | Return to base, repair, and rearm |

Destroy radar towers to stop their homing missiles. Boost and turn sharply when the incoming-missile warning appears. The amber ground marker shows predicted bomb impact. Returning to base preserves destroyed-target progress.

## Files

- `index.html`: game screen, menu, and controls
- `game.js`: gameplay and player controls
- `aircraft.js`: aircraft models and engine effects
- `bases.js`: airfield models and radar animation
- `enemy-ai.js`: interceptor movement
- `effects.js`: weapons, smoke, and explosions
- `environment.js`: lighting, sky, and terrain appearance
- `three.module.js`: vendored Three.js 0.170.0

## Third-party license

Three.js is distributed under the MIT license. Its full notice is in [THREE-LICENSE.txt](THREE-LICENSE.txt).
