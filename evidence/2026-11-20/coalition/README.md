# The Finale falls: neighbours' rosters fixed; luck has an owner; larger text and named squares (2026-11-20)

Steve: "Continue all." Where Steve had not ruled, I took my recommended defaults. They are listed in `docs/OPEN-QUESTIONS.md` (Q20, Q22) and marked [needs-eyes].

## Why no ally answered the second titan call

`coalition-diag.js` captured each run's end state; seed 190428 is in `coalition-diag-190428.json`.

- Trust with Haven was 90+, and no link refused. Yet every link had **0 free adults**.
- The neighbours' living rosters held only children (ages 2-14), while their population read 4-5.
- Cause: `villageGrowthTick` raised `population` and never added a person to the roster. A titan call can only send named living adults, so it found nobody. One extinct village (population 0) still listed 6 living children. I logged that and did not fix it.

## What changed

**Game**
- `membership.js` `villageGrowthTick`: each birth adds a named newborn (age 0) to the village's roster.
- `roads.js` `titanRegionFighters`: a village whose people have names counts its named living adults (at most its population). A village never met still counts population x 0.7. The titan's need now matches who the call can actually send.
- `abilities.json` `misdirection` (the Drifter's Trickster payoff) adds `luck.global` x1.25. Luck already reaches the jackpot wheel, feuds, baits and plunder deaths. This is my default for Q20; it adds no god synergies.

**Accessibility**
- `feel.js` and `app.js`: a Larger text setting (Settings → Larger text, a real switch). It enlarges the story box and opened sheets. Both scroll inside fixed frames.
  - Browser check, with trusted touch: the board, the story box and the d-pad still fit one screen at 390x844 and at 390x736, with no page scroll. Screenshot: `large-text-844-r1.png`.
- `app.js` `cellAria`: every board square has a name for screen readers, built only from what is drawn on it. Browser read on the Haven tile: "you, Werner on hall", "Jayden on hall", "fire", "door", "wall".

**Bot**
- `reference.js` R62 judged whether to sound the call assuming Haven brings 3. It now uses the projected Haven count.

**Tests**
- `test-roads.js` has 63 passing:
  - a fire of four children fields nobody; control: a village never met counts its adult share;
  - a birth names a child.
- `test-discoverability.js` has 25 passing, covering the Trickster's luck, named squares and the larger-text setting.
- `test-blitz-titan.js`: the fixture region now has named adults; noted in the file.
- `test-coalition-presentation-20261015.js` was unchanged: the new attributes sit before `class`, so its pinned markup still matches.

## Measurement (64 matched seeds 190423-190486, 150 days, varied landing, same observer)

Three trees: `base` = HEAD fa54e925c; `game` = the game changes with HEAD's bots; `all` = game plus the bot change.

| bot | wins base → game → all | titans slain (all) | villages reaching end |
|---|---|---|---|
| reference | 33 → 39 → 37 | Herald 29, **Finale 3**, Nielsen 1 | 94% → 95% |
| reference-chaos | 38 → 38 → 37 | Herald 43, Nielsen 1 | 94% → 95% |
| reference-dark | 28 → 35 → 35 | Herald 35, **Finale 5**, Nielsen 3 | 94% → 91% |

- The Finale falls for the first time (8 kills across the bots). The roster fix did it; the bot change adds little.
- Wins rose for reference and dark. All three bots stay inside the 35-60% band, but near the top: 58%, 58%, 55%.
- To investigate:
  - dark-branch wins on the dark bot went 5 → 2, a small count;
  - the chaos bot still never kills the Finale. Its marches mostly fail to reach the tile (seen 2026-11-19).
- The village-loss band (Q21) is unchanged and still unruled.
