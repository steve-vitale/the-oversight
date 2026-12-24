# Streamlining: one job, one mechanism

*2026-12-15. A census and plan only; no `src/` change.* Steve, verbatim (`docs/godpath/STEVE-ANSWERS.md`):

> "Keep an eye out for overcomplicated mechanisms that need streamlining. Reduce complexity, not content."

> "Okay so do it all. Preserve original game content."

> "Pay special attention to creating a maintainable game that's guiding system survives between sessions."

Companion: `docs/ROGUELIKE-NOTES.md`. Its build changes need STREAMLINING §3
(one ability price point) done first.

## How the numbers were measured

The scans were read-only, on `agent/w4` at 7509b53b39.

- **Lines:** `wc -l`, or a line range inside `game.js`.
- **Branches (br):** counts of `if (`, ternary ` ? ` (excluding `?.`/`??`) and `case`, with `//` comments stripped.
- **Call sites:** word-boundary references in `src/js` and in `scripts/`, counted separately.
- **Green:** the test is on `scripts/green-list.txt` (960 entries).
- **Wrap layer:** the pattern `const x = Game.m; Game.m = function…`, an IIFE `})(Game.m)`, or a named `wrap*`/`*Hook` helper called on a method name.
- **Env gates:** in the browser `process` is undefined. So a `=== '1'` arm is **off for players**, and a `!== '0'` gate is a kill switch that leaves the feature **on**.

"Lines removable" is an estimate with its reasoning given. It is never a promise; the real number comes from doing it.

**A finding about the tools themselves.** All 13 systems that `docs/conversion/census.md` lists as "unwired" are reached another way:
- a registry (`tableRegisterPath` for the 7 Table path modules);
- a namespace (`Game.nomadWild`, `Text`);
- or wrappers (`party-formal.js`, `telemetry-hooks.js`, `exposure.js`).

`check-wired.js` also false-flags registry hook names: the sig hooks in `monsterBehaviors.json`, and `convoTopics`' 21 `t2gen_`/`t2fol_` functions, which are called as `this['t2gen_'+topic]`. A streamlining pass must not delete anything on the census's word alone. `ledger.json` already corrects several of these; the census script should learn the registries.

## Repo-wide shape

| What | Measured |
|---|---|
| Monkey-patch wrap layers | **427 layers on 227 methods in 78 files.** 80 methods have ≥2 layers, 29 have ≥3, 14 have ≥5. The top 10 methods carry 106 layers. There are six hand-written wrap helpers: pantheon `wrapHook`, records `wrapHook`, metaProgression `wrapHook`, feel `wrap`, telemetry-hooks `wrap` and temperature `wrapOnce`. |
| Most-wrapped methods | `endDay` 21 · `startCombat` 16 · `tbEnd` 12 · `tbDamage` 11 · `convoTurn` 11 · `load` 8 · `useAbility` 8 · `newGame` 7 · `playerDeath` 6 · `progDaily` 6 · `recordWaveKill`/`registerDeath`/`advancePart`/`convoChoices` 5 each |
| `Game.X = function` assignments | 524 |
| `process.env` flags | 127 distinct names in 28 files, on 184 lines. About 63–68 are opt-in arms, so off for every player. The largest counts are win-plan.js 37, game.js 35 and fieldFights.js 27. |
| Copy-pasted helpers | `pick*` 39 definitions in 23 files · `say` 14 · `esc` 7 · `roll` 6 · `clamp` 3+ · `firstName` 3 · `homePoint` 3 |

---

## Ranked targets

Ranked by complexity removed × the harm the complexity does today, to play
(wrong or unreadable behaviour) and to maintenance (where a fix has to land).
Risk is listed separately: a high-risk item is still high on the list when the
harm is high.

| # | Target | Lines today | Removable (est.) | Harm today | Risk |
|---|---|---|---|---|---|
| 1 | Villager decision-making: 11 next-action scorers | 18,440 (12 files) + 302 in game.js | **1,000–1,800** | Law broken ("one villager brain"); personality does not shape work (measured) | High |
| 2 | Wrap layers on core methods | 427 layers / 78 files | **400–500** | Order of 21 `endDay` layers is load order, not design | High |
| 3 | Ability price and dispatch: 2 dispatchers, 15 kcal/cooldown sites | 5,391 + ~1,670 in game.js | **150–250** | Every food-power change (ROGUELIKE §3.2/3.3) must touch 15 places | Medium |
| 4 | Dead experiment arms (opt-in env flags) | ≥ 650 gated lines measured | **600+** | Readers cannot tell live code from a finished experiment | Low–Medium |
| 5 | Ledgers and deed counters: 8 deed ledgers, one kill counted 6 ways | ~5,900 | **400–600** | The same event is counted by 6 wraps; the Table and the eval read different ones | Medium |
| 6 | Godhood split over godhood/pantheon/godpath/godverbs | 6,041 + 107 in game.js | **350–450** | 16 functions answer "which path does this person lean to" | Medium |
| 7 | Food plenty throttles: three mechanisms, one sensor | ~600 | **200–250** | This is the Q26 behaviour: more food makes Haven produce less | Medium (needs Q26) |
| 8 | Conversation turn and menu layering | 19,050 + 1,088 relay | **500–700** | 11 `convoTurn` layers, 7 menu builders, 39 bypasses of the "single" emitter | Medium |
| 9 | Party: two modules wrapping the same 5 combat methods | 4,005 | **300–400** | Split-party outcome is a `Math.random` table | Low |
| 10 | Favor modules: forage and water are one module twice | 1,023 | **180–220** | A fix lands in one and not the other | Low |
| 11 | Signature-wave helpers and 14 combat wraps | 5,413 | **~250** | 5 copies of `roll`, 2 registration styles | Low |
| 12 | Copy-pasted helpers (`pick`, `say`, `esc`, `roll`) | — | **~200** | Small drift between copies | Low |
| 13 | Ability/build scorers duplicated for the player, NPCs and the bot | — | **100–150** | Player and villager sheets can drift apart | Low |
| 14 | Message routes and modal slots | 3,899 | **~100** (the real gain is slots) | 49 `pending*` modal fields against "One mobile screen" | Medium |
| 15 | Four HP-damage resolvers | — | **~40** (+ arms in #4) | `duelFight` has its own round loop | Medium |
| 16 | Nomad drive wrapping its own state machine | 2,389 | **80–120** | Glue between two halves of one feature | Low |
| 17 | The Table path modules | 5,856 | **200–250** | Mostly content; little harm | Low |

**Total, conservatively: about 4,500–6,000 lines** of mechanism. Nothing in
it is content: every authored line, data key and ending listed below stays.

---

### 1. Villager decision-making: one brain, as Steve ruled

**Law.** "Make sure all our intelligence systems are coherent and in one spot. These aren't separate systems but building one villager brain that prioritizes based on who that person is and the people and things around them they interact with." (2026-11-06, `docs/VILLAGER-BRAIN.md`)

**What it does.** Each villager's daily choice is made by:
- the brain (`villager-brain.js` `scoreCand` :774, `vbrainScorePick` :1573, `spatialScores`/`spatialPick` :1032/:1093);
- fed by `villager-objectives.js` `objPick` (:388–1005, **618 lines, 136 branches**), with 6 hard `return o` exits that bypass the scorer and are only logged by `vbrainLogGate`;
- `objRefreshPick`, `objNeedsEmergencyPick` and `ambientPick`;
- `villager-goals.js` `weightsFor`/`GOAL_BASE` (:91/:303), a second weight table (seam 1 in VILLAGER-BRAIN.md, still present), and `vgoalBiasCands`;
- `win-plan.js` `winPlanFeedCands` (:4186), `winPlanHavenTick`, `winPlanFightGate`, `planRoll`, `planReseedPick` and `deedpartyCandidates`;
- `bond-initiation.js` `bondScoreCands`, `companion-score.js` `companionScore`/`companionRank`, `villageAgency.js` `_vaPetitionScore`;
- and game.js `npcGoal`, `goalWant`, `goalTaskAffinity`, `appealToGoal`.

That is **11 non-combat next-action scorers**, plus 5 combat ones in `minds.js` and 4 build ones (#13).

**Measured.**

| File | Lines | Br | Env lines |
|---|---|---|---|
| villager-brain | 2,237 | 611 | 3 |
| villager-agency | 2,664 | 480 | 19 |
| villageAgency (foreign villages, despite the name) | 1,539 | 325 | 0 |
| villager-goals | 398 | 73 | 0 |
| villager-objectives | 2,567 | 458 | 4 |
| villager-build | 2,331 | 514 | 10 |
| villager-mapmem | 566 | 102 | 0 |
| minds | 681 | 203 | 0 |
| npc-triggers | 374 | 40 | 1 |
| win-plan | 4,711 | 993 | 30 |
| villagePressure | 225 | 66 | 0 |
| companion-score | 147 | 27 | 2 |

game.js sections add ALIVE 24, GOALS 136 and NPC TIME ECONOMY 142 lines.

46 env flags; 29 are opt-in and off in the browser. win-plan alone has 28 `xxxOn()` helpers.

**Dead, with evidence.**
- `vbrainOwnsDawn()` is `function () { return true; }` (villager-brain.js:1411). So the villager-agency fallback (:523–600, 69 lines: the old chance roll) can never run.
- `winPlanDepart` (win-plan :3854–3928, 75 lines) then has no live caller; only `scripts/winplandepart-driver-b.js` stubs the brain off to reach it.
- check-wired flags `mapmemBestHaul`, `wildavoidOn`, `planfixOn` and `winPlanExtraCompanion`.

**The harm, measured.**
- The 12 sharing styles do not predict work (generous 0.80× / 0.98× selfish; the goal is ≥ 1.15×).
- `party_up` is the top goal for 43 of 103 villagers (`evidence/2026-12-15/paths-audit`).
- The goal mutant `goal-selfishness-by-style` survives for the play loop, "because most play-loop villager work reaches the record by a path the control does not cut yet" (goals-eval README).

Several scorers mean several places where personality must be read, and most do not read it.

**Content that must stay.**
- Every candidate kind (duties, objectives, goals, deed parties, bonds, companions, petitions).
- `characterGen.json` temperaments, sharing styles and callings.
- The villager-goals line pools.
- The mapmem memories.

**Plan.**
1. Delete the dead dawn fallback and `winPlanDepart`, after the `scripts/winplandepart-driver-b.js` arm is retired with its evidence (~145 lines).
2. Make each feeder a **candidate source** for the brain, as `vbrainFeedExtras` already does. They stop being deciders:
   - `objPick`'s 6 hard exits become brain considerations with a high base weight;
   - `GOAL_BASE` becomes the brain's goal consideration;
   - `win-plan`'s picks become candidates (~300 lines).
3. Personality is read once, in the brain's consideration weights (temperament, sharing style, calling). That is the fix for `selfishness-by-personality`.
4. Retire or promote win-plan's and villager-agency's 29 opt-in arms, each by its own evidence (see #4).

**Risk.** High. This is the heart of the sim, and 35 green tests touch it (12 vbrain, 10 objPick, 5 vgoal, 5 winPlan, 1 companion, 7 villagePressure, 3 mapmem; 0 for minds).

**Proof.**
- Each step is a frozen-root A/B on 16 matched seeds per policy (MEASUREMENT-PLAN.md).
- Steps 1–2 must be trajectory-identical: byte-identical state hashes at day 30 on seeds 7, 42 and 99, before and after.
- Step 3 is the one meant to change behaviour, and the eval must move. The mutant `goal-selfishness-by-style` must then be killed for both bots.
- A new mutant `brain-objpick-hard-exit` (restore one `return o` exit) must fail the new consideration test.

### 2. Wrap layers on core methods: one bus, explicit order

**What it does.** Modules extend core methods by replacing them with a wrapper that calls the old one. `endDay` is wrapped 21 times:

> alienPlayers, betrayal, codex-people, exposure, favor-company, godpath, godverbs, intuitions, journal, ladder, ledger, membership, metaProgression, overtime, pantheon, progression, safetynets, stageBeats, telemetry-hooks, temperature, truth

`startCombat` is wrapped 16 times, `tbEnd` 12 and `tbDamage` 11. Order is whatever `index.html` load order makes it, and any layer can silently stop the chain (forget `return`, throw before `apply`).

The heaviest wrapping files are metaProgression (30 layers), godverbs (29), feel (15), sigW3a (15) and party-formal (14).

**Why it matters.**
- A wrapped method has no single place to read what it does. Finding why a day ended a certain way means reading 21 files in load order.
- AGENTS.md's damage rules ("Route each real incoming human HP hit through `Game.wornDamage`") are hard to audit when `tbDamage` has 11 bodies.

**Content.** None. Wraps carry behaviour, not authored text. The text they emit stays with the handler.

**Plan.** `engine/triggers.js` already *is* a bus, with `on(event, handler)`, bounded chains and counted errors.
1. For the 14 methods with ≥ 5 layers (126 layers), the core method raises `before:<m>` / `after:<m>` with an explicit `priority`. Each wrapping module registers a handler instead of replacing the method.
2. Migrate one method per commit. Start with `endDay`: its layers are mostly independent day-end ticks.
3. Retire the six private wrap helpers into the bus.

**Removable.** About 3 lines of boilerplate per layer plus the six helpers: ~400–500 lines. The larger win is a readable order: one table of handlers per method.

**Risk.** High. Order changes can shift RNG draws and change trajectories.

**Proof.**
- Per method, a new `scripts/test-hook-order.js` asserts the registered handler list equals the old load order.
- A state-hash trajectory check (seeds 7/42/99, 30 days) must be byte-identical before and after.
- Mutant: drop one handler's registration (e.g. `intuitions` on `after:endDay`). `test-hook-order.js` and that module's own green test must fail.

### 3. Ability price and dispatch: one dispatcher, one price

**What it does.** Two dispatchers run abilities:
- `useAbility` (abilityActions.js:221, data-driven), wrapped 8 times (finishLog, foodPower, gardenCultivation, godpath, godverbs, sigW3a, sigW4…);
- the legacy `activateAbility` → `_activateAbilityInner` (game.js ~27385/27402, 181 lines). It still carries 4 hand-coded abilities: `blood_magic`, `time_skip`, `dowsing` and `echo_location`.

Food is checked or charged in **15 places**:
1. abilityActions :65–70, the cost handler;
2. `payActionCost` :178;
3. `_actionAvailable` :493;
4. foodPower `abilityKcalCost` :49, the tier table;
5. the `payActionCost` wrap :166;
6. the `useAbility` wrap :182, the hunger gate and burn line;
7. the `activateAbility` wrap :221;
8. the `_actionAvailable` wrap :256;
9. the `activatableAbilities` wrap :268;
10. the `tbVillagerAbility` pantry-tier gate :291;
11. game.js `_activateAbilityInner` (`healCost`, `legacyCost`);
12. game.js `tbVillagerAbilityCast` (~42597, 407 lines) with its own per-day flags;
13. godverbs `pay` :718, `activationKcal` :1161 and phoenix fuel :1540;
14. godpath's cost read :1600 and the `ember_heart` burn :2418;
15. gardenCultivation :266–284 `costKcal`.

There are 15 distinct per-day use flags (`s.xxxDay`). game.js says "cooldown" 63 times.

**Content.** `abilities.json` actions and costs, the burn lines and the overcharge lines. All stay.

**Plan.**
1. Port the 4 legacy branches to data actions with implementations in `abilityActions.js`. `activateAbility` becomes a one-line alias to `useAbility`, which keeps the name tests call.
2. One `abilityPrice(who, abilityId, actionId)` (the data cost, else the tier table, then any multipliers) and one `abilityGate(who, price)` (the hunger gate for the player, the belly gate for villagers). They are called once, inside `useAbility` and the villager cast. The foodPower wraps 5–9 fold in. godverbs and gardenCultivation call `abilityPrice`.
3. Per-day limits become one `usesToday(who, key)` map, which is not saved beyond the day stamp.

**Removable:** ~150–250 lines.

**Why first.** ROGUELIKE-NOTES §3.2 (price grows with commitment) and §3.3 (feeding) both change prices. Done today, each would have to be edited in 15 places.

**Risk.** Medium. 62 tests by name, 11 green.

**Proof.**
- New `scripts/test-ability-price.js`: every activatable ability, for the player and one resident, pays exactly `abilityPrice` once per cast and is refused below the gate with nothing deducted.
- Mutant: double-charge in the `useAbility` path (call the deduct twice). The test must fail.
- A second mutant, `abilityGate` returning ok, must fail the refusal check.

### 4. Dead experiment arms

**What it is.** Balance experiments were landed as `process.env.X === '1'` arms. A finished experiment leaves its losing arm in the source, off for every player and readable only in a sim run with that variable set.

Measured opt-in arms with at least these gated lines:
- fieldFights.js: 14 arms, ≥ 203 lines;
- game.js: 17 opt-in arms, ≥ 117 lines (ALLYSLOT3, BOWOPEN, CAPDOOR, CAPDRAW2, FOODLEVER_R5, GUNRATE, KILLBUNDLE, LEND, SPEARGATE, TELEMETRY_FULL, TIER4POOL, VETREENGAGE, WILDAVOID; also PLENTYDEPRI=2, 67 lines);
- party-wiring: SENSEEXPED, 29 lines;
- conversation: TRADECOOL/TRADEGIVEUP/TRADESTAGE, ≥ 22 lines;
- table.js: CAPSPEND;
- win-plan and villager-agency: 29 arms between them, not yet measured line by line.

**Flags that undo flags:**
- `CISTERNCHECK_OFF` overrides `CISTERNCHECK_GATE` (GATE is read only inside `!OFF`);
- `RACKSVOICE_GATE=0` overrides `RACKSVOICE_REMINDER`;
- `FOODLEVER_R5=1` overrides the racks-full guard;
- `DEPOSITGATE=0` also turns off hierarchy.js:1565's tribute waive;
- `PLENTYDEPRI=2` overrides PLENTYDEPRI's own ease;
- `MERGEREVAL=0` and `PHANTOMFOOD_FIX=0` restore legacy paths.

**Notable.** CAPDRAW2 (its comment, game.js ~31943: "Pristine banks only room and lets (taken - room) vanish SILENTLY") and CAPDOOR, both fixes for kcal that vanishes without a word, are **off for players** while DEPOSITGATE is on. That is worth a look on its own. (2026-12-24: CAPDRAW2 is now the default and its arm is gone; see scripts/test-honest-draw.js.)

**Content.** Some arms hold voice lines (e.g. the 4 PLENTYDEPRI=2 stand-down lines). Lines in a retired arm move to data, unused but kept, rather than being deleted. Steve: "Preserve original game content."

**Plan.**
1. One table, `docs/conversion/arms.md`: flag, file, default, the evidence folder that decided it, verdict (promote / retire / Steve's call).
2. A promoted arm loses its flag. A retired arm is deleted, and its evidence stays in `evidence/`.
3. Kill switches (`!== '0'`) stay only where a measurement plan still uses them as a control (MEASUREMENT-PLAN.md lists the live ones).

**Removable.** At least 650 measured lines, likely over 1,000 with win-plan's.

**Risk.** Low for retiring, since the code never runs for players. Promoting changes play and needs the A/B.

**Proof.**
- For retirement: a browser-equivalent run (env unset) is byte-identical before and after on seeds 7, 42 and 99. This is the definition of dead.
- Mutant: flip one retired arm's logic in place before deleting it. The env-unset trajectory must not change; if it does, the arm was not dead and the retirement stops.

### 5. Ledgers and deed counters

**What it does.** Several modules each keep their own count of the same deeds:
- tracks `creditDeed`/`noteDeed` (51 + 30 game.js refs);
- practice-deeds.js (203 lines) and trial-deeds.js (166), which have **the same shape**: Grant, Line, note, checkPending;
- progression `deedState`;
- villager-agency `recordDeed`, pantheon `recordDeed`, godpath `godpathDeeds` and npc-triggers `deedLog`.

That is 8 deed ledgers.

A wave kill (`recordWaveKill`) is counted by waveLedger plus 5 wraps: records, pantheon, metaProgression, stageBeats and progression `_deedWrap`. `_contestEnd` is wrapped by records, pantheon and metaProgression (twice).

Food sharing lives in three places: ledger.js `foodShared`/`foodHoarded`, the REPUTATION section's `rep.generous` (game.js 18637–19423, 787 lines, 12 writes) and standing's "plenty". Kills live in three as well: ledger.js `killed`/`might`, waveLedger and standing's "war".

ledger.js (1,941 lines) has 9 unwired functions, 171 lines: `hearGossipAboutSelf`, `legendSurface`, `warnChallenge`, `challengeCountdownText`, `expectedButLeft`, `arenaDeath`, `replayFootage`, `returnFromArena` and `replayHighlights`.

**Content.**
- `wave-ledger.json`.
- Every line pool in ledger.js. The 9 unwired functions hold gossip and arena lines; per "Dead gossip is a bug" ("Gossip that never surfaces ever is an issue somewhere", 2026-10-23) they are **to be wired, not deleted**. They are listed here as complexity only because nothing calls them.

**Plan.**
1. One **deed event** (`trig('deed', {who, id, ...})`). `creditDeed` becomes its first handler; pantheon, records, metaProgression, stageBeats and progression subscribe instead of wrapping `recordWaveKill` and `_contestEnd` (~100 lines).
2. Merge trial-deeds and practice-deeds into one deed-grant module with two data tables (~150 lines).
3. Each reputation fact has one owner: food sharing is REPUTATION's; ledger.js and standing *read* it.
4. Wire the 9 gossip and arena functions (a separate task, and content).

**Removable:** 400–600 lines.

**Risk.** Medium. `ledgerAdd` has 28 green tests and `waveLedger` 48. finishLog and favor have none.

**Proof.**
- New `scripts/test-deed-once.js`: one wave kill raises exactly one deed event, and every subscriber's count rises by one.
- Mutant: register a subscriber twice. The test must fail.

### 6. Godhood across four modules

**What it does.**
- `godpath.js` (2,488 lines, 723 br) is the build: classes, draft and payoff hooks.
- `godverbs.js` (2,120, 554 br) is the verbs in play.
- `godhood.js` (1,026, 156 br) is now a **derived layer**: `deriveGodhoods` builds its defs from godpaths.json, and `classOf` calls `Godpath.classify`.
- `pantheon.js` (407, 66 br) records ascensions and omens through its own `wrapHook`.
- game.js 50008–50114 (107 lines) holds ascension, capstone and witnesses.

**Overlap.**
- **16 functions answer "which god or path does this person lean toward".** Six recount held abilities themselves: `classify`, `emergingPath`, `pathLean`, `draftWeight`, villager-build `villagerCalling`, and godhood `poolProgress`/`godhoodCloseness`.
- **Ascension is checked in 5 places:** `checkGodhood`, `checkVillagerGodhood`, `recognizeClass`, `checkVillagerGodhoodAscension` and `checkPlayerGodhoodAscension`.
- **The ceremony is announced 3 ways:** `recognitionCeremony`/`villagerRecognitionCeremony`, `recognizeClass`'s System line, and pantheon `registerAscension` via `wrapHook`.
- godverbs re-wraps 11 `GP.*` hooks (godverbs 1905–2088, 184 lines) instead of godpath calling them.
- **Duplicate function (done 2026-12-15):** `wardPerson` was defined twice, byte-identical (godpath.js:261 and :355). The second copy is gone; `huntPerson` looks similar but has no alive check, so it stays.

**Dead.** Ten godhood.js verbs exported on `S.Godhood` have no caller in `src/js`: `chooseTerms`, `turnPain`, `noLiesCheck`, `walkHorizon`, `phaseOut`, `takeWound`, `godhoodBargaining`, `villagerMythicId`, `raiseEcho(sch)` and `feedMultitude(sch)`. godverbs has its own `raiseEcho` (:1479) and `feedMultitude` (:956). The 10 sit in about 180 lines, roughly 150 of them dead; only 1–4 scripts reference each.

**Content.**
- godpaths.json (10 gods, 20 subclasses, recognition beats, hints, mythic sprites).
- The 10 `MYTHIC_SPRITES` SVGs.
- Pantheon omens and godverbs `dailyVoice` lines.
- Any line inside a dead verb moves to godverbs' live verb if it is not already there. Check each before deleting.

**Plan.**
1. One `pathCounts(who)` helper in godpath.js; the six recounting functions read it.
2. One `ascend(who, godId)` entry: check, ceremony, pantheon record, capstone. The 5 check sites call it.
3. Delete the dead verbs and the duplicate `wardPerson`.
4. godpath calls godverbs' hooks directly. pantheon subscribes to `ascend` instead of `wrapHook`.

**Removable:** 350–450 lines.

**Risk.** Medium. 8 green tests touch `S.Godhood`, 10 touch Godpath class functions, 1 touches Pantheon, and none touch godverbs.

**Proof.**
- `scripts/godpath/test-ascension-final-power.js` stays green.
- New `test-one-lean.js`: for 200 seeded holders, all 16 lean readers agree with `pathCounts`.
- Mutant: make one reader recount with an off-by-one. `test-one-lean.js` must fail.

### 7. Food plenty throttles: three mechanisms, one sensor

**What it does.** When the pantry reads more than 4 fresh days (`prodThrottleEngaged`, game.js:17261), three separate mechanisms ease food work:
1. the **duty throttle** in `resolveOneAssignment` (7029–7098, 70 lines, 14 br) sends foragers, fishers and gardeners to wood, water and stone (`prodThrottleAltTask`);
2. **PLENTYDEPRI** (`villagerDayProduction` → `_plentyDepriDayVoice`, 32782–33176, 395 lines, 48 br) eases production;
3. **DEPOSITGATE** (the meal-loop block 33604–33700, 97 lines) keeps half of each deposit in the depositor's hands.

The hunger exemption (`hungryStreak >= 3`) stands all three down because all three read the same function. Two near-identical day-voice functions (`_plentyDepriDayVoice`, `_depositGateDayVoice`) each do their own speaker rotation, hash, pool and `scholarAtHaven`.

**Measured.** ~600 lines including ~80 scattered references. Call counts:

| Function | game.js | other src | scripts (files) |
|---|---|---|---|
| `prodThrottleEngaged` | 5 | 1 | 445 (202) |
| `_depositGateEngaged` | 5 | 0 | 50 |
| `_depositGateHoldback` | 4 | 0 | 45 |
| `_plentyDepriDayVoice` | 5 | 0 | 14 |

**Why it matters for play.** This is what Q26 describes. Gardens, hauls and fishing fill a pantry almost nobody eats from, so the throttle redirects foragers on 70–92% of days, until the land thins and Haven scatters. Against Steve's "Food should be one of the biggest limiters", these mechanisms are why it isn't (`evidence/2026-12-15/revamp-audit/README.md`).

**Content.** The 6 deposit-gate lines, the 12 plenty lines and the 4 stand-down lines (unreachable today). The beats in test-throttlebeat.

**Plan.**
- **Depends on Q26.**
  - If (a), villagers eat from the pantry and the production number goes away. Most of the throttle has nothing left to throttle and retires; its lines become the voice of a pantry that is actually being eaten.
  - If (b) or (c): one `plentyDecision(vid, task)` that returns {redirect, ease, holdback} from one sensor read, and one day-voice function with two pools. Retire the PLENTYDEPRI=2 arm (67 lines, see #4).
- In either case the voice lines stay.

**Removable:** 200–250 lines under (b)/(c); more under (a).

**Risk.** Medium. Eight green tests (test-prodthrottle-20261013, test-throttlebeat-20261014, test-throttlefeast, test-throttle-honest-burn, test-garden-revamp, test-famine-racks-r5, test-establishment-r20-fixes, test-trader-pool-growth).

**Proof.**
- The eight green tests stay green unchanged.
- An env-unset trajectory stays byte-identical for the (b)/(c) merge.
- Mutant: `plentyDecision` ignores the hunger exemption. test-prodthrottle must fail.

### 8. Conversation: one turn, one menu, one emitter

**Measured.**

| File | Lines | Br |
|---|---|---|
| conversation.js (159 methods) | 10,225 | 1,382 |
| convo-wants | 3,799 | 462 |
| convoTopics | 2,058 | 262 |
| convo-dialogue | 1,433 | 144 |
| convo-beats | 638 | 81 |
| convo-scene | 479 | 65 |
| convo-mood | 418 | 35 |

`convoTurn` has a base definition plus replacements or wraps in 8 files (betrayal, bond-initiation, convo-beats, convo-dialogue, ledger, party-formal, truth, villager-agency). `convoChoices` is overridden in 6 files.

There are seven menu builders, although convo-dialogue's header calls `buildMenu` "the single menu builder": `buildMenu`, `convoChoices`, `convoNextMenu`, `convoWinddownChoices`, `convoWantMenu`, `convoFavorActionMenu` and `partyConvoChoices`.

`sayLine` is documented as "the single emission choke point" (58 calls), but 39 direct `transcript.push(` calls in 9 files bypass it.

**Dead.**
- conversation.js `talkTo`, `npcVoiceFingerprint`, `convoHasLiveUnfinished`, `convoThreadResolve`, `convoFactConflict`, `convoVoiceSig` and `convoSkillOriginLine` (68 lines).
- convo-scene `validateAskContract` (73 lines).
- convo-wants `convoWant` and relay-dialogue `relayAllScenes`.

**Content.** All of it: `characterGen.json`, `foreignSpeech.json`, `villagers.json`, `plants.json`, and the `convoPickCycle` pools (108 calls). Steve: "So many social mechanics … We had so many good system lines that were very funny."

**Plan.**
1. A turn-handler registry: `convoTurn` raises `turn`, and the 8 modules subscribe in a stated order (the bus from #2).
2. `buildMenu` really becomes the single menu builder, with each module contributing options.
3. Route the 39 pushes through `sayLine`.

Keep every public name: `startConvo` appears in 1,562 script files (84 green) and `endConvo` in 1,493.

**Removable:** 500–700 lines, about 3%.

**Risk.** Medium.

**Proof.**
- New `scripts/test-convo-emit.js`: every transcript entry in a scripted 30-turn talk goes through `sayLine` (count matches).
- Mutant: one module pushes directly again. The test must fail.

### 9. Party: two modules wrapping the same five methods

**What it does.**
- party.js (1,583 lines, 251 br) makes 10 wraps; party-formal.js (1,250, 203 br) makes 14. Both wrap `startCombat`, `tbDamage`, `tbEnd`, `tbVillagerFalls` and `npcBatchTurn`.
- partyTactics.js (591) is monster AI against parties, not party code. It should be renamed, not merged.
- Also party-bond 379 and party-wiring 202.

**Dead or gated.**
- party-formal, 141 lines: `splitParty` (25), `resolveSplitTeam` (49), `applySplitDeath` (18), `disbandParty`, `clearRole`, `roleBonus`, `orderMember` and `partyCardHtml`. `offerSplit` only prints text.
- party.js `npcLeavesParty` (14): wired 2026-12-17 (partyLeaveCheck: trust below the join line, or terror; scripts/test-party-leave.js).
- SENSEEXPED (29) and ALLYSLOT3 are off for players.

**A rule broken in the dead code.** `resolveSplitTeam` is a `Math.random` outcome table. Steve: "contests are to be played, not as RNG." If split parties come back, they come back played.

**Plan.**
- One set of wraps (or bus handlers) for the five methods.
- Retire the dead split code, and keep its lines as content in data.
- Move partyTactics' header to say what it is.

**Removable:** 300–400 lines.

**Risk.** Low. 8 green tests.

**Proof.**
- The 8 green tests stay green.
- Mutant: drop the merged `tbVillagerFalls` handler. At least one of the 8 green party tests must fail; if none does, write that test first.

### 10. Favor modules: one joint-outing module

**What it does.** favor-forage.js (418 lines) and favor-water.js (205) share one API: `*FavorCompanions`, `*FavorWaiting`, `*FavorOpening`, `*FavorAction`, `perform*Favor` and `migrate*Favors`. Both end with the **same 4-wrap tail** on `travelingWith`, `isEngaged`, `placePartyAtPlayer` and `load` (forage :406–417, water :194–204). After normalising the forage/water tokens, **104 of water's 205 lines** are identical to lines in forage. `homePoint()` was copied 3 times; **done 2026-12-16**: favor-water owns the one body as `Game.favorHomePoint()` and forage and outing call it (`scripts/godpath/test-forage-water-home-point.js`, trajectories identical, `evidence/2026-12-16/streamlining`).

Kind dispatch is written as if-chains twice (convo-wants.js:2746, convo-dialogue.js:200).

**Content.** favor-rules.json and the inline lines of each kind.

**Plan.** One `favor-outing` engine configured by kind (forage, water, and later others), with one tail and one `homePoint`. Each kind becomes a data block.

**Removable:** 180–220 lines (about 20% of the four files). This has the best ratio on the list.

**Risk.** Low, but **no green test calls any `perform*` function or `attemptWaitingOutings`.** Write the test first.

**Proof.**
- New `scripts/test-favor-outings.js`: a forage favor and a water favor each run to completion on seed 7, with companions engaged and released.
- Mutant: the shared tail skips `isEngaged`. Both kinds must fail.

### 11–17, briefly

- **11. Signature waves** (sigW3a/3b/3c/4/5, 5,413 lines, 1,076 br).
  - `roll()` is defined 5 times and `liveMonster(s)` 4 times.
  - The `MECHANIC==='off'` kill switch appears in all 5 files (16 checks), and hooks are registered in two styles.
  - Their 14 combat wraps belong on the bus (#2).
  - Waves 3c, 4 and 5 have **no dedicated green test**. Write them before touching anything. ~250 lines.
- **12. Helpers.**
  - One `engine/util.js` for `pick`, `roll`, `clamp`, `esc` and `firstName`.
  - `say` stays per-module only where it adds a prefix.
  - ~200 lines. Low risk; check every copy for drift before merging.
- **13. Scorers.**
  - `levelUpOffers` (tracks.js:437) and `villagerLevelUpOffers` (villager-build.js:427) build the same sheet twice. Make one sheet function.
  - `buildPathLean` → `pathLean` and `villagerCalling` should read #6's `pathCounts`.
  - The sim bot's `scoreOffer`/`draftScores` (scripts/policies/capable.js) stay separate on purpose (the bot is a player), but should be audited against `draftWeight`.
  - ~100–150 lines.
- **14. Message routes.**
  - There are 9 routes to the player: the `say`/`sysSay` log, systemFeed, the convo transcript, modal `pending*` slots, `recordMoment`, System audio, Piper speech, the broadcast overlay and drama `flash`.
  - There are **49 distinct `pending*`/`…Choices` modal fields; app.js reads 38.**
  - Against "One mobile screen" and "We have chats and text notices popping up in all sorts of places" (DIRECTIVES 2026-10-18), the target is one modal queue with a priority. Lines saved are few (~100); the play gain is large. Needs the phone-frame proof.
- **15. Damage resolvers.**
  - Grid `tbDamage`, field `fieldFight` (one function spanning fieldFights.js 482–4267), `duelFight` (contestEngine 233–290) and contests' phase damage.
  - `duelFight` can run on `fieldFight`'s round core (~40 lines). The rest is #4's arms.
  - Any change follows the AGENTS.md incoming-damage rules and `test-phase-shawl.js`.
- **16. Nomad.** nomad-drive wraps 4 of nomad.js's own methods plus `playerDeath` (~100 lines of glue). Fold them into the state machine: 80–120 lines.
- **17. The Table.**
  - Dispatch is already data-driven.
  - Share `meterLine` (in all 8 path files, 34 lines) and one fail-check (66 lines across 6 files).
  - Move the fail thresholds into `table-beats.json` next to the meters they guard.
  - One voice-toggle helper for the 7 `_xxxOn()` layers.
  - ~~Delete the dead `tableSitting`/`tableTheme` (26 lines).~~ Correction 2026-12-16: neither is dead. `tableSitting` has no src caller but four sim policies (competent-doorwalk-b, -feareddoor-b, -trialcombat-b, -witnessdoor-b), the journey-scale analyzers and tests such as test-table-sitting-20261117 and test-doorwalk-b-20261107 call it; `tableTheme` is a declared `provides:` of table.js for the per-path System reskin. Keep both.
  - 200–250 lines. It is content-heavy, so leave it for last.

---

## Order of work

1. **#4 dead arms first.** Lowest risk and largest readable gain. It also shrinks #1, #7 and #15.
2. **#3 one ability price.** It unblocks ROGUELIKE-NOTES §3.2–3.3.
3. **#2 the bus**, one method per commit, starting with `endDay`. #5, #6, #8, #9 and #11 then ride on it.
4. **#10 favors** and **#12 helpers**, small and safe, at any time.
5. **#1 one brain**, in the three steps above, each with a frozen-root A/B.
6. **#7** after Steve answers Q26.

**Every step:**
- `node scripts/check.js --quick`, and `node scripts/check.js` before a push;
- `node scripts/validate-ontology.js` when a `provides:` changes;
- a refreshed observer-neutral proof (`scripts/balance-proof-update.js`) when Game/controller/harness inputs change;
- a mutant per new test, run through `node scripts/mutation.js`.

Content check for each deletion: grep the deleted range for string literals of 40+ characters. Any authored line found moves to data before the code goes.
