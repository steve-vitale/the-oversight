# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: W5SEEK, MEETSUPPLY, SIGNSCHOLAR, FIRSTCONTACT, HOLDERBYPASS, DEEDPARTY (before {"W5SEEK":"0","MEETSUPPLY":"0","SIGNSCHOLAR":"0","FIRSTCONTACT":"0","HOLDERBYPASS":"0","DEEDPARTY":"0"}; after {"W5SEEK":"1","MEETSUPPLY":"1","SIGNSCHOLAR":"1","FIRSTCONTACT":"1","HOLDERBYPASS":"1","DEEDPARTY":"1"}).

## competent

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | descriptive |
| Table entry rate | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| National scale access | 0.75 | 0.75 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 0.75 | 0.75 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.2667 | 0.2667 | 0 | 0 to 0 | 15/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | 2.9375 | 3.125 | 0.1875 | 0 to 0.375 | 16/16 | regression_watch |
| Player deaths per 100 calendar days (player-flagged character only) | 3.4968 | 3.7047 | 0.2079 | 0.0001 to 0.4442 | 16/16 | regression_signal |
| Village deaths per run | 79.3125 | 80.25 | 0.9375 | 0.3125 to 1.6875 | 16/16 | regression_signal |
| Village deaths per 100 calendar days | 91.7557 | 92.7555 | 0.9998 | -0.0128 to 2.2166 | 16/16 | regression_watch |
| Community loss (engine loss or sustained empty roster) | 0.1875 | 0.1875 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | 9.1097 | 9.0868 | -0.0229 | -0.058 to 0.0138 | 16/16 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0152 | 0.0152 | -0.0001 | -0.0002 to 0 | 16/16 | no_material_signal |
| Sampled hydration below 25% | 0.0352 | 0.0288 | -0.0065 | -0.0158 to 0 | 16/16 | no_material_signal |
| Sampled HP below 25 | 0.0107 | 0.012 | 0.0013 | 0 to 0.0032 | 16/16 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.045 | 0.0461 | 0.0011 | -0.0001 to 0.0025 | 16/16 | no_material_signal |
| Player named-class access | 0.8125 | 0.8125 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Eligible NPC named-class access | 0.2109 | 0.21 | -0.0009 | -0.0179 to 0.0167 | 16/16 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 0.9375 | 1 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 16/16 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.5 | 0.5625 | 0.0625 | 0 to 0.1875 | 16/16 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9263 | 0.9272 | 0.0009 | -0.0001 to 0.002 | 16/16 | descriptive |
| Bearer changes | 2.875 | 3.0625 | 0.1875 | 0 to 0.375 | 16/16 | descriptive |
| Accepted player ability events | 43.125 | 41.875 | -1.25 | -3.4375 to 0.0625 | 16/16 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | 0.7916 | 0.6329 | -0.1587 | -0.4706 to 0 | 5/16 | insufficient |
| Snare luck percentile | 0.6 | 0.6 | 0 | 0 to 0 | 1/16 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | 0.7597 | 0.6274 | -0.1323 | -0.3922 to 0 | 6/16 | insufficient |

Table reach (raw, display only — not the judged metric): invitations observed 15/16 before → 15/16 after; sittings (ruling 665) 13/16 → 13/16. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
