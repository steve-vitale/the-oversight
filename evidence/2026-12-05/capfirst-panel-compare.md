# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: CAPFIRST (before {"CAPFIRST":"0"}; after {"CAPFIRST":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.5 | 0.5 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 3.0625 | 3.125 | 0.0625 | -0.3125 to 0.4375 | 16/16 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 2.7854 | 2.8221 | 0.0367 | -0.199 to 0.3608 | 16/16 | no_material_signal |
| Village deaths per run | 96.1875 | 92.6875 | -3.5 | -7.6875 to -0.5 | 16/16 | no_material_signal |
| Village deaths per 100 calendar days | 85.1434 | 83.798 | -1.3455 | -5.3169 to 1.8242 | 16/16 | no_material_signal |
| Community loss (engine loss or sustained empty roster) | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 8.4917 | 8.4501 | -0.0416 | -0.2166 to 0.1247 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0072 | 0.0061 | -0.0011 | -0.0036 to 0.0003 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0384 | 0.0367 | -0.0017 | -0.0053 to 0.0004 | 16/16 | no_material_signal |
| Sampled HP below 25 | 0.0148 | 0.0143 | -0.0004 | -0.0021 to 0.0007 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.047 | 0.0475 | 0.0005 | -0.0006 to 0.0019 | 16/16 | no_material_signal |
| Player named-class access | 0.875 | 0.8125 | -0.0625 | -0.1875 to 0 | 16/16 | regression_watch |
| Eligible NPC named-class access | 0.2942 | 0.3036 | 0.0094 | -0.0147 to 0.0338 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.625 | 0.75 | 0.125 | 0 to 0.3125 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.923 | 0.9234 | 0.0004 | -0.0016 to 0.003 | 16/16 | descriptive |
| Bearer changes | 3.0625 | 3.125 | 0.0625 | -0.25 to 0.4375 | 16/16 | descriptive |
| Accepted player ability events | 53.6875 | 52.375 | -1.3125 | -4.0625 to 0.875 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.5838 | 0.6232 | 0.0393 | -0.0182 to 0.1217 | 10/16 | coverage_changed |
| Snare luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.5838 | 0.6232 | 0.0393 | -0.0182 to 0.1252 | 10/16 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 15/16 → 15/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
