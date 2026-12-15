[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/InfoScout-X/twinlight-harbor/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/InfoScout-X/twinlight-harbor/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# Twinlight Harbor

A spot-the-difference game for the [make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
([competition page](https://make.fun/c/best-spot-the-difference-game-20261215-0400)).

Two pictures of the same little harbor town, side by side — but the
right-hand one has been quietly changed. A boat changes colour, a cat
vanishes, a window lights up, a house shrinks. Find every difference
before the light runs out, across eight rounds in four hand-painted
(in code) scenes: Dawn Harbor, Market Morning, The Long Garden and
Lantern Night. Rounds grow from 5 differences to 12 while the click
radius tightens, so the hunt stays fair but never gets easy.

![Twinlight Harbor cover](screenshots/1-cover.jpg)

## How to play

- **Click either picture** to mark a difference. Found differences get a
  coral ring and a gold tick on both pictures; the counter at the top
  always says how many remain.
- **Move the mouse** for the magnifier — it enlarges the picture under
  the lens, markers included.
- **Arrow keys + Enter** mark by keyboard (Shift for fine steps),
  **Q** switches which picture the keyboard cursor marks.
- **H** spends a hint: a gold ring closes around one remaining
  difference, for 150 points. Hints are limited per round.
- Wrong clicks cost **5 seconds** and break your combo. Finds in a row
  build a combo worth extra points; finishing with time to spare pays
  a time bonus and up to three stars.
- **P** pause, **R** restart the round, **M** mute. All art and sound
  are generated in code — there are no assets and no network requests.
- `?seed=N` reproduces the same eight rounds for a rematch.

## Run it

Serve the folder and open the game, or hand it in:

```sh
node serve.ts                 # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the kit's
vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/src/` — the game: `config` (rounds and
  scoring), `scenes` (the four compositions), `painters` (every object,
  drawn from code), `backgrounds`, `differences` (round generation and
  click judging), `render` (panels, markers, magnifier, HUD), `audio`
  (synthesised effects), `main` (state and input), `shots`.
- `screenshots/` — four real renders of the game, staged through its
  own rules with `?shot=` scenes.
- `LICENSE` — MIT.
