# DINNER BELL DASH — one turkey, one farmyard, one dinner bell

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Nugroho281/turkey-run-game-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Nugroho281/turkey-run-game-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

DINNER BELL DASH is a 2D canvas escape game in bright daylight: a ~190 px turkey sprints across a sunny farmyard, outrunning a ~200 px farmer with his net, jumping fences and glowing oven pits, ducking under swinging carving knives, and firing **GOBBLE BURST** — hold Shift (or double-tap Space) to burst forward, shove the farmer back ~40 px and smash one fence ahead, at the cost of stamina that corn refills. Reach the Forest Gate — 900 metres away — before Thanksgiving dinner. Distance is the run's life: corn pushes the farmer back, every hit pulls him closer, and a gravy boat grants one free hit. Three escalating acts (Barnyard → Cornfield → Forest Gate), 3 lives, a gravy-boat shield, and a big thick HUD (score, distance to the forest, hearts, burst meter, farmer threat bar). Every frame is drawn in code — turkey, farmer with his net, glowing oven, glinting knife, corn, red barn, pines, the Forest Gate — with synthesised WebAudio sound. No libraries, no network, no files beyond the code.

Variant C of the turkey-run entry (side-view ground runner, bright daylight). It replaces the v1 top-down dusk game with a poster-style chase that reads in 3 seconds at thumbnail size.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Node 22 or later. No build step, no install.

## How to run

| Key | Does |
| --- | --- |
| Space / ↑ / click | Jump over fences and oven pits |
| ↓ / S | Duck under the swinging carving knife |
| Shift (hold) / double-tap Space | GOBBLE BURST — shove the farmer back, smash a fence |
| P | Pause |
| M | Mute |
| Space / click | Start, restart |

Grab corn to push the farmer back (+30 per cob, +25 score, +12 burst stamina). Dodge the oven (it burns) and the carving knife (it carves). Reach the Forest Gate at 900 m to escape; get caught by the farmer or lose all 3 lives and you are dinner.

## Files

- `game/index.html` — the page; `game/src/` — one job per file: `config.js` (tuning + acts + daylight palette), `random.js` (seeded RNG), `art.js` (every sprite, drawn in code), `world.js` (the runner + GOBBLE BURST, no browser in it), `render.js` (world, HUD, title and end screens), `input.js`, `audio.js` (synth sound), `shots.js` (screenshot scenes + autopilot), `main.js` (loop + screens).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — real renders of the game's own code in a headless browser.
- `shots.json` — the four screenshot scenes (`?shot=cover|title|play|end`).

## Tests

The world logic (`game/src/world.js`, no browser in it) is exercised by Node tests: the autopilot escapes all 3 acts on several seeds, a lazy pilot is caught or killed, the same seed replays to the same outcome, the gravy shield absorbs a hit, and GOBBLE BURST shoves the farmer back, smashes a fence and drains stamina (and refuses to fire below minimum stamina). The browser build is exercised headlessly (title → play → caught → restart → escaped with real keys, pause, mute, burst) with zero console, page or request errors and zero external requests.

---

<sub>Entered on [make.fun](https://make.fun/?ref=scz7tdtw&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
