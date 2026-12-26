# Light Fingers: thefts and catches before and after (w9, 2026-12-25)

**This is a prepared scene. The bots never use the gift.** The earlier census found 0 of 34 bot holders lifting anything. Because of that, a sim cannot show the change, and this scene stands in for one.

- **Before:** the parent of 5f9eae2e03. A lift past the gift's rules is caught on a 50% coin.
- **After:** 5f9eae2e03, Light Fingers judged by who is in the hall.
- **Seeds:** 77401, 77402, 77403, 77404. These are not goal seeds, not confirm seeds and not 16 seeds.
- **Script:** `lf-count.js` (this folder). Run it as `node lf-count.js <tree> <seed> [perDay=3] [alone]`.
- **The scene:**
  - Days: each run covers 14 days.
  - Place: each day the bearer stands in Haven's hall with whoever the game itself places there (the real `witnesses()`).
  - Food: a cured ham (1,500 kcal a unit, 6 units) goes into the pantry each morning.
  - Lifts: the gift lifts three times a day. A lift takes at most 2 units, 3,000 kcal.
  - End of day: `endDay`.
- **What is counted:**
  - lifts;
  - caught;
  - unseen;
  - within the day's share;
  - trust lost;
  - lifts made with someone in the hall.

## Expected before running (written before any run)

- **Before:** about half of all lifts are caught, whether or not anyone is in the hall. That is roughly 21 of 42 per seed. Each catch costs 20 trust, so trust falls to its floor within the first days.
- **After:**
  - No lift is caught when the hall is empty.
  - The first lift of most days falls within the day's share: about two days' food plus the stores' plenty, which is more than one 3,000 kcal lift. That lift is never called theft.
  - Later lifts that day go past the share. They are caught only if the sharpest person in the hall passes the line. The line is 4,000 kcal lifted past the share, times (1 − their sharpness).
  - Prediction: under a third of lifts caught, at least 10 per seed within the share, and much less trust lost than before.
  - If catches after are not clearly fewer than before, or if anyone catches a lift in an empty hall, the change is wrong. It would then be reported, not tuned.

## Results (all 24 runs in, 2026-12-25)

**First, how the scene changed.** The first scene, committed with the terms in b93ed2b620, was broken, and its results were thrown away:
- nobody was placed in the hall, because positions were never set up on a fresh run;
- the bearer was unfed, so the food gate refused the gift;
- the pack was full;
- `endDay` ended the run by day 6.

The revised `lf-count.js` (now in this folder) fixes the scene, not the counting:
- it places villagers with the game's own `ensureVillagerPositions`;
- it stands the bearer on a resident's spot, or on the farthest spot for the "alone" variant;
- it feeds the bearer (2,000 kcal or more), empties the pack, and resets trust to 50 before each lift so the floor does not hide catches;
- it advances days by the day counter only.

The expectation above was written before either scene ran and is unchanged. One trial of the revised scene on seed 77401 was seen before the full run.

Per seed, before -> after, out of 42 lifts (3 a day for 14 days):

| seed | caught, people in the hall | caught, hall empty | within the day's share | trust lost, people in the hall |
|---|---|---|---|---|
| 77401 | 26 -> 4 | 22 -> 0 | 0 -> 35 | 520 -> 80 |
| 77402 | 26 -> 3 | 19 -> 0 | 0 -> 35 | 520 -> 60 |
| 77403 | 23 -> 3 | 22 -> 0 | 0 -> 35 | 460 -> 60 |
| 77404 | 20 -> 3 | 21 -> 0 | 0 -> 35 | 400 -> 60 |

An extra variant at 6 lifts a day, out of 84, people in the hall:

| seed | caught | within the share | trust lost |
|---|---|---|---|
| 77401 | 45 -> 28 | 0 -> 49 | 900 -> 560 |
| 77402 | 35 -> 23 | 0 -> 53 | 700 -> 460 |
| 77403 | 38 -> 28 | 0 -> 50 | 760 -> 560 |
| 77404 | 40 -> 20 | 0 -> 51 | 800 -> 400 |

Against the expectation:
- **Before: met.** About half of lifts are caught, with people in the hall or not: 20-26 of 42 with people, 19-22 of 42 in an empty hall.
- **After, 3 a day: met.**
  - No lift is caught in an empty hall.
  - 35 of 42 lifts per seed fall within the share. 10 was the floor.
  - 3-4 of 42 are caught, well under a third.
  - Trust lost is 60-80, against 400-520 before.
- **After, 6 a day:** this was not in the prediction, which was written for 3 a day.
  - Caught falls from 35-45 to 20-28 of 84.
  - Two seeds sit at exactly a third (28 of 84), not under it.
  - Lifting past the share often, in front of people, is still caught often. That is the intent.
- **Nobody is ever caught in an empty hall after the change.** In the 6-a-day variant before the change, catches with nobody in the hall happened 0-2 times per seed, because the bearer moves between spots.

**This is a prepared scene.** The bots never use the gift, and no sim run shows this change. `runs.json.gz` holds all 24 records. Run it as `node lf-count.js <tree> <seed> [perDay=3] [alone]`.
