# Leftovers in a pack: the 64 (w6, 2026-12-26)

Written and committed before any run. What the change does, its first 16 and
the trace of its bad seeds are in evidence/2026-12-24/pack-leftovers/README.md.

- **Arms, same seeds:** `pk6a` = 6c239a38d5 (lead/next) and `pk6b` = cc854a334e
  (that tip with agent/w6-pack-leftovers joined). In the game they differ only
  by the pack change.
- **Seeds 87701-87764,** capable and playloop, 90 days, varied landing: 256 runs.
  Nobody else has claimed them and none has been run.
- **The rule:** it merges unless a bot shows lost Havens, or resident-days over
  the days both runs lived, wholly on the bad side of the 95% interval.
- **The opposite worry:** if nights with short stores, or meals under 95% of
  need, come out wholly below zero for either bot, it goes to the lead first, as
  food being less of a limit.
- **Reported, no guard:** food eaten per resident-day, days of food in store,
  meals under 60%, food spoiled and lost with packs, deaths and wins.
- Intervals are a paired bootstrap over seeds. A crashed run is retried once; if
  it crashes again its pair is dropped in both arms and named. More than two such
  pairs: stop and tell the lead.
- **Read once,** after the last run.

## What it showed

All 256 runs finished; none crashed. Read once. Per-run figures: `runs.json.gz`.

| change against base, 95% interval | capable | playloop |
|---|---|---|
| resident-days over shared days, % | +0.81 [-1.91, 3.70] | +5.33 [-3.09, 15.31] |
| lost Havens, of 64 | 6 to 7, +1.56 points [0.00, 4.69] | 3 to 4, +1.56 [-4.69, 7.81] |
| nights with short stores, points | -1.23 [-5.74, 2.89] | -0.55 [-3.24, 2.34] |
| meals under 95% of need, points | -1.08 [-2.83, 0.51] | -1.27 [-3.14, 0.57] |
| meals under 60%, points | -0.72 [-1.84, 0.01] | -0.36 [-1.67, 0.57] |
| food eaten per resident-day, kcal | +34 [-5, 79] | +2 [-91, 97] |
| deaths per run | -0.20 [-0.61, 0.17] | +0.16 [-0.38, 0.72] |
| won, % | 1.6 to 4.7 | 73.4 to 62.5, -10.9 [-23.4, 1.6] |

By the rule above it passes, and the opposite worry does not come true.

## Why it should not merge on this

"Lost with packs" went up on playloop, 34,000 to 104,000 kcal a run, when the
change is meant to bring it down. Following seed 87733 showed a fault in the
change, not in the food:

- Somebody who can preserve food keeps Haven's stores good past their day. The
  pack was judged by the bare day, so food that was good in the stores counted as
  gone off the moment it was packed.
- The person was still counted as having eaten the meal, but the pack was never
  charged. On that seed it was 186 of 313 meals from a pack (395,748 of 666,150
  kcal); on the base, 0 of 258. The full pack was then thrown away next day, so
  nothing was carried over, which was the whole point.
- What was wrong with the food (raw, poisonous) was not met in those meals
  either. On that seed none of them held anything bad, so nobody was spared.

The "lost with packs" figures in both arms' raw files count those meals as lost
though they had been eaten. The stores had paid for them, so no food was made
from nothing.

**The mend:** food out of the stores keeps in a pack as long as it would have
there, and a meal is only ever what the pack gives up. test-pack-leftovers.js
fails four checks on the code this 64 ran. The mended change has not been
measured, and these seeds are used.

Checked on seed 87733 with the mended code: 266 meals from packs, none of them
uncharged.
