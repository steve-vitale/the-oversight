# Stand-ins for a living world (census 2026-12-29)

Steve, 2026-12-29: "Rivals need to play the game like any other village. You keep describing cheap mechanics instead of a living world competing against you." and "Rivalry should be a product of fate for villages who happen to be near eachother with conflicting needs or personalities etc. not pre programmed conflict."

This list is a read-only census of the places where a timer, a fixed rate, a roll or scripted conflict stands in for something the game already simulates. Who decided each one is noted; "agent" means it is not Steve's. Each item is ported onto the real system in place, with its own proof, and is then struck through here.

## Rivals and villages (world lane)

| # | Where | Stand-in | Real system | Who |
|---|---|---|---|---|
| ~~R1~~ | ~~villageAgency _vaSimInner, catchUpSim, havensTry, stripUnapproached~~ | ~~A village only lives while Haven has met it ("generated"). Until then it loses a flat 120 kcal a head and is starved by a 10-day turf timer. When met, its missed days are replayed with dice.~~ | ~~The same daily life for every village from day 0~~ | ~~agent~~ Landed 2026-12-29 (C50, 25c44173f8); holdout and goals-eval: evidence/2026-12-29/villages-live. |
| R2 | game.js simVillageDay | Foraging is 1500 + a roll; ~~a hunger death is a 30% roll~~ (P2 part 1, landed; holdout: evidence/2026-12-29/foreign-hp: foreign people have real HP, Haven's famine -4 and mending +3, hurt through hurtVillager); ~~learning is a 30% roll; old age is a 0.5% roll past 75~~ and ~~the 4-day food cap a head~~ (P2 part 2, landed; holdout: evidence/2026-12-29/foreign-stores: they learn only by their work, as Haven's people do; nobody dies of their years in a run, as at Haven; their stores hold what Haven's start at, food.js pantryCapKcal). ~~foraging (and the hands-out roll behind their takes)~~ (P2 foraging, landed; holdout: evidence/2026-12-29/foreign-forage: each grown person weighs food work by Haven's foodWorkPick against their fire's own need, and those who go bring home a food trip's pay, foodTripCatch, on their ground, rivalStrip, one take a trip; no roll, no ranged 60%). ~~A linked village's light week (the same roll, ranged 60% and 4-day cap again, its watermark jumped 7 ahead)~~ (P2 linked week, landed, proof pending: game.js _linkedVillageWeek lives the village to the last night by the same daily rule, _villageLiveTo, before its tribute is asked). ~~food work has no competing objectives~~ (water: (c) step 1, landed, proof pending: each grown person weighs a water run, havenWork.js waterRunWeight lifted unchanged from objPick, against the food trip, one pick by Haven's top 3, villager-brain.js vbrainTop3Draw, on their village's own stream; a run goes to the nearest water within the wild ring, a part a ring out and home, waterCarryL a load; they drink and go thirsty by Haven's rule, drinkRation, drinkCup, thirstBodyDay, -5 a dry day, no floor). ~~wood~~ ((c) step 1b, landed, proof pending: their hearth burns by havenWork.js hearthBurnFor, the wood owed is woodJobsFor, fit hands cut first, at most maxShare, by havenCutLogs with their own edge, never Haven's stash; a cold hearth on a freezing night hurts each by hearthColdNight, 1 HP floor, Haven's own rule). ~~chores do not compete for their hands~~ ((c) step 3, landed, proof pending: their tools wear by havenWork.js upkeepWearDay, Haven's heads above the upkeep base, and the day's upkeep is havenUpkeepDay's own job list, upkeepJobsFor: the wood, a day's mending once a day's worth has worn, and, unless their store is low by Haven's hunger ladder, foodStore.js fireHungerLevel, the next water carrier they are big enough for and the cistern while a full one holds under targetDays; worked by fit hands, at most maxShare, on their own books by upkeepBookJob). Still open: their worn tools do not slow them (Haven's toolsFactor reads only Haven's wear, and only on the flat day); they cut no wood for boiling, as they do not boil; the weights are the core weights only (Haven's scorer adds beliefs, goals and pursuits); ~~their hunting is not yet food~~ ((c) step 2, landed, proof pending: the trip goes in the role foodWorkPick weighed, gather or hunt, and a hunt takes the game on their ground by foodTripCatch and takeGameNear, its trails kept at their own fire, foodStore.js hunterHome); they do not fish yet (foodWorkPick's village branch); their creek water is not boiled and dirty water does not sicken them; a lean season they were not told of is not put by for; foreign people live a day at a time with no place on the board, where Haven's people walk it part by part (an accepted step for now, not the end state: the lead 2026-12-29) | Haven's meals, work outcomes and identification | agent The never-below-six floor is kept for now (hunger stops at 1 health at six or fewer): an agent number to revisit with the rest of R2. A foreign pantry is a number that does not rot, where Haven's does: the cap is Haven's starting cap, not its rot. |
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
