# Siege wood laid in on sight: the 16 (w12, 2026-12-27)

The terms are in TERMS.txt, committed before any run (e239af35b2).
- A = ffde81b635 and B = 3f39d2e4b1. The bots, goals-probe and harness are the same in both arms.
- Seeds 93101-93116, 130 days, capable and playloop, varied landing, ARM=none, at most 3 processes.
- Tools: siege-probe.js (a read-only observer), run-s16.sh and s16sum.py. The summary is in summary.json.gz.

**Neutrality:** on seed 93101, obs0 and obs1 are byte-identical for both arms and both policies.

## Harm rule

| | capable | playloop |
|---|---|---|
| B-A resident-days, paired 95% CI | +2.5 [-2.1, +7.1] | +3.7 [-2.7, +10.0] |
| guard 1 | pass | pass |
| stand->fall / fall->stand (the readout's "fell": over and not won) | 1 / 2 (guard 2 pass) | 0 / 0 (guard 2 pass) |
| Havens lost (communityLost) | none in either arm | none in either arm |
| won (A, B) | 10, 11 | 14, 15 |

The capable "stand->fall" is seed 93103. A won at the Table on day 88. B's run ended "table-downgraded" on day 106 with 12 people alive against A's 10. Its Haven was not lost.
The two "fall->stand" seeds (93110, 93116) went from "table-downgraded" in A to "table-won" in B. Wins are counted only as far as a 130-day run shows them.

The arms part ways from the first day wood is cut on sight: the cut changes the seeded stream, and the beast then walks differently. So per-seed differences mix cause with that divergence.

## What it was read for

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| Upkeep days | 1675 | 1697 | 1723 | 1652 |
| Fireless nights (all caused by the muster) | 51 (3.0%) | 54 (3.2%) | 216 (12.5%) | 157 (9.5%) |
| Days laid in on sight ("seen") | 0 | 39 | 0 | 29 |
| Logs cut | 2941 | 3029 | 3200 | 3043 |
| Mending done (per upkeep day) | 2.88 | 2.88 | 4.73 | 4.49 |

- **Playloop:** fireless siege nights fell from 12.5% to 9.5% of upkeep days.
  - 93105: 44 to 15. 93110: 40 to 13. 93115: 3 to 0.
  - Ten seeds are the same in both arms, where no beast was seen before the muster.
- **Capable:** level.
  - 93103 gained 13 cold nights in a diverged late run.
  - 93116 went from 19 to 9.
- **Mending** fell by about 5% per day on playloop, since wood goes first while laying in.

## Not settled

The 30-to-40-day shut sieges w6 saw still outlast any stock laid in. This change gives more nights, not a whole siege.

The boiling still spends the siege stock once the yard is shut. Sparing it would trade clean water for fire, which is a design call ([needs-eyes]).
