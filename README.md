# Khmer Skies

[Play Khmer Skies](https://dpiseth730sok-prog.github.io/khmer-skies/)

![The departure hall, a floating boarding pass and a jet at Gate A1](terminal.jpg)

Walk through a stylized Techo International Airport, collect your boarding pass, and board flight KS 108 at Gate A1. Steer over the countryside on the way to Siem Reap, then walk the causeway to earn an Angkor Wat stamp.

The route, flight, terminal layout and scale are fictional. Takeoff and arrival are automatic. The game jumps from the scenic flight to a walking tour of the temple grounds. Try to fly through all six rings, or just enjoy the ride.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | WASD or arrows, Shift to run | Left stick |
| Look around | Drag, or J and L to turn | Drag the scene |
| Move to an objective | Click the gold marker | Tap the gold marker |
| Take a pass or suitcase, board or collect the stamp | E nearby or click the item | Tap the item or yellow button |
| Put down the suitcase | Q | Drop bag |
| Fly | A and D steer, W climbs, S dives, Shift boosts | Steer with the stick, hold the plane button to boost |
| Open the travel bag, skip the flight or restart | B | Backpack button |
| Help, sound, fullscreen | H, M, F | Toolbar buttons where supported |

Sound starts muted. The suitcase is optional. Press Escape to close an open panel. The game needs WebGL 2 and works best with hardware acceleration enabled. Progress lasts until the tab is closed or refreshed.

## Run and edit

Open the standalone file in [docs/index.html](docs/index.html) in a browser, or use Node 22.19+ and npm to run from source.

```sh
npm ci
npm run dev
```

Run `npm test` with the development server on port 5173 and Google Chrome installed. The Playwright test runs the game logic on a controlled clock and captures keyframes at desktop and phone sizes. Use `npm run build` to regenerate the self-contained GitHub Pages build under `docs/`. No backend or account is needed to play.

For clean screenshots, use `?hud=0`. Fixed inspection views are available with `?cam=hero`, `?cam=wide`, `?cam=motion`, `?cam=ground` and `?cam=away`. Open the normal game URL to return to play.

## Art and credits

The environments, aircraft, items, ticket artwork and sound effects are generated in the browser. The visual references informed the branching roof structure and the stepped temple silhouette. The game uses brighter, simpler colors and compact distances for readability.

- [Techo International Airport, Institution of Structural Engineers](https://www.istructe.org/structural-awards/projects/2026/techo-international-airport/)
- [Angkor Wat, Smarthistory](https://smarthistory.org/angkor-wat/)
- [World Taste](https://github.com/StarKnightt/world-taste) starter, capture and review tooling under the [MIT license](KIT-LICENSE)
- [Three.js](https://threejs.org/) under the [MIT license](THREE-LICENSE)
- Manrope, Space Mono and Noto Sans Khmer via Fontsource under the [SIL Open Font License](licenses/)

The local reference photographs are excluded from the build and repository.
