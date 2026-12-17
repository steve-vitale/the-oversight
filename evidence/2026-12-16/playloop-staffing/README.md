# Play-loop goals: what kept them under the bar, and the staffing fix (w10, 2026-12-16)

Coordinator's task (b): measure abilities-make-or-break and
villagers-own-paths for the play-loop policy on the merged base, on non-goal
seeds, and fix what keeps them under the bar.

All runs: `goals-eval.js --goal abilities-make-or-break,villagers-own-paths,abilities-used
--policies playloop --seeds 9101-9116 --par 2`, 90 days. These are 16-seed
screening results; no goal seeds were used. Raw probe output stays on D:.

## 1. On the merged base (`merged-base-report.md`)

| goal | measure |
|---|---|
| abilities-make-or-break | not met: residentDaysLoss 0.037, lostMore 0; villages lost 12/16 with abilities and 12/16 without |
| villagers-own-paths | not met: grewShare 0.669 (142 villagers) |

What kills the play-loop village: a traced run (seed 9106, 72 days) kept the
pantry near 90-110k kcal until day 50. Then six raiders lingered at the
treeline at once and gorged about 10k kcal a night. The play-loop bot never
answered a raid or a lingerer, so the pantry was empty by day 71 and the
village scattered. In this tree the play loop has no screen for those
decisions; w12's Haven evening (havenAsks) adds one. Meanwhile the
villagers stood on the wood/water/stone chores, which credit no deed.
A credited-deed census on seed 9106 shows what the play-loop villagers never
earned against capable: no cooking, no preserving, no fishing, and half the
healing and discovery. Their growth stalled. Nobody asked them to fish, cook,
work the deadfalls or fetch water. Through "Everyone at Haven" (People,
stores, plans) a play-loop player can ask for all of that. The bot did not.

## 2. Fix: the bot staffs Haven's duties (commit 3afab9c48)

`staffHaven` in scripts/policies/playloop.js runs competent's own staffing
(counterPlay without the beds, plus workWater) at Haven each day.
`PL_NOSTAFF=1` is the counterfactual.

On agent/w10 alone (`branch-*-report.md`, `branch-summary.json.gz`):

| | no staffing | staffing |
|---|---|---|
| abilities-make-or-break | not met (0.024, lostMore 0) | **met** (0.074, lostMore 6) |
| villagers-own-paths | not met (0.702) | **met** (0.770, 178 villagers) |
| villages lost by day 90, full arm | 14/16 | 8/16 |
| villages lost, abilities stripped | 14/16 | 14/16 |
| resident days, full arm | 8,745 | 11,671 |

On agent/w12 664e6f126 merged with agent/w10 (w12's Haven evening answers raids and
lingerers; `with-w12-*-report.md`, `with-w12-summary.json.gz`):

| | no staffing | staffing |
|---|---|---|
| abilities-make-or-break | met (0.174, lostMore 2) | met (0.167, lostMore 7) |
| villagers-own-paths | not met (0.672) | not met (0.661) |
| villages lost by day 90, full arm | 13/16 | 6/16 |

With w12's evening, more people join and stay (265 to 413 villagers counted).
In both arms, villagers present 30-49 days grow about half the time and those
present 50+ days grow about 80% of the time. The new arrivals pull the share
under the bar. More time at Haven is what grows a villager, so the measure
reads the newcomers. That is a question for the goal's owner, not a number to
tune here.

The abilities-used goal stays unmet in every arm (player 0.62-0.84,
villager 0.82-0.89). Its never-used lists change from run to run.
