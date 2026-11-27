[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/BendiCooL/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/BendiCooL/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Turkey Run — Escape the Thanksgiving Table

A turkey escape game for [make.fun's turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).

The farmer is coming for Thanksgiving dinner. Run 1000 metres from the
farmyard to the forest — jump the fences, hay bales, logs and hot ovens,
duck the low branches and thrown carving knives, eat the corn, and don't let
the farmer catch up.

- **Play:** open `game/index.html` in a desktop browser (no build step, no
  network). `SPACE` / `↑` / click to jump, `↓` / `S` to duck, `←` / `→` to
  slow down or speed up, `M` to mute.
- **Stages:** Farmyard → Garden → Kitchen → Forest, each with its own
  hazards and palette; the farmer gets faster as you go.
- **Win:** reach 1000 m and escape into the forest. **Lose:** run out of
  lives or let the farmer close the gap.
- **Sound:** everything is synthesized with WebAudio — no audio files.

Built with plain Canvas 2D and vanilla ES modules. `main.ts` copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`
with the kit's `vendor/makefun-game.ts` library.
