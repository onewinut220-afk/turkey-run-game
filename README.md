# Gobble Dash — The Great Turkey Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/onewinut220-afk/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/onewinut220-afk/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original HTML5 turkey escape game for the make.fun bounty
**turkey-run-game-01** ($250 pot, top 20 share it).

Bounty: [https://make.fun/bounty/turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming and the farmer is coming faster. You are the turkey.
Run 600 m across the autumn farm to the woods before the farmer closes the
gap — or before three stumbles end the escape. Jump the fences, hay bales,
the hot oven and the carving knife stuck in the dirt; slide under the low
branches with a knife dangling from them; splash through the mud and the
farmer gains. Grab corn, pumpkin and golden feathers on the way.

## How to play

- **Keyboard:** `Space` / `↑` / `W` jump (twice for a double jump),
  `↓` / `S` slide under branches, `→` sprint, `←` slow down and let the
  farmer fall back a little, `P` pause, `M` mute, `R` restart.
- **Mouse:** click to jump; click to start / restart.
- **Rules:** 3 lives. Every hit costs a life and 7 m of the gap to the
  farmer; mud costs 2 m and slows you. A golden feather wins back 6 m.
  Reach 600 m and you escape; lose all 3 lives, or let the gap hit zero,
  and you are caught. Score is distance plus pickups (corn 10, pumpkin 25,
  feather 50, +2 for each hazard cleared).

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome. The game is plain static files —
no build step, no network request, no assets: all art is drawn in code
(a parallax autumn farm that sinks from morning gold to dusk) and all sound
is synthesized with WebAudio (gobble, jump chirp, pickup chimes, thud,
escape fanfare).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from the
vendored `vendor/makefun-game.ts`. Two runs write identical bytes.

## Screenshots

`screenshots/` holds four real renders of the game's own code, staged by
`game/src/shots.js` through the `?shot=` query parameter, captured in
headless Chrome by `scripts/shots.mjs` (which also play-tests the live
game: start, run 60 m, pause and resume):

| File | Scene |
| --- | --- |
| `1-start.jpg` | Title screen over the farm at dawn |
| `2-play.jpg` | Mid-run at 206 m: HUD (score 236, distance bar, 3 hearts), ground knife and a low branch with a dangling knife |
| `3-chase.jpg` | The farmer 7 m behind, "Come back here!", 2 lives left, mud and the oven ahead |
| `4-end.jpg` | Escaped: 600 m, night falling over the woods, score 600 |

## Verification

- `node scripts/shots.mjs`: all screenshot and play-test checks pass — no
  console errors, no page exceptions, no non-local network requests; all
  four screenshots are 1280×720 and under the 256 KiB cap.
- The autopilot behind the screenshots was tuned in pure Node against the
  real rules (`/tmp` tuning runs, not part of the repo): it escapes 600 m
  on 7/7 seeds.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json` plus
  `out/game/` and `out/screenshots/` with no errors.

## Layout

- `main.ts` — the hand-in program
- `serve.ts` — a tiny static server for local play
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged
- `game/index.html` — the page: one canvas, one module script
- `game/src/config.js` — tuning, palette, the 600 m escape goal
- `game/src/random.js` — the seeded random source
- `game/src/world.js` — the run: turkey, farmer gap, hazards, pickups, scoring
- `game/src/render.js` — all canvas art: farm, turkey, farmer, oven, knife, HUD
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — the four screenshot scenes
- `game/src/main.js` — boot, the fixed-step loop, the four screens
- `scripts/shots.mjs` — the screenshot + play-test driver
- `shots.json` — the four shots the driver takes
- `screenshots/` — the four renders above
- `transcripts/` — the build log of the session that built this

## License

MIT — see `LICENSE`. An original game: its own idea, art, sounds and names.
`vendor/makefun-game.ts` is the competition kit's file, unchanged.
