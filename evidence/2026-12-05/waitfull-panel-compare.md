# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: WAITFULL (before {"WAITFULL":"0"}; after {"WAITFULL":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0.6875 | 0.6875 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.4375 | 0.4375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 1.875 | 2.6875 | 0.8125 | 0.3125 to 1.4375 | 16/16 | regression_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 2.1589 | 2.5675 | 0.4086 | 0.077 to 0.7722 | 16/16 | regression_signal |
| Village deaths per run | 71.625 | 80.4375 | 8.8125 | 4.0625 to 14.1875 | 16/16 | regression_signal |
| Village deaths per 100 calendar days | 78.4171 | 72.861 | -5.5562 | -11.0149 to -1.4888 | 16/16 | no_material_signal |
| Community loss (engine loss or sustained empty roster) | 0.0625 | 0.0625 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 8.9682 | 8.645 | -0.3232 | -0.5115 to -0.1555 | 16/16 | regression_signal |
| Sampled reserve below 500 kcal | 0.0039 | 0.0039 | 0 | -0.0001 to 0 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0271 | 0.0519 | 0.0248 | 0.0013 to 0.0565 | 16/16 | regression_signal |
| Sampled HP below 25 | 0.007 | 0.0085 | 0.0015 | -0.0009 to 0.004 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0536 | 0.0516 | -0.002 | -0.0047 to 0.0003 | 16/16 | no_material_signal |
| Player named-class access | 0.75 | 0.8125 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| Eligible NPC named-class access | 0.271 | 0.283 | 0.0121 | -0.0104 to 0.034 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.5625 | 0.625 | 0.0625 | 0 to 0.1875 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9233 | 0.9232 | -0.0001 | -0.0025 to 0.0017 | 16/16 | descriptive |
| Bearer changes | 1.875 | 2.6875 | 0.8125 | 0.3125 to 1.375 | 16/16 | descriptive |
| Accepted player ability events | 33.8125 | 40.5625 | 6.75 | 1.875 to 12.1875 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.6908 | 0.6498 | -0.0409 | -0.1228 to 0 | 7/16 | insufficient |
| Snare luck percentile | 0.6 | 0.6 | 0 | 0 to 0 | 2/16 | insufficient |
| Pit luck percentile | 0.82 | 0.82 | 0 | 0 to 0 | 1/16 | insufficient |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.7024 | 0.6666 | -0.0358 | -0.1074 to 0 | 8/16 | descriptive |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 15/16 → 15/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
