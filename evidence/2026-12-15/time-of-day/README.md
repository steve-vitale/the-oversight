# Time of day in the play loop (ledger C4)

Steve 2026-12-15: "Time of day definitely matters, for animals and monsters."

## What the engine already did

- The species you meet follows its activity by day part: `checkAnimals` picks
  by activity using the `creatureWeight` weights, and monsters do the same.
- Tile encounters run ×1.5 at night.
- A dusk telegraph names the night cast.
- Night hunting is a learned bonus (`night_hunt`, `night_eyes`).

No engine numbers changed here.

## What the play loop lacked, and now has

- **Out after dark.** At dusk the evening offers it. It opens the same choice
  of a day out, read for the dark:
  - risk and yield for the night;
  - the engine's own night warning;
  - "You have never walked this way after dark" when that is true.

  "Stay in tonight" closes it.
- **Honest "back by".** Plans now say "after dark" for the last quarter of
  the day, and "not tonight" past the day's end. They used to say "by dusk"
  for both.
- **Places remembered by hour.**
  - Accounts keep their hour (`journeys.js tell`; `placeLore` already did).
  - Places count their visits after dark.
  - `placeRisk(x, y, when)` and `placeYield(x, y, when)` weigh the other
    half of the day at 0.35. An account with no hour, from an old save,
    counts in full.
  - A place never walked after dark is `darkUnknown`.
  - Callers that pass no `when` get the old reading.

## Proof

- `scripts/test-time-of-day.js` (seeds 7, 42, 99: 13 passed each) proves:
  - plans can be made at dusk, and their "back by" is honest;
  - a body found at dusk is an account with its hour, and the walk is a
    visit after dark;
  - night risk counts in full at night and less by day;
  - a day-only place is unknown at night;
  - a dusk forage records its hour;
  - yield is learned per half of the day.

  Control: dropping the hour from `tell` fails 4 checks.
- Browser, by touch, at 390x736 and 390x844, with no prepared state. The save
  reloaded at dusk.
  - "Out after dark", then "Hunt", then "Set out".
  - At Creekside grove at dusk: a hunt, then "Head home", then "Go to the
    fire".
  - The night's row ends "Empty-handed".
  - Both heights fit.
  - The first route line clipped "Never walked after dark" off the right
    edge, so that phrase moved into the wrapping night note.

## Sweep (playloop, 16 matched seeds × 60 days, `driver.js`)

| | dusk arm | no-dusk arm (`PL_NODUSK=1`) |
|---|---|---|
| survived | 5/16 | 6/16 |
| discordant pairs | 3 | 4 |
| dusk outings a run (all hunts) | 2.7 | 0 |
| visits after dark | 14.9 | 4.6 |
| hunt tries / landed at first light | 7.7 / 2.4 (31%) | 6.3 / 2.3 |
| hunt tries / landed at dusk | 0.94 / 0.50 (53%) | 0 |
| monsters met at first light / midday / dusk / night | 54.1 / 7.1 / 3.4 / 0.25 | 53.4 / 8.3 / 0.5 / 0 |
| animals seen at a place at dusk | 1.5 | 0 |
| roster at the end | 7.4 | 6.4 |
| pantry kcal at the end | 2027 | 2384 |

- The no-dusk arm is outcome-identical seed for seed to the C14 garden runs
  (`../counter-garden/sweep-60d-playloop*.json`). The new hour reading in
  route scores changed nothing by day.
- The survival difference is noise. Dusk hunts land more often, but they also
  meet more monsters.
