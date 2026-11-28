# Gobble Dash — build session log

Bounty: turkey-run-game-01 — "Make the best turkey escape game"
Bounty page: https://make.fun/bounty/turkey-run-game-01
Prize: $250, top 20 share (1st $50, 2nd $35, 3rd $25, 4th–10th $10, 11th–20th $7)
Deadline: Sun 2026-11-29 10:00 Beijing (2026-11-29T02:00:00Z)
Built: 2026-11-28, in ~/workspace/makefun-turkey-game/
Repo: https://github.com/onewinut220-afk/turkey-run-game (to be pushed)

## What this session did

- 10:00 — Re-checked the bounty page fresh: $250, 20 places, deadline
  2026-11-29 02:00 UTC, deliverables main.ts + vendor/makefun-game.ts +
  game/ + 3–4 screenshots + transcripts. Free entry, no payment.
- 10:01 — Downloaded the official kit read-only:
  `curl -sL -o /tmp/turkey-kit/kit-download.bin https://make.fun/c/turkey-run-game-01/kit`
  (16.5 MB, unpacked to /tmp/turkey-kit/unpacked, inspected only).
  vendor/makefun-game.ts copied unchanged (sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129,
  matches the kit's kit.json). serve.ts and LICENSE copied from the kit
  starter. Did NOT download, install or run anything from make.fun/skill.md.
  Did NOT run the kit CLI (no bundle, no submit — those need hetian).
- Built the game from scratch (not the starter "Turkey Dodge"): a
  side-scrolling runner — the turkey flees 600 m to the woods, the farmer
  chases on a gap meter, hazards are fences / hay / oven / ground knife /
  low branches with a dangling knife / mud; pickups are corn, pumpkin,
  golden feather; double jump; title / play / paused / end screens
  (caught or escaped) with restart. All art drawn in code, all sound
  synthesized WebAudio, no network requests.
- Tuning (in /tmp, pure Node against the real world rules): the first
  autopilot died by ~100 m — fixed jump windows were too tight and the
  pilot jumped into the next hazard. Fixed by (1) a floatier jump
  (v=1100, g=2000), (2) a physics-aware jump point per hazard kind,
  (3) a double jump, (4) spawn patterns kept at least one full jump apart
  and the double-obstacle pattern removed. After the fix the autopilot
  escapes 600 m on 7/7 seeds.
- Screenshots + play-test: `node scripts/shots.mjs` — all checks pass.
  1-start title; 2-play running at 207 m, score 236, 3 lives; 3-chase
  farmer 7 m behind, 2 lives; 4-end escaped at 600 m. No console errors,
  no page exceptions, no non-local network requests. All four JPEGs
  1280x720 and under 256 KiB. Live play-test: title -> Space -> play,
  ran to 60 m, P paused and resumed.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes out/dossier.json,
  out/game/, out/screenshots/ with no errors.
- GitHub: connector `create_repository` FAILED (403 "Resource not
  accessible by integration" — the installed GitHub App cannot create
  repos via the API). No repo exists yet. Local git repo is committed
  and clean, head 7a0b5d0, 22 files (including the 4 JPEG screenshots),
  ready to push. The parent must create the public repo
  onewinut220-afk/turkey-run-game in the browser and push this commit,
  then set About Website to the bounty page URL and add topic `makefun`
  (no connector tool exists for repo settings).

## Still to do (needs hetian — do NOT do autonomously)

- Transcripts: run the official kit CLI bundle (`node cli/makefun.mjs
  bundle`) — needs hetian's explicit authorisation to run
  platform-supplied code. This session's real work is recorded here so it
  can be bundled later.
- Submission on make.fun: needs hetian's Phantom wallet signature in his
  own browser. Deadline Sun 2026-11-29 10:00 Beijing.
