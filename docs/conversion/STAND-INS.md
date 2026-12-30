# Stand-ins for a living world (census 2026-12-29)

Steve, 2026-12-29: "Rivals need to play the game like any other village. You keep describing cheap mechanics instead of a living world competing against you." and "Rivalry should be a product of fate for villages who happen to be near eachother with conflicting needs or personalities etc. not pre programmed conflict."

This list is a read-only census of the places where a timer, a fixed rate, a roll or scripted conflict stands in for something the game already simulates. Who decided each one is noted; "agent" means it is not Steve's. Each item is ported onto the real system in place, with its own proof, and is then struck through here.

## Rivals and villages (world lane)

| # | Where | Stand-in | Real system | Who |
|---|---|---|---|---|
| R1 | villageAgency _vaSimInner, catchUpSim, havensTry, stripUnapproached | A village only lives while Haven has met it ("generated"). Until then it loses a flat 120 kcal a head and is starved by a 10-day turf timer. When met, its missed days are replayed with dice. | The same daily life for every village from day 0 | agent |
| R2 | game.js simVillageDay | Foraging is 1500 + a roll; a hunger death is a 30% roll; learning is a 30% roll | Haven's meals, work outcomes and identification | agent |
| R3 | rivals.js rivalWork / rivalLadder, three looks | One deed a day from a temperament table earns its XP whether the work worked or not; a plant or animal is learned after three looks | Deed hooks crediting the village that acted | agent |
| R4 | migration.json _rivals ("parity is XP, not diet") | Rivals don't eat by Haven's rules or take game from the land | Haven's meal and hunting rules | lead, 2026-12-22 |
| R5 | rivals.js seat (seatDays 14) | A rival's Table seat is a timer | table.js terms read for any village (needs the bearer question) | agent |
| R6 | roads.js feudTick | Neighbours only fight when Haven sows a feud | Shared-ground strain, raidMind, villageRaidDrive between any two villages | agent |
| R7 | rivals.js tribute and yokes | Set by rank at fixed rates: 400 kcal a head every 7 days; 0.25 of stores | The demander's own hunger and the other's surplus (villageRaidDrive) | the capability is Steve's; the trigger and rates are agent |
| R8 | game.js maybeVillageRumor | First contact is a roll by distance, forced to 28% before day 15 | Visitors as real people with reasons | agent |
| R9 | game.js _raidCooldownYoung | 7 days of quiet after a raid on a young national | Raid drive from need and readiness | agent |
| R10 | C25 courtOpinion 29, C27 temper map | The line was moved to make courting fire; which way a refusal is read comes from a hand-made table | The ally's needs and the courting leader's temper | agent numbers on Steve's picks |

## Fights between villages (field lane)

| # | Where | Stand-in | Real system | Who |
|---|---|---|---|---|
| F1a | raidSources strikeMeet, hierarchy strike, roads plunder | Raids are settled by a headcount table; "wounded" is a 7-day flag with no HP | Landed 2026-12-29, node proof only (no strike, plunder, conquest or yoke week on any root of SIM-QUEUE lines 26, 42 or 48: open gap, evidence/2026-12-30/f2-faces): the real line fight (villageAgency _raidLineFight, fieldFight), village.health and mending, deaths at their fire, a repulsed strike takes nothing (scripts/test-strike-real-fight.js) | agent |
| F1b | hierarchy strike and yoke | Conquest pays a flat 7000/5000 kcal a week | Landed 2026-12-29, node proof only (no strike, plunder, conquest or yoke week on any root of SIM-QUEUE lines 26, 42 or 48: open gap, evidence/2026-12-30/f2-faces): what the village can spare past the nights a master leaves a hungry Haven (tributeWeek.hungryNights; raidSources yokeSpare); nothing to spare is owed nothing (scripts/test-yoke-spare.js) | agent |
| F3 | hierarchy linkTick, conquered links | The yoke is thrown off on a 5% roll; tribute is sabotaged on a 12% roll | Landed 2026-12-29, node proof only (no strike, plunder, conquest or yoke week on any root of SIM-QUEUE lines 26, 42 or 48: open gap, evidence/2026-12-30/f2-faces): they rise when they hate Haven and those who would stand outnumber Haven's strength (yokeRises); under duress with their food failing (famine, or stores lower than at last week's tribute) they hide what they could spare (yokeSpare) (scripts/test-yoke-spare.js) | agent |
| F1c | roads feudTick | Two villages' fight is a headcount | The two rosters' real fight (after the world lane's P2 gives their people HP and mending) | agent |
| F2 | comms.js aidAskVillage and switchboard | Whether an ally answers is trust + a roll; routing and admission are rolls | Landed 2026-12-29/30, holdouts run, not struck (the lead's call): line 26 refused 373 asks on a leader's goBold nerve line, now dropped; line 48 with a neighbour's faces as its people (aefe5dc95e): playloop wins 0.95 = 0.95, aid accepted 383 to 497, 0.94 per answered ask against 0.955 on 5a8b3cb553; skills-make-or-break misses on all three roots, pre-existing (evidence/2026-12-30/f2-faces): aidAnswerOf reads their famine and stores against the days their people are away, everyone who would stand less their leader (no cap; a small-sounding plea brings the champion alone), with no nerve line: who walks is who would stand; the System's shout reaches the nearer stranger; the holder routes by honesty and temper; admission by honesty and how much was edited (scripts/test-aid-answer.js) | agent |

## Lower

- comms SYSTEM_FAVOR_TERM 6: a day timer.
- Visitor rest and scam timers (7 days); the -40 opinion bar for hostile visitors never fires.
- C37: every combination family has strength 3 (agent).
- Kin walk speed: a constant of 70.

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
