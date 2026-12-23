# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: ASKSWEEP, ASKGATE (before {"ASKSWEEP":"0","ASKGATE":"0"}; after {"ASKSWEEP":"1","ASKGATE":"1"}).

## competent

8 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 1 | 1 | 0 | 0 to 0 | 8/8 | descriptive |
| Table entry rate | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| National scale access | 0.75 | 0.75 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 30 | 0.75 | 0.75 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 60 | 0.375 | 0.375 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player deaths per run (player-flagged character only) | 2 | 1.375 | -0.625 | -1.25 to -0.125 | 8/8 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 2.1481 | 1.4627 | -0.6854 | -1.3708 to -0.1389 | 8/8 | no_material_signal |
| Village deaths per run | 86.875 | 89.375 | 2.5 | 0.125 to 5.75 | 8/8 | regression_signal |
| Village deaths per 100 calendar days | 95.2235 | 97.8974 | 2.6739 | 0 to 6.285 | 8/8 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Mean sampled living NPCs | 9.2702 | 9.2912 | 0.0209 | -0.019 to 0.0776 | 8/8 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0056 | 0.0056 | 0 | -0.0001 to 0 | 8/8 | no_material_signal |
| Sampled hydration below 25% | 0.0317 | 0.0218 | -0.01 | -0.027 to 0 | 8/8 | no_material_signal |
| Sampled HP below 25 | 0.0079 | 0.0079 | 0 | -0.0001 to 0 | 8/8 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0558 | 0.0579 | 0.0022 | 0.0004 to 0.0045 | 8/8 | no_material_signal |
| Player named-class access | 0.75 | 0.5 | -0.25 | -0.625 to 0 | 8/8 | regression_watch |
| Eligible NPC named-class access | 0.2387 | 0.2482 | 0.0095 | -0.0057 to 0.0341 | 8/8 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.375 | 0.375 | 0 | 0 to 0 | 8/8 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9331 | 0.9348 | 0.0017 | 0 to 0.0035 | 8/8 | descriptive |
| Bearer changes | 2 | 1.375 | -0.625 | -1.25 to -0.125 | 8/8 | descriptive |
| Accepted player ability events | 48 | 39.625 | -8.375 | -23.125 to -0.5 | 8/8 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Trap luck percentile | 0.5039 | 0.5123 | 0.0083 | -0.0026 to 0.0277 | 3/8 | insufficient |
| Snare luck percentile | 0.4752 | 0.4752 | 0 | 0 to 0 | 1/8 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Combined run luck percentile | 0.5039 | 0.5123 | 0.0083 | -0.0026 to 0.0277 | 3/8 | insufficient |

Table reach (raw, display only — not the judged metric): invitations observed 8/8 before → 8/8 after; sittings (ruling 665) 8/8 → 8/8. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
