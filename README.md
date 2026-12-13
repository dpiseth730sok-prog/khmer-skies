# Khmer Skies

[Play Khmer Skies](https://dpiseth730sok-prog.github.io/khmer-skies/)

![The sunrise trail from the campsite at Khnong Phsar to the Cambodian flag](ridge.jpg)

Start at sunrise on **ខ្នងផ្សារ (Khnong Phsar)** in Cambodia’s Cardamom Mountains. Pick up the trail map by the orange tent and hike to the Cambodian flag. Start a scenic flight above the ridge, steer through six gold rings and walk the causeway for your Angkor Wat stamp.

The campsite, trail, distances and flight route are fictional. The game switches automatically to walking when you reach Angkor Wat.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | WASD or arrows, Shift to run | Left stick |
| Look around | Drag, or J and L to turn | Drag the scene |
| Move to an objective | Click the gold marker | Tap the gold marker |
| Take the map or backpack, start the flight or collect the stamp | E nearby or click the item | Tap the item or yellow button |
| Put down the backpack | Q | Drop bag |
| Fly | A and D steer, W climbs, S dives, Shift boosts | Steer with the stick, hold the plane button to boost |
| Open the travel bag, skip the flight or restart | B | Backpack button |
| Help, sound, fullscreen | H, M, F | Toolbar buttons where supported |

Sound starts muted. The backpack is optional. Press Escape to close an open panel. The game needs WebGL 2 and works best with hardware acceleration enabled. Progress lasts until the tab is closed or refreshed.

## Run and edit

Open the standalone file in [docs/index.html](docs/index.html) in a browser, or use Node 22.19+ and npm to run from source.

```sh
npm ci
npm run dev
```

Run `npm test` with the development server on port 5173 and Google Chrome installed. The Playwright test runs the game logic on a controlled clock and captures keyframes at desktop and phone sizes. Use `npm run build` to regenerate the self-contained GitHub Pages build under `docs/`. No backend or account is needed to play.

For clean screenshots, use `?hud=0`. Fixed inspection views are available with `?cam=hero`, `?cam=wide`, `?cam=motion`, `?cam=ground` and `?cam=away`. Open the normal game URL to return to play.

## Art and credits

The environments, aircraft, items, map artwork and sound effects are generated in the browser. The visual references informed the misty ridgelines and the stepped temple silhouette. The game uses brighter, simpler colors and compact distances for readability.

- [Khmer place name and location, Cambodia’s Ministry of Interior](https://www.interior.gov.kh/en/news/SuRTgWn2YiBE)
- [Khnong Phsar ridge and camping, GuideTrip](https://www.guidetrip.info/place/phnom-khnong-phsar)
- [Khnong Phsar route and mountain views](https://fastestknowntime.com/route/khnong-phsar-cambodia)
- [Angkor Wat, Smarthistory](https://smarthistory.org/angkor-wat/)
- [World Taste](https://github.com/StarKnightt/world-taste) starter, capture and review tooling under the [MIT license](KIT-LICENSE)
- [Three.js](https://threejs.org/) under the [MIT license](THREE-LICENSE)
- Manrope, Space Mono and Noto Sans Khmer via Fontsource under the [SIL Open Font License](licenses/)

The local reference photographs are excluded from the build and repository.
