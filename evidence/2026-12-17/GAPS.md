# Gap register (2026-12-17)

Every gap found today, its owner and its state. Steve: "Address all gaps. We want the player making decisions, not just grinding out resources constantly."

Sources:

- the sense review: `sense-review/README.md`, numbered S1-S22
- the broken builds: `broken-builds/README.md`, B1-B7 and Bd for the detector's small defects
- the fun laws: `fun-laws/README.md`, F
- the dice census: `dice-census/README.md`, D1-D11
- worker findings: W

States:

- **merged**: on garden-revamp-goals
- **working**: a worker is on it
- **queued**: assigned, to start after the worker's current item
- **re-read**: re-measure once the fixes it depends on are merged

| Gap | What | Owner | State |
|---|---|---|---|
| S1 | The muster never ends and nobody works during it | w12 | working |
| S2 | Raids with no warning from any distance; daily raid roll | w8 (raid redesign) | working |
| S3 | The stranger's beam kills from full HP | w7 | working (on branch) |
| S4 | The first winter is a wall; storage missing from the play loop | w9 | working (bins built; yields being made realistic) |
| S5 | Water hauling eats villagers' days | w11 | working |
| S6 | LEAVE ghosts | w10 | working |
| S7 | Monsters re-fight right after an escape | w7 | working (on branch) |
| S8 | Nightly applications; `_migFace` removes the wrong person | w8 | working |
| S9 | Grudge raids: Hold is free, Fight is a dice table | w8 | working |
| S10 | Lingering raiders' text lies about where they are | w8 / w12 | working |
| S11 | The Emergency hunt makes free food | w12 (cut it; a real hunt instead) | working |
| S12 | The Table is asked every evening | w12 (a standing Haven row) | working |
| S13 | villageLives is a dice brain | w10 | working |
| S14 | Hunting reads only repeat the screen (pressed about 3,000 times): **grind** | w10 | working |
| S15 | Stages bunch before the System arrives | w10 | working |
| S16 | Headliners pile up; the roaming cap is ignored | w7 | working (on branch) |
| S17 | Text that lies (hushwolf, storm kcal, titan raw ID) | w7 | working (on branch) |
| S18 | Upkeep is a silent food tax | w11 (upkeep as real work, shown) | working |
| S19 | Scatter carry is 1,200 kcal a head | w8 | working |
| S20 | Escorts are nearly free | w7 (party noise and trail) | working (on branch) |
| S21 | Villager food is not tied to work | w9 | working (built; yields 3-5x reality, being fixed) |
| S22 | Win rate | w5 | merged (measured: the strong bot is at or above the band) |
| B1 | The fish duty picks the species uniformly | w9 | working (fixed on branch) |
| B2 | The Emergency hunt | w12 | working (S11) |
| B3 | The Long Table: 37:1 ratio, and it feeds people who are away | w10 | queued |
| B4 | Gods by accident; a god drops its own kit | w10 (kit guard; report on the gate) | queued |
| B5 | Hoarder's Interest stacking; ten-day belly | w10 (check the costs) | queued |
| B6 | The Fear Loom stall | w7 | working (fixed on branch) |
| B7 | Fights don't need a fighter | w6 (the bot fights with its build) | queued |
| Bd | Detector small defects: kcal -17 after patch, health 102/100, belly over its cap | w14 | queued |
| F-dice | Dice decide 40% of Haven kept | w5 / w7 / w8 / w10 (D1-D10 conversions) | working |
| F-pacing | Runs bunch at day 125 | w6 (the bot's fixed Table sit) | queued |
| F-chores | 62% of actions are chores, under 1 decision a day, putaway 79%: **grind** | w13 (decisions, not grind) | working |
| F-choice | System-offer picks barely beat noise | w13 audit, w10 abilities | working |
| F-tension | Deaths without near misses | w7 | queued |
| F-comeback | Recovery from 78% of bad turns (free food engines) | w13 | re-read after S11/B1/B3 merge |
| F-famine | Hand to mouth once the pantry is empty | w9 | working |
| D1 | Sickness, poison and disease rolls | w5 | working |
| D2, D3, D10 | Who gets attacked, encounter coins, pure death rolls | w7 | queued |
| D4, D7, D9 | Gifts from nowhere, losses, learning by coin | w5 | working |
| D5, D6 | Other villages, arrivals | w8 | queued |
| D8 | Social coins (betrayal, votes, obedience) | w10 | queued |
| D11 | Tactical combat rolls (dodge, crit) | (later) | parked, lowest priority |
| W-lean | Winter was never lean | w9 | working (fixed on branch) |
| W-strangers | Strangers now no threat to anyone who leaves | w7 | working |
| W-gardens | gardens-worth-it slips because forage is unrealistic | w9 | working |
| W-bot | Bot defects: first strike, lurkers, fishing, gear, invites, pickChoice, eating at Haven, Table sit, uses its build | w6 | working |
| W-phone | Phone recipe stale at stage 13; phone-frame receipts | w11 | working |
| W-proofs | Stale balance, measurement and phone proofs | lead (after all merges) | queued |

## 2026-12-23: final round

The checks, fixes and what is still open are in `evidence/2026-12-23/final-round/README.md`. The status
column above was not re-read row by row for that round; a "working" or "queued" there may since be merged.
