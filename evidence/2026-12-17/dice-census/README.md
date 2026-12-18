# Dice census (w5, 2026-12-17, read-only)

Steve 2026-12-17 (STEVE-ANSWERS): "ou ssay dice driven wounds. ver few things in this should be 'dice3 driven".
Coordinator's ask: find every place a random draw decides an outcome rather than adding small variation inside a modelled cause; classify; rank by how often it fires and how much it decides; mark the items already being converted; report the list for routing. No game code was changed for this item.

## Method

- **Static scan** of `src/js` (scan.js): 1583 lines that draw (`Math.random`, module `R()`, `rng()`, `RR()`), shaped as threshold 641, scaled 370, pick 448, wrapper 5, other 83, cosmetic-looking 36.
- **Instrumented run** (census-run.js): `Math` gets a `random` setter-wrapped getter before the game loads, so modules that capture `Math.random` at load (`var R = Math.random`) are counted too. Each draw is attributed to the first `src/js` stack frame that is not a bare wrapper. Four runs on non-goal seeds, 120 loop days each: capable 71001 (to game day 87), capable 71002 (d121), playloop 71001 (d115), playloop 71002 (d81). That is 404 run-days, 377k-668k draws per run, 869 distinct sites fired.
- **Candidates**: 368 fired sites with threshold/other/pick shape and an outcome word nearby (cands.js), all read by hand with their context. The decisive ones are classified below; the rest are variation or cosmetic.
- **Classes**: **R** = a bare roll decides the outcome (no modelled cause behind the chance). **G** = a coin weighted by modelled state decides it (the cause is modelled, but whether it happens is still a roll). **V** = variation inside a modelled cause (fine). **C** = cosmetic: names, lines, flavour (fine).
- **Ranking**: `score = days the roll ran / 404 x consequence weight` (death 5; harm, loss 4; arrival, haul, combat 3; event, learning, social 2). This is exposure, not outcomes: a G roll at 0.1% runs every day but rarely comes up. Where the chance is a constant, the table also gives the expected yes count per 100 run-days (draws x p).
- **Limits**: tactical combat and private-rng paths fire rarely for the bots, so they are thin here; the static-only list below covers what did not fire. Not every one of the 1583 static lines was classified: the cosmetic picks (conversation, banter, synthPrototype secrets, names, languages) were skimmed, not listed.

## Routing summary (judgment, unowned first)

1. **Sickness by coin** (unowned). `villageSicknessTick` gives foragers tick fever at 3%/day (R, ~28 per 100 run-days), wound fever at 15% under 40 hp (G), gut rot at 10% on dirty water (G, static only). The player's own vectors (eat 20% `food.poison_chance`, `poisonRisk.p` in eatOne/eatStashOne/playerMealConsequences, `_corpseFirstTouch` diseaseP, `testCautiously`) are the same shape (G).
2. **Who gets jumped** (unowned). `villagerMonsterTick` (game.js:21705): when a monster stands on a node with residents, a 50% coin decides whether anyone is attacked and a uniform pick decides who (R, ~39 per 100 run-days); then `fieldFight` decides whether the fight happens by an evade coin (fieldFights.js:1112, G) and which body takes each blow by an ally-share coin (fieldFights.js:2188, G). Damage ranges and initiative noise inside the fight are variation. `expeditionLeg` (10% + 3.5%/distance per leg, G) and `expeditionMonster` (R) set the expedition version.
3. **Monster arrival at the player** (unowned). `checkEncounter` (game.js:26184): a monster appears at `effChance` per move (G, ran on 292 of 404 run-days); its ambush detection is a coin on detect + night + ambushAvoid (G).
4. **Gifts and hauls from nowhere** (unowned). storage.js:1346: a resident drops 1-3 materials into the cache at 6%/day (R, ~88 per 100 run-days; it is the main bark source per its own comment). Alien-player gifts `apCarePackage` 25%/day, `apPersonaPackage` 20%/day, `apDeadDrop` 50% (R, ~65 per 100 run-days together). `rollAlienLoot` at loot.chance (G), `safetyNetsDayTick` 35%, `aidKnownTick` 20%.
5. **Other villages' fates** (unowned). `foreignCrisisTick` 1.5%/day per village (R, ~19 per 100 run-days); leader death `deathP` from starving/tension/famine (villageAgency.js:270, G, runs daily but comes up rarely); `havensTry` a neighbour attacks a held place at C.havenTry/day (R).
6. **Arrivals** (w8 owns applications; the rest unowned). `considerStrangers` visitor at sp (G), hostile 3% (R), shady/desperate rolls (R); `hostileVisitorTick` 30%/day (R); `familyArrivalTick`, `collapseMergeTick`, `migrationDaily`, `foldOfferTick` at dailyChance (R, applications-adjacent, marked w8?); `followerCheck` 12% (R); `npcInviteDecision` accept = roll < chance 5-95 (G).
7. **Losses and theft** (raids w8; the rest unowned). `dailyCacheCheck` robbery (G); `_lootTaker` someone else takes a spot (G); `psychoViolenceTick` theft/attack (G); `commonsTick` 8% torch raid and `commonsRaid` 50% trampling (R, raid-adjacent, marked w8?).
8. **Social coin flips** (unowned except as noted). `betrayalSweep` runs on 30% of batch turns (R; party betrayal machinery, marked w7? as party-adjacent); `temptTick` 5%/day (R, ~20 per 100 run-days); `reevaluateBetrayal` 15% intent when the pantry is low (G); `considerBetrayalPlot` 40% (R); `leadershipFriction` 40% (G); election swing 8/22/32% by temperament (G); `checkObedience` 40% refusal under trust 40 (G); `tallyVotes` each voter attends at 88% (R: decides trials); `theftConfrontation` 35% lets it slide (R).
9. **Learning by coin** (unowned; villageLives' own learning is w10). `spreadPlantKnowledge` 50% then 30% (R, ~440 rolls per 100 run-days), `mentorTick` 70% plant / 25% ability (R), `villagerMealDay` 6%*skill (G), `firesideTeaching`, `identifyPlant` witnesses 50%, `villagerSeekKnowledge` 25%, `agencyTeachVillager` (G), `combineKnowledge`, `theorizeWith`, `resolveOneAssignment` 25%, `simVillageDay`/`villageLearn` for other villages.
10. **Bare death rolls, rare but pure** (unowned). `simNpcAmbush` (betrayal.js:1108): escaped 55 / hurt 25 / killed 20 by one roll, no fighter stats. `apPlaygroundKill`: victim is a uniform pick. Static only: `ambushExchange` (betrayal.js:982-1072), `roads.feudTick` weekly raid chance then 50% a death, `baitTitan` lurer death chance, `_vaFamineAct` raid-or-beg coin, `hierarchy.answerRaid`, `apPlaygroundDuel` loser 50/50, party-formal death release 50%.
11. **Played tactical combat** (lowest priority; the player plays these). The base hit is deterministic; rolls come from conditions: `tbDamage` dodge chance, crit chance, haymaker whiff (accPenalty), war-cry fail, blind 50% miss, monster flee 70%, justice `tbPlayerTalk` persuasion rolls (static). Steve: "contests are to be played, not as RNG."

Already being converted (marked in the lane column): villageLives (w10); havenRaidTick, awayRaidTick, considerApplications, genApplicant (w8); apMaybeBeamAttack (w7); aidSendRunner (w12); villager production: npcNodeTravel forage yield, npcTakeAction stocking, ammo/weapon/armor craft success, pocket ammo, haven snares (w9; the snare roll is marked w9? because it may be fieldStores rather than production).

## Ranked list (fired sites, classes R and G)

| # | site | class | decides | lane | days run (of 404) | draws | yes per 100 run-days | what |
|---|---|---|---|---|---|---|---|---|
| 1 | villageAgency.js:270 | G | death |  | 343 | 1368 |  | other village leader dies: deathP from starving/tension/famine, then succession |
| 2 | game.js:30598 | R | death | w10 | 337 | 543 |  | villageLives: daily roll picks what happens to a resident (incl. wounds/deaths) |
| 3 | game.js:35173 | R | harm |  | 333 | 3749 | 27.8 | villageSicknessTick: foragers get tick fever 3%/day |
| 4 | fieldStores.js:212 | G | haul | w9? | 335 | 1393 |  | havenSnareDaily: snare catches at p (shy/wildlife) |
| 5 | storage.js:1346 | R | haul |  | 324 | 5916 | 87.9 | daily 6% a resident leaves 1-3 materials in the cache (bark/hide source) |
| 6 | alienPlayers.js:1668 | R | haul |  | 319 | 366 | 22.6 | apCarePackage 25%/day |
| 7 | alienPlayers.js:1677 | R | haul |  | 319 | 366 | 18.1 | apPersonaPackage 20%/day |
| 8 | villagePressure.js:111 | G | loss | w8 | 238 | 266 |  | awayRaidTick: party away raided at chance |
| 9 | membership.js:1376 | R | arrive | w8? | 292 | 2657 |  | familyArrivalTick: kin arrive at dailyChance (applications-adjacent) |
| 10 | game.js:26184 | G | combat |  | 292 | 912 |  | checkEncounter: a monster appears at the player at effChance per move |
| 11 | heldPlaces.js:640 | R | combat |  | 271 | 344 |  | havensTry: nearby village tries a held place at C.havenTry/day |
| 12 | betrayal.js:3647 | G | arrive |  | 246 | 255 |  | considerStrangers: a visitor arrives at sp |
| 13 | game.js:18101 | G | haul | w9 | 234 | 479 |  | npcNodeTravel forage yield roll |
| 14 | party.js:1218 | R | social | w7? | 347 | 6463 | 479.9 | betrayalSweep runs on 30% of batch turns |
| 15 | corruption.js:449 | R | social |  | 343 | 1612 | 20.0 | temptTick: 5%/day a corrupt resident tempts the player |
| 16 | comms.js:882 | R | event |  | 340 | 5065 | 18.8 | foreignCrisisTick: 1.5%/day a monster crisis lands on another village |
| 17 | havenGrowth.js:682 | G | loss | w8 | 166 | 193 |  | havenRaidTick: raid at _raidChance |
| 18 | lootClaims.js:67 | G | loss |  | 158 | 1065 |  | _lootTaker: someone else takes the spot at rate*(1-d/8) |
| 19 | storage.js:883 | G | loss |  | 135 | 412 |  | dailyCacheCheck: cache robbed at cacheTheftChance |
| 20 | alienPlayers.js:1520 | R | haul |  | 180 | 194 | 24.0 | apDeadDrop 50% careful |
| 21 | betrayal.js:3674 | R | harm |  | 125 | 126 | 0.9 | considerStrangers: visitor is hostile 3% (then threatens/attacks) |
| 22 | game.js:33506 | R | learn |  | 247 | 798 | 138.3 | mentorTick: 70% learns a plant |
| 23 | membership.js:367 | G | arrive | w8 | 160 | 218 |  | considerApplications |
| 24 | contests.js:504 | G | event |  | 238 | 272 |  | contest summons fires at chance |
| 25 | pods.js:152 | R | event |  | 236 | 274 | 2.4 | podIntrusionTick: 1/28 per day an intrusion |
| 26 | game.js:19273 | R | learn |  | 214 | 3543 | 438.5 | spreadPlantKnowledge 50% then 30% |
| 27 | game.js:33606 | G | learn |  | 212 | 1177 |  | villagerMealDay: 6%*skill learn a plant |
| 28 | betrayal.js:486 | G | arrive |  | 139 | 634 |  | npcInviteDecision: accept = roll < chance(5..95) |
| 29 | game.js:21705 | R | harm |  | 101 | 316 | 39.1 | villagerMonsterTick: 50% a monster on a node jumps a random resident (then a field fight) |
| 30 | villager-build.js:2316 | G | haul | w9 | 130 | 211 |  | villagerAmmoCraftDay success 35%/85% |
| 31 | game.js:48945 | G | haul |  | 126 | 299 |  | rollAlienLoot at loot.chance |
| 32 | game.js:33527 | R | learn |  | 187 | 317 | 19.6 | mentorTick: 25% teaches an ability |
| 33 | fieldFights.js:2188 | G | harm |  | 91 | 387 |  | fieldFight: blow lands on ally vs villager by _allyShare roll |
| 34 | membership.js:420 | R | arrive | w8 | 119 | 157 |  | genApplicant: background pick 70% |
| 35 | membership.js:433 | R | arrive | w8 | 119 | 157 |  | genApplicant: reputation bad/good/unknown roll |
| 36 | game.js:35597 | G | social |  | 176 | 3852 |  | endDay: election proposals swing 8/22/32% by temperament |
| 37 | game.js:23780 | R | loss | w8? | 81 | 120 | 2.4 | commonsTick: 8% torches raid on the commons when tension>=70 |
| 38 | villager-agency.js:775 | G | harm |  | 81 | 815 |  | expeditionLeg: monster encounter per leg 10%+3.5%/dist |
| 39 | game.js:35166 | G | harm |  | 76 | 189 |  | villageSicknessTick: wound fever 15% (7.5% with hygiene) when hp<40 |
| 40 | game.js:19497 | G | social |  | 148 | 587 |  | leadershipFriction 40% heat by temperament |
| 41 | alienPlayers.js:2212 | R | event |  | 138 | 150 |  | apContactWarning 40% |
| 42 | villager-agency.js:982 | R | harm |  | 66 | 209 |  | expeditionMonster quarry roll |
| 43 | fieldFights.js:1112 | G | harm | w12? | 65 | 201 |  | fieldFight evade: the fight happens or not by a stat-weighted coin |
| 44 | game.js:51768 | R | learn |  | 127 | 214 |  | identifyPlant: a witness learns 50% |
| 45 | betrayal.js:3669 | R | social |  | 125 | 126 |  | considerStrangers: visitor shady/desperate/entrepreneurial rolls |
| 46 | game.js:33819 | R | harm |  | 62 | 238 | 17.7 | villagerMealDay: 30% starvation hurt 8 when player at haven |
| 47 | game.js:20220 | R | learn |  | 112 | 134 |  | firesideTeaching: asker 50% |
| 48 | game.js:35557 | R | social |  | 102 | 174 |  | endDay: 15% the missing are named |
| 49 | fieldFights.js:1291 | G | combat |  | 61 | 325 |  | fieldFight ranged volley hit _hitP |
| 50 | safetynets.js:1318 | R | haul |  | 59 | 64 |  | safetyNetsDayTick: rich 35% |
| 51 | game.js:26169 | G | combat |  | 57 | 178 |  | checkEncounter: ambush detected/avoided by detect+night+ambushAvoid roll |
| 52 | game.js:11043 | R | learn |  | 80 | 435 |  | simVillageDay: other village learns 30%/day |
| 53 | corruption.js:608 | G | loss |  | 38 | 219 |  | psychoViolenceTick: theft at theftChance from corruption |
| 54 | party.js:487 | G | social |  | 74 | 1406 |  | reevaluateBetrayal: 15% betrayal intent when pantry low |
| 55 | game.js:30730 | R | learn | w10 | 68 | 76 |  | villageLives: discovers a plant 30% |
| 56 | villager-agency.js:1475 | R | learn |  | 67 | 196 |  | expeditionSign: what they find |
| 57 | alienPlayers.js:350 | R | combat |  | 39 | 59 |  | apRollEncounter: which alien-player encounter |
| 58 | villager-build.js:635 | R | learn |  | 58 | 104 |  | villagerSeekKnowledge 25% |
| 59 | villager-agency.js:1502 | R | arrive |  | 38 | 57 |  | expeditionStranger 25% |
| 60 | encounters.js:1793 | R | combat |  | 36 | 390 |  | nearestGraze 30% |
| 61 | game.js:11309 | R | learn |  | 51 | 119 |  | villageLearn 40% |
| 62 | betrayal.js:665 | G | arrive |  | 33 | 35 |  | resolveInvite roll |
| 63 | betrayal.js:4595 | R | social |  | 49 | 61 |  | betrayalDaily: conflict tension +2 10% |
| 64 | corpses.js:448 | G | harm |  | 23 | 30 |  | _corpseFirstTouch disease at diseaseP |
| 65 | membership.js:1482 | R | arrive | w8? | 29 | 45 |  | collapseMergeTick: dailyChance merge |
| 66 | villager-agency.js:2380 | G | learn |  | 42 | 59 |  | agencyTeachVillager success by breadth |
| 67 | titans.js:332 | G | event |  | 42 | 49 |  | titanMaybeOmen at p |
| 68 | game.js:23012 | R | haul | w9 | 27 | 47 |  | npcTakeAction: 40% stocks 80-200 kcal |
| 69 | game.js:34938 | G | harm |  | 18 | 90 |  | villagerFoodPoisoning: raw food p*gutResist |
| 70 | titans.js:474 | R | event |  | 36 | 36 |  | titanEscalate 45% |
| 71 | game.js:29803 | G | event |  | 33 | 33 |  | offerSystemQuest at chance |
| 72 | game.js:35725 | R | learn |  | 33 | 33 |  | endDay ant 30% |
| 73 | game.js:30659 | R | learn | w10 | 32 | 35 |  | villageLives: resident learns a plant 35% |
| 74 | corruption.js:401 | R | harm |  | 16 | 17 |  | npcCannibalTick: 12%/day when starving |
| 75 | feastBuff.js:695 | G | harm |  | 16 | 16 |  | drawFeastScavenger at chance |
| 76 | villager-build.js:2159 | G | haul | w9 | 21 | 24 |  | villagerWeaponCraftDay success 35%/85% |
| 77 | villager-build.js:1855 | G | haul | w9 | 21 | 24 |  | villagerArmorCraftDay success 35%/85% |
| 78 | game.js:6612 | G | social |  | 31 | 85 |  | checkObedience: 40% refuse when trust<40 |
| 79 | game.js:7135 | R | learn |  | 28 | 91 |  | resolveOneAssignment 25% learns a plant |
| 80 | game.js:2271 | G | social |  | 28 | 34 |  | socialSimmer: conflict incident 10% at tension>40 |
| 81 | contests.js:216 | R | combat |  | 17 | 24 |  | extreme contest gets an apex opponent at apexChance |
| 82 | game.js:23833 | R | loss | w8? | 12 | 12 |  | commonsRaid: plots trampled 50% |
| 83 | food.js:1859 | G | harm |  | 12 | 36 |  | testCautiously risk rolls |
| 84 | alienPlayers.js:2344 | R | event |  | 22 | 34 |  | apPlaygroundTick 60% act |
| 85 | betrayal.js:822 | R | social |  | 22 | 26 |  | considerBetrayalPlot 40% |
| 86 | party.js:526 | R | social |  | 20 | 117 |  | betrayalCueCheck 18% |
| 87 | betrayal.js:1108 | R | death |  | 8 | 8 | 0.4 | simNpcAmbush: escaped 55 / hurt 25 / killed 20 — bare roll |
| 88 | safetynets.js:1198 | R | haul |  | 13 | 13 |  | aidKnownTick 20% |
| 89 | contests.js:518 | R | event |  | 19 | 19 |  | ratings-dip summons 20% |
| 90 | alienPlayers.js:3307 | G | harm | w7 | 8 | 9 |  | apMaybeBeamAttack at chance |
| 91 | alienPlayers.js:2173 | R | social |  | 16 | 21 |  | apContactedVillager 30% |
| 92 | game.js:22789 | G | harm |  | 8 | 8 |  | sleep: nightmare halves healing at trauma/100 |
| 93 | game.js:41481 | G | combat |  | 10 | 23 |  | tbDamage dodge chance (played combat) |
| 94 | comms.js:894 | R | event |  | 14 | 76 |  | collectSystemFavor 4%/day |
| 95 | game.js:8299 | G | haul | w9 | 9 | 11 |  | villagerPocketAmmo success |
| 96 | game.js:20784 | R | learn |  | 13 | 16 |  | combineKnowledge 15% |
| 97 | game.js:29948 | G | harm |  | 6 | 56 |  | eat: suspect food poisons 20% (food.poison_chance) |
| 98 | game.js:19895 | R | learn |  | 11 | 11 |  | theorizeWith 50% |
| 99 | corruption.js:652 | G | harm |  | 5 | 31 |  | psychoViolenceTick: attack at attackChance |
| 100 | comms.js:340 | G | death | w12 | 4 | 4 |  | aidSendRunner: runner lost at danger |
| 101 | game.js:20289 | R | learn |  | 9 | 11 |  | firesideTeaching: player learns 60% |
| 102 | party.js:331 | R | arrive |  | 6 | 71 |  | followerCheck: 12% a follower volunteers |
| 103 | game.js:39863 | G | combat |  | 6 | 8 |  | tbPlayerStrike haymaker whiff (played combat) |
| 104 | betrayal.js:4503 | R | harm |  | 4 | 4 |  | hostileVisitorTick: hostile visitor acts 30%/day |
| 105 | betrayal.js:1971 | R | social |  | 8 | 76 |  | tallyVotes: each voter present 88% (decides trials) |
| 106 | betrayal.js:2038 | G | social |  | 8 | 8 |  | conductTrial wildDay |
| 107 | game.js:17197 | R | social |  | 8 | 8 |  | theftConfrontation: 35% let slide |
| 108 | encounters.js:2481 | G | harm |  | 4 | 11 |  | graze bite at biteP |
| 109 | game.js:44866 | G | combat |  | 5 | 6 |  | tbPlayerWarCry fail chance (played combat) |
| 110 | game.js:6253 | R | event |  | 7 | 20 |  | maybeOfferQuest 25% |
| 111 | membership.js:1343 | R | arrive | w8? | 4 | 5 |  | migrationDaily: dailyChance |
| 112 | membership.js:1429 | R | arrive | w8? | 4 | 4 |  | foldOfferTick: dailyChance |
| 113 | game.js:19872 | G | learn |  | 6 | 6 |  | theorizeWith 0.3*mult+0.1 |
| 114 | betrayal.js:525 | R | arrive |  | 4 | 6 |  | npcInviteTick skip roll |
| 115 | alienPlayers.js:2457 | R | death |  | 2 | 2 |  | apPlaygroundKill: victim = random resident |
| 116 | party.js:873 | G | loss |  | 2 | 2 |  | betrayalSweep: 50% acts at opportunity>=70 |
| 117 | game.js:39945 | G | combat |  | 1 | 2 |  | tbPlayerStrike crit (played combat) |

Variation inside a cause (fine):

- villagePressure.js:124 (days 29): awayRaidTick: which monster
- game.js:11300 (days 54): villageLearn: which plant
- fieldFights.js:2002 (days 149): fieldFight initiative noise
- fieldFights.js:2039 (days 135): fieldFight monster attack pick (weighted kit)
- game.js:36996 (days 138): spawnWaveTarget: which wave
- game.js:11421 (days 343): simEcology wildlife deaths 5% per species-tile (population noise over ~300k draws)
- game.js:11419 (days 343): simEcology births
- game.js:35670 (days 343): endDay weather draw inside the season
- game.js:23661 (days 188): depleteRandomTile: which tile
- game.js:29456 (days 76): doAction vine byproduct 30%
- game.js:29460 (days 59): doAction tree byproduct 40%
- game.js:10973 (days 80): simVillageDay hands out
- villager-objectives.js:2140 (days 344): objTick pacing
- game.js:18219 (days 331): npcNodeTravel goes inside 15%

Cosmetic (fine), examples: partyBanter, voiceLine, convo picks, comfortThread, overheardDiscussion, synthPrototype wants/secrets, genNameForOrigin, genCultureLanguages, logSitting, ambientSocial narration, deedGossip witness pick, gossip distortion lines, sigPickFace, sysSay lines.

## Files

- `ranked.json.gz`: every hand-classified site (site, class, kind, lane, days, draws, score, note).
- `merged.json.gz`: all 869 fired sites with draws, days, runs, enclosing method, shape and line.
- `scan.json.gz`: the static scan (1583 lines).
- `tools.js.gz`: census-run.js, scan.js, merge.js, cands.js and classify.js concatenated, for rerunning (`ROOT=<checkout> node census-run.js <seed> <policy> <days> <out.json>`).
