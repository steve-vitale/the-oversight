# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: COURT_ANSWER (before {"COURT_ANSWER":"0"}; after {"COURT_ANSWER":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0 | 0 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0 | 0.75 | 0.75 | 0.5 to 0.9375 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.625 | 0.625 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.3125 | 0.3125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 5.4375 | 5.5625 | 0.125 | -0.9375 to 1.25 | 16/16 | regression_watch |
| Player deaths per 100 calendar days (player-flagged character only) | 4.2228 | 4.271 | 0.0482 | -0.63 to 0.7137 | 16/16 | no_material_signal |
| Village deaths per run | 98.4375 | 103.6875 | 5.25 | 0.5625 to 9.75 | 16/16 | regression_signal |
| Village deaths per 100 calendar days | 74.9336 | 77.6629 | 2.7293 | -0.8912 to 6.4377 | 16/16 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0.375 | 0.3125 | -0.0625 | -0.1875 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 7.7891 | 7.7327 | -0.0564 | -0.2477 to 0.1065 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.012 | 0.0103 | -0.0017 | -0.0117 to 0.0071 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0861 | 0.1084 | 0.0224 | -0.0115 to 0.0674 | 16/16 | regression_watch |
| Sampled HP below 25 | 0.0217 | 0.0205 | -0.0012 | -0.0093 to 0.0063 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0586 | 0.0543 | -0.0043 | -0.0085 to -0.0006 | 16/16 | no_material_signal |
| Player named-class access | 0.9375 | 0.9375 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Eligible NPC named-class access | 0.2216 | 0.235 | 0.0134 | -0.0224 to 0.0476 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.6875 | 0.875 | 0.1875 | 0 to 0.375 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9286 | 0.9276 | -0.001 | -0.005 to 0.0026 | 16/16 | descriptive |
| Bearer changes | 5.3125 | 5.4375 | 0.125 | -0.875 to 1.3125 | 16/16 | descriptive |
| Accepted player ability events | 67.375 | 71.875 | 4.5 | -14.4375 to 26.6875 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.6662 | 0.514 | -0.1522 | -0.4457 to 0.1401 | 8/16 | coverage_changed |
| Snare luck percentile | 0.92 | 0.92 | 0 | 0 to 0 | 2/16 | insufficient |
| Pit luck percentile | 0.9676 | 0.9676 | 0 | 0 to 0 | 1/16 | insufficient |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.7619 | 0.5451 | -0.2168 | -0.446 to -0.0063 | 8/16 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 16/16 before → 16/16 after; sittings (ruling 665) 0/16 → 0/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
