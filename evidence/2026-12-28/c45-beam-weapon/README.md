# C45: a stranger's beam is a strong weapon (lane fights, 2026-12-28)

Steve (STEVE-ANSWERS, commit dc5f3199cb): "Why don't they just behave like strong weapons?"
The change is commit 92e546dac9. The beam is the Searcaster's strike (10-16 + 120) and goes through tbDamage, with worn avoidance, armor and the one fall. There is no floor and no beam-resist multiplier.

## 32-seed check: bearer deaths

- Seeds 27101-27132, playloop, 150 days, `balance-panel.js`.
- One collector: the candidate root's scripts.
- Before: tip b1eae5a61d (source digest 341ca6a1...).
- After: the same tip plus C45 (source digest 15ce8def...).
- The roots, panels and per-case output are outside the repo, in D:/owtmp/goal/fights-out/c45sim.
- The full comparison is cmp.json.gz. The decision is review_required, from the Table rows below.

| | tip | C45 |
|---|---|---|
| Bearer deaths (player-flagged) per run | 0.125 | 0.125 |
| Seeds where the bearer died (day) | 27122 (30), 27126 (8), 27129 (130), 27132 (16) | the same four, same days |
| First bearer alive at day 30 / 60 | 0.906 / 0.906 | 0.906 / 0.906 |
| Table win rate | 0.9375 | 0.9063 |
| Community loss | 0 | 0 |
| Sampled hungry NPCs | 0.119 | 0.126 |
| Sampled hydration below 25% | 0.016 | 0.028 |

- Bearer deaths did not move: the same four seeds die on the same days, and none of them is a beam death.
- The one win that moved is seed 27106.
  - On the tip it won the Table on day 94.
  - With C45 it was still going at the observation cap (day 245, village alive, no death of the bearer) and never entered the Table.
  - That run diverges early, with many more abilities, gifts and deaths of others, so it is not one beam.
  - This is a 32-seed screen, not a holdout. The win movement is flagged for review, not judged.
