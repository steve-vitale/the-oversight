# Rare raids: do the goal-seed slips hold on 64 other seeds? (w8, coordinator Q1)

Coordinator (2026-12-16): "Keep 0.25 ... But first confirm the two slips
yourself ... Run goals-eval for food-solution-power and villagers-own-paths,
capable and playloop, on 64 non-goal seeds (34001-34064), base against your
tip. A slip counts only if it holds with confidence on those 64: for rho use
a bootstrap interval; for grew share, a two-proportion test."

On the 16 goal seeds (evidence/2026-12-16/goals-eval-round3) the rare raids
(havenRaidRare.chanceScale 0.25) slipped food-solution-power (playloop) and
villagers-own-paths (capable and playloop).

Tool: `scripts/goals-confirm-slip.js <base runs.jsonl> <tip runs.jsonl>`.
(Since folded into `scripts/goals-eval.js`, docs/EVALUATION.md Goals: the script was removed on 2026-12-17; read it with `git show 80b2cd16b:scripts/goals-confirm-slip.js`.)
It recomputes both measures from the runs exactly as goals-eval does (90-day
runs, the no-feed arm), and calls a slip confirmed only when the base meets
the bar, the tip does not, and the difference holds: rho by a 95% bootstrap
interval on the difference (2000 resamples of runs), grew share by a
one-sided two-proportion z test (p < 0.05) and the bootstrap interval. On the
16 goal seeds it reproduces goals-eval's numbers.

Runs: `goals-eval.js --goal food-solution-power,villagers-own-paths --seeds
34001..34064 --par 2`, each root a `git archive` on D:. Raw runs.jsonl on
D:/owtmp/w8/g64-*; here the goals reports and the confirm output.

## Pre-merge: base 53ba1db25 vs tip 61a978dac (`pre-merge/`)

| policy | goal | bar | base | tip | difference 95% | confirmed |
|---|---|---|---|---|---|---|
| capable | food rho | 0.3 | 0.214 | 0.233 | (-0.366, 0.322) | no (base under the bar too) |
| capable | grew share | 0.75 | 0.891 | 0.850 | (-0.010, 0.099), z 2.35 | no (both meet) |
| playloop | food rho | 0.3 | 0.446 | 0.324 | (-0.195, 0.428) | no (both meet) |
| playloop | grew share | 0.75 | 0.722 | 0.685 | (-0.032, 0.114), z 1.44 | no (base under the bar too) |

## Merged with w9's food work: base db9fe7140 vs tip d7dd04359 (`merged/`)

The coordinator asked for the confirmation on the merged base. The tip also
carries the garden-at-home fix (evidence/2026-12-16/adopted-haven-econ),
which changes nothing in a run without an adoption.

| policy | goal | bar | base | tip | difference 95% | confirmed |
|---|---|---|---|---|---|---|
| capable | food rho | 0.3 | 0.374 | 0.279 | (-0.247, 0.421) | no |
| capable | grew share | 0.75 | 0.899 | 0.825 | (0.008, 0.147), z 4.08 | no (both meet) |
| playloop | food rho | 0.3 | 0.503 | 0.415 | (-0.203, 0.359) | no (both meet) |
| playloop | grew share | 0.75 | 0.772 | 0.820 | (-0.109, 0.020) | no (the tip is higher) |

## Verdict

Neither slip holds with confidence on 64 non-goal seeds, before or after the
merge. The slips on the 16 goal seeds were the goal-seed knife-edge: the
measures sit near their bars there, and 16 runs cannot tell 0.3 from 0.28.
Option (b), moving the growth and food Haven fights gave into villagers' own
work, was not started.

One real movement to watch: with rare raids, capable villagers grow a little
less often (0.899 -> 0.825 merged, 0.891 -> 0.850 pre-merge; the merged
difference is above zero), still well over the 0.75 bar. Haven fights were a
source of growth for the capable bot's village (round-2 ablation,
evidence/2026-12-16/haven-raids). playloop villagers grow more often, not less.
capable's food rho point estimate falls under 0.3 on the merged root, but
its interval spans no change.
