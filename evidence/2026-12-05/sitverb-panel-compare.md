# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: SITVERB (before {"SITVERB":"0"}; after {"SITVERB":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0 | 0.9375 | 0.9375 | 0.8125 to 1 | 16/16 | change_signal |
| Table entry rate | 0 | 0.9375 | 0.9375 | 0.8125 to 1 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0 | 0.9375 | 0.9375 | 0.8125 to 1 | 16/16 | no_material_signal |
| National scale access | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.75 | 0.75 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.1875 | 0.1875 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 6.375 | 3.125 | -3.25 | -4.25 to -2.25 | 16/16 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 4.7068 | 3.4085 | -1.2982 | -1.852 to -0.792 | 16/16 | no_material_signal |
| Village deaths per run | 96.3125 | 77.25 | -19.0625 | -23.625 to -14.375 | 16/16 | no_material_signal |
| Village deaths per 100 calendar days | 70.0001 | 82.4186 | 12.4186 | 8.2184 to 16.7075 | 16/16 | regression_signal |
| Community loss (engine loss or sustained empty roster) | 0.4375 | 0.0625 | -0.375 | -0.625 to -0.125 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 7.582 | 8.489 | 0.907 | 0.6909 to 1.1399 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0106 | 0.0081 | -0.0025 | -0.0066 to 0.0014 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0685 | 0.0275 | -0.041 | -0.0711 to -0.0168 | 16/16 | no_material_signal |
| Sampled HP below 25 | 0.0155 | 0.0147 | -0.0008 | -0.0039 to 0.0021 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0622 | 0.0624 | 0.0003 | -0.0038 to 0.0043 | 16/16 | no_material_signal |
| Player named-class access | 0.875 | 0.625 | -0.25 | -0.5 to -0.0625 | 16/16 | regression_signal |
| Eligible NPC named-class access | 0.2351 | 0.2091 | -0.026 | -0.055 to 0.001 | 16/16 | regression_watch |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.8125 | 0.6875 | -0.125 | -0.3125 to 0 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9342 | 0.9331 | -0.001 | -0.0042 to 0.0023 | 16/16 | descriptive |
| Bearer changes | 6.1875 | 3.0625 | -3.125 | -3.9375 to -2.25 | 16/16 | descriptive |
| Accepted player ability events | 94 | 43.0625 | -50.9375 | -73.0625 to -31.6875 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.5084 | 0.5262 | 0.0179 | -0.0398 to 0.0843 | 9/16 | coverage_changed |
| Snare luck percentile | 0.66 | 0.66 | 0 | 0 to 0 | 4/16 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.5183 | 0.5388 | 0.0204 | -0.0354 to 0.0863 | 9/16 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 0/16 → 15/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
