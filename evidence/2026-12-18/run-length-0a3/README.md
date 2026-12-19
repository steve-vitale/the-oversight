# Run length after the merge (garden-revamp-goals 0a3cb6524)

The lead asked for this on 2026-12-18. Steve: "The game isn't supposed to take crazy long." The goal is run-length (goals.json, Steve's band: "The game should last 80-120 days on average."), read again on the 64 confirmation seeds after the merge.

Method: the long panel of goals-eval. Policy capable, arm none, 200-day cap, varied landing, on the 64 confirmation seeds (50101-50164). It ran goals-probe.js in a frozen `git archive` of 0a3cb6524, two processes at a time, in 1204 s. No run failed. A run still going at the cap counts as day 200. Per-run records: `capable-200d-confirm-seeds.json.gz` (seed, end day, ending, landing). The raw runs stay on D:.

| tree | runs | mean end day | median | 90% CI of the mean | Havens lost (mean day) | Table endings (mean day) | still going at 200 |
|---|---|---|---|---|---|---|---|
| reference 3766f83883 (the varied confirmation baseline) | 64 | 90.9 | 89 | - | 56 | 0 | 1 |
| agent/w5 2d49921d1 | 64 | 113.4 | 125 | - | 43 (100.3) | 17: 5 won, 12 downgraded (126.2) | 4 |
| **0a3cb6524** | 64 | **111.9** | 113 | 103.4 to 120.3 | 38 (98.4) | 24: 8 won, 16 downgraded (125.8) | 2 |

The reference has 7 more runs that ended some other way (`over`).

w9's tree read 102.4 (the lead's figure, not re-measured here).

Reading:

- Run-length is still met at 111.9, inside 80-120. The mean was above 120 in 6.1% of 4000 bootstrap resamples (one-sided, this panel only).
- The runs are longer than the reference's for two reasons.
  - In the reference no capable run reached the Table: every ending was a lost Haven, at about day 89.
  - Now 24 of 64 runs end at the Table, at about day 126, and the lost Havens fall later, at about day 98.
- 27 runs end after day 120 and 9 after day 150. By start season, the cool and hot landings run longest (149 and 160 over 4 and 3 runs).
- If the Table endings keep moving later, the mean will cross 120. The cause to watch is how long a run takes to reach the Table (about day 126), not runs that drag on: only 2 of 64 were still going at the cap.
