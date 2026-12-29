# C47 holdout: villagers range far alone again (lane knowing, 2026-12-29)

The change is commit 9d9c35b43f. expeditionCand weighs EXPLORE from villager-objectives
(explorer 2, wanderer 1.2) and scores the solo trip as far travel. The ledger item C47 has the reasoning.

## 64-seed holdout

- Seeds 28201-28264, playloop, 150 days, `balance-panel.js`. Run as SIM-QUEUE line 13.
- One collector: the candidate root's scripts.
- Base: d87b5c7861. Candidate: 9d9c35b43f. Both are frozen archives.
- Raw panels: D:/owtmp/goal/knowing-out/c47 (hold-base, hold-cand, hold-compare.*).
- summary.json.gz holds the comparison report and a per-seed summary (won, seat day, bearer deaths, Haven lost).

| | base | C47 |
|---|---|---|
| Table wins | 56 / 64 | 56 / 64 |
| Mean seat day (runs that entered) | 116.3 | 116.0 |
| Bearer deaths (player-flagged) | 4 | 4 |
| Havens lost | 1 | 1 |

- The comparator's decision is review_required.
- Every judged metric is no_material_signal. The descriptive rows have intervals that cross zero: all deaths -1.36 per run, ability events +6.25.
- Two rows show coverage_changed (hunt luck and combined luck, 62/64 pairs). These are not outcome changes.
- Ten seeds differ, and all of them are wins on both roots.
  - The seat day moves in both directions, from 28226's day 132 to 81 to 28218's day 102 to 157.
  - No bearer death or Haven loss moved.
- Read: C47 is neutral on the play loop's outcomes at 64 seeds.
- No goal-seed or confirmation-seed tuning was done.
