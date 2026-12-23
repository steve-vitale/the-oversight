# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: SEEKCONTACT, VETASK, SIGNWEIGHT (before {"SEEKCONTACT":null,"VETASK":null,"SIGNWEIGHT":null}; after {"SEEKCONTACT":"1","VETASK":"1","SIGNWEIGHT":"1"}).

## competent

8 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.75 | 0.625 | -0.125 | -0.375 to 0 | 8/8 | change_watch |
| Table entry rate | 0.75 | 0.625 | -0.125 | -0.375 to 0 | 8/8 | regression_watch |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.75 | 0.625 | -0.125 | -0.375 to 0 | 8/8 | regression_watch |
| National scale access | 1 | 0.875 | -0.125 | -0.375 to 0 | 8/8 | regression_watch |
| First bearer survives through day 30 | 0.875 | 0.875 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 60 | 0.375 | 0.375 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player deaths per run (player-flagged character only) | 2 | 2.25 | 0.25 | 0 to 0.75 | 8/8 | regression_watch |
| Player deaths per 100 calendar days (player-flagged character only) | 2.0612 | 2.3716 | 0.3105 | 0 to 0.9314 | 8/8 | regression_watch |
| Village deaths per run | 100 | 97.5 | -2.5 | -8.625 to 0.75 | 8/8 | no_material_signal |
| Village deaths per 100 calendar days | 105.2236 | 108.0326 | 2.809 | 0 to 7.2371 | 8/8 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0.25 | 0.375 | 0.125 | 0 to 0.375 | 8/8 | regression_watch |
| Mean sampled living NPCs | 8.8818 | 8.7604 | -0.1214 | -0.3361 to 0 | 8/8 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0106 | 0.016 | 0.0054 | 0 to 0.0155 | 8/8 | no_material_signal |
| Sampled hydration below 25% | 0.071 | 0.0689 | -0.002 | -0.0072 to 0.001 | 8/8 | no_material_signal |
| Sampled HP below 25 | 0.0078 | 0.0078 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0461 | 0.0473 | 0.0012 | -0.0004 to 0.0042 | 8/8 | no_material_signal |
| Player named-class access | 0.75 | 0.75 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Eligible NPC named-class access | 0.266 | 0.266 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.875 | 0.75 | -0.125 | -0.375 to 0 | 8/8 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9231 | 0.9239 | 0.0009 | 0 to 0.0021 | 8/8 | descriptive |
| Bearer changes | 1.875 | 2.125 | 0.25 | 0 to 0.75 | 8/8 | descriptive |
| Accepted player ability events | 80.875 | 74.125 | -6.75 | -15 to 0 | 8/8 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Trap luck percentile | 0.4546 | 0.4546 | 0 | 0 to 0 | 4/8 | insufficient |
| Snare luck percentile | 0.8667 | 0.8667 | 0 | 0 to 0 | 3/8 | insufficient |
| Pit luck percentile | 0.82 | 0.82 | 0 | 0 to 0 | 1/8 | insufficient |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Combined run luck percentile | 0.66 | 0.66 | 0 | 0 to 0 | 5/8 | insufficient |

Table reach (raw, display only — not the judged metric): invitations observed 8/8 before → 8/8 after; sittings (ruling 665) 6/8 → 5/8. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
