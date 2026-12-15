# placeLore thresholds, set by simulation (2026-12-15)

Steve 2026-12-15: "Thresholds need to be determined by good simulation."

## What was run

`DAYS=150 node scripts/place-lore-calibrate.js` (defaults: seeds
7,42,99,1234,555,777,2026,31337 × policies capable,reference = 16 runs,
through `sweep-compare.js` `runComparison`). The thresholds were then written
from the saved raw sample without re-simulating:

    node scripts/place-lore-calibrate.js --from evidence/2026-12-15/place-lore-calibration/raw-150d.json --write

Raw sample: `raw-150d.json` (report + every per-try sample).

## What a level means

Each account is what came into the pack on one try (or a villager's whole
trip), never body kcal (a meal eaten while a verb ran the clock was the cause of
a 1,845 kcal "forage" in the first 60-day pass). The boundaries are the 25th,
50th and 80th percentiles of what was actually got: poor below the 25th, fair
to the median, good to the 80th, rich above it. The quantiles are the design
lever; the numbers are the world's.

| kind | accounts | poor / fair / good / rich boundaries | min | max |
|---|---|---|---|---|
| forage (kcal per try, named food) | 206 | 308 / 630 / 1260 | 17 | 4315 |
| forage (handfuls per try, unknown food) | 90 | 6 / 9 / 18 | 1 | 55 |
| hunt (carcass kg per try) | 36 | 0.5 / 1.2 / 2.2 | 0.3 | 21 |
| villager forage trip (kcal) | 980 | 453 / 625 / 822 | 196 | 1504 |
| hunt kcal, fish | 0 | none: uses forage's | | |

## What it also showed

- **Empty tries dominate.** 754 of 1,091 player forage tries (69%) and 42 of
  87 hunt tries came back empty. The forage empties are real "worked out"
  refusals (this patch is worked out; step to another), checked on seed 7.
  Whether that is the right amount of empty ground is a balance question for
  the play-loop policy (ledger C1), not for these thresholds.
- **Hunting is thin in the bots' play.** 87 tries in 16 × 150 days; most kills
  are small game near 0.5–1.5 kg, a few deer-scale (20 kg). Carcass kcal is
  hidden until it is cleaned, so the hunt is filed by weight.
- **Fishing is almost never done** by these policies (2 tries, both empty).
- These bots drive the engine, not the play loop's choices; the thresholds are
  the world's yields, but how often a player meets each level waits on a
  play-loop policy (ledger C1).

## Proof

`scripts/test-place-lore.js` (seeds 7, 42, 101, 5, 13 all pass):
- the calibrated levels are loaded and equal the file;
- moving the data boundaries moves the level said. **Failing control:** making
  `levelsFor` ignore the data fails this check (3 vs 3);
- a real kill (`huntAnimal`) is filed as a hunt by carcass weight, tries
  counted, and is said in kilos.
