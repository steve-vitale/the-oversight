# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: SIGNLAUNCH (before {"SIGNLAUNCH":"0"}; after {"SIGNLAUNCH":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 1 | 1 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0.625 | 0.625 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.5625 | 0.5625 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 2.125 | 2.0625 | -0.0625 | -0.1875 to 0 | 16/16 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 2.2515 | 2.182 | -0.0695 | -0.2029 to 0.003 | 16/16 | no_material_signal |
| Village deaths per run | 76.4375 | 77.0625 | 0.625 | -0.5 to 2.25 | 16/16 | regression_watch |
| Village deaths per 100 calendar days | 81.1495 | 81.5286 | 0.3791 | -0.2438 to 1.14 | 16/16 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 8.832 | 8.8487 | 0.0167 | -0.003 to 0.0443 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0062 | 0.0077 | 0.0015 | 0 to 0.0045 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0412 | 0.036 | -0.0053 | -0.0133 to 0 | 16/16 | no_material_signal |
| Sampled HP below 25 | 0.0075 | 0.0075 | 0.0001 | -0.002 to 0.0022 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0415 | 0.0414 | -0.0001 | -0.0012 to 0.0009 | 16/16 | no_material_signal |
| Player named-class access | 0.6875 | 0.6875 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Eligible NPC named-class access | 0.2206 | 0.2243 | 0.0037 | -0.0029 to 0.0134 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.5625 | 0.5 | -0.0625 | -0.3125 to 0.125 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9217 | 0.9214 | -0.0003 | -0.0013 to 0.0003 | 16/16 | descriptive |
| Bearer changes | 2.125 | 2.0625 | -0.0625 | -0.1875 to 0 | 16/16 | descriptive |
| Accepted player ability events | 41 | 41.375 | 0.375 | -0.125 to 1.1875 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.7166 | 0.6955 | -0.0211 | -0.0584 to 0 | 6/16 | insufficient |
| Snare luck percentile | 0.7949 | 0.7949 | 0 | 0 to 0 | 2/16 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.7362 | 0.7204 | -0.0158 | -0.0438 to 0 | 8/16 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 16/16 → 16/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
