# preserve_food's knowledge slows the food's own clock (agent/w10-preserve, 2026-12-23)

Commit 2c4640523a. Test: `scripts/test-preserve-slow.js` (quick). Mutants:
preserve-slow-boundary-target, preserve-slow-not-at-dawn,
preserve-slow-grace-slowed, skills2-pantry-preservers-stack (moved), all killed.

## The card and the data

knowledge.json `preserve_food`:
- L1 "Salt, smoke, dry. The big three." — `unlock: preserve`
- L2 "Jerky done right lasts months." — `spoil_slow: 0.5`
- L3 "Nothing rots on your watch." — `spoil_slow: 0.75`

Before: `spoil_slow` multiplied `food.spoilage_days`, the days added at the
spoil boundary on a base of 0. Alone it did nothing. Beside
preservation_instinct (+2 days a level, which a preserve_food holder carries)
it multiplied the instinct's days, cumulatively (x1.5, then x1.5 x 1.75): the
bearer's L3 boundary was 16 days, so 2-day meat kept 18 days. Villagers'
pantry keeping never read the knowledge at all.

After: food in a knower's keeping ages 1/(1+v) of a day a night (food.js
`slowSpoilage`, at dawn before the sweep). Shelf life is x1.5 at L2 and x1.75
at L3, the value at a level. The instinct's days stay added at the boundary
and are not slowed. The pack goes by the bearer's knowledge. Haven's pantry
goes by the one best preserver at home.

## Spoil days, before and after

Days until the food is spoiled. Levels are held fixed (no deepening while
measuring). Probe: `D:/owtmp/w10/spprobe.js`, seed 9402.

| Shelf (example) | L0 | L1 | L2 before | L2 after | L3 before | L3 after |
|---|---|---|---|---|---|---|
| 2 (fresh carcass) | 2 | 4 | 8 / 6 | 6 | 18 / 8 | 8 |
| 3 (rations) | 3 | 5 | 9 / 7 | 7 | 19 / 9 | 9 |
| 5 | 5 | 7 | 11 / 9 | 10 | 21 / 11 | 13 |
| 14 (granary draw) | 14 | 16 | 20 / 18 | 24 | 30 / 20 | 29 |
| 21 (route tariff) | 21 | 23 | 27 / 25 | 34 | 37 / 27 | 41 |
| 60 (trail mix) | 60 | 62 | 66 / 64 | 93 | 76 / 66 | 109 |

"Before" is shown as bearer's pack / Haven pantry (villager preserver). After,
the bearer and a villager match (the same rule).

Boundary days from preservation_instinct (bearer):
- before: 0 / 2 / 6 / 16 at L0–L3;
- after: 0 / 2 / 4 / 6.

After = shelf x m + instinct days, give or take a day from whole-day rounding.
Short-shelf food in the bearer's pack keeps less than before at L2 and L3,
because the double count is gone. Long-shelf food keeps longer.

## 32-pair check

Plan was written before the runs (D:/owtmp/w10/pres-plan.md).

| | |
|---|---|
| base | garden-revamp-goals 1b35977a28 |
| candidate | 2c4640523a |
| seeds | 9801–9832 |
| days | 90 |
| policies | playloop, capable |
| probe | D:/owtmp/w10/sk2probe.js |

Paired 95% intervals use t with 31 degrees of freedom.

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| villages lost | 12 | 7 | 0 | 0 |
| wins | 11 | 11 | 0 | 0 |
| hungry share | 19.5% | 16.3% | 6.8% | 7.6% |
| mean pantry kcal | 99,588 | 146,701 | 141,113 | 140,693 |
| pantry nights slowed per run | 0 | 27.5 | 0 | 21.2 |

Playloop:
- losses: 6 pairs better, 1 worse (sign test p 0.125);
- hungry share: −3.2 pp (se 2.0; 95% −7.3 to +1.0; 12 seeds down, 8 up);
- pantry: +47,113 kcal (95% +5,170 to +89,056).

Capable:
- hungry share: +0.8 pp (95% −1.9 to +3.6);
- pantry: −420 kcal (95% −19,149 to +18,310).

Verdict: hunger does not clearly ease. The playloop interval includes 0, and
capable is flat. Playloop's pantry rises outside the noise and its losses lean
better, but 7 discordant pairs is not a finding. Nothing tuned.

summary.json.gz holds the aggregates and per-seed rows. Raw runs are in
D:/owtmp/w10/pr32.
