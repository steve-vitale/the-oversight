# No children (2026-11-20)

Steve: "What? There aren't supposed to be kids. SMH newborns? You really go off the rails"

## What was wrong

- `game.js` `genVillageRoster` (from 2026-10-07) made about 30% of every neighbour's people children.
- The lead's "villages have children" growth tick (2026-11-18/19) added people as births.
- On 2026-11-20 the lead also gave those births named newborn roster entries.

## What changed

- `genVillageRoster`: every neighbour is an adult (18-57).
- `villageGrowthTick`: a village below its first-seen size takes in one named adult wanderer ("🏕 X, a wanderer, settled at ..."). The newborn code is removed.
- `migration.json` `_growth` text, `STEVE-ANSWERS.md` and `OPEN-QUESTIONS.md` (Q22 corrected, Q23 new) are updated.
- Unchanged, and open as Q23: rare births at village day 270+ and the naming rite. Neither fires in a 150-day run.

**Tests:** `test-roads.js` has 64 passing. They include "a newcomer is a named adult, never a child" and "a neighbour's people are all grown". The second fails if the generator makes a single child.

## Measurement (64 matched seeds 190423-190486, same observer; baseline `evidence/2026-11-20/coalition/scorecard-all-64`)

| bot | wins | Finale kills | Herald kills | villages lost |
|---|---|---|---|---|
| reference | 37 → 37 | 3 → 4 | 29 → 47 | 0 → 2 |
| reference-chaos | 37 → 39 | 0 → 2 | 43 → 47 | 0 → 4 |
| reference-dark | 35 → 28 | 5 → 4 | 35 → 44 | 2 → 4 |

- All three bots stay inside the 35-60% win band.
- The chaos bot kills the Finale for the first time.
- **Every new loss is "scattered"** (Haven's famine). This is the side effect: neighbours now have adults to send, so titan musters are real armies. In one traced run (`famine-diag.js`, seed 190464, reference bot, not the varied landing), the Finale muster stood at 12 allies plus 8 of Haven's for 25+ days without marching. At 1,000 kcal per blade per day, the pantry kept hitting near-empty.
  - The bot's marches mostly fail to reach the titan's tile, and it never stands a muster down.
  - The fix is a bot change or a design question (should upkeep run only while marching?). Raised with Steve and not changed.
- The dark bot's wins fell 35 → 28. Not investigated beyond the losses above.

**Quarantined:** `scripts/proof-drifter-20261010.js`, a seeded-fixture drift; the reason is in `green-list-quarantine.txt`.
