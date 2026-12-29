# goals-eval at the end of world round 6 (2026-12-28)

`node scripts/goals-eval.js --par 6`, varied landing (the default), on
agent/goal-world 26193c1911. In code that is C46 245ea67058; the later
commits are evidence and ledger only. It ran under the lead's SIM-QUEUE,
line 7, in slot SIM-LOCK-3. Screen: 16 goal seeds x 2 bots plus their
counterfactual arms, 200 runs. Confirmation: 64 confirmation seeds, 320 runs.
Raw runs: D:/owtmp/goal/world-out/goals/out. goals-report.json.gz is the report.

## Result: no slip confirmed

Four goals were met in the baseline and missed on the screen. All four were
run again on the 64 confirmation seeds, and none is confirmed:

| Goal (bot) | On the confirmation seeds |
|---|---|
| food-limits (playloop) | missed, but met in 27.9% of resamples (the interval reaches the threshold); confirmation baseline met |
| food-solution-power (playloop) | missed, as in the confirmation baseline |
| skills-make-or-break (capable) | met |
| skills-make-or-break (playloop) | met |

Met: abilities-make-or-break, builds-gained, villagers-own-paths,
selfishness-by-personality, gardens-worth-it, info-both-ways, run-length,
pressure-rises. Not met on the screen and not a slip (not met in the
baseline, or unknown): synergies-make-or-break, abilities-used,
waves-on-calendar (capable unknown: no bot plays the fight-averse arm),
rivals-matter, food-decisions-matter.

## rivals-matter against its band

The band (0.4-0.8, an agent's band of 2026-12-24) is not moved. A rival was
first in 14 of 16 capable runs (0.875) and 15 of 16 playloop runs (0.938),
every time by a seat. That is past 0.8. EVALUATION.md records it already
failing when the band was set (70 of 80 runs, 88%). No goal-seed run of the
tree just before C24 exists to compare. On the world lane's own range, C24 moved
it from 0.75 to 0.81 (48 to 52 of 64 runs, paired p = 0.125;
evidence/2026-12-28/rivals-knowledge). A paired goal-seed check
(`--goal rivals-matter` on 945a9125a0 against 0a2c9e4766) would settle C24's
share on the goal seeds; it was not run.
