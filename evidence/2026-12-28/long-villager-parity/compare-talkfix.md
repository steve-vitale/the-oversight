# Balanced campaign comparison

**Decision: review_required**


## playloop

64 paired cases; confirmation-sized; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.8594 | 0.8281 | -0.0313 | -0.1563 to 0.0781 | 64/64 | change_watch |
| Table entry rate | 0.9375 | 0.875 | -0.0625 | -0.1563 to 0.0313 | 64/64 | regression_watch |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.9375 | 0.875 | -0.0625 | -0.1563 to 0.0313 | 64/64 | regression_watch |
| National scale access | 0.875 | 0.8281 | -0.0469 | -0.1719 to 0.0625 | 64/64 | regression_watch |
| First bearer survives through day 30 | 0.9206 | 0.9048 | -0.0159 | -0.0476 to 0 | 63/64 | no_material_signal |
| First bearer survives through day 60 | 0.8889 | 0.9048 | 0.0159 | -0.0317 to 0.0794 | 63/64 | no_material_signal |
| Player deaths per run (player-flagged character only) | 0.1719 | 0.1563 | -0.0156 | -0.125 to 0.0781 | 64/64 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 0.1476 | 0.1376 | -0.01 | -0.1004 to 0.0792 | 64/64 | no_material_signal |
| All recorded deaths, including monsters (legacy series) | 49.375 | 55.9219 | 6.5469 | -2.5313 to 16.2344 | 64/64 | descriptive |
| All recorded deaths per 100 days, including monsters (legacy series) | 45.8286 | 49.5602 | 3.7316 | -3.0926 to 10.3533 | 64/64 | descriptive |
| People who died, Haven's and other villages' together (the death record does not say whose they were) | 0.5 | 1 | 0.5 | 0 to 1 | 2/64 | insufficient |
| People who died per 100 calendar days, Haven's and other villages' together | 0.5435 | 1.0638 | 0.5204 | 0 to 1.0407 | 2/64 | insufficient |
| Community loss (engine loss or sustained empty roster) | 0.0313 | 0.0156 | -0.0156 | -0.0469 to 0 | 64/64 | no_material_signal |
| Mean sampled living NPCs | 18.1398 | 18.8148 | 0.675 | -0.3819 to 1.6757 | 64/64 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0002 | 0.0007 | 0.0005 | -0.0003 to 0.0014 | 64/64 | no_material_signal |
| Sampled hydration below 25% | 0.0416 | 0.0271 | -0.0145 | -0.0365 to 0.0037 | 64/64 | no_material_signal |
| Sampled HP below 25 | 0.0001 | 0.0004 | 0.0003 | -0.0003 to 0.0011 | 64/64 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.1302 | 0.1229 | -0.0073 | -0.0261 to 0.0132 | 64/64 | no_material_signal |
| Player named-class access | 1 | 1 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Eligible NPC named-class access | 0.5601 | 0.5833 | 0.0232 | -0.0099 to 0.061 | 64/64 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 0.9844 | 0.9844 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0 | 0 | 0 | 0 to 0 | 64/64 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9764 | 0.977 | 0.0007 | -0.0008 to 0.0021 | 64/64 | descriptive |
| Bearer changes | 0.1719 | 0.1563 | -0.0156 | -0.125 to 0.0781 | 64/64 | descriptive |
| Accepted player ability events | 255.7188 | 233.3438 | -22.375 | -83.0156 to 34.8125 | 64/64 | descriptive |
| Hunt luck percentile | 0.8316 | 0.8386 | 0.0069 | -0.0337 to 0.0436 | 60/64 | coverage_changed |
| Trap luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Snare luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Fishing luck percentile | 0.4986 | 0.4293 | -0.0693 | -0.8291 to 0.6211 | 3/64 | insufficient |
| Combined run luck percentile | 0.8293 | 0.8391 | 0.0098 | -0.0308 to 0.048 | 60/64 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 58/64 before → 53/64 after; sittings (ruling 665) 60/64 → 56/64. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
