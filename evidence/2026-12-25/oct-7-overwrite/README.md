# What one commit deleted on 7 October 2026, and what is still gone

An accident found, not a design decision. Nothing has been restored.
Found 2026-12-25 by moving `test-hierarchy-20261007` onto the shared loader: it
tests a system the game no longer has.

## What happened

`ab148efc5b` (04:27 -0500, message only "Fix drama.js ontology header") was
committed from an old copy. 159 files, 1,058 lines added, 25,199 deleted
(`git show --numstat`; an earlier version of this note said 23,661 over 105,
which counted only `src/`, `scripts/` and `index.html`). That includes 65
scripts and 51 evidence files.

It touched 39 game files (`src/` and `index.html`). **38 are byte for byte an
older version of themselves**; the only new one is `drama.js`, the file the
message names. Most of what went was one night's work, about 45 commits between
05:34 and 09:27 UTC. No note by Steve says any of it was dropped.

Two notes misread it. `docs/DEAD-LEDGER.md` said "Steve deliberately removed
them": an agent's guess on 9 October, no quote (corrected with this note).
`evidence/2026-10-08/break-monsters.md` CATCH 6 calls it both a stale-tree revert
and likely deliberate, and that run then removed the callers left behind. One
commit the same day, `38cdaa566c`, did call it a stale base and put back one thing.

## How it was counted

Code lines of 25 characters or more: 4,755 lost, 1,118 (24%) word for word in
today's game. A line that is gone may have been rewritten, so that is only a
guide; the table compares what each system did. "Wired" means called from game
code in the version just before (`ab148efc5b^`), found by searching for callers,
not by playing it. "Gone" means a search of today's `src/` found nothing doing
that job. All 65 scripts are back in `scripts/`; most of the code they test is not.

## By system

| System | What it gave the player | Wired before? | Now | Recommendation | Fit with today's loop |
|---|---|---|---|---|---|
| Finding your own power pairs (`progression.js`) | Use two held gifts in the same order or on the same target five times and the System names a new pair. Hints describe a feeling, never the recipe. Gifts also deepened with use. No dice | yes | Gone. Only the 67 written synergies remain, found by three uses together | **Bring back, first.** Needs a power check and a guard against spamming | Strong |
| Village leaders as people (`hierarchy.js`) | A leader's temper and mood shaped what they asked; they aged and died; your own people resented paying tribute until the pantry crew refused; two refusals brought an ultimatum | yes, mostly on dice | Partly. A leader has a name and temper after a succession, and temper matters in raids. What they demand, and when, is still drawn at random | **Bring back the causes, not the dice**: temper decides the ask and how a refusal is taken; tribute is resented at home | Strong |
| What people are doing today (`villager-agency.js`) | Each person at Haven had an activity for the part of day, from temper, trade, needs and grief, shown on their card | yes | Partly. Eight lines, from needs. Real work happens but the line does not say it | **Bring back in part**: the line says the real work or grief of that day, nothing invented | Strong, one line, no chore |
| Things people want and talk about (`convo-wants.js`, `convoTopics.js`) | Wants: teach you from their past, ask your view on a live village matter, make amends, show pride. Topics: work, hopes, and the hardest thing they lived through, told once | yes | Gone. Today's 17 wants lean to favours; 10 topics. Teaching exists elsewhere | **Bring back** | Strong, through talk at Haven |
| A villager's own past (`lifeseed.js`) | Voice, taboos, wounds and events drawn on in talk | voice yes; event writer never | Partly. Voice was rebuilt. Talk reads deaths of kin and betrayals, but only shared feasts are ever written down | **Finish it**: record the events talk already reads. Cheap | Strong |
| Comfort and gifts (`carexplore.js`) | 11 ways to comfort, five sizes of gift, hungry onlookers who remember | yes | Partly. 5 ways, 3 sizes | **Bring back a few that are real choices**: listen, a ritual for grief, warm food, your finest, the hungry who watched. Not all 11 | Good |
| Monsters that remember you (`encounters.js`) | A monster you met and left changed how it met you next. Also pack roles and hints of a pattern | **never** | Memory and pack roles gone. Wound states and learning a pattern were rebuilt and work | **Bring back memory** as a cause; pack roles later | Good in fights |
| Your first doubt about someone (`truth.js`) | One line, the first time a person's story did not add up, on what a doubt is and how to follow it. Watching people and neighbours' gossip could also catch a lie about what they want | yes | Partly. People still slip about their goals; the line, the watching and the gossip are gone | Bring back, small | Fair |
| Eleven abilities (`abilities.json`) | stonewall, coup_de_grace, broker, confessor, long_hauler, ruin_reader, cold_reader, trapper, toolwright, scar_tissue, fever_ward | data | 21 went; 10 returned in another form, these 11 did not. Two effects have nothing like them now: gossip and lie detection | Leave out as abilities. Most are human skills ("let's not confuse human skills and alien abilities") | Weak |
| Exile (`membership.js`) | What you keep and lose, the road, applicants with a past, founding a village, a way back home | road and applicants yes; way back and founding split **never** | Mostly rebuilt: exile, founding, petitioning other villages, applicants with causes. No way back to the village that exiled you | Already covered. **The way home is a question for Steve** | Good |
| Marriage, spies, scouting, water rights (`hierarchy.js`) | Four ways to deal with another village | **never**, no button | Gone | Leave out for now; ideas only | Would add menus |
| Day clock, weather, watch planning (`engine/day.js`) | Named time costs, dawn, night watch | **never** | Built another way | Already covered | - |
| Forage modes and patches (`engine/forage.js`) | Three ways to sweep; patches that empty and regrow | **never** | Patches built another way; modes gone | Already covered; modes would add chores | - |
| Tool wear, mending, lending (`equipment.js`) | Gear wearing out and snapping, tool history, borrowing | **never** | Gone | **Leave out: chores.** DECISIONS.md has "no durability micromanagement". Lending between people is the one idea with something in it | Poor |
| Fight engine extras (`engine/combat.js`) | Desperate and flinching monsters, villagers shielding, re-aiming, ambush ground | partly | Replaced by later monster behaviours and fight choices; ambush ground removed 8 October because of this commit | Already covered; ambush ground optional | - |
| Reading a place by skill (`carexplore.js`) | What you could tell about a feature depended on what you know. Also linger, tracks, marks (**never** wired) | yes | Every feature now tells everything | Low priority: it breaks "If you don't know, it doesn't show.", but only the old field shows it | Weak |
| Body movement and tile looks (`move-anim.js`, `tile-scenes.js`) | Lunges, recoil, terrain signatures | movement **never**; looks partly | Gone; fights have other marks | Leave out, or later as polish | Cosmetic |
| Bat net and three synergies | flight_net; seedkeeper, story_sold, granary_heart | data | Gone | Net: only if a hunt needs it. Synergies: fold into the first row | Weak |
| Children in village rosters (`game.js`) | Children and rare births in other villages | yes | Gone; the named rosters came back with adults only | **Leave out.** Adults only | None |
| Contests, sounds, journal, talk memory, 9x9 map, living world, village codices, animals | - | yes | Back the same week or rebuilt | Already covered | - |

Nothing here should return as a file copy. Each would be ported onto today's
code, wired, tested and measured.

## What Steve has said about these

- Powers: "I love the broken builds component of roguelites." (`docs/DECISIONS.md`).
  A longer line on earning synergies through practice, "no reward for one-off
  tries", is credited to Steve (2026-10-04) only in a comment in the deleted
  `progression.js`; no document has it.
- Leaders: "raids arent random, they are a known onsequence of an enemy village
  getting more and more powerr without being cheked plus a leader or members with
  certain personlities." (`docs/godpath/STEVE-ANSWERS.md`, 2026-12-17)
- Daily life: "upkeep houldnt be numbers ut a refletion of villagers simply
  doiung real work" (`docs/godpath/STEVE-ANSWERS.md`, 2026-12-17)
- Exile: "Social consequences too." (`docs/DECISIONS.md`, 2026-10-17)
- For the rest I found no words of Steve's about the system itself. Comments
  such as "(Steve 2026-10-05)" in the deleted files are labels, not quotes.

## The conversion does not know

`docs/conversion/ledger.json` lists hierarchy, membership, encounters, equipment,
progression and conversation as if whole, and marks `villager-agency` and
`lifeseed` to keep. It has no entry for `convoTopics`, `carexplore` or the three
`engine/` files. Neither it nor the canon list in `docs/DEPTH-PLAN.md` named the
power pairs, tribute resentment, monster memory, pack roles, daily life or the
way back from exile. So "keep the whole game" was checked against a list made
after the loss. Both now carry every system in the table that was lost, and
`scripts/test-conversion-ledger.js` keeps them agreeing.

## The same pattern elsewhere

9,631 non-merge commits scanned (merges not examined) for files put back exactly
to an older version. 146 do it; 45 have a subject that does not say so, mostly
one or two files or evidence. The large ones:

| Commit | Subject | Code lines lost | In today's game |
|---|---|---|---|
| `ab148efc5b` 7 Oct | Fix drama.js ontology header | 4,755 | 1,118 |
| `cda7946083` 7 Oct | Version bump | 5,738 | 4,866: noticed and mostly repaired within the hour |
| `4aa5f42686` 6 Oct | Add verification suite | 787 | 474: 225 never seen again, mostly examine, people codex, corpses |
| `c759f1e642` 6 Oct | Version bump | 336 | 294: repaired |
| `2d697eb3c4` 6 Oct | Emoji collision audit | 318 | 231 |
| `11e9ceabb2` 6 Oct | Contests: add quiet/guest/vigil... | 106 | 4: plant sprites and code in `game.js`, not looked into |

After 14 October nothing over 20 lines. I did not go through `4aa5f42686` or
`11e9ceabb2` by system.

## Where each system was

Look with `git show ab148efc5b^:<file>`. The same list, with each system's state,
is under `lost` in `docs/conversion/ledger.json`.

| System | Old file | Functions or ids |
|---|---|---|
| Finding your own power pairs | `src/js/progression.js` | synLedger, designedSynergyPairs, trackResonance, resonanceSuccess, emergentNeed, resonanceHint, resonanceHintLines, crystallizeResonance, genericResonance, genericResonanceFx, emergentSynergies, activeEmergentIds, resonanceDawnDecay, attuneUse, attunePhase, attuneBeat; wraps noteAbilityUse and recomputeActiveSynergies |
| Village leaders as people | `src/js/hierarchy.js` | _genLeader, _ovLeader, leaderOf, _evolveLeader, rivalLeaderDied, _leaderAging, _feudChange, feudWith, _skirmish, _answerUltimatum, _caravanBeats, _intentionsWord, _demandsWord |
| Tribute resented at home | `src/js/hierarchy.js` | coalitionTax, _tributeOwed, tributeResentment, _resentmentTick, _addPantryKcal |
| What people are doing today | `src/js/villager-agency.js` | agencyDaylifeTick, daylifeSet, daylifeOf, daylifePick, daylifeWeight, daylifeSignature, daylifeAnchors, daylifeAnchorCell, daylifeCellAt, daylifePro, daylifeLine, villagerTileBadge |
| Things people want and talk about | `src/js/convo-wants.js` | offer_teach, ask_opinion, make_amends, show_pride; convoTeachSkillLock, convoOpinionMatter, convoPrideDeed, wantBeatTag |
| Things people want and talk about | `src/js/convoTopics.js` | t2gen_work, t2fol_work, t2gen_hopes, t2fol_hopes, t2gen_hardstory, t2fol_hardstory, t2hasHardLived, t2hardAnchor, t2seedName, t2lifeseed |
| A villager's own past in talk | `src/js/lifeseed.js` | recordLifeseedEvent (never called), genLifeseedVoice, lifeseedWoundTone, lifeseedWoundEuphemism, genLifeseedKnowhow, lifeseedKnowhow, lifeseedPlantKnowhow, lifeseedCurrentDay |
| Comfort and gifts | `src/js/carexplore.js` | comfortOptions (distract, guard, tough, ritual, listen, warmth), comfort, giveFoodOptions (scraps, best), giveFood (onlookers: the passed_over memory), giveFoodSourceOptions (never called) |
| Monsters that remember you | `src/js/encounters.js` | encMonsterRecall, encMonsterRemember, encMeetingRead, encMemoryDelta, encPackAssign, encPackRoleOf, encPackBeat, encPatternExposures, encPatternStage, encPatternCue, encPatternTelegraph |
| Your first doubt about someone | `src/js/truth.js` | observeTellGoal lines; doubtExplained (search for it); the goal branch of npcGossipAbout |
| A way home from exile | `src/js/membership.js` | readmissionConditions, readmissionDemand, seekReadmission, answerPetitionDemand, petitionDaily, _grantReadmission |
| Exile and founding | `src/js/membership.js` | exileArcState, exileManifest, describeExile, beginExileRoad, roadDaily, _roadEatFromPack, severMembershipSocial, applicantBackstory, forkVillage, foundingBeats, genSettler, foodSupportsSpeech, mootVoices, standingSummary |
| Reading a place by skill | `src/js/carexplore.js` | featureKnowledge, feedExamKnowledge, featureText, lingerCell, followTracks, markForLater, fieldMarksList |
| Marriage, spies, scouting and water rights | `src/js/hierarchy.js` | arrangeMarriage, plantSpy, scoutIntel, _scoutReturns, villageIntel, _intelState, _revealIntel, waterRights, negotiateWater |
| Day clock, weather and watch planning | `src/js/engine/day.js` | costFor, dayBudget, spendMinutes, weatherRoll, dawnBeat, eveningTick, planWatches, resolveNightWatch, curiosityStage, hungerState |
| Forage modes and patches | `src/js/engine/forage.js` | familiarityFor, forageModeFor, sweepPreview, forageSweep, depletePatch, regrowCheck, patchStatus, haulLearnData |
| Tool wear, mending and lending | `src/js/equipment.js` | wearOf, applyWear, mendWear, addProvenance, gearStory, toolVerdict, improvDef, pickImprovTool, snapRisk, trySnap, lendTool, borrowUnasked, returnTool, toolSocialOf, toolHistory, missingToolOptions |
| Eleven abilities | `src/data/abilities.json` | the ids listed |
| Children in village rosters | `src/js/game.js` | genVillageRoster (isChild) and the births beat |
| Fight engine extras | `src/js/engine/combat.js` | monsterDesperate, villagerShield, monsterTacticPlan, telegraphText, phaseTiming, patternFollowUp, zoneArmed |
| Fight engine extras | `src/js/game.js` | tbSeedAmbushZone, tbAmbushZoneTick |
| Body movement and tile looks | `src/js/move-anim.js` | lungeAt, knockback, windupShift, chargeStride |
| Body movement and tile looks | `src/js/tile-scenes.js` | nightStars and the biome signatures |
| The bat net and three synergies | `src/data/recipes.json` | flight_net |
| The bat net and three synergies | `src/data/synergies.json` | seedkeeper, story_sold, granary_heart |

## Names

338 functions went from `src/`; 229 of the names are nowhere in it at
`ae55464812`. This is a list of names, not of lost features.

Still absent by name:

- `src/data/abilities.json` (453 lines went): coup_de_grace, long_hauler, ruin_reader, cold_reader, toolwright
- `src/data/recipes.json` (26 lines went): flight_net
- `src/data/synergies.json` (879 lines went): story_sold, granary_heart
- `src/js/carexplore.js` (566 lines went): featureKnowledge, feedExamKnowledge, featureText, giveFoodSourceOptions, lingerCell, followTracks, markForLater, fieldMarksList
- `src/js/convo-wants.js` (452 lines went): wantBeatTag, convoTeachSkillLock, convoOpinionMatter, convoPrideDeed
- `src/js/convoTopics.js` (264 lines went): t2lifeseed, t2seedName, t2hasHardLived, t2hardAnchor, t2gen_work, t2fol_work, t2gen_hopes, t2fol_hopes, t2gen_hardstory, t2fol_hardstory
- `src/js/encounters.js` (317 lines went): encPatternExposures, encPatternSeen, encPatternStage, encPatternStageName, encPatternCue, encMonsterRecall, encMonsterRemember, encMeetingRead, encMemoryDelta, encPatternTelegraph, encWoundState, encPackAssign, encPackRoleOf, encPackBeat
- `src/js/engine/combat.js` (466 lines went): isInterior, cellsAtPhase, traumaOf, monsterDesperate, villagerShield, monsterTacticPlan, patternInfo, telegraphText, phaseTiming, applyVariant, patternFollowUp, zoneArmed
- `src/js/engine/day.js` (393 lines went): costLabel, fmtMinutes, costDetail, costFor, labeledCost, dayPartOf, partMinutes, daylightLeft, nightLeft, dayBudget, spendMinutes, partMood, makeRng, weatherRoll, dawnBeat, waterStage, eveningTick, planWatches, resolveNightWatch, curiosityStage, hungerState
- `src/js/engine/forage.js` (302 lines went): familiarityFor, effectiveIdDifficulty, forageModeFor, forageTableFor, sweepPreview, forageCost, patchStatus, depletePatch, regrowCheck, canForageNow, forageSweep, haulLearnData
- `src/js/equipment.js` (777 lines went): wearOf, wearWord, applyWear, mendWear, isFragile, addProvenance, provenancePhrase, gearWord, gearStory, gearDescriptionK, inspectPiece, inspectGear, swapCost, midCombatSwapText, threatNote, toolKind, toolFellsTrees, toolForagesWood, toolVerdict, isImprovKind, improvDef, improvVerdict, pickImprovTool, improvWearMult, toolKnowName, toolProfileOf, toolUsesText, toolKnowledgeText, earnToolKnowledge, techniqueFactor, toolTimeFactor, toolConditionText, snapRisk, trySnap, mendText, toolSocialOf, ensureSocial, pushToolHistory, lendTool, borrowUnasked, markObserved, returnTool, toolSocialText, toolHistory, missingToolOptions
- `src/js/game.js` (917 lines went): tbSeedAmbushZone, tbAmbushZoneTick
- `src/js/hierarchy.js` (708 lines went): _ensureDims, _ovLeader, _feudChange, feudWith, waterRights, negotiateWater, arrangeMarriage, plantSpy, _skirmish, _genLeader, leaderOf, _evolveLeader, rivalLeaderDied, _leaderAging, _intelState, _revealIntel, villageIntel, scoutIntel, _scoutReturns, _strengthWord, _intentionsWord, _demandsWord, _answerUltimatum, coalitionTax, _tributeOwed, _addPantryKcal, tributeResentment, _resentmentTick, _caravanBeats
- `src/js/lifeseed.js` (392 lines went): lifeseedWoundTone, lifeseedWoundEuphemism, genLifeseedVoice, genLifeseedKnowhow, lifeseedKnowhow, lifeseedPlantKnowhow, lifeseedCurrentDay
- `src/js/membership.js` (1066 lines went): mootVoices, exileArcState, exileManifest, describeExile, beginExileRoad, roadDaily, _roadEatFromPack, forkVillage, foundingBeats, _claimName, _personParts, _composePerson, genSettler, standingSummary, standingSummarySpeech, foodSupportsSpeech, socialNameKnown, severMembershipSocial, applicantBackstory, readmissionConditions, readmissionDemand, seekReadmission, _grantReadmission, answerPetitionDemand, petitionDaily
- `src/js/move-anim.js` (131 lines went): lungeAt, knockback, windupShift, chargeStride
- `src/js/progression.js` (479 lines went): synLedger, designedSynergyPairs, abilityDisplayName, trackResonance, resonanceSuccess, emergentNeed, resonanceHint, resonanceHintLines, crystallizeResonance, genericResonance, genericResonanceFx, describeEmergentFx, emergentSynergies, emergentInfo, activeEmergentIds, resonanceDawnDecay, attuneUse, attunePhase, attuneBeat
- `src/js/tile-scenes.js` (222 lines went): nightStars
- `src/js/villager-agency.js` (612 lines went): agencyDaylifeTick, daylifeSet, daylifeAdvanceKey, daylifeExpired, daylifeOf, daylifePick, daylifePersonalityMult, daylifeSignature, daylifeWeight, daylifeNudge, daylifeAnchors, daylifeAnchorCell, daylifeCellAt, daylifePro, daylifeLine, villagerTileBadge

Corrections to that list: abilities missing by id are the 11 in the table, and
`seedkeeper` is also a missing synergy.

To see any of it as it was: `git show ab148efc5b^:src/js/<file>`.
