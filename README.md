# Stickman Street Soccer — 5v5

[![Make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/trannguyen284/soccer-game-acc1/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/trannguyen284/soccer-game-acc1/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

A complete 2D stickman soccer game for the make.fun contest
[Make the best soccer game](https://make.fun/c/best-soccer-game-20261207-1600).
Five-a-side: 1 goalkeeper + 4 outfield players per team, two-minute
matches, and a match that can end.

## The game

Crimson Comets (red) meet Azure Arrows (blue) on a street pitch. Every
player is a stick figure **wearing a shirt** — a team-colour jersey with a
number on the chest, shorts, socks and boots, a headband in the team style
(red band for the Comets, white band for the Arrows), so they read as
dressed footballers, not bare stick lines. Goalkeepers wear their own
bright kits (yellow for the Comets, green for the Arrows).

You control the red-shirted player nearest the ball (gold ring + arrow).
Your teammates hold shape, make runs and press; the opponents chase,
tackle and shoot; the keepers track the ball and dive at close shots.
A pass travels, a shot rises, the crowd jumps when the ball crosses the
line, and the clock runs down to full time.

## Controls

- **Move:** WASD or Arrow Keys
- **Shoot:** SPACE (aims at the goal you attack)
- **Pass:** X (to the best-placed teammate)
- **Sprint:** SHIFT (drains the stamina bar under your player)
- **Switch player:** click a red-shirted player
- **Start / Play again:** click the button, or press Enter

## Match

- 5v5, 2:00 on the clock, kick-off, goals with a celebration banner,
  full-time screen with the result and a Play Again button.
- Sounds are synthesised in the browser (WebAudio) — kick, pass, whistle,
  goal cheer. No audio files, no network: everything the game loads is a
  file under `game/`.

## Files

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (pitch, kits, tuning), `audio.js` (synth sounds),
  `input.js` (keyboard + mouse), `players.js` (dressed stickmen),
  `ball.js` (physics, kicks, goals), `ai.js` (teammates, opponents,
  goalkeeper), `match.js` (states, clock, score), `render.js` (pitch,
  crowd, scoreboard, menus), `shots.js` (deterministic screenshot states),
  `main.js` (loop and wiring).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — three real renders of the game's own code: start menu,
  mid-match attack, full time. `shots.json` lists them with their URL
  states (`?shot=start|play|end&seed=1`).

Open `game/index.html` from any static server and play in desktop Chrome.
