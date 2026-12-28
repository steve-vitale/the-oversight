# C15 ablation screen (lane fights, 2026-12-28)

Command (from a git archive of 01f011e167, SIM-LOCK held):
`node scripts/goals-eval.js --goal abilities-make-or-break,skills-make-or-break,synergies-make-or-break --policies playloop --seeds 9501..9516 --par 4 --no-confirm`
Non-goal seeds 9501-9516, varied landing, 64 runs, 1141 s. Summary: goals-report.json.gz (raw runs kept out of the repo).

| goal | met | residentDaysLoss | lostMore | aliveLoss |
|---|---|---|---|---|
| skills-make-or-break | yes | 0.109 | -1 | 1.25 |
| abilities-make-or-break | no | -0.007 | +1 | 2.94 |
| synergies-make-or-break | no | -0.051 | -1 | -1.44 |

Read: stripping human skills still costs resident days. Stripping System abilities, or only
their synergies, costs no resident days on this screen (Havens lost: 2 vs 1 for abilities).
Only 1 Haven of 16 is lost even in the none arm, so the panel has little room for a
loss to show. C15's first and fourth done-when items are not met; C15 stays in progress.
Screening only (16 seeds); the 64-seed confirm was not run because there is no effect to confirm.
The positive-control mutant goal-synergies-lifesaving is defined but was not run (no sim slot).
