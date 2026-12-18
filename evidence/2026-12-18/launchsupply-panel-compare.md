# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: ASKSWEEP (before {"ASKSWEEP":"0"}; after {"ASKSWEEP":"1"}).

## competent

8 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 1 | 1 | 0 | 0 to 0 | 8/8 | descriptive |
| Table entry rate | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| National scale access | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 30 | 0.75 | 0.75 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 60 | 0.5 | 0.375 | -0.125 | -0.375 to 0 | 8/8 | regression_watch |
| Player deaths per run (player-flagged character only) | 1.875 | 2.25 | 0.375 | 0 to 0.875 | 8/8 | regression_watch |
| Player deaths per 100 calendar days (player-flagged character only) | 1.9565 | 2.4607 | 0.5042 | 0.0684 to 1.0877 | 8/8 | regression_signal |
| Village deaths per run | 74.625 | 78.125 | 3.5 | -1.5 to 9.75 | 8/8 | regression_watch |
| Village deaths per 100 calendar days | 78.8048 | 85.1723 | 6.3675 | -0.4411 to 14.5783 | 8/8 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Mean sampled living NPCs | 8.9148 | 8.8429 | -0.0719 | -0.3972 to 0.144 | 8/8 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0056 | 0.0056 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Sampled hydration below 25% | 0.0259 | 0.0219 | -0.004 | -0.0119 to 0 | 8/8 | no_material_signal |
| Sampled HP below 25 | 0.0056 | 0.0071 | 0.0015 | -0.0056 to 0.0114 | 8/8 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0396 | 0.041 | 0.0014 | -0.0007 to 0.0041 | 8/8 | no_material_signal |
| Player named-class access | 0.875 | 0.875 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Eligible NPC named-class access | 0.266 | 0.2478 | -0.0182 | -0.0591 to 0.0227 | 8/8 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.375 | 0.375 | 0 | 0 to 0 | 8/8 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9209 | 0.924 | 0.0031 | 0.0007 to 0.0059 | 8/8 | descriptive |
| Bearer changes | 1.875 | 2.25 | 0.375 | 0 to 0.875 | 8/8 | descriptive |
| Accepted player ability events | 44.625 | 40.75 | -3.875 | -9 to -0.125 | 8/8 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Trap luck percentile | 0.5878 | 0.5856 | -0.0021 | -0.0063 to 0 | 3/8 | insufficient |
| Snare luck percentile | 0.6 | 0.6 | 0 | 0 to 0 | 1/8 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Combined run luck percentile | 0.5941 | 0.5917 | -0.0024 | -0.0072 to 0 | 3/8 | insufficient |

Table reach (raw, display only — not the judged metric): invitations observed 8/8 before → 8/8 after; sittings (ruling 665) 8/8 → 8/8. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
