# Stand-ins for a living world (census 2026-12-29)

Steve, 2026-12-29: "Rivals need to play the game like any other village. You keep describing cheap mechanics instead of a living world competing against you." and "Rivalry should be a product of fate for villages who happen to be near eachother with conflicting needs or personalities etc. not pre programmed conflict."

This list is a read-only census of the places where a timer, a fixed rate, a roll or scripted conflict stands in for something the game already simulates. Who decided each one is noted; "agent" means it is not Steve's. Each item is ported onto the real system in place, with its own proof, and is then struck through here.

## Rivals and villages (world lane)

| # | Where | Stand-in | Real system | Who |
|---|---|---|---|---|
| ~~R1~~ | ~~villageAgency _vaSimInner, catchUpSim, havensTry, stripUnapproached~~ | ~~A village only lives while Haven has met it ("generated"). Until then it loses a flat 120 kcal a head and is starved by a 10-day turf timer. When met, its missed days are replayed with dice.~~ | ~~The same daily life for every village from day 0~~ | ~~agent~~ Landed 2026-12-29 (C50, 25c44173f8); holdout and goals-eval: evidence/2026-12-29/villages-live. |
| R2 | game.js simVillageDay | Foraging is 1500 + a roll; ~~a hunger death is a 30% roll~~ (P2 part 1, landed; holdout: evidence/2026-12-29/foreign-hp: foreign people have real HP, Haven's famine -4 and mending +3, hurt through hurtVillager); ~~learning is a 30% roll; old age is a 0.5% roll past 75~~ and ~~the 4-day food cap a head~~ (P2 part 2, landed; holdout: evidence/2026-12-29/foreign-stores: they learn only by their work, as Haven's people do; nobody dies of their years in a run, as at Haven; their stores hold what Haven's start at, food.js pantryCapKcal). ~~foraging (and the hands-out roll behind their takes)~~ (P2 foraging, landed; holdout: evidence/2026-12-29/foreign-forage: each grown person weighs food work by Haven's foodWorkPick against their fire's own need, and those who go bring home a food trip's pay, foodTripCatch, on their ground, rivalStrip, one take a trip; no roll, no ranged 60%). Still open: food work has no competing objectives yet (no water, wood or chores for their hands: next, port Haven's whole objective competition); their hunting and their water are not yet food; a lean season they were not told of is not put by for; foreign people live a day at a time with no place on the board, where Haven's people walk it part by part (an accepted step for now, not the end state: the lead 2026-12-29) | Haven's meals, work outcomes and identification | agent The never-below-six floor is kept for now (hunger stops at 1 health at six or fewer): an agent number to revisit with the rest of R2. A foreign pantry is a number that does not rot, where Haven's does: the cap is Haven's starting cap, not its rot. |
| R3 | rivals.js rivalWork / rivalLadder, three looks | One deed a day from a temperament table earns its XP whether the work worked or not; a plant or animal is learned after three looks | Deed hooks crediting the village that acted | agent |
| R4 | migration.json _rivals ("parity is XP, not diet") | Rivals don't eat by Haven's rules or take game from the land | Haven's meal and hunting rules | lead, 2026-12-22 |
| R5 | rivals.js seat (seatDays 14) | A rival's Table seat is a timer | table.js terms read for any village (needs the bearer question) | agent |
| ~~R6~~ | ~~roads.js feudTick~~ | ~~Neighbours only fight when Haven sows a feud~~ | ~~Shared-ground strain, raidMind, villageRaidDrive between any two villages~~ | ~~agent~~ Landed 2026-12-29 (f68756fb94, one drive between any two fires, raidSources.js villageDriveToward); holdout and goals-eval: evidence/2026-12-29/fires-between. |
| ~~R7~~ | ~~rivals.js tribute and yokes~~ | ~~Set by rank at fixed rates: 400 kcal a head every 7 days; 0.25 of stores~~ | ~~The demander's own hunger and the other's surplus (villageRaidDrive)~~ | ~~the capability is Steve's; the trigger and rates are agent~~ Landed 2026-12-29 (f68756fb94, one drive between any two fires, raidSources.js villageDriveToward); holdout and goals-eval: evidence/2026-12-29/fires-between. |
| R8 | game.js maybeVillageRumor | First contact is a roll by distance, forced to 28% before day 15 | Visitors as real people with reasons | agent |
| R9 | game.js _raidCooldownYoung | 7 days of quiet after a raid on a young national | Raid drive from need and readiness | agent |
| R10 | C25 courtOpinion 29, C27 temper map | The line was moved to make courting fire; which way a refusal is read comes from a hand-made table | The ally's needs and the courting leader's temper | agent numbers on Steve's picks Half landed 2026-12-29 (R6/R7; holdout and goals-eval: evidence/2026-12-29/fires-between): courtOpinion is gone, courting comes from the ally's need and the suitor's spare food; the refusal temper map (hungryRefusal) stands. |
| ~~R11~~ | ~~game.js catchUpSim / villageKnowsVillage~~ | ~~A village learns of Haven only when Haven's people visit; it learns of other villages by sight (working within 2 tiles, R6/R7)~~ | ~~The same rule for Haven: its people working within 2 tiles of Haven's fire, plus the existing ways~~ | ~~the lead 2026-12-29: general rule wins; after P2, own commit and holdout~~ Landed 2026-12-29 (0b5f8e7cfb: rivals.js rivalStrip records a village's sight of Haven when one of its takes lands within sightReach 2 of Haven's fire, the same rule as for any fire); holdout and goals-eval: evidence/2026-12-29/sight-of-haven. |

## Fights between villages (field lane)

| # | Where | Stand-in | Real system | Who |
|---|---|---|---|---|
| F1 | raidSources strikeMeet, hierarchy ~4458, roads feudTick | Raids are settled by a headcount table; "wounded" is a 7-day flag with no HP; conquest pays a flat 7000/5000 kcal a week | fieldFight, raidFight, village.health and mending | agent |
| F2 | comms.js aidAskVillage and switchboard | Whether an ally answers is trust + a roll; routing and admission are rolls | The ally's stores, fighters, temper and distance | agent |

## Lower

- comms SYSTEM_FAVOR_TERM 6: a day timer.
- Visitor rest and scam timers (7 days); the -40 opinion bar for hostile visitors never fires.
- C37: every combination family has strength 3 (agent).
- Kin walk speed: a constant of 70.
- Bot only (scripts/policies/table-judgment.js): the sit rule reads "people are dying fast" as LOSS_FAST 2 lost within LOSS_DAYS 7. Both are agent numbers that change how the bots measure, not the game. Its 2026-12-29 holdout was neutral (29/32 both arms). They are kept: the game shows no size fraction to read against, each loss is already priced into the door the seat read judges, and after the clock's first interval the clock pressure fires first (evidence/2026-12-29/knowing-seat-home).
- Bot gap (knowing evidence d05f69f526): no play-loop step walked home to take the seat. On seed 63132, on long's h4 game, the seat read "Return to Haven" from day 125 and was never taken. Now the play loop walks home when the sit rule, read as if in the hall, would sit (evidence/2026-12-29/knowing-seat-home). The gap was not seen on the lead game: 63132 sits on day 106, and no run on 64 holdout seeds x 2 policies was invited and failed to enter. No holdout was run for the step, since it never fired there.
- Bot gap (capable, scripts/policies): it chooses its Table door without weighing the late-war deeds it lacks. Seen on SIM-QUEUE line 34 (P2 foraging): capable wins 42 to 35, 17 seeds lost and 10 gained; p is about 0.25 by a sign test, so the drop may also be noise. Five reruns of lost seeds (64201 64207 64212 64218 64225) each failed the chosen door by 1 to 7 points, with veterans 0 and wave-4/5 deeds 0 to 4: evidence/2026-12-29/foreign-forage (README and summary.json.gz tableTrace). Not tuned (the lead 2026-12-29).

## Traced to Steve's own words (kept)

- The Reunion's ×0.85 from the third strike.
- A road set by the leader.
- The rival capabilities (tribute, yoke, court, seat).
- C28: the march goes home.
- The wave-3 stand-in, waves 1-2's form.
- Waves by date.
- The 60% cleaning base.

## Goals

The `rivals-matter`, `dark-side-tempts`, `pressure-rises` and `waves-on-calendar` bands are agent decisions (2026-12-24). They are read as information and are never tuned to. C48 was driven by `rivals-matter` and has been reverted (c3bb331fa5).
