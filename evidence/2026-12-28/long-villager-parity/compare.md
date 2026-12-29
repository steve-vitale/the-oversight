# Balanced campaign comparison

**Decision: review_required**


## playloop

64 paired cases; confirmation-sized; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.8594 | 0.8281 | -0.0313 | -0.1406 to 0.0781 | 64/64 | change_watch |
| Table entry rate | 0.9375 | 0.875 | -0.0625 | -0.1563 to 0.0313 | 64/64 | regression_watch |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.9375 | 0.875 | -0.0625 | -0.1563 to 0.0313 | 64/64 | regression_watch |
| National scale access | 0.875 | 0.6719 | -0.2031 | -0.3438 to -0.0625 | 64/64 | regression_signal |
| First bearer survives through day 30 | 0.9206 | 0.9048 | -0.0159 | -0.0476 to 0 | 63/64 | no_material_signal |
| First bearer survives through day 60 | 0.8889 | 0.9048 | 0.0159 | -0.0317 to 0.0794 | 63/64 | no_material_signal |
| Player deaths per run (player-flagged character only) | 0.1719 | 0.2031 | 0.0313 | -0.0781 to 0.1406 | 64/64 | no_material_signal |
| Player deaths per 100 calendar days (player-flagged character only) | 0.1476 | 0.2063 | 0.0587 | -0.0767 to 0.2124 | 64/64 | no_material_signal |
| All recorded deaths, including monsters (legacy series) | 49.375 | 44.6094 | -4.7656 | -9.9219 to 0.9219 | 64/64 | descriptive |
| All recorded deaths per 100 days, including monsters (legacy series) | 45.8286 | 41.2397 | -4.5889 | -8.604 to -0.4889 | 64/64 | descriptive |
| People who died, Haven's and other villages' together (the death record does not say whose they were) | 0 | 0 | 0 | 0 to 0 | 1/64 | insufficient |
| People who died per 100 calendar days, Haven's and other villages' together | 0 | 0 | 0 | 0 to 0 | 1/64 | insufficient |
| Community loss (engine loss or sustained empty roster) | 0.0313 | 0.0625 | 0.0313 | 0 to 0.0781 | 64/64 | regression_watch |
| Mean sampled living NPCs | 18.1398 | 18.2024 | 0.0627 | -0.5839 to 0.7272 | 64/64 | no_material_signal |
| Sampled reserve below 500 kcal | 0.0002 | 0.0061 | 0.0059 | -0.0006 to 0.0182 | 64/64 | no_material_signal |
| Sampled hydration below 25% | 0.0416 | 0.039 | -0.0026 | -0.0211 to 0.0148 | 64/64 | no_material_signal |
| Sampled HP below 25 | 0.0001 | 0.0016 | 0.0014 | 0.0003 to 0.003 | 64/64 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.1302 | 0.1273 | -0.0028 | -0.0242 to 0.0195 | 64/64 | no_material_signal |
| Player named-class access | 1 | 1 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Eligible NPC named-class access | 0.5601 | 0.5894 | 0.0293 | -0.0006 to 0.0611 | 64/64 | no_material_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 0.9844 | 0.9688 | -0.0156 | -0.0469 to 0 | 64/64 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 64/64 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0 | 0 | 0 | 0 to 0 | 64/64 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9764 | 0.9767 | 0.0004 | -0.0007 to 0.0015 | 64/64 | descriptive |
| Bearer changes | 0.1719 | 0.1875 | 0.0156 | -0.0938 to 0.125 | 64/64 | descriptive |
| Accepted player ability events | 255.7188 | 222.6719 | -33.0469 | -74.4063 to 10.2188 | 64/64 | descriptive |
| Hunt luck percentile | 0.833 | 0.826 | -0.007 | -0.048 to 0.0298 | 61/64 | coverage_changed |
| Trap luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Snare luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/64 | not_observed |
| Fishing luck percentile | 0.3163 | 0.7031 | 0.3869 | 0 to 0.7738 | 2/64 | insufficient |
| Combined run luck percentile | 0.8307 | 0.8294 | -0.0013 | -0.0453 to 0.0383 | 61/64 | coverage_changed |

Table reach (raw, display only — not the judged metric): invitations observed 58/64 before → 54/64 after; sittings (ruling 665) 60/64 → 56/64. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
