# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: COURT_ANSWER, COURT_SHAPE (before {"COURT_ANSWER":"0","COURT_SHAPE":null}; after {"COURT_ANSWER":"1","COURT_SHAPE":"host"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0 | 0 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0 | 0.875 | 0.875 | 0.6875 to 1 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.625 | 0.625 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 5.625 | 5.1875 | -0.4375 | -1.875 to 0.8125 | 16/16 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 3.7985 | 3.5036 | -0.2949 | -1.3056 to 0.7002 | 16/16 | no_material_signal |
| Village deaths per run | 95.1875 | 91.875 | -3.3125 | -8.875 to 2.0625 | 16/16 | no_material_signal |
| Village deaths per 100 calendar days | 64.1096 | 61.5087 | -2.6009 | -6.88 to 1.1397 | 16/16 | no_material_signal |
| Community loss (engine loss or sustained empty roster) | 0.25 | 0.125 | -0.125 | -0.4375 to 0.125 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 8.0025 | 8.1621 | 0.1596 | -0.0803 to 0.4871 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0088 | 0.0013 | -0.0075 | -0.0151 to -0.0012 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0238 | 0.0153 | -0.0085 | -0.0262 to 0.0063 | 16/16 | no_material_signal |
| Sampled HP below 25 | 0.0128 | 0.0117 | -0.0011 | -0.0092 to 0.0062 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0397 | 0.0419 | 0.0021 | -0.003 to 0.0077 | 16/16 | no_material_signal |
| Player named-class access | 0.9375 | 1 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| Eligible NPC named-class access | 0.2541 | 0.2508 | -0.0032 | -0.034 to 0.0289 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.625 | 0.625 | 0 | -0.25 to 0.25 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9156 | 0.9135 | -0.002 | -0.0062 to 0.0018 | 16/16 | descriptive |
| Bearer changes | 5.5625 | 5.0625 | -0.5 | -1.8125 to 0.6875 | 16/16 | descriptive |
| Accepted player ability events | 89.5 | 73.0625 | -16.4375 | -29.4375 to -5.5625 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.4885 | 0.5464 | 0.0579 | -0.1481 to 0.3072 | 8/16 | coverage_changed |
| Snare luck percentile | 0.68 | 0.68 | 0 | 0 to 0 | 3/16 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.5278 | 0.5589 | 0.031 | -0.1479 to 0.2384 | 9/16 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 0/16 → 0/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
