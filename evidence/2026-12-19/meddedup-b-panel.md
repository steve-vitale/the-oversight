# Balanced campaign comparison

**Decision: review_required**


Declared intervention flags exempted from the flags match: MEDSUPPLY, MEDDEPART, CABINETPOOL, MEDADMIN (before {"MEDSUPPLY":"1","MEDDEPART":"1","CABINETPOOL":"1","MEDADMIN":null}; after {"MEDSUPPLY":"1","MEDDEPART":"1","CABINETPOOL":"1","MEDADMIN":"1"}).

## meddedup-b

16 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.8125 | 0.875 | 0.0625 | 0 to 0.1875 | 16/16 | change_watch |
| Table entry rate | 0.8125 | 0.875 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.8125 | 0.875 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| National scale access | 0.875 | 0.9375 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| First bearer survives through day 30 | 1 | 1 | 0 | 0 to 0 | 16/16 | no_material_signal |
| First bearer survives through day 60 | 0.9375 | 1 | 0.0625 | 0 to 0.1875 | 16/16 | no_material_signal |
| Player deaths per run (player-flagged character only) | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Player deaths per 100 calendar days (player-flagged character only) | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Village deaths per run | 86 | 85.6875 | -0.3125 | -3.8125 to 3.6875 | 16/16 | no_material_signal |
| Village deaths per 100 calendar days | 93.8977 | 90.9563 | -2.9415 | -8.6832 to 1.2275 | 16/16 | no_material_signal |
| Community loss (engine loss or sustained empty roster) | 0.1875 | 0.125 | -0.0625 | -0.1875 to 0 | 16/16 | no_material_signal |
| Mean sampled living NPCs | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Sampled reserve below 500 kcal | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Sampled hydration below 25% | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Sampled HP below 25 | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Sampled hungry NPCs (hunger at least 80) | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Player named-class access | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Eligible NPC named-class access | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Earned player tier-3+ weapon/armor access | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Player tier-3+ contest/show weapon/armor | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Player tier-3+ craft/trade weapon/armor | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Player tier-3+ corpse weapon/armor | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Primary nourishment / physical food consumed on instrumented routes | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Bearer changes | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Accepted player ability events | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Trap luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Snare luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |
| Combined run luck percentile | unknown | unknown | unknown | unknown to unknown | 0/16 | not_observed |

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment.
