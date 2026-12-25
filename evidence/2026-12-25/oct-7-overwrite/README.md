# What one commit deleted on 7 October 2026, and what is still gone

Found 2026-12-25 by moving `test-hierarchy-20261007` onto the shared loader: it
tests a system the game no longer has.

`ab148efc5b` ("Fix drama.js ontology header", 04:27 -0500) deleted 23,661 lines
over 105 files. It was made from an old copy. Checked by file identity: it put
`hierarchy.js`, `engine/day.js` and `villager-agency.js` back exactly to
`f6987dd02e`, `equipment.js` to `220c840909` and `membership.js` to `aa9cb19c56`,
all from 6 October. The work deleted was committed between then and that morning
(for `hierarchy.js`: `8914784b92`, two hours earlier). The message mentions none
of it, and no document I searched in `docs/` says it was dropped.

It deleted 338 functions from `src/`. 229 of those names are still nowhere in
`src/` at `ae55464812`. **That is a list of names, not a list of lost features**:
some were built again later under other names (a night watch and an exile phase
exist today), and some data came back. Each needs a look. For the hierarchy
system I did look: `negotiateWater`, `arrangeMarriage`, `plantSpy`, `scoutIntel`,
`coalitionTax`, `tributeResentment` and rival leaders as people do not exist
under any of those names.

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

To see any of it as it was: `git show ab148efc5b^:src/js/<file>`. Nothing has
been restored here.
