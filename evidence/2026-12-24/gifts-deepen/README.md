# A villager's gift deepens with use (w6, 2026-12-24)

Base 36f377f37d (Ember Heart off the board, before its small follow-up) against
82809eea97, which adds only the deepening and the two credits. Both arms have
Ember, so this reads as the deepening alone. `scripts/goals-probe.js`, 90 days,
varied landings. Seeds used: 80501-80516 (screen), 80601-80664 (holdout).
Per-run records are in `runs.json.gz`.

## Holdout, 64 pairs a policy

Changes are after minus before; brackets are 95% intervals from resampling pairs.

| | capable | playloop |
|---|---|---|
| Havens lost | 1 -> 1 | 5 -> 6, change +1 [-2, +5] |
| wins | 2 -> 3, change +1 [0, +3] | 32 -> 37, change +5 [-3, +14] |
| resident-days lost, whole run | 0.1% [-1.0, 1.1] | 3.6% [-3.2, 10.5] |
| resident-days lost, same days on both sides | -0.1% [-1.1, 0.9] | 1.4% [-2.3, 5.1] |
| deaths | 83 -> 92, change +9 [-12, +35] | 230 -> 234, change +4 [-39, +58] |
| hungry share of resident-days | 11.5% -> 11.3% | 18.3% -> 17.9% |

A won run stops, so more wins mean fewer resident-days in the whole-run line.
The same-days line takes that out. Nothing here is clearly better or worse;
playloop could still hide a loss of up to about 5%.

## What people hold at the end

| | capable, before | capable, after | playloop, before | playloop, after |
|---|---|---|---|---|
| gifts each, villagers | 4.17 | 4.21 | 4.00 | 3.95 |
| of those, at level 1 | 100% | 90.7% | 100% | 90.1% |
| at level 2 | 0 | 6.6% | 0 | 6.0% |
| at level 3 | 0 | 2.8% | 0 | 3.9% |
| villagers with one past level 1 | 0 | 25.0% | 0 | 25.5% |
| gifts held, bearer | 5.92 | 5.83 | 6.00 | 5.95 |
| bearer's gifts at level 1 / 2 / 3 | 274 / 46 / 59 | 234 / 57 / 82 | 231 / 57 / 96 | 198 / 59 / 124 |

Half the runs that had one saw their first deepened villager's gift by day 24
or 25. The bearer's deepen more too, from the two credits only villagers had.
Most that deepen are used often: Pack Hunt, Static Toss, Green Whisper, Green
Thumb and Long Table.

## Screen, 16 pairs a policy

Resident-days lost: capable -0.1% [-2.6, 2.4], playloop -6.2% [-17.9, 4.4].

## Not shown

- That deepening makes or breaks a run. It does not here: it changes a quarter
  of the villagers and no result clearly.
- Villagers are not offered the choice of what a gift becomes at level 3 while
  they are still villagers, as the bearer is.
- The branch has since merged Ember's follow-up, which changed nothing in
  ordinary runs (`../ember-anywhere`, on Ember's branch).
