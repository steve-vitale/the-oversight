# Minds lane: the class regression, the combat brain, other minds, trade for gear (2026-11-14)

Branch `worktree-agent-acfce603c57a303cd`, fast-forwarded to
`claude/phase0-truth-20261114` at `2ae5f48b9` before any work. "Base" below is
that commit (an export of it); "branch" is the lane's final tree (commits
`28162a2ba`, `1f3adfaf5`). Screening panels, not holdouts.

## 1. The named-class regression

### What the branch point showed

The decision-core note measured 11.3% -> 1.3% named among the living (72
seeds, seat off). At this branch point (the core plus the later merged lanes,
including the real draft) the same measure is 12.4% (48 seeds seat off) and
19.7% (24 seeds seat on): the real draft had already given part of it back,
but villagers were still far from the 50% target.

### Cause

A deed census (every `creditDeed` to a villager over a 150-day run, seeds
190394 and 190400) and a pick census showed three things:

1. **Most villager days earn no deed.** WATER was 228 of 498 dawn picks on
   190394 (`village_need` 0.73 on average when it won); HAVEN_CHORE, VISIT and
   errand FORAGE also earned nothing. The errand versions of acts the bearer
   is paid for were never credited: food carried home from a self-chosen
   forage errand (only the assigned duty credited `foraging`), a landed
   visit (`conversation`), a first walk on new ground (`discovery`, the
   bearer earns it per new tile), a snare catch (`trapping`). Fewer
   expeditions after the core (they did credit discovery) cut XP further.
2. **The dawn core never asked "does this earn me anything?"**, so a
   villager one deed from a level weighed it like any chore.
3. **The build brain had no pull toward ONE god path.** The System names a
   class only on a strict lead of 3+ magic abilities of one path; with the
   real draft dealing sheets from every kit and the usability term demoting
   most payoffs, picks spread across paths (top-path count 1 for 45 of 117
   living villagers, seat on).

The usability term, the veteran bank's x0.4 and grid intent were checked as
candidates in the earlier note; none of them alone explained it, and they
are unchanged here.

### Fix

- `villager-build.js`: `villagerCalling(vid)` (leading held path, else the
  old job's path) and a calling term in `buildScore`: +3 for an ability on
  the calling, -2 for one that would pull a rival path level with it; a leg
  of the class (fewer than 3 held on the calling) is never demoted as
  unusable. Villagers only (the bearer's bots score as before).
- `villager-brain.js`: a `growth` consideration — work that credits a deed
  on a track close to its next level (or the track the build needs) reads up
  to 1, work that earns nothing reads 0.8; believed village need flattens it.
- `villager-objectives.js` / `game.js`: the four missing deeds above, each
  with the bearer's own condition and the deed table's per-day cap.

Variants screened on 24 seeds (both modes): growth floor 0.8 vs 0.6 (0.6
lost the class gain), calling +3/-2 vs +4.5/-3 (stronger was worse: more
kept sheets, 21% named seat off). The chosen settings are the branch.

## 2-4. What was built

- **Combat brain** (`src/js/minds.js`, grid engine): `combatFocusTarget`
  chooses the foe (killable, threatening, on a wounded friend, already
  engaged by allies, trigger-bus leans); `villagerDecide` steps out of
  understood telegraph cells first and patches up any friend below 40%; a
  focus mark never keeps a cautious villager in reach of the nearest foe.
  `tbVillagerAbilityCast`'s 19-block first-match cascade is now scored
  offers on the subclass verbs' scale; `godpath.js villagerCastPlan` lets
  the two be compared; status interactions add to a stun's value. The
  survival floor (`fighterState` / `fighterShouldFlee`) is untouched.
  **Not done:** the field engine's ability cascade (`godpath.js fieldAct`)
  is still first-match (it is in lane B's file and was left alone).
- **Alien personas**: a `mind` record for each of the 12 in
  `alienPlayers.json`; `tbAlienTurn` reads `apChooseTarget`, `apKitTurn`
  and `apStrikeMod`. Eleven kit ids now do something (triage, game_sense,
  patient_aim, eagle_eye, diplomat, scrounger, squirrel_friend, rain_dancer,
  soft_step, adrenaline_control, third_eye) and five are strike passives
  (steady_hands, night_eyes, taste_vision, evidence_board, generous lines).
  `tracker`/`eyes_in_back` shape targeting. Kess hunts the bearer, Sable the
  frightened, Rax will not finish a wound, Sarge and Old Tam will not strike
  the nearly down, Pip and Howl choose on whim, Bibi gets bored and leaves.
- **Foreign villages / contenders**: `vaFamineChoice` (beg / raid / endure,
  by the village's people's temperaments and its opinion of Haven, old pace
  kept) and `contenderPresses` (temper, trust of the bearer, standing; mean
  near the old 10%). Deterministic rolls. Succession winners and tension
  drift are unchanged (still dice/drift).
- **Origin in the core**: `shared_origin` — social choices toward someone
  from the same home region read higher, most for a villager far from home.
- **Trade for gear**: `winPlanTraderGear` / `winPlanTradeForGear`; GEAR_UP
  buys a weapon or armor off a visitor's cart with pantry food when the
  village keeps 4 days per mouth after paying.

## Measured: survival panel (sweep-compare, competent, 150 days, one process per seed)

Seat off (`COMPETENT_SIT_POLICIES=`), 48 seeds 190391-190438:

| | base | branch |
|---|---|---|
| mean days | 113.8 | 119.4 |
| median days | 124 | 138 |
| reached day 150 | 12 | 16 |
| villages lost | 36 | 32 |
| runs reaching wave 5 | 18 | 21 |
| villager deaths | 235 | 240 |
| bearer deaths | 417 | 391 |
| villagers alive at end | 97 | 107 |
| **named class among the living** | 12 (12.4%) | 44 (41.1%) |
| ever named / ever lived | 26.1% | 50.8% |
| named among the living at day 90 / 120 / 150 | 20% / 17% / 20% | 43% / 46% / 52% |
| magic abilities per living villager | 2.08 | 3.13 |
| track XP per living villager | 50.6 | 76.7 |
| villager wave-4+ kills | 166 | 214 |
| veterans (wave-4 killers) / alive at end | 110 / 9 | 133 / 14 |
| expeditions launched | 893 | 942 |

Days per seed: branch longer on 23, shorter on 18, equal on 7; paired mean
+5.6 days, standard error 6.6. Large swings both ways (392 148>62,
394 144>64, 404 128>54, 428 140>47; 391 56>138, 405 41>150, 429 38>99).

The asked band alone (190391-190398, seat off): mean days 115.5 -> 108.8
(paired -6.8, se 22.1), reached day 150 1 -> 0, wave-4 kills by villagers
28 -> 41. Eight seeds cannot carry a survival claim; the 48-seed panel shows
no survival drop.

Seat on (defaults), 24 seeds 190391-190414:

| | base | branch |
|---|---|---|
| wins | 5 | 10 |
| villages lost | 7 | 7 |
| mean days | 84.2 | 84.7 |
| villager / bearer deaths | 77 / 106 | 79 / 98 |
| alive at end | 117 | 130 |
| named among the living | 23 (19.7%) | 44 (33.8%) |
| ever named / ever lived | 29.9% | 44.9% |
| villager wave-4+ kills | 26 | 55 |
| veterans / alive at end | 22 / 4 | 36 / 8 |

The final tree reproduces the screened variant run for run on all 24 seeds.

## Measured: scorecard (`SEEDS=190391-190406 POLICIES=capable,competent DAYS=150 JOBS=8`)

| | capable base | capable branch | competent base | competent branch |
|---|---|---|---|---|
| won | 15/16 | 15/16 | 4/16 | 6/16 |
| villages lost | 0 | 0 | 5 | 4 |
| doors lost at the Table | 1 | 1 | 7 | 6 |
| bearer deaths per run | 0.56 | 1.19 | 4.00 | 3.69 |
| wave 5 reached | 9 | 4 | 2 | 3 |
| doors | feared 2, relay 2, beloved 8, assimilated 1, witness 2 | feared 2, assimilated 3, witness 2, beloved 7, relay 1 | beloved 3, feared 1 | beloved 3, feared 3 |
| seats | full 2, lesser 13 | lesser 15 | lesser 4 | lesser 6 |
| gods | apex_predator, shepherd_of_the_dead, the_between | + voice_of_the_relay | shepherd_of_the_dead | apex_predator |
| synergies per run | 5.63 | 5.63 | 2.31 | 2.31 |
| abilities held per run | 5.94 | 6.00 | 4.44 | 4.75 |

Watch: capable bearer deaths doubled (9 -> 19 over 16 runs) and wave 5 fell
9 -> 4 with wins unchanged; the full seat went 2 -> 0. Not investigated in
this lane. [needs-eyes]

## Tests

Added (all with failing controls): `scripts/godpath/test-villager-class-growth.js`
(19), `test-combat-brain.js` (21), `test-other-minds.js` (22).
Changed on purpose: `scripts/test-foodpower-20261014.js` pins the old
14-cast cascade under `combatBrainOff` and adds a brain-on bound (the brain
stops at the cast line); `scripts/test-person-trust-20261108.js` errand
baseline re-measured twice, identical: EAT 41 -> 53, WATER 200 -> 228,
VISIT 9 -> 2, SEEK 22 -> 20 (entries 51 -> 63, trustedOpen 6 -> 7),
tolerance unchanged.

## Checks

`node scripts/check.js --quick`: 356 passed, 3 failed — the three known
proof-freshness failures (`test-measurement-proof-update.js`,
`test-measurement-workflow.js`, `test-phone-frame-proof.js`). The
observer-neutral proof and phone-frame receipts were not refreshed (Game
source changed; both stale by their own rules). `check-wired`: 0 unwired on
minds.js, villager-build.js, villager-brain.js, villager-objectives.js,
win-plan.js, villager-agency.js, encounters.js, alienPlayers.js, godpath.js,
engine/combat.js; villageAgency.js 1 (`aidVillage`, same as base); game.js
37 (same as base). No browser/phone proof of the new combat lines.
