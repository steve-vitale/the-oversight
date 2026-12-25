# Light Fingers: thefts and catches before and after (w9, 2026-12-25)

**This is a prepared scene. The bots never use the gift.** The earlier census found 0 of 34 bot holders lifting anything. Because of that, a sim cannot show the change, and this scene stands in for one.

- **Before:** the parent of 5f9eae2e03. A lift past the gift's rules is caught on a 50% coin.
- **After:** 5f9eae2e03, Light Fingers judged by who is in the hall.
- **Seeds:** 77401, 77402, 77403, 77404. These are not goal seeds, not confirm seeds and not 16 seeds.
- **Script:** `lf-count.js` (this folder). Run it as `node lf-count.js <tree> <seed>`.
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

## Results

(Filled in after the runs.)
