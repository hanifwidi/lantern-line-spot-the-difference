# LANTERN LINE — 72 Differences, 8 Stations Open | Instant-Play Twin Loupe, Shutter Pulse, Firefly Hints & Streak Payoff

![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hanifwidi/lantern-line-spot-the-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hanifwidi/lantern-line-spot-the-difference/reward.svg)

Eight night-market squares, each printed twice — strongest station first
(Aurora Rooftops), every second printing carries nine big, fair errors.
Stamp them all before the lanterns burn down.

Entry for the make.fun competition
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

## The game

- **8 illustrated scenes, 72 authored differences** — Aurora Rooftops
  first, then Lantern Harbor, Tram Crossing, Ferris Fair, Tea Garden,
  Fish Market, Festival Stage and Observatory Hill, 9 differences each.
  Curated for fairness: every target is visible at normal play size
  (no tiny puddles, jar counts or smoke curls), with generous stamp
  tolerance on either picture. Every scene
  re-dresses the same market square around a different landmark (ferry and
  lighthouse, night tram, ferris wheel, pagoda, leaping-fish arch, festival
  stage, observatory dome, aurora rooftops), so all eight read differently
  at thumbnail size.
- **Mixed difference kinds, fairly sized** — colour swaps that also change
  the painted emblem (never colour alone), missing and extra props, count
  changes (lanterns, jars, drum studs, smoke curls, leaves, barrel bands),
  pattern swaps (bunting, curtains, parasols), flipped kites, changed price
  numbers, moved clock hands, a slimming moon. Targets are big, spread over
  all four quadrants, and stampable from either picture — including the
  empty spot where the cat used to sit.
- **Synchronised twin magnifier** — hover either picture and BOTH pictures
  show that spot at 2.2x inside brass-rimmed lenses, so the eye compares
  enlarged twins instead of remembering one side.
- **Flicker compare** — panel B alternates between the two printings four
  times a second under a cyan frame; every difference pops.
- **3-step hints** — QUADRANT brackets the quarter holding the target (−5s),
  FOCUS closes four amber arrows around it (−8s), REVEAL rings the exact
  spot (−12s). The chain sticks to one target until it is stamped.
- **Streak scoring** — clean finds climb 100→220 as the streak grows, with
  a chime that climbs the pentatonic ladder to match; a miss costs 3 seconds
  and breaks the streak; leftover time banks at 5 points a second.
- **3 modes** — Classic (150s a scene), Zen (no clock, free hints) and
  Blitz (75s, double points). Scene select grid with real miniatures,
  star ratings, a journal naming every stamped difference ("The dock cat
  slipped away"), and an exhibition-cabinet victory screen sealing all
  eight paintings at 72/72.
- **Keyboard + mouse** — click either picture, or move the twin cursor with
  arrow keys (Shift for fine steps), A/B to switch panels, Enter to stamp,
  H hint, F shutter-in-loupe, L lens, P pause (pictures masked), M sound, R retry.
- **Original art and sound** — every scene is drawn in code on canvas in a
  vintage travel-poster style, every sound is synthesized with WebAudio.
  No assets, no network requests; the game plays offline from static files.
  Content validates itself at boot: 8 scenes, 72 differences, every target
  inside the picture, no two crowding, every quadrant covered.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open the page in a desktop browser and press START — SCENE 1.

## Layout

- `game/` — the playable game as static files (`game/index.html` plus the
  ES modules under `game/src/`, one clear job each: scene data with the 72
  difference records, prop primitives, the eight landmark painters, game
  state and rules, renderer with HUD/twin lens/flicker/hints, input,
  synthesized audio, screenshot staging, content validation).
- `screenshots/` — 4 real renders of the game: cover (4/9 found, 5 LEFT, streak payoff banner,
  twin shutter loupe open, route ribbon), hint (FOCUS arrows + lens), pressure (0:09, flicker ON,
  2 LEFT), victory (8 sealed paintings, 72/72).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes the dossier with `vendor/makefun-game.ts`.
- `shots.json` — the screenshot scenes (`?shot=cover|hint|pressure|victory`).

## License

MIT — see [LICENSE](LICENSE).
