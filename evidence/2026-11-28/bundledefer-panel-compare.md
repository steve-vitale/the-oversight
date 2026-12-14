# Balanced campaign comparison

**Decision: review_required**


## competent-sit-nobundle

8 paired cases; screen only; review_required.

| Metric | Before | After | Paired delta | 95% exploratory interval | Pairs | Status |
| --- | ---: | ---: | ---: | --- | ---: | --- |
| Table win rate | 0.375 | 1 | 0.625 | 0.25 to 0.875 | 8/8 | change_signal |
| Table entry rate | 0.375 | 1 | 0.625 | 0.25 to 1 | 8/8 | no_material_signal |
| Table sitting rate (seat taken, whether or not a waiting invitation was observed) | 0.375 | 1 | 0.625 | 0.25 to 1 | 8/8 | no_material_signal |
| National scale access | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| First bearer survives through day 30 | 0.75 | 1 | 0.25 | 0 to 0.625 | 8/8 | no_material_signal |
| First bearer survives through day 60 | 0.5 | 0.25 | -0.25 | -0.625 to 0.25 | 8/8 | regression_watch |
| Player deaths per run (player-flagged character only) | 2 | 2.625 | 0.625 | 0 to 1.125 | 8/8 | regression_watch |
| Player deaths per 100 calendar days (player-flagged character only) | 1.4081 | 2.8706 | 1.4625 | 0.738 to 2.0336 | 8/8 | regression_signal |
| Village deaths per run | 42.625 | 73.75 | 31.125 | 16.125 to 47.25 | 8/8 | regression_signal |
| Village deaths per 100 calendar days | 29.5034 | 80.5792 | 51.0758 | 34.8483 to 70.1363 | 8/8 | regression_signal |
| Community loss (engine loss or sustained empty roster) | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Mean sampled living NPCs | 9.2184 | 8.8479 | -0.3705 | -0.8975 to 0.279 | 8/8 | regression_watch |
| Sampled reserve below 500 kcal | 0.0008 | 0.0108 | 0.01 | -0.0008 to 0.0268 | 8/8 | no_material_signal |
| Sampled hydration below 25% | 0.0025 | 0.0156 | 0.0131 | 0.0038 to 0.0224 | 8/8 | no_material_signal |
| Sampled HP below 25 | 0.0117 | 0.0082 | -0.0034 | -0.0087 to 0.002 | 8/8 | no_material_signal |
| Sampled hungry NPCs (hunger at least 80) | 0.0061 | 0.0078 | 0.0017 | -0.002 to 0.0059 | 8/8 | no_material_signal |
| Player named-class access | 0.75 | 1 | 0.25 | 0 to 0.625 | 8/8 | no_material_signal |
| Eligible NPC named-class access | 0.3382 | 0.2541 | -0.0841 | -0.1709 to -0.0062 | 8/8 | regression_signal |
| Earned player tier-3+ weapon/armor access | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ contest/show weapon/armor | 1 | 1 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ craft/trade weapon/armor | 0 | 0 | 0 | 0 to 0 | 8/8 | no_material_signal |
| Player tier-3+ corpse weapon/armor | 0.625 | 0.625 | 0 | -0.375 to 0.375 | 8/8 | descriptive |
| Primary nourishment / physical food consumed on instrumented routes | 0.9093 | 0.9274 | 0.0181 | 0.0088 to 0.0264 | 8/8 | descriptive |
| Bearer changes | 2 | 2.625 | 0.625 | 0 to 1.25 | 8/8 | descriptive |
| Accepted player ability events | 53.25 | 42 | -11.25 | -49.25 to 23 | 8/8 | descriptive |
| Hunt luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Trap luck percentile | 0.9492 | 0.9288 | -0.0204 | -0.1549 to 0.0908 | 4/8 | insufficient |
| Snare luck percentile | 0.648 | 0.84 | 0.192 | 0.192 to 0.192 | 1/8 | insufficient |
| Pit luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Fishing luck percentile | unknown | unknown | unknown | unknown to unknown | 0/8 | not_observed |
| Combined run luck percentile | 0.8904 | 0.9143 | 0.0238 | -0.1091 to 0.1399 | 5/8 | insufficient |

Table reach (raw, display only — not the judged metric): invitations observed 3/8 before → 8/8 after; sittings (ruling 665) 3/8 → 8/8. The raw row.table flag is the invitation, not the sitting — a village can reach the table and never sit.

No weighted score. Exploratory paired intervals are not adjusted for multiple metrics. No material signal is not proof of equivalence; review tradeoffs and holdout evidence. Win-rate movement prompts investigation in either direction, never an automatic regression or improvement judgment. METHOD: column compare, not comparePanels — comparePanels refuses cross-policy panels (Unmatched policies/cases; see sitpolicy-panel.json, decision invalid) because it is built for source levers. This pairs the two single-policy panels by seed (before = competent-sit column, after = competent-sit-nobundle column) and runs the scorecard's own compareMetric over the same 23-metric contract; both panels share schemaVersion, observerDigest, contractDigest, seeds and days, and both pass neutrality with zero warnings. The pre-registered threshold (§14) remains the judge.
