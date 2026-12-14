// journey-succession-r333-20261205.js — SUCCESSION LEG r333: smiling-closer-after-grief census (r291 driver, rename-only fork; fresh band 118101-118108, EARLY_KILL_DAY=40 POST_DAYS=70, PREFIX env per run, default r333; prereg evidence/2026-12-05/journey-succession-r333-prereg.md)
// journey-succession-r291-20261127.js — SUCCESSION LEG r291: "LATELY-DISPLACER instrument (r288 design)"
// r291 = r280 driver, rename-only fork + LATELY-DISPLACER instrument (no
// game-code change in the pilot). Fresh band 34590-34613 + control 34403 +
// smoke 33998. driveConvo records latelyKind (a separate t2LatelyEvent
// read; RNG-pure, trajectory-neutral — relSnapFor untouched); tryWitSit
// records pre-drive griefAtStage/namingAtStage pure reads on fired
// witSits. The pilot (34590-34593) judges whether the naming debate
// displaces mourning; the fix (mourning above naming) is NOT in this
// driver — it lands only if the pilot confirms the inversion.
// r280 = r279 driver, rename-only fork. The game change this run: two
// fixes for the r279 findings — (1) drift-note stage directions bypass
// the repeat ledger (stageDirection opt on sayLine, conversation.js);
// (2) mourning second sittings steer away from the first sitting's shape
// (mournShapesServed village memory, convoTopics.js). The panel is a
// matched replay of the r279 band (seeds 34542-34565 + control 34403 +
// smoke 33998): the DRY-CENSUS dry hit (seed 34547) and the two
// MOURN-TEMPLATE repeats (34544, 34549) must be GONE. WIT-SIT v4 (r279,
// metric review: "v3 bought draw purity at the cost of draw count — 1
// sitting, 1 draw, 0 servings — and the one draw was nonverbal"):
// (1) the phase-A pre-death scan is RESTORED (v2 behavior, removed
// in v3); (2) the single-fresh-only gate is REMOVED (v2 behavior —
// multi-fresh windows stage again; single-fresh draws are still
// counted separately for the REL-WIT 3-draw floor); (3) LANGUAGE
// FILTER: a witness may sit only if the scholar shares a language
// with them (Game.commLevel(id).level !== 'none' — 'full' or
// 'partial' carry words; 'none' is a nonverbal sitting, gestures
// only, and cannot serve the witness variant). The picker takes the
// FIRST unused living witness WITH a shared language; (4) SKIP
// LEDGER: a witnessed death in the 0-1 day window that gets no
// sitting pushes a !fired record with a reason — no-living-witness
// (existing), no-shared-language (new), cap (new, checked after the
// candidate filter so a blocked candidate is visible) — once per
// death per reason; already-staged-twice deaths are not skips.
// finish() adds rec.witUnscanned: witnessed non-lineage person
// corpses with NO witSit record at all, with dayDied (the
// scan-timing miss measure). Cap stays 4/seed, double-staging per
// death stays. Expected: sittings back to ~r267 levels (5) with
// servable draws; if single-fresh draws come in below 3 again,
// REL-WIT returns INSUFFICIENT-DATA and the staging design gets
// revisited, not the game.
// transcript/tele filenames take process.env.PREFIX). WIT-SIT v2 (this
// run, r262 metric review: "stage MORE sittings per seed"): per-seed
// cap 2 -> 4, and a witnessed death may be staged TWICE — the second
// sitting lands the next day, while the death is still inside the 0-1
// day candidate window, with a DIFFERENT living witness. The 0-1 day
// window enforces consecutive fresh days by construction. Fired
// sittings carry sitSeq 1|2; a no-living-witness record is pushed only
// on the first attempt (a second-attempt miss is driver-logged only —
// prereg). The game change under test is ALREADY on the base: the r254
// multi-name witness variant in src/js/convoTopics.js (t2gen_lately
// multi-name branch gains the witness variant when the speaker
// witnessed the latest fresh dead). The screen leg runs the base (fix
// present); the control leg runs the same driver/seeds with the fix
// reverted in the worktree. The driver is identical across legs.
// WIT-SIT: in the post-death loop, after each 1-day runDays call,
// scan corpses() for person corpses that died since the last iteration
// (dayDied within 0-1 days) with populated witnesses, excluding lineage
// bearer deaths; the first such death per iteration (cap 4 sittings per
// seed) gets a driven mourning sitting the same day with the first living
// witness (not the bearer). Transcript ...-dplus<n>-WIT-<speaker>.txt,
// convoRead carries witSit:true + rel snapshot, rec.witSits records the
// staging. r262 instrument: relSnapFor records freshPersonN (person
// corpses died within 0-3 days of the sitting day — the game's fresh
// window), so the analyzer can count driven mourning sittings that land
// in multi-name windows. Fresh screen band 34411-34416 + smoke 33998
// control, on current master (base 320165c5a) WITH the r224 F4a/F4b/F4c
// dry-line fixes, the r225 F5 settled-favor variants, the r226 F6
// dry-opener guard, the r228 C3c stale-favor + F2 narration-quote
// guards, the r231 (social-life) C3d recap-live-want fix, the r231
// MOURN-TEMPLATE fix ({mname} resolved after the pick, so mourning
// templates dedupe by template, not by dead person's name), the r232
// REL-MOURN fix (relationship-aware mourning variants, gated on bond /
// waveKillLog / corpse witnesses), and the r254 multi-name witness
// variant in place. The r233 analyzer adds the REL-VET revised
// denominator (opener draws in both-veteran convos) and the
// WITNESS-CENSUS section; the r254 analyzer adds the WIT- transcript
// prefix and a WIT-SIT section; the r262 analyzer adds a MULTI-NAME
// SITTING descriptive count.
// Pre-registration: evidence/2026-11-24/journey-succession-r280-prereg.md
// journey-succession-r155-20261107.js — SUCCESSION LEG r155 (adoption of r147): "NEWCOMER-CHANNEL CAP"
// driven convo with the bearer (or the checkpoint convo counts when it ran
// first); the probe record carries arrivalDplus/probeDplus and
// deadlineDplus = max(arrival, probe) + 14, scored analyzer-side off
// bondDaily. The r142 d+3 stranger probe is kept unchanged (saturation
// datapoint, descriptive this run). Instrument only, zero src/js changes.
// Pre-registration: evidence/2026-11-18/journey-succession-r245-prereg.md
// journey-succession-r133-20261104.js — SUCCESSION LEG r133 (provenance header, kept)
// journey-succession-r119-20261103.js — SUCCESSION LEG r119: "THE SUCCESSOR'S SECOND LIFE" (provenance header, kept)
// r119 = r117 driver (names, seeds, mode only) + PICKCTX (one declared addition).
// PICKCTX: the Game.playerDeath wrapper snapshots pick-time state (trust map
// copy + npcIds() list + dead-bearer bond entries) BEFORE the real call and
// again AFTER it returns, and pushes one pickCtx record per bearer-changing
// call (same condition as the chain recorder). Read-only copies; the wrapper
// writes nothing back into Game state. Analyzer-side: post-snapshot rank of
// the successor among npcIds candidates (game rule: candidates sorted by
// trust desc, candidates[0] wins — ledger.js "successor: the village
// chooses. Trust decides").
// Pre-registration: evidence/2026-11-03/journey-succession-r119-prereg.md
// journey-succession-r117-20261103.js — SUCCESSION LEG r117: "SENT-VANISH MECHANISM"
// r117 = r97 driver (names, seeds, mode only). NO logic change: the chain
// recorder, fifth-kill probe, and disposition instrument are r97's verbatim.
// The r117 question (sent-vanish mechanism) is answered ANALYZER-side by
// VANISH-CLASSIFY in analyze-journey-succession-r117-20261103.js.
// Instrument only, zero src/js changes (no-compete with tackle-succession).
// Pre-registration: evidence/2026-11-03/journey-succession-r117-prereg.md
// (r97 header kept below for provenance)
// journey-succession-r97-20261103.js — SUCCESSION LEG r97: "FIFTH HANDOFF INTEGRITY"
// r97 = r91 driver (names, seeds, EVID, mode only) + CHAIN RECORDER: chain
// handoffs are recorded inside the playerDeath wrapper at the moment of
// death (r91's per-iteration comparison collapsed same-iteration double
// handoffs — 28152 day 71 recorded once as Ava->Catalina); the old
// end-of-iteration check survives only as a bypass sweep. + FIFTH_KILL_DPLUS:
// a fifth scripted handoff mid-window (real playerDeath) with
// relPreDeath5/relPost5/inh5/fifthDeath records, chain entries tagged
// scriptedFifth=true, and analyzer-side quintuple-keyed end columns.
// Same matched seeds/config as r75/r79, POST_DAYS extended 55 -> 70 so the
// fifth kill (fourth + 10) lands ~d+61 since first death with ~9 days of
// fifth-bearer life; CONVO_DAYS gains 64 (fifth-bearer voice checkpoint).
// Instrument only, zero src/js changes (no-compete with tackle-succession).
// Pre-registration: evidence/2026-11-03/journey-succession-r97-prereg.md
// (r79 header kept below for provenance)
// journey-succession-r70-20261030.js — SUCCESSION LEG r70: "SIBLING SEAM TRACE"
// r70 = r64 driver verbatim (names, date, EVID, mode only) + SAYTRACE:
// sayLine fellBack/null wrappers + deflection-pool-draw wrappers with
// caller stack sites, so each sibling deflection in a driven transcript can
// be attributed to RUN-BLOCK / SELF-BLOCK / DLG-DIRECT draw / UNJOINED.
// No game change. Pre-registration:
// evidence/2026-10-30/journey-succession-r70-prereg.md
// journey-succession-r64-20261030.js — SUCCESSION LEG r64: "FULL-RUN SEAM RE-PROOF"
// r64 = r56 driver verbatim (names, date, EVID, mode only); the new
// instrument is analyzer-side (analyze-journey-succession-r64-20261030.js
// SEAM SCAN over the driven transcripts). Pre-registration:
// evidence/2026-10-30/journey-succession-r64-prereg.md
// journey-succession-r64-20261030.js — SUCCESSION LEG r64: "SECOND HANDOFF INTEGRITY" (r56 title, kept below for provenance)
// r64 = r55 driver + CHAIN additions for r55's leftovers (see prereg
// evidence/2026-10-30/journey-succession-r64-prereg.md): SECOND_KILL_DPLUS
// forces a second scripted handoff mid-window (real playerDeath) with
// relPreDeath2/relPost2/inh2/secondDeath records, and relEnd is dual-keyed
// (origSuccId + final bearer) so chained seeds stop mixing live + phantom
// end columns. Instrument only, zero src/js changes.
// journey-succession-r55-20261030.js — SUCCESSION LEG r55: "SUCCESSOR RELATIONSHIPS + HISTORY CARRYOVER"
// r55 = r54 driver + REL instrument for tackle-all item 5's unmeasured half:
// do the successor's friendships, rivalries, and deeds-as-NPC carry into
// bearer life? Instrument only, zero src/js changes (same no-compete
// decision as r54: tackle-succession owns the item-5 build; this run
// measures master for it). Pre-registration:
// evidence/2026-10-30/journey-succession-r55-prereg.md
//   (a) REL snapshots: village.bonds / groups / conflicts / grievances /
//       state.codex.deeds / state.codex.people[vid].depth.deeds /
//       pairAffinity matrix, at relPre, relPreDeath (scripted only,
//       same-day), relPost, relD14, relEnd. Person-deed reads are direct
//       state reads — never personDepth(), which creates a record.
//   (b) BOND-PARTNER convos: at d+3 and d+14, one driven convo with the
//       successor's strongest-bond living partner from relPost (highest
//       depth, then v), when not already among the top-2-by-trust —
//       filed as bond transcripts for the sense-read.
// journey-succession-r55-20261030.js — SUCCESSION LEG r54: "SUCCESSOR INHERITANCE BASELINE"
// r54 = r53 driver + inheritance instrument for tackle-all item 5 (the
// taken-over villager must feel purpose-made, not blank/reset). This run
// MEASURES master before tackle-succession lands its build — instrument
// only, zero src/js changes. If blanks are found they are documented for
// tackle-succession, not fixed here (a competing Lane B succession change
// would collide with the owning workstream).
//   (a) INH-PRE: snapshotVillagers extended per villager — pack item ids,
//       worn item ids, plantKnowledge list, trust entry — so every mantle
//       candidate's lived life is on record before the death.
//   (b) INH-DEAD: scripted path captures the dead bearer's full pre-death
//       scholar state (pack/worn ids, codex plant list, codex skill list,
//       abilities, trust) before playerDeath. Organic path cannot (death
//       already happened at detection): inhPreScholar = null, named.
//   (c) INH-POST + INH-D3: every dead-bearer pre-death item id located
//       among successor pack/worn, bearer corpse items, pantry, other
//       living villagers' pack/worn, prep stash — or VANISHED (id absent
//       from every scanned location; ids are types, not serials, so the
//       disposition reports presence counts per location, never pretend
//       piece identity). Knowledge/skill/ability comparisons: dead-bearer
//       codex vs successor NPC record pre-death vs successor scholar
//       state post-handoff.
// No game change. Pre-registration: evidence/2026-10-27/journey-succession-r54-prereg.md
// journey-succession-r53-20261027.js — SUCCESSION LEG r53: "DEED-CALLER + TEACH-NEW"
// r53 = r52 driver + two instrument additions for r52's metric-review next steps:
//   (a) DEED-CALLER: every deedLedger entry carries `site` (first .js stack
//       frame outside the driver wrapper, like the r50 bump trap) plus
//       `stackHead` (first 4 such frames), so the analyzer can map each
//       deed to its policy path (teachRound, convo teach, donateHaul,
//       daily gated donateSurplus, other) instead of guessing from gates.
//   (b) TEACH-NEW is analyzer-side on r52's targetKnowsBefore field:
//       any teachPlant deed with targetKnowsBefore === false, by caller.
// No game change. Pre-registration: evidence/2026-10-27/journey-succession-r53-prereg.md
// journey-succession-r52-20261027.js — SUCCESSION LEG r52: "TIGHTENED W1d + DEED-TRIGGER"
// r52 = r51 driver + two instrument additions for r51's metric-review next steps:
//   (a) DEED-CALL CONTEXT: every deedLedger entry carries its call-time
//       context — args summary, scholar kcal/cap, pantry kcal, hall gate,
//       and (for teachPlant) whether the target already knew the plant.
//   (b) DEED-OPPORTUNITY SNAPSHOT: every post-death day records a
//       deedContext entry (codex plants, teachable pairs, kcal gate, pack
//       kcal, pantry kcal, hall gate, deeds that day), so the analyzer can
//       contrast deed days against no-deed days gate by gate.
// No game change. Pre-registration: evidence/2026-10-27/journey-succession-r53-prereg.md
// journey-succession-r51-20261026.js — SUCCESSION LEG r51: "DONATION-JOIN + DEED-WHEN-THIN"
// r51 = r50 driver + two instrument additions for r50's metric-review next steps:
//   (a) DONATION LINES: every officeCallMove carries donationLines — the call's
//       own lines matching /Donated .*Trust \+/i (the _creditPantryGift voice,
//       which bypasses bumpTrust). The analyzer joins transitions to donation
//       moves directly instead of inferring from deed-day presence.
//   (b) PANTRY ON OFFICE DAILY: every officeDaily entry carries pantryKcal,
//       so the analyzer can cross-tab post-death deeds against pantry level
//       (thin < 15,000 kcal vs fed) and test the r50 26055 seed class — a
//       successor who never deeds while the village starves.
//   (c) C1v2 DROPPED (r50 was its final run); C1v3 remains the transition rule.
// No game change. Pre-registration: evidence/2026-10-26/journey-succession-r51-prereg.md
// journey-succession-r50-20261026.js — SUCCESSION LEG r50: "MIXED REGIME + MUTATION-SITE TRUST TRAP + SOLO-CREEP LONG WINDOW"
// r50 = r49 driver + three instrument additions for r49's metric-review next steps:
//   (a) BUMP TRAP (mutation site): Game.bumpTrust wrapped post-death; every
//       call logged (day, villager, before/after actual delta, reason, stack
//       site). Each runDays call's bump slice rides on its officeCallMove;
//       each convo window's slice rides on its convoWindowMove. A trust-map
//       mover with NO bump entry in its call window is a direct-assignment
//       candidate — the residual writer class day-join could never see.
//   (b) LONG WINDOW: POST_DAYS=45 in production runs + convo checkpoint
//       d+45, to test whether solo-office creep runs away or stays bounded.
//   (c) MG2v2 ONLY + A1 RETIRED + C1v2 FINAL RUN: old MG2 computed but not
//       judged; armor maps kept for continuity with no verdict; C1v2
//       reported alongside binding C1v3 for the last run, then dropped.
// No game change. Pre-registration: evidence/2026-10-26/journey-succession-r50-prereg.md
// r49 = r48 driver + five instrument additions for r48's metric-review next steps:
//   (a) C1v3 TRANSITION RULE: a daily transition (prevEntry -> entry) is
//       covered by a callMove on the ENTRY's day OR a convoWindowMove on the
//       PREVIOUS entry's day (r48: convo moves d19/d26 manifested as daily
//       transitions d20/d27 — same-day C1v2 missed on the letter).
//   (b) MG2v2 MEAL-LINE REGEX: halfVoiceMeal counts ONLY a daySay line
//       matching /^Village meal: .*\(Half ration/ (the real meal line);
//       r48's old /Half ration/ regex false-alarmed on the safetynet
//       hunger-advice beat. Old MG2 kept for continuity, not judged.
//   (c) A1v2 ARMOR HOLDER IDENTITY: armorMap records, per location, the
//       HOLDER (villager first name for worn/pack, corpse villagerId for
//       corpses) plus a deadBearerAccess proof at post-handoff (does
//       Game.vpOf(oldId) return the just-died bearer's record?).
//   (d) OVER-CAUSE: finish() records rec.overCause (over, villageLost,
//       won, alive, pantryEnd, last 5 say lines) for every seed.
//   (e) WRITER-SITE SPIKE (analyzer-side, no driver change): trust moves
//       cross-tabbed by deedLedger presence on the same day.
// No game change. Pre-registration: evidence/2026-10-26/journey-succession-r50-prereg.md
// r48 = r47 driver + four instrument additions for r47's documented gaps:
//   (a) MIXED REGIME: seeds 26031-26035, 2 day-5 + 3 mature (EARLY_KILL_DAY
//       5 / 40) — r47's V1 was vacuous young and the office-lags split
//       needs a mature re-test.
//   (b) CONVO-WINDOW CAPTURE: office entry snapshotted again AFTER the
//       driven-convo block each post-loop iteration; deltas vs the day's
//       officeDaily entry become convoWindowMoves, so C1v2 covers the
//       26021-day-21 class (a move between snapshots that neither
//       officeDaily nor callMoves could see).
//   (c) E1b MOVER-NAMING: each trust-move callMove records whether its
//       lines NAME any of its own movers — the finer classifier r47's
//       metric review proposed after whole-call presence failed to
//       discriminate.
//   (d) ARMOR INTRADAY MAPS: bark_armor (and all def.armor items) mapped
//       across scholar pack/worn/prepStash, pantry, living + DEAD
//       villagers' worn/packs, corpses' items, and villager.stashed —
//       snapshotted pre-death, post-handoff, d+1/2/3, ledger checkpoints,
//       and chain handoffs, to narrow the succession-loss thread (a bark
//       piece leaving every scanned location at a mantle pass).
// No game change. Pre-registration: evidence/2026-10-26/journey-succession-r50-prereg.md
// r47 = r46 driver + three instrument additions for r46's documented gaps:
//   (a) ECHO V2B: v2 minus inventory-transfer lines (/^You take /i), reported
//       alongside v2; the M3 bar moves to v2b (r45 metric review).
//   (b) CALL-SCOPED OFFICE ATTRIBUTION: for every post-death runDays call
//       that moves the office entry, the call's own say lines (bucketed)
//       plus the per-villager trust-map diff across that call — narrowing
//       r45's day census (~500 lines) to the call that actually moved it.
//   (c) DIED-BETWEEN watch kept (opportunistic; cannot be forced honestly).
// No game change. Pre-registration: evidence/2026-10-25/journey-succession-r47-prereg.md
// r45 = r44 driver + three instrument additions for r43's documented gaps:
//   (a) ECHO V2: week-2 say-log name matches WITHOUT the villager-talk format
//       restriction, reported side-by-side with r43's old filter on the SAME logs.
//   (b) ALL DEATHS: every chain mantle in the post window recorded with a
//       fallen/lineage cause lookup at detection; UNKNOWN reported, never guessed.
//   (c) OFFICE DAILY: office entry snapshotted every post-death day; movement
//       days listed with that day's public-event say lines (or 'none').
// No game change. Pre-registration: evidence/2026-10-24/journey-succession-r44-prereg.md
// Journey leg 7: death of the player character, the mantle passing, the new
// bearer's life. LANE B.
//
// LEG QUESTION (pre-registered, MEASUREMENT.md §9-12, 14): r38 left the
// trust-trap as a design datum (seed 20004: d10 death → successor trust 16 →
// 13 half-ration nights, trust 16→16 no self-heal). Steve ruled 2026-10-23:
// the trust<30 half-ration in villageMeal is for NEW villagers only (the
// original body / recent arrivals) — a taken-over ESTABLISHED villager eats
// full at any trust. "It's about the village not the villager." The ruling
// is landed on master. This run VERIFIES it in the wild:
//   (a) MG2: across every post-death day on every seed, an established
//       successor (bodyIsNew=false) is NEVER half-rationed (kcal>=1500) and
//       NEVER hears "Half ration". One violation = REAL BUG (regression).
//   (b) MG1 (unit proof): new-body and newcomer gates still fire — covered
//       by scripts/test-succession-meal-gate-20261024.js (12/12).
//   (c) regression: funeral arc (M1), vouch contract (M2a), machinery (M4)
//       still hold under r37/r38's bars; successor trust-climb vs r38's 16→16.
//   (d) people check (M5): sense-read transcripts, successor first-days
//       voice under the character-differentiation code.
//
// PROFILE: competent policy. Phase A: real competent play (40d, or
// EARLY_KILL_DAY for the trust-trap re-test). Kill via the REAL playerDeath
// ('a hushwolf') at the first day >= the phase-A length. Post-death: 14 days
// of REAL competent play as the successor. Death-aware stop (+10d tail).
// Funeral arc observed in the wild; burial act script-driven at d+3 AFTER
// recording whether the competent policy did it organically.
//
// BINDING METRICS (§14):
//   MG2 (meal gate, THE question): 0 violations on 4/4 seeds (established
//       successor half-rationed or voiced). A single violation = REAL BUG.
//   M1 (funeral arc): >=3/4 deaths produce (a) the death beat naming the
//       bearer, (b) recoverBearer <redacted> 2 days, (c) the burial act completable.
//       Kill rule: >=2/4 deaths with NO recoverBearer -> SUBSTRATE-MISSING.
//   M2a (vouch contract): on EVERY seed with >=1 eligible voucher (living
//       roster, not the successor, trust >= 60 at the funeral), the vouch
//       say line fires. A single eligible-but-silent seed = REAL BUG.
//   M3 (social echo, r37's bar stands): on >=3/4 seeds, >=2 true-name
//       mentions of the dead bearer in VILLAGER TALK within 7 days of death.
//       Descriptor, not the question — NOT re-scored.
//   M4 (machinery): 4/4 mantles clean (linOk + moOk).
//   M5 (people check): 0 identity failures across sense-read transcripts.
//
// SEED PLAN: 20011 (EARLY_KILL_DAY=12 — re-tests r38's trust-trap regime;
// seed 20004 there showed 13 half-ration nights; r41 must show ZERO),
// 20012–20014 (standard d40 kill, successor +14d).
// Usage: SEED=25001 EARLY_KILL_DAY=10 node scripts/journey-succession-r44-20261024.js
//        SEED=25003 node scripts/journey-succession-r44-20261024.js  (standard 40d phase A)

// Output: JSON record to stdout; narrative + transcripts to stderr.
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, runDays } = require('./sim-harness');
const { competent } = require('./policies/competent');

const SEED = parseInt(process.env.SEED || '25001', 10);
const KILL_CAUSE = 'the expedition'; // r127: scripted kills carry the exact expedition cause string (game.js:8934)
const PHASE_A_DAYS = parseInt(process.env.EARLY_KILL_DAY || '40', 10); // r41: env-override for the trust-trap regime re-test
const POST_DAYS = parseInt(process.env.POST_DAYS || '30', 10);
const SECOND_KILL_DPLUS = parseInt(process.env.SECOND_KILL_DPLUS || '0', 10); // r64: 0 = control (no second kill)
const THIRD_KILL_DPLUS = parseInt(process.env.THIRD_KILL_DPLUS || '0', 10); // r79: 0 = control (no third kill; measured from secondDeath.day)
const FOURTH_KILL_DPLUS = parseInt(process.env.FOURTH_KILL_DPLUS || '0', 10); // r79: 0 = control (no fourth kill; measured from thirdDeath.day)
const FIFTH_KILL_DPLUS = parseInt(process.env.FIFTH_KILL_DPLUS || '0', 10); // r117: 0 = control (no fifth kill; measured from fourthDeath.day)
const EVID_DIR = path.join(ROOT, 'evidence', process.env.EVID_DATE || '2026-12-11');
// r262 TWO-LEG PANEL (prereg): the control and arm legs share one EVID
// dir; PREFIX separates their transcripts/tele/stdout filenames so the
// legs never collide. Runner passes PREFIX=r262ctl / r262arm.
const PREFIX = process.env.PREFIX || 'r341';
const SAY_CAP = 15000;
const CONVO_DAYS = [3, 7, 14, 30, 45, 53, 64]; // r79: 53 = fourth-bearer voice checkpoint (fourth kill lands ~d+50); r117: 64 = fifth-bearer voice checkpoint (fifth kill lands ~d+61)

function firstName(n) { return String(n || 'Someone').split(' ')[0]; }
function rawName(Game, vid) {
  try { const rc = ((Game.state.village || {}).rosterChars || {})[vid]; if (rc && rc.name) return rc.name; } catch (e) {}
  try { const ch = (Game.data.villagers || []).find(x => x.id === vid); if (ch && ch.name) return ch.name; } catch (e) {}
  return String(vid).slice(0, 12);
}
function dayOf(Game) { try { return Game.state.scholar.day || 0; } catch (e) { return 0; } }
function trustOf(Game, vid) { try { return ((Game.state.village || {}).trust || {})[vid] || 0; } catch (e) { return 0; } }
function livingRoster(Game) {
  const v = Game.state.village || {};
  return (v.roster || []).filter(id => {
    try { const vp = Game.vpOf(id); return vp && !vp.dead; } catch (e) { return true; }
  });
}
function corpses(Game) {
  try { return (typeof Game.corpses === 'function' ? Game.corpses() : Game.corpses) || []; } catch (e) { return []; }
}
function bearerCorpse(Game, oldId) {
  return corpses(Game).find(c => c && c.villagerId === oldId) || null;
}

// r42 helpers: pre-death villager records (parity) + scholar snapshots (function).
function scholarAbilityIds(Game) {
  try { return ((Game.state.scholar || {}).abilities || []).map(a => (a && (a.id || a)) || a).filter(Boolean); } catch (e) { return []; }
}
// r54: item id extraction (shared by the inheritance instrument; armorMap's
// armorItemIdOf below does the same job for armor only).
function itemIdOf(it) {
  if (!it) return null;
  if (typeof it === 'string') return it;
  return it.itemId || it.id || null;
}
function snapshotVillagers(Game) {
  const out = {};
  try {
    const v = Game.state.village || {};
    for (const id of livingRoster(Game)) {
      let vp = null;
      try { vp = (typeof Game.vpOf === 'function') ? Game.vpOf(id) : null; } catch (e) {}
      out[id] = {
        name: firstName(rawName(Game, id)),
        abilities: ((v.npcAbilities || {})[id] || []).slice(),
        // r54-fix: npcSkills[vid] is an ARRAY of skill ids (tracks.js) —
        // Object.keys gave indices ("0","1",...), not skills.
        skills: Array.isArray(((v.npcSkills || {})[id])) ? ((v.npcSkills || {})[id]).slice() : Object.keys(((v.npcSkills || {})[id] || {})),
        xp: JSON.parse(JSON.stringify(((v.npcXp || {})[id] || {}))),
        know: Object.keys(((v.npcKnow || {})[id] || {})),
        // r54 INH-PRE: the villager's lived life — pack/worn items, plant
        // knowledge, trust entry — as of the morning before the death day.
        invPack: vp ? (vp.items || []).map(itemIdOf).filter(Boolean) : [],
        invWorn: vp ? Object.keys(vp.equipped || {}).map(k => itemIdOf(vp.equipped[k])).filter(Boolean) : [],
        plantKnow: ((v.plantKnowledge || {})[id] || []).slice(),
        trust: Math.round(trustOf(Game, id)),
      };
    }
  } catch (e) {}
  return out;
}
function scholarSnap(Game) {
  try {
    const s = Game.state.scholar || {}, cx = Game.state.codex || {};
    const tr = s.tracks || {};
    let xpTotal = 0; for (const t of Object.keys(tr)) xpTotal += (tr[t] && tr[t].xp) || 0;
    const plants = cx.plants || {};
    const skills = cx.skills || {};
    const abils = cx.abilities || {};
    return {
      day: dayOf(Game),
      abilities: scholarAbilityIds(Game),
      xpTotal, levelUpQueue: ((s.levelUpQueue || []).length),
      codexPlants: Object.keys(plants).length,
      codexSkills: Array.isArray(skills) ? skills.length : Object.keys(skills).length,
      codexAbilities: Object.keys(abils).length,
    };
  } catch (e) { return { day: dayOf(Game), abilities: [], xpTotal: 0, levelUpQueue: 0, codexPlants: 0, codexSkills: 0, codexAbilities: 0 }; }
}

// r55 REL SNAPSHOT: the successor's social life as state, not story.
// bonds/groups/conflicts/grievances/codex-deeds/person-deeds/affinity,
// all direct state reads. personDeeds reads state.codex.people[vid].depth
// directly — NEVER Game.personDepth(), which creates a depth record when
// missing and would make the instrument a state writer. A missing person
// entry is recorded as noEntry:true (itself a finding), never created.
function relSnap(Game) {
  const out = { day: dayOf(Game), selfId: null, bonds: [], groups: [], conflicts: [],
    grievances: [], codexDeeds: [], personDeeds: {}, affinity: {}, affinityNames: {} };
  try {
    out.selfId = Game.villagerId || null;
    const v = Game.state.village || {};
    const bonds = v.bonds || {};
    for (const k of Object.keys(bonds)) {
      const bnd = bonds[k] || {};
      const parts = String(k).split('|');
      out.bonds.push({ key: k, a: parts[0] || null, b: parts[1] || null,
        aName: firstName(rawName(Game, parts[0])), bName: firstName(rawName(Game, parts[1])),
        v: bnd.v || 0, depth: bnd.depth || 0 });
    }
    out.groups = (v.groups || []).map(g => ({ members: (g.members || []).slice(),
      memberNames: (g.members || []).map(id => firstName(rawName(Game, id))) }));
    out.conflicts = (v.conflicts || []).map(c => ({ a: c.a || null, b: c.b || null,
      aName: firstName(rawName(Game, c.a)), bName: firstName(rawName(Game, c.b)),
      tension: c.tension || 0, resolved: !!c.resolved }));
    out.grievances = (((v.betrayal || {}).grievances || [])).map(g => ({ by: g.by || null,
      against: g.against || null, byName: firstName(rawName(Game, g.by)),
      againstName: firstName(rawName(Game, g.against)), kind: g.kind || null,
      severity: g.severity || 0, day: g.day || 0 }));
    const cx = Game.state.codex || {};
    out.codexDeeds = (cx.deeds || []).map(d => ({ vid: d.vid || null,
      name: firstName(rawName(Game, d.vid)), type: d.type || null,
      text: String(d.text || '').slice(0, 160), day: d.day || 0 }));
    const people = cx.people || {};
    const living = livingRoster(Game);
    for (const id of living) {
      out.affinityNames[id] = firstName(rawName(Game, id));
      const e = people[id];
      const dd = (e && e.depth) || null;
      out.personDeeds[id] = dd
        ? { name: firstName(rawName(Game, id)), count: (dd.deeds || []).length,
            deeds: (dd.deeds || []).map(x => ({ text: String(x.text || '').slice(0, 160), day: x.day || 0, type: x.type || null })),
            closed: !!dd.closed }
        : { name: firstName(rawName(Game, id)), count: null, deeds: null, closed: null, noEntry: true };
    }
    for (const id of living) {
      out.affinity[id] = {};
      for (const oid of living) {
        if (oid === id) continue;
        try { out.affinity[id][oid] = (typeof Game.pairAffinity === 'function') ? Game.pairAffinity(id, oid) : null; }
        catch (e2) { out.affinity[id][oid] = null; }
      }
    }
  } catch (e) { out.error = String(e && e.message); }
  return out;
}
// r55: strongest-bond living partner of vid in a REL snapshot (highest
// depth, then v). Returns { partnerId, partnerName, v, depth } or null.
function relTopPartner(Game, snap, vid) {
  try {
    const living = new Set(livingRoster(Game));
    let best = null;
    for (const b of (snap.bonds || [])) {
      const other = (b.a === vid) ? b.b : (b.b === vid) ? b.a : null;
      if (!other || !living.has(other)) continue;
      if (!best || (b.depth || 0) > best.depth || ((b.depth || 0) === best.depth && (b.v || 0) > best.v)) {
        best = { partnerId: other, partnerName: other === b.a ? b.aName : b.bName, v: b.v || 0, depth: b.depth || 0 };
      }
    }
    return best;
  } catch (e) { return null; }
}


// r187 TALKREQ/BOND-DAILY helpers: bond keys are sorted "a|b" (betrayal.js
// bondKey). Reads only; never writes Game state.
function bondKeySet(Game) {
  try {
    const out = new Set();
    for (const k of Object.keys((Game.state.village || {}).bonds || {})) out.add(k);
    return out;
  } catch (e) { return new Set(); }
}
function pairBondedFromSet(set, a, b) {
  if (!a || !b || a === b) return false;
  return set.has(a < b ? a + '|' + b : b + '|' + a);
}
function bondNamePair(Game, k) {
  const p = String(k).split('|');
  return { a: p[0] || null, b: p[1] || null,
    aName: firstName(rawName(Game, p[0])), bName: firstName(rawName(Game, p[1])) };
}

// r54 INHERITANCE helpers — all reads guarded, a failed read yields an
// empty list / null, never a throw, so the instrument cannot change
// competent-play behavior.
function scholarInvIds(Game) {
  try {
    const sc = Game.state.scholar || {};
    return {
      pack: (sc.inventory || []).map(itemIdOf).filter(Boolean),
      worn: Object.keys(sc.equipped || {}).map(k => itemIdOf(sc.equipped[k])).filter(Boolean),
    };
  } catch (e) { return { pack: [], worn: [] }; }
}
function codexSkillList(Game) {
  try {
    const sk = ((Game.state.codex || {}).skills || {});
    return Array.isArray(sk) ? sk.slice() : Object.keys(sk);
  } catch (e) { return []; }
}
// r54 INH-POST disposition: for each distinct dead-bearer pre-death item id,
// the count found in each location at snapshot time. Ids are types, not
// serials (bark_armor repeats), so presence — not piece identity — is the
// claim: presentSuccessor / presentAnywhere / vanished (absent everywhere).
function itemDisposition(Game, itemIds, newId, oldId) {
  const ids = [...new Set((itemIds || []).filter(Boolean))];
  const count = {}; for (const id of ids) count[id] = { id, preN: 0, succPackN: 0, succWornN: 0, corpseN: 0, pantryN: 0, livingPackN: 0, livingWornN: 0, prepStashN: 0, stashedN: 0 };
  for (const id of (itemIds || []).filter(Boolean)) if (count[id]) count[id].preN++;
  const tally = (loc, list) => { for (const it of (list || [])) { const iid = itemIdOf(it); if (iid && count[iid]) count[iid][loc]++; } };
  try {
    const sc = Game.state.scholar || {};
    tally('succPackN', sc.inventory || []);
    tally('succWornN', Object.keys(sc.equipped || {}).map(k => sc.equipped[k]));
    try { const ps = (typeof Game.prepStash === 'function') ? Game.prepStash() : (sc.prepStash || []); tally('prepStashN', ps || []); } catch (e) {}
    tally('pantryN', (Game.state.village || {}).pantry || []);
    const roster = ((Game.state.village || {}).roster || []);
    for (const vid of roster) {
      if (vid === newId) continue;
      let vp = null;
      try { vp = (typeof Game.vpOf === 'function') ? Game.vpOf(vid) : null; } catch (e) {}
      if (!vp) continue;
      tally('livingWornN', Object.keys(vp.equipped || {}).map(k => vp.equipped[k]));
      tally('livingPackN', vp.items || []);
      // r54-fix: stashed personal belongings (rosterChars stashed) were
      // unscanned in v1 — a "vanished" item may have been stashed.
      try { const rc = ((Game.state.village || {}).rosterChars || {})[vid]; tally('stashedN', (rc && rc.stashed) || []); } catch (e) {}
    }
    const c = bearerCorpse(Game, oldId);
    if (c) tally('corpseN', c.items || []);
  } catch (e) {}
  return ids.map(id => {
    const r = count[id];
    const presentSuccessor = (r.succPackN + r.succWornN) > 0;
    const presentAnywhere = (r.succPackN + r.succWornN + r.corpseN + r.pantryN + r.livingPackN + r.livingWornN + r.prepStashN + r.stashedN) > 0;
    return Object.assign(r, { presentSuccessor, presentAnywhere, vanished: !presentAnywhere });
  });
}
function pantryKcal(Game) {
  try {
    let k = 0;
    for (const it of ((Game.state.village || {}).pantry || [])) k += ((it.kcalEach || 0) * (it.units || 1));
    return Math.round(k);
  } catch (e) { return 0; }
}

// r52 DEED-TRIGGER helpers — all reads guarded, a failed read yields null
// (never a throw), so the instrument cannot change competent-play behavior.
function scholarKcal(Game) {
  try { const k = (Game.state.scholar || {}).kcal; return (typeof k === 'number') ? Math.round(k) : null; } catch (e) { return null; }
}
function kcalCap(Game) {
  try { const c = (typeof Game.kcalCap === 'function') ? Game.kcalCap() : null; return (typeof c === 'number') ? Math.round(c) : null; } catch (e) { return null; }
}
function hallGated(Game) {
  try { return (typeof Game.havenStoresAccess === 'function') ? (Game.havenStoresAccess() === 'none') : null; } catch (e) { return null; }
}
function packKcal(Game) {
  try {
    let k = 0;
    for (const it of ((Game.state.scholar || {}).inventory || [])) k += ((it.kcalEach || 0) * (it.units || 1));
    return Math.round(k);
  } catch (e) { return null; }
}
function codexPlants(Game) {
  try { return Object.keys(((Game.state.codex || {}).plants || {})); } catch (e) { return []; }
}
// r52 TEACHABLE PAIRS: (codex plant, living non-bearer villager) pairs where
// the villager's plantKnowledge lacks the plant — the same sources the
// competent policy's teachRound reads (codex plants + village.plantKnowledge),
// counted, not gated through Game.plantKnown (whose direction teachRound's
// own comment flags as suspect). A zero here means teaching has nothing to teach.
function teachablePairs(Game) {
  try {
    const known = codexPlants(Game);
    if (!known.length) return 0;
    const vv = Game.state.village || {};
    const roster = livingRoster(Game).filter(id => id !== Game.villagerId);
    let n = 0;
    for (const pid of known) {
      for (const vid of roster) {
        const vk = (vv.plantKnowledge && vv.plantKnowledge[vid]) || [];
        if (!vk.includes(pid)) n++;
      }
    }
    return n;
  } catch (e) { return null; }
}
function targetKnowsPlant(Game, vid, pid) {
  try {
    const vk = (((Game.state.village || {}).plantKnowledge || {})[vid]) || [];
    return vk.includes(pid);
  } catch (e) { return null; }
}
function argSummary(args) {
  try {
    return args.map(a => {
      if (a == null) return String(a);
      if (typeof a === 'string' || typeof a === 'number') return String(a);
      return JSON.stringify(a).slice(0, 120);
    }).slice(0, 4);
  } catch (e) { return []; }
}

// r48 ARMOR MAP (armorstock-census pattern + the missing locations):
// every def.armor item id per location; bark_armor subset per location.
// Locations: scholar pack / worn / prepStash, village pantry, living
// villagers' worn + packs, DEAD villagers' worn + packs (vpOf without
// the living filter — armorstock skipped these), corpses' items
// (corpse.items, cf. game.js corpse-loot writes), villager.stashed
// (personal belongings on rosterChars). All reads guarded: a missing
// accessor yields an empty list, never a throw. Piece identity: ids may
// repeat (bark_armor is a type, not a serial), so the analyzer tracks
// COUNTS per location, not pretend piece identity.
function armorItemIdOf(it) {
  if (!it) return null;
  if (typeof it === 'string') return it;
  return it.itemId || it.id || null;
}
function armorMap(Game, focusId) {
  const LOCS = ['scholarPack', 'scholarWorn', 'scholarPrepStash', 'pantry',
    'livingWorn', 'livingPack', 'deadWorn', 'deadPack', 'corpses', 'stashed'];
  const locs = {}; for (const l of LOCS) locs[l] = [];
  const holders = {}; // r49 A1v2: holder -> { worn: [armor ids], pack: [armor ids] }
  const corpseHolders = {}; // r49 A1v2: corpse villagerId -> [armor ids]
  const hold = (who, kind, iid) => {
    if (!iid) return;
    const h = (holders[who] = holders[who] || { worn: [], pack: [] });
    h[kind].push(iid);
  };
  try {
    const defs = (Game.data && Game.data.items) || [];
    const defById = {}; for (const d of defs) if (d && d.id) defById[d.id] = d;
    const isArmor = (iid) => !!(iid && defById[iid] && defById[iid].armor);
    const push = (loc, it) => { const iid = armorItemIdOf(it); if (isArmor(iid)) locs[loc].push(iid); return iid; };
    const s = Game.state.scholar || {};
    for (const it of (s.inventory || [])) push('scholarPack', it);
    for (const k of Object.keys(s.equipped || {})) push('scholarWorn', s.equipped[k]);
    try {
      const ps = (typeof Game.prepStash === 'function') ? Game.prepStash() : (s.prepStash || []);
      for (const it of (ps || [])) push('scholarPrepStash', it);
    } catch (e) {}
    for (const it of ((Game.state.village || {}).pantry || [])) push('pantry', it);
    const roster = ((Game.state.village || {}).roster || []);
    for (const vid of roster) {
      if (vid === Game.villagerId) continue;
      let vp = null;
      try { vp = (typeof Game.vpOf === 'function') ? Game.vpOf(vid) : null; } catch (e) {}
      if (!vp) continue;
      const stem = vp.dead ? 'dead' : 'living';
      const who = firstName(rawName(Game, vid));
      try { for (const k of Object.keys(vp.equipped || {})) { const iid = push(stem + 'Worn', vp.equipped[k]); if (isArmor(iid)) hold(who, 'worn', iid); } } catch (e) {}
      try { for (const it of (vp.items || [])) { const iid = push(stem + 'Pack', it); if (isArmor(iid)) hold(who, 'pack', iid); } } catch (e) {}
      try {
        const rc = ((Game.state.village || {}).rosterChars || {})[vid];
        for (const it of ((rc && rc.stashed) || [])) push('stashed', it);
      } catch (e) {}
    }
    for (const c of corpses(Game)) {
      try { for (const it of (c.items || [])) { const iid = push('corpses', it); if (isArmor(iid)) (corpseHolders[c.villagerId || ('corpse#' + (c.id || '?'))] = corpseHolders[c.villagerId || ('corpse#' + (c.id || '?'))] || []).push(iid); } } catch (e) {}
    }
  } catch (e) { locs.error = String(e && e.message); }
  const bark = {};
  for (const l of LOCS) bark[l] = (locs[l] || []).filter(id => id === 'bark_armor');
  // r49 A1v2: bark holders (who holds each bark piece, by location class).
  const barkHolders = {};
  for (const who of Object.keys(holders)) {
    const bw = (holders[who].worn || []).filter(id => id === 'bark_armor').length;
    const bp = (holders[who].pack || []).filter(id => id === 'bark_armor').length;
    if (bw || bp) barkHolders[who] = { worn: bw, pack: bp };
  }
  const barkCorpseHolders = {};
  for (const who of Object.keys(corpseHolders)) {
    const n = (corpseHolders[who] || []).filter(id => id === 'bark_armor').length;
    if (n) barkCorpseHolders[who] = n;
  }
  // r49 A1v2: dead-bearer access proof — does vpOf(focusId) return the
  // just-died bearer's record at this snapshot, and what does it carry?
  let focusAccess = null;
  if (focusId) {
    try {
      const vp = (typeof Game.vpOf === 'function') ? Game.vpOf(focusId) : null;
      if (vp) {
        const defs = (Game.data && Game.data.items) || [];
        const defById = {}; for (const d of defs) if (d && d.id) defById[d.id] = d;
        const isA = (iid) => !!(iid && defById[iid] && defById[iid].armor);
        const w = Object.keys(vp.equipped || {}).map(k => armorItemIdOf(vp.equipped[k])).filter(isA);
        const p = (vp.items || []).map(armorItemIdOf).filter(isA);
        focusAccess = { found: true, dead: !!vp.dead, worn: w, pack: p };
      } else focusAccess = { found: false };
    } catch (e) { focusAccess = { found: false, error: String(e && e.message) }; }
  }
  return { locs, bark, holders, corpseHolders, barkHolders, barkCorpseHolders, focusAccess };
}

// r43: TRUST PANEL — the leg's two dials, read at the same checkpoint.
//   office  = trust[newId]: the inheritance-formula entry (ledger.js
//             playerDeath: 40% old office + 40% successor's own record +
//             vouch bonus, floor 10). This is what r39-r42 quoted as
//             "successor trust".
//   village = the living roster's own entries (trust[other]): how much
//             each OTHER villager trusts the new scholar. Mean/median/n>=60
//             tell whether the village itself warms, whatever the office
//             entry does. The two dials need not move together: convo/deed
//             gains land on the villager acted on, not on the office entry.
function trustPanel(Game, newId) {
  try {
    const v = Game.state.village || {};
    const others = livingRoster(Game).filter(id => id !== newId);
    const ts = others.map(id => Math.round(trustOf(Game, id))).sort((a, b) => a - b);
    const mean = ts.length ? ts.reduce((a, b) => a + b, 0) / ts.length : 0;
    const median = ts.length ? ts[Math.floor(ts.length / 2)] : 0;
    return {
      office: Math.round(trustOf(Game, newId)),
      villageMean: Math.round(mean * 10) / 10,
      villageMedian: median,
      villageN: ts.length,
      villageGe60: ts.filter(t => t >= 60).length,
      villageGe40: ts.filter(t => t >= 40).length,
      villageLt30: ts.filter(t => t < 30).length,
      per: others.map(id => ({ id: firstName(rawName(Game, id)), t: Math.round(trustOf(Game, id)) })),
    };
  } catch (e) { return { office: 0, villageMean: 0, villageMedian: 0, villageN: 0, error: e.message }; }
}
function trustClass(d) {
  if (d >= 3) return 'climb';
  if (d <= -3) return 'fall';
  return 'flat';
}

// r46: CALL-SCOPED trust map — living roster id -> rounded trust, for
// per-call diffs across a runDays call.
function trustMap(Game) {
  const out = {};
  try { for (const id of livingRoster(Game)) out[id] = Math.round(trustOf(Game, id)); } catch (e) {}
  return out;
}

// r70 SAYTRACE context: set by driveConvo, read by the sayLine /
// pool-draw wrappers in main(), cleared by main() after each driven convo.
let currentPick = null;
let currentConvoTag = null;

// REL-MOURN (journey-succession r245 2026-11-18): relationship snapshot
// for the analyzer's REL join. Read once per driven convo, right after
// startConvo, when the lately event is the one the convo will speak
// from. Returns null unless the lately event is a named mourning —
// non-mourning convos carry no relationship to judge. The snapshot
// records the raw relationship facts (bond v/depth, veteran flags,
// witnessed) AND the gated verdicts from t2MournRel, so the analyzer
// judges servings against the same gate the pools used. A snapshot is
// per (dplus, speaker): the driver never drives the same speaker twice
// at one checkpoint (talked-set + bond-partner guards), so the join key
// is unique per seed.
function relSnapFor(Game, vid) {
  try {
    const ev = (typeof Game.t2LatelyEvent === 'function') ? Game.t2LatelyEvent(vid) : null;
    if (!ev || ev.kind !== 'mourning' || !ev.name) return null;
    const rel = (typeof Game.t2MournRel === 'function') ? Game.t2MournRel(vid, ev) : { bondClose: false, bothVet: false, witnessed: false };
    const deadId = (ev && (ev.deadId || ev.bearerId)) || null;
    let bondV = null, bondDepth = null, speakerVet = false, deadVet = false;
    try {
      const gb = (typeof Game.bondGet === 'function' && deadId) ? Game.bondGet(vid, deadId) : null;
      if (gb) { bondV = gb.v || 0; bondDepth = gb.depth || 0; }
      const log = ((Game.state || {}).waveKillLog || []);
      speakerVet = log.some(e => e && (e.by || null) === vid);
      deadVet = deadId ? log.some(e => e && (e.by || null) === deadId) : false;
    } catch (e) {}
    // r262 instrument: freshPersonN — person corpses died within 0-3 days
    // of the sitting day (the game's fresh-mourning window), same reads as
    // the WIT-SIT scan. Lets the analyzer count driven mourning sittings
    // that land in multi-name windows (freshPersonN>=2). Null when the
    // corpses/day reads fail; never blocks the snapshot.
    let freshPersonN = null;
    try {
      const curDay = (typeof dayOf === 'function') ? dayOf(Game) : null;
      const all = (typeof corpses === 'function') ? (corpses(Game) || []) : [];
      if (curDay != null) freshPersonN = all.filter(c => c && (c.kind === 'person' || c.kind === 'villager') && c.dayDied != null && (curDay - c.dayDied) >= 0 && (curDay - c.dayDied) <= 3).length;
    } catch (e) {}
    return { deadId, deadName: ev.name || null, bondV, bondDepth, bondClose: !!rel.bondClose, speakerVet, deadVet, bothVet: !!rel.bothVet, witnessed: !!rel.witnessed, freshPersonN };
  } catch (e) { return null; }
}

// Honest convo driver (r26-r38, verbatim): sense-read only.
function driveConvo(Game, vid, tag, maxTurns) {
  currentConvoTag = tag;
  currentPick = null;
  maxTurns = maxTurns || 14;
  const out = [`## ${tag} — ${firstName(rawName(Game, vid))} on d${dayOf(Game)} (trust ${trustOf(Game, vid)})`];
  let refused = false;
  const picked = [];
  try {
    const r = Game.startConvo(vid);
    if (r && (r.refused || r.ended)) refused = true;
  } catch (e) { return { text: out.join('\n') + ' (startConvo threw: ' + e.message + ')', refused: 'throw', flags: {} }; }
  const c0 = Game.convoGet(vid);
  if (refused || !c0 || !c0.active) {
    return { text: out.join('\n') + '\n(convo refused or never opened)', refused, flags: { want: (c0 && c0.want && c0.want.id) || 'none' } };
  }
  // r333 header markers (r322 metric review): engine reads at sitting
  // time, pure reads only — commLevel (none = NV sitting) and
  // convoGriefLive, so the census classifies on what the engine saw,
  // not a retro proxy.
  try {
    const comm = (typeof Game.commLevel === 'function') ? Game.commLevel(vid) : null;
    const gl = (typeof Game.convoGriefLive === 'function') ? Game.convoGriefLive(vid) : null;
    out[0] += ` [comm=${comm ? comm.level : '?'} griefLive=${gl}]`;
  } catch (e) {}
  const rel = relSnapFor(Game, vid);
  // r291 LATELY-KIND: the lately event kind at this sitting, read
  // separately from relSnapFor (which stays untouched so the REL joins
  // can't be corrupted by opener-served mourning lines). t2LatelyEvent
  // is RNG-pure (no Math.random in convoTopics.js:415-830, verified
  // 2026-11-27), so this extra call is trajectory-neutral.
  let latelyKind = null;
  try {
    const evL = (typeof Game.t2LatelyEvent === 'function') ? Game.t2LatelyEvent(vid) : null;
    latelyKind = evL ? (evL.kind || null) : null;
  } catch (e) {}
  for (let t = 0; t < maxTurns; t++) {
    const choices = Game.convoChoices(vid) || [];
    if (!choices.length) { out.push('(no choices offered)'); break; }
    const c = Game.convoGet(vid);
    let pick = choices.find(x => /^want:/.test(x.id) && !/favor/i.test(x.text || ''));
    if (!pick) pick = choices.find(x => /^want:/.test(x.id));
    if (!pick) pick = choices.find(x => /^(dlg:help|dlg:details)$/.test(x.id));
    if (!pick) {
      const fb = choices.find(x => !/^(leave|bye|goodbye|dlg:cant|dlg:commit)/.test(x.id) && !picked.includes(x.id));
      if (fb) { pick = fb; }
      else pick = choices.find(x => x.id === 'dlg:cant') || null;
    }
    if (!pick || /^(leave|bye|goodbye)/.test(pick.id)) break;
    picked.push(pick.id);
    out.push(`> YOU PICK [${pick.id}] ${(pick.text || '').slice(0, 110)}`);
    currentPick = pick.id;
    try { Game.convoTurn(vid, pick.id); } catch (e) { out.push(`(turn threw: ${e.message})`); break; }
    const cc = Game.convoGet(vid);
    if (!cc || !cc.active) { out.push('(conversation ended by the engine)'); break; }
  }
  try { Game.endConvo(vid, 'left'); } catch (e) {}
  const cf = Game.convoGet(vid);
  const lines = [];
  for (const e2 of ((cf && cf.transcript) || [])) {
    lines.push(`${e2.who === 'you' ? 'YOU' : 'NPC'}: ${String(e2.text).slice(0, 500)}`);
  }
  const txt = lines.join('\n');
  out.push('\n### FULL TRANSCRIPT');
  out.push(lines.join('\n'));
  return { text: out.join('\n'), refused: false, flags: { want: (cf && cf.want && cf.want.id) || 'none' }, fullText: txt, rel: rel || null, latelyKind: latelyKind || null };
}

async function main() {
  const { Game } = await loadGame({ seed: SEED, mode: 'succession-r123', fullTelemetry: true });
  await setupGame(Game);
  const E = console.error;
  if (!fs.existsSync(EVID_DIR)) fs.mkdirSync(EVID_DIR, { recursive: true });
  const rec = {
    seed: SEED, mode: 'succession-r123', notes: [], anomalies: [],
    convoReads: [], convoLines: [], sayTrace: [], poolDraws: [], identityTrips: [], identityTripsRaw: [],
    trustPanels: [], deedLedger: [], deedContext: [], chainDeaths: [], officeDaily: [], officeMoves: [],
    officeCallMoves: [], convoWindowMoves: [], officeDailyPostConvo: [], armorMaps: [], bumpLog: [],
    funeral: {}, organicBurial: { respects: false, bury: false },
    mantleFine: [], mantleSamples: [], sleepRolls: [], // r187 FINE MANTLE PROBE
  };

  const sayLog = [];
  const _say = Game.say;
  let capturing = true;
  let endDay = null; // set at the end of the post-death loop; finish() may run early
  // r117 EARLY-FINISH HOIST: finish() runs on the death-aware stop path
  // (village over before any kill, main line ~978) BEFORE the death block
  // declares handoffStart/oldFirst/deathDay/vouchers — on seed 31201
  // that was a TDZ ReferenceError at finish, losing the whole record.
  // Hoisted here (assigned at their original sites below); the death
  // path is unchanged, and a skipped seed now writes its record with
  // m2a 'n/a (none eligible)' instead of crashing.
  let handoffStart = 0, oldFirst = null, deathDay = null, vouchers = [];
  // r41b: TRUE DEATH DAY. An organic death is detected one runDays-call AFTER
  // it happens (the call advances through the death into the next day), so
  // dayOf(Game) at detection is death-day+1. The funeral beats (vouch, death
  // beat) fire INSIDE playerDeath on the true day — a window built on the
  // detected day misses them (20012: vouch fired d16, window was d17-d19).
  // Capture the day at playerDeath entry; the code's own snapshot.
  let trueDeathDay = null;
  // r117 CHAIN RECORDER: every bearer handoff is recorded at the moment of
  // death, inside the playerDeath wrapper (organic deaths route through
  // playerDeath exactly like scripted kills). The old per-iteration
  // comparison collapsed a same-iteration double handoff into one entry
  // (r91 seed 28152 day 71: Ava died organically, then the forced fifth
  // kill fired on Petra — recorded once as Ava->Catalina). The wrapper
  // sees both deaths separately, so chainDeaths counts true handoffs.
  // Gated on chainRecording: the leg's first death (phase A) is rec.death,
  // not a chain entry, and the scripted-flag lets do not exist yet then.
  let chainBearer = null, chainRecording = false;
  let currentIter = 0; // r117: post-death loop iteration stamped on chain entries (split-resolution: same-day vs same-iteration)
  // r117 KEEPSAKE CAPTURE (prereg Q1): per-playerDeath say buffer, independent
  // of the capped sayLog, so every chain entry + the leg-death record carry
  // keepsakeLineFired. pdKeepsakeCurrent is non-null ONLY inside a wrapper
  // playerDeath call; sweep-recorded entries get null (not observed in-call).
  let insidePlayerDeath = false, pdSayBuffer = [], pdKeepsakeCurrent = null, lastPdKeepsake = null;
  const pdCalls = []; // r127 FUNERAL-INCALL: uncapped per-playerDeath say buffer copy (independent of capped sayLog)
  function recordChain(deadId, nid, fl, via) {
    try {
      let fCause = null, lCause = null;
      // A fallen entry with a day but no cause is UNKNOWN, not 'known by day'.
      try { const fe = ((Game.state.village || {}).fallen || []).find(x => x && (x.villagerId === deadId || (x.name && String(x.name).split(' ')[0] === firstName(rawName(Game, deadId))))); if (fe) fCause = fe.cause || null; } catch (e) {}
      try { const le = ((typeof Game.lineage === 'function' ? Game.lineage() : []) || []).filter(x => x && x.villagerId === deadId); if (le.length) lCause = le[le.length - 1].cause; } catch (e) {}
      rec.chainDeaths.push({ detectedDay: dayOf(Game), iter: currentIter, deadFirst: firstName(rawName(Game, deadId)), newFirst: firstName(rawName(Game, nid)), fallenCause: fCause || null, lineageCause: lCause || null, causeKnown: !!(fCause || lCause), scriptedSecond: !!fl.second, scriptedThird: !!fl.third, scriptedFourth: !!fl.fourth, scriptedFifth: !!fl.fifth, via: via || 'playerDeath', keepsakeLineFired: pdKeepsakeCurrent ? pdKeepsakeCurrent.fired : null, keepsakeLineText: pdKeepsakeCurrent ? pdKeepsakeCurrent.text : null });
      rec.armorMaps.push({ at: 'chain-handoff', day: dayOf(Game), map: armorMap(Game) }); // r48 A1
      rec.notes.push(`chain mantle: ${firstName(rawName(Game, deadId))} -> ${firstName(rawName(Game, nid))} d${dayOf(Game)} cause=${fCause || lCause || 'UNKNOWN'}`);
      deaths++; chainBearer = nid;
    } catch (e) { /* recorder must never break the game flow */ }
  }
  const _pd = Game.playerDeath && Game.playerDeath.bind(Game);
  if (_pd) {
    Game.playerDeath = function (cause) {
      const pdEntryDay = dayOf(Game); // r127: day at playerDeath entry (before any day advance inside)
      if (trueDeathDay == null) { try { trueDeathDay = dayOf(Game); } catch (e) {} }
      const deadBefore = Game.villagerId;
      pdSayBuffer = []; pdKeepsakeCurrent = null; insidePlayerDeath = true;
      // r123 PICKCTX pre snapshot (read-only copies; substring bond capture is
      // a superset — the analyzer matches bond-key segments exactly).
      let pickPre = null;
      try {
        const vPre = Game.state.village || {};
        let npcPre = [];
        try { npcPre = (typeof Game.npcIds === 'function' ? Game.npcIds() : []) || []; } catch (e2) { console.warn('[r123 pickctx] npcIds pre', e2); }
        const bondsPre = {};
        try { for (const k of Object.keys(vPre.bonds || {})) { if (deadBefore != null && k.indexOf(deadBefore) !== -1) bondsPre[k] = { v: (vPre.bonds[k] || {}).v || 0, depth: (vPre.bonds[k] || {}).depth || 0 }; } } catch (e2) { console.warn('[r123 pickctx] bonds pre', e2); }
        pickPre = { trust: Object.assign({}, vPre.trust || {}), npcIds: npcPre.slice(), deadBonds: bondsPre };
      } catch (e) { console.warn('[r123 pickctx] pre', e); }
      // r123 PICKCTX2 (decomposition instrument): capture every npcIds() call
      // made inside the real death call, with the trust map at that moment.
      // Core's pick reads npcIds() AFTER the agency bonus lands, so one of
      // these calls is the exact pick-time input; the analyzer finds it by
      // checking which call's trust-sorted list puts the successor first.
      let pickNpcCalls = [];
      let npcOrig = null;
      try {
        if (typeof Game.npcIds === 'function') {
          npcOrig = Game.npcIds;
          const _npcOrig = npcOrig;
          Game.npcIds = function () {
            const res = _npcOrig.apply(this, arguments);
            try { if (insidePlayerDeath) pickNpcCalls.push({ trust: Object.assign({}, (Game.state.village || {}).trust || {}), list: (res || []).slice() }); } catch (e2) { console.warn('[r123 pickctx2] npc call', e2); }
            return res;
          };
        }
      } catch (e) { console.warn('[r123 pickctx2] wrap', e); }
      const out = _pd(cause);
      try { if (npcOrig) Game.npcIds = npcOrig; } catch (e) { console.warn('[r123 pickctx2] restore', e); }
      insidePlayerDeath = false;
      // r187 FINE MANTLE PROBE: the mantle-latency question, decided at the
      // exact moment playerDeath returns. flippedImmediate == true means
      // the game passes the mantle synchronously (ledger.js sets
      // villagerId inside playerDeath); any coarse latency > 0 on such a
      // death is driver sampling. flippedImmediate == false (newId still
      // the dead bearer, or null) is a real game-side deferral.
      try {
        let linDay = null;
        try { const lin = (typeof Game.lineage === 'function' ? Game.lineage() : []) || []; const ll = lin[lin.length - 1] || {}; linDay = (ll.day != null ? ll.day : null); } catch (e2) {}
        rec.mantleFine.push({ entryDay: pdEntryDay, returnDay: dayOf(Game), cause: cause || null,
          oldId: deadBefore, newIdAfter: Game.villagerId,
          flippedImmediate: (deadBefore != null && Game.villagerId != null && Game.villagerId !== deadBefore),
          over: !!Game.over, lineageDay: linDay });
      } catch (e) { console.warn('[r187 mantleFine] record', e); }
      try {
        const hit = pdSayBuffer.find(x => String(x.text || '').indexOf('goes into the ground with them') !== -1);
        pdKeepsakeCurrent = { fired: !!hit, text: hit ? String(hit.text).slice(0, 160) : null };
        lastPdKeepsake = pdKeepsakeCurrent;
      } catch (e) { pdKeepsakeCurrent = { fired: false, text: null }; lastPdKeepsake = pdKeepsakeCurrent; }
      // r123 PICKCTX post snapshot (closest to the core sort's input: the
      // agency death bonus lands inside the real call, between pre and post).
      let pickPost = null;
      try {
        const vPost = Game.state.village || {};
        let npcPost = [];
        try { npcPost = (typeof Game.npcIds === 'function' ? Game.npcIds() : []) || []; } catch (e2) { console.warn('[r123 pickctx] npcIds post', e2); }
        pickPost = { trust: Object.assign({}, vPost.trust || {}), npcIds: npcPost.slice() };
      } catch (e) { console.warn('[r123 pickctx] post', e); }
      try {
        if (chainRecording && deadBefore != null && Game.villagerId != null && Game.villagerId !== deadBefore) {
          recordChain(deadBefore, Game.villagerId, { second: secondKillThisIter, third: thirdKillThisIter, fourth: fourthKillThisIter, fifth: fifthKillThisIter }, 'playerDeath');
        }
      } catch (e) { console.warn('[r123 pickctx] chain', e); }
      // r123 PICKCTX: gated ONLY on a bearer change, NOT on chainRecording —
      // the first (organic, phase-A) death fires before the recorder arms,
      // and the pick question is about that first handoff most of all.
      try {
        if (deadBefore != null && Game.villagerId != null && Game.villagerId !== deadBefore) {
          rec.pickCtxs = rec.pickCtxs || []; rec.pickCtxs.push({ deadId: deadBefore, newId: Game.villagerId, pre: pickPre, post: pickPost, npcCalls: pickNpcCalls });
        }
      } catch (e) { console.warn('[r123 pickctx] push', e); }
      pdKeepsakeCurrent = null; // r117: sweep-recorded entries must read null, never a stale call's flag (lastPdKeepsake keeps the value for rec.inh)
      try { pdCalls.push({ deadId: deadBefore, newId: Game.villagerId, entryDay: pdEntryDay, cause: cause || null, lines: pdSayBuffer.map(x => ({ day: x.day, text: x.text })) }); } catch (e) {} // r127 FUNERAL-INCALL
      return out;
    };
  }
  // r187 SLEEP-ROLL SAMPLER + MANTLE SAMPLE SERIES: every day roll records
  // (dayBefore, dayAfter, bearer). A roll > 1 day is a day skipped by any
  // once-per-day observer — the r117 sampling mechanism, observed directly.
  // sampleMantle is also called after every runDays call (phase A + post
  // window) and after the scripted kill, so the fine latency per death is
  // first-sample-day-with-new-bearer minus death day. Call-through only;
  // the wraps never change game behavior.
  const sampleMantle = (tag) => { try { rec.mantleSamples.push({ day: dayOf(Game), bearer: Game.villagerId, tag: tag || null }); } catch (e) {} };
  if (typeof Game.sleep === 'function') {
    const _sleep = Game.sleep.bind(Game);
    Game.sleep = function (...a) {
      const d0 = dayOf(Game); const b0 = Game.villagerId;
      const r = _sleep.apply(this, a);
      try { rec.sleepRolls.push({ dayBefore: d0, dayAfter: dayOf(Game), bearerBefore: b0, bearerAfter: Game.villagerId, skipped: ((dayOf(Game) - d0) > 1) }); } catch (e) {}
      sampleMantle('sleep');
      return r;
    };
  }
  sampleMantle('start');
  Game.say = function (t) {
    const s = String(t || '');
    if (capturing) {
      sayLog.push({ day: dayOf(Game), text: s.slice(0, 800) });
      if (sayLog.length > SAY_CAP) sayLog.shift();
    }
    if (insidePlayerDeath) pdSayBuffer.push({ day: dayOf(Game), text: s.slice(0, 800) }); // r117 keepsake capture: uncapped, capturing-independent
    return _say ? _say.call(this, t) : undefined;
  };
  // r70: SAYTRACE — trace every no-repeat fallback to its mechanism.
  // Wraps sayLine (records fellBack + null-return with pre-call ledger
  // state and opts flags) and the two deflection-pool draws (records the
  // returned line + caller stack sites, so a dry line drawn directly by a
  // dlg handler is distinguishable from a sayLine fallback draw).
  // Behaviour unchanged: every call is forwarded, return preserved.
  let _sayLineRaw = null, _sayLineOrig = null;
  const _poolRaw = {};
  const saySite = () => {
    const sites = [];
    try {
      const st = (new Error().stack || '').split('\n').slice(1);
      for (const ln of st) {
        if (/journey-succession|sim-harness/.test(ln)) continue;
        const m = ln.match(/([A-Za-z0-9_./-]+\.js:\d+:\d+)/);
        if (m) { sites.push(m[1]); if (sites.length >= 3) break; }
      }
    } catch (e) {}
    return sites;
  };
  if (typeof Game.sayLine === 'function') {
    _sayLineRaw = Game.sayLine;
    _sayLineOrig = Game.sayLine.bind(Game);
    Game.sayLine = function (vid, line, opts) {
      let key = null, preSelf = false, preRun = false;
      try {
        const c = Game.convoGet(vid);
        const chunks = Game.convoSplitBeats(String(line == null ? '' : line));
        key = (chunks[0] || '').trim();
        preSelf = !!(c && (c.saidLinesConvo || []).indexOf(key) !== -1);
        const rl = (typeof Game.convoRunLedger === 'function') ? Game.convoRunLedger() : [];
        preRun = !!(rl && rl.indexOf(key) !== -1);
      } catch (e) {}
      const r = _sayLineOrig(vid, line, opts);
      try {
        const c = Game.convoGet(vid);
        const fellBack = !!(c && c._sayFellBack);
        // Empty-line nulls (silence beats calling sayLine with no line) are
        // noise, not deflections: only a blocked non-empty line is traced.
        if ((fellBack || (r == null && key)) && rec.sayTrace.length < 5000) {
          rec.sayTrace.push({ day: dayOf(Game), vid: (typeof vid === 'string') ? firstName(rawName(Game, vid)) : String(vid),
            tag: currentConvoTag, pick: currentPick, key: (key || '').slice(0, 160),
            preSelf, preRun, diegeticAct: !!(opts && opts.diegeticAct), inviteBeat: !!(opts && opts.inviteBeat),
            structural: !!(opts && opts.structural), fellBack, nullReturn: r == null,
            returned: String(r == null ? '' : r).slice(0, 160), sites: saySite() });
        }
      } catch (e) {}
      return r;
    };
  }
  for (const fn of ['convoDryLine', 'convoSelfRepeatLine']) {
    if (typeof Game[fn] !== 'function') continue;
    _poolRaw[fn] = Game[fn];
    const orig = Game[fn].bind(Game);
    const pool = (fn === 'convoDryLine') ? 'dry' : 'self';
    Game[fn] = function (vid) {
      const r = orig(vid);
      try {
        if (rec.poolDraws.length < 5000) {
          rec.poolDraws.push({ day: dayOf(Game), vid: (typeof vid === 'string') ? firstName(rawName(Game, vid)) : String(vid),
            pool, tag: currentConvoTag, pick: currentPick, line: String(r == null ? '' : r).slice(0, 160), sites: saySite() });
        }
      } catch (e) {}
      return r;
    };
  }

  const _bury = Game.buryCorpse && Game.buryCorpse.bind(Game);
  const _respects = Game.payRespects && Game.payRespects.bind(Game);
  Game.buryCorpse = function (id) { rec.organicBurial.bury = true; return _bury ? _bury(id) : null; };
  Game.payRespects = function (id) { rec.organicBurial.respects = true; return _respects ? _respects(id) : null; };

  // r43: DEED LEDGER — wrap the deed APIs the competent policy uses, and
  // record each post-death call with the target's trust before/after.
  // Wrappers only record once postDeathActive is set (after the handoff);
  // before that they pass through untouched. Behaviour is unchanged:
  // every call is forwarded and its return value preserved.
  let postDeathActive = false;
  const _deedOrig = {};
  for (const fn of ['teachPlant', 'giveFood', 'treatVillager', 'comfort', 'donateToPantry']) {
    if (typeof Game[fn] !== 'function') continue;
    _deedOrig[fn] = Game[fn].bind(Game);
    Game[fn] = (function (name, orig) {
      return function (...args) {
        if (!postDeathActive) return orig(...args);
        const a0 = args[0];
        const vidLabel = (typeof a0 === 'string') ? firstName(rawName(Game, a0)) : ('pantry#' + a0);
        const tb = (typeof a0 === 'string') ? Math.round(trustOf(Game, a0)) : null;
        // r53 DEED-CALLER: capture the caller stack BEFORE the call runs
        // (same extraction shape as the r50 bump trap: first .js frames
        // outside this driver file). site = first frame, stackHead =
        // first 4, so the analyzer can tell a haul donation from the
        // daily gated donation and a teachRound lesson from a convo teach.
        let deedSite = null; const deedStackHead = []; let deedSiteRaw = null;
        try {
          const st = (new Error().stack || '').split('\n').slice(1);
          for (const ln of st) {
            // Skip the driver wrapper AND the sim-harness method wrapper
            // (Object.w in sim-harness.js): the real caller is the frame
            // after both. Without the harness skip, every deed reports the
            // harness wrapper as its site (proof-seed catch, r53).
            if (/journey-succession|sim-harness/.test(ln)) continue;
            const m = ln.match(/([A-Za-z0-9_./-]+\.js:\d+:\d+)/);
            if (m) {
              deedStackHead.push(ln.trim().slice(0, 200));
              if (!deedSite) { deedSite = m[1]; deedSiteRaw = ln.trim().slice(0, 200); }
              if (deedStackHead.length >= 4) break;
            }
          }
          if (!deedSite) deedSite = (st[0] || '').trim().slice(0, 160);
        } catch (e) {}
        // r52 DEED-CALL CONTEXT: snapshot the gates BEFORE the call runs.
        const ctxBefore = { scholarKcal: scholarKcal(Game), kcalCap: kcalCap(Game),
          pantryKcalAtCall: pantryKcal(Game), hallGated: hallGated(Game),
          targetKnowsBefore: (name === 'teachPlant' && typeof a0 === 'string' && args[1] != null)
            ? targetKnowsPlant(Game, a0, args[1]) : null };
        let r, ok = true, err = null;
        try { r = orig(...args); } catch (e) { ok = false; err = e.message; }
        const ta = (typeof a0 === 'string') ? Math.round(trustOf(Game, a0)) : null;
        rec.deedLedger.push({ day: dayOf(Game), deed: name, vid: vidLabel, site: deedSite, siteRaw: deedSiteRaw, stackHead: deedStackHead,
          trustBefore: tb, trustAfter: ta, delta: (tb != null && ta != null) ? (ta - tb) : null, ok, err,
          argsJson: argSummary(args), scholarKcal: ctxBefore.scholarKcal, kcalCap: ctxBefore.kcalCap,
          pantryKcalAtCall: ctxBefore.pantryKcalAtCall, hallGated: ctxBefore.hallGated,
          targetKnowsBefore: ctxBefore.targetKnowsBefore,
          kcalGateOpen: (ctxBefore.scholarKcal != null && ctxBefore.kcalCap != null)
            ? (ctxBefore.scholarKcal > ctxBefore.kcalCap * 1.5) : null });
        if (!ok) throw new Error(err);
        return r;
      };
    })(fn, _deedOrig[fn]);
  }

  // r50: BUMP TRAP — wrap Game.bumpTrust at the mutation site. Recorded
  // only once postDeathActive (same gating as deeds). Behaviour unchanged:
  // forwarded with the original `this`, return value preserved, errors
  // rethrown after recording. before/after are the ACTUAL trust values
  // (post progressive-gain adjustment), so delta === after - before by
  // construction. site = first stack frame naming a .js file:line after
  // the wrapper frames (eval'd game code reports its file when available;
  // otherwise the raw stack head is kept truncated).
  let _bumpOrig = null;
  if (typeof Game.bumpTrust === 'function') {
    _bumpOrig = Game.bumpTrust.bind(Game);
    Game.bumpTrust = function (vid, n, reason) {
      if (!postDeathActive) return _bumpOrig(vid, n, reason);
      const tb = (typeof vid === 'string') ? Math.round(trustOf(Game, vid) * 100) / 100 : null;
      let r, ok = true, err = null;
      try { r = _bumpOrig(vid, n, reason); } catch (e) { ok = false; err = e.message; }
      const ta = (typeof vid === 'string') ? Math.round(trustOf(Game, vid) * 100) / 100 : null;
      let site = null;
      try {
        const st = (new Error().stack || '').split('\n').slice(1);
        for (const ln of st) {
          if (/bumpTrust|journey-succession/.test(ln)) continue;
          const m = ln.match(/([A-Za-z0-9_./-]+\.js:\d+:\d+)/);
          if (m) { site = m[1]; break; }
        }
        if (!site) site = (st[0] || '').trim().slice(0, 160);
      } catch (e) {}
      rec.bumpLog.push({ day: dayOf(Game), vid: (typeof vid === 'string') ? firstName(rawName(Game, vid)) : String(vid),
        before: tb, after: ta, delta: (tb != null && ta != null) ? Math.round((ta - tb) * 100) / 100 : null,
        asked: n, reason: (reason == null ? null : String(reason)), site, ok, err });
      if (!ok) throw new Error(err);
      return r;
    };
  }

  // r279 WIT-SIT v4 state: per witnessed death, how many sittings have
  // been staged and which witnesses already sat for it. A death may be
  // staged TWICE (r262 metric review: "stage MORE sittings per seed") —
  // the second sitting lands the next day, while the death is still
  // inside the 0-1 day candidate window, with a DIFFERENT living
  // witness. The 0-1 day window enforces consecutive fresh days by
  // construction: a third sitting is impossible (dayDied+2 is outside
  // the window). Cap 4 sittings/seed, BOTH phases (v4 restores the
  // phase-A pre-death scan — see the phase-A loop). Skip-ledger flags
  // (capLogged, langLogged) live on the per-death state so each skip
  // reason is recorded once per death.
  const witSitByDead = new Map(); // deadId -> { count, speakers: Set, exhausted: bool, capLogged: bool, langLogged: bool }
  let witSitCount = 0;
  // r279 tryWitSit(curDay, dplus, phase): the staged witness sitting.
  // v4: both phases (phase-A scan restored), multi-fresh allowed
  // (the v3 single-fresh gate is removed — single-fresh draws are
  // still counted separately by the analyzer), LANGUAGE FILTER (the
  // speaker must share a language with the scholar — a 'none'
  // commLevel means a nonverbal sitting, which cannot serve the
  // witness variant), and a SKIP LEDGER (!fired records with a
  // reason: no-living-witness / no-shared-language / cap, once per
  // death per reason). Same 0–1 day freshness, same living-
  // non-bearer-witness speaker rule, same transcript + rel snapshot
  // recording. dplus is the ANALYZER JOIN LABEL: days-since-death
  // post-death, ABSOLUTE day pre-death (phase 'pre'). witnessServed
  // is a driver-side backstop: the two witness templates scanned in
  // the sitting's own transcript (same regexes as the analyzer's
  // opener:wit-there / opener:wit-saw), so a serving is recorded
  // even if the analyzer's filename scan ever misses the file.
  // Filename-collision guard: a second sitting for the same
  // (speaker, dplus label) writes a -dup2 file and flags
  // transcriptDup (the analyzer reads the dup's speaker as
  // "Name-dup2" and leaves its servings unjudged — never a
  // violation — while the driver record carries the truth).
  // r263 v2: a death may be staged twice (sitSeq 1|2); the second
  // sitting takes a DIFFERENT living witness (the first speaker is
  // excluded for that death). The candidate filter admits a death
  // while count < 2 AND (an unused living witness exists OR this is
  // the first attempt) — so a first-attempt no-living-witness death
  // still gets its r262 record (and is then exhausted), while a
  // second-attempt miss is driver-logged only, never recorded (the
  // analyzer's WIT-SIT descriptive tallies !fired records by
  // reason).
  function tryWitSit(curDay, dplus, phase) {
    try {
      if (Game.over || Game.villagerId == null) return;
      rec.witSits = rec.witSits || [];
      const linIds = new Set(((typeof Game.lineage === 'function' ? Game.lineage() : []) || []).map(x => x && x.villagerId).filter(Boolean));
      const all = corpses(Game) || [];
      const isPerson = (c) => c && (c.kind === 'person' || c.kind === 'villager');
      const freshPersonN = all.filter(c => isPerson(c) && c.dayDied != null && (curDay - c.dayDied) >= 0 && (curDay - c.dayDied) <= 3).length;
      const living = new Set(livingRoster(Game));
      const stFor = (c) => witSitByDead.get(c.villagerId) || { count: 0, speakers: new Set(), exhausted: false, capLogged: false, langLogged: false };
      const unusedWitness = (c) => (c.witnesses || []).find(id => living.has(id) && String(id) !== String(Game.villagerId) && !stFor(c).speakers.has(String(id))) || null;
      // r279 WIT-SIT v4 LANGUAGE FILTER: the speaker must share a
      // language with the scholar. commLevel 'full'/'partial' carry
      // words (the witness variant can be served); 'none' is a
      // nonverbal sitting (gestures only). Fail-open on a commLevel
      // throw: the analyzer's nonverbal-despite-filter flag catches
      // a real miss, and the instrument must not silently drop
      // sittings on an API surprise.
      const sharesLanguage = (id) => { try { return Game.commLevel(id).level !== 'none'; } catch (e) { return true; } };
      const unusedSpeakingWitness = (c) => (c.witnesses || []).find(id => living.has(id) && String(id) !== String(Game.villagerId) && !stFor(c).speakers.has(String(id)) && sharesLanguage(id)) || null;
      const cand = all.filter(c => isPerson(c) && c.dayDied != null && (curDay - c.dayDied) >= 0 && (curDay - c.dayDied) <= 1
        && (c.witnesses || []).length > 0 && c.villagerId && !stFor(c).exhausted && stFor(c).count < 2 && !linIds.has(c.villagerId)
        && (unusedWitness(c) || stFor(c).count === 0));
      if (!cand.length) return;
      const c = cand[0];
      const st = stFor(c);
      witSitByDead.set(c.villagerId, st);
      const deadFirst = firstName(c.name || '');
      const witNames = (c.witnesses || []).map(id => firstName(rawName(Game, id)));
      // r279 WIT-SIT v4 SKIP LEDGER (cap): the cap check moves AFTER
      // the candidate filter so a blocked candidate is visible. One
      // record per death; the death stays a candidate (not exhausted)
      // in case the cap never binds again this seed — it cannot, the
      // cap only grows, so the record is also the last word.
      if (witSitCount >= 4) {
        if (!st.capLogged) {
          st.capLogged = true;
          rec.witSits.push({ day: curDay, dplus, phase, deadFirst, deadId: c.villagerId, cause: c.cause || null, witnesses: witNames, freshPersonN, fired: false, reason: 'cap' });
          E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${deadFirst} witnessed but cap (4/seed) reached — recorded, not driven`);
        }
        return;
      }
      const speakerId = unusedSpeakingWitness(c);
      if (!speakerId) {
        if (!unusedWitness(c)) {
          // Reachable only on the first attempt (the filter requires an
          // unused witness whenever count === 1). Record once, exhaust.
          st.exhausted = true;
          if (st.count === 0) {
            rec.witSits.push({ day: curDay, dplus, phase, deadFirst, deadId: c.villagerId, cause: c.cause || null, witnesses: witNames, freshPersonN, fired: false, reason: 'no-living-witness' });
            E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${deadFirst} died witnessed (${witNames.join(',')}) but no living witness to sit — recorded, not driven`);
          } else {
            E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${deadFirst} second sitting skipped — no unused living witness (logged only, prereg)`);
          }
          return;
        }
        // r279 WIT-SIT v4 SKIP LEDGER (no-shared-language): living
        // witnesses exist, but none shares a language with the
        // scholar — a sitting would be nonverbal and could not serve
        // the variant (r268: the Yanina sitting). Record once per
        // death; do NOT exhaust — a later scan day may still stage
        // it if language exposure changes.
        if (!st.langLogged) {
          st.langLogged = true;
          rec.witSits.push({ day: curDay, dplus, phase, deadFirst, deadId: c.villagerId, cause: c.cause || null, witnesses: witNames, freshPersonN, fired: false, reason: 'no-shared-language' });
          E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${deadFirst} died witnessed (${witNames.join(',')}) but no living witness shares a language — recorded, not driven`);
        } else {
          E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${deadFirst} still no shared-language witness (logged only)`);
        }
        return;
      }
      const speakerFirst = firstName(rawName(Game, speakerId));
      const sitSeq = st.count + 1; // r263 v2: 1 = first sitting, 2 = next-day second sitting
      // r291 LATELY-DISPLACER: pure reads taken BEFORE the drive, so the
      // analyzer can see the displacement geometry (grief live + naming
      // live) independently of what latelyKind won.
      let griefAtStage = null, namingAtStage = null;
      try { griefAtStage = ((Game.state.village || {}).grief || 0) > 0; } catch (e) {}
      try { namingAtStage = (typeof Game.monsterNamingActive === 'function') ? !!Game.monsterNamingActive() : null; } catch (e) {}
      const r = driveConvo(Game, speakerId, `witness-mourning ${phase === 'pre' ? 'pre-d' + curDay : 'd+' + dplus}`, 12);
      currentConvoTag = null; currentPick = null;
      let fn = path.join(EVID_DIR, `journey-succession-${PREFIX}-transcript-${SEED}-dplus${dplus}-WIT-${speakerFirst}.txt`);
      let transcriptDup = false;
      if (fs.existsSync(fn)) { fn = fn.replace(/\.txt$/, '-dup2.txt'); transcriptDup = true; }
      fs.writeFileSync(fn, r.text);
      let witnessServed = null;
      if (r.fullText) {
        const WIT_RE = [/"I was there when ([^"]+?) fell\. I keep seeing it when I blink/, /"I saw ([^"]+?) go down\. I did what I could\. It wasn't enough/];
        for (const ln of r.fullText.split('\n')) {
          if (!/^NPC:/.test(ln)) continue;
          for (const re of WIT_RE) { const m = ln.match(re); if (m) { witnessServed = m[1]; break; } }
          if (witnessServed) break;
        }
      }
      rec.convoReads.push({ day: curDay, dplus, phase, vid: speakerFirst, refused: r.refused, want: r.flags.want, rel: r.rel || null, witSit: true });
      if (r.fullText) for (const ln of r.fullText.split('\n')) {
        if (/^NPC:/.test(ln)) rec.convoLines.push({ day: curDay, text: ln.replace(/^NPC:\s*/, '').slice(0, 600) });
      }
      rec.witSits.push({ day: curDay, dplus, phase, deadFirst, deadId: c.villagerId, cause: c.cause || null, witnesses: witNames, freshPersonN, speakerFirst, speakerId, sitSeq, fired: true, commLevel: (function () { try { return Game.commLevel(speakerId).level; } catch (e) { return null; } })(), latelyDead: (r.rel && r.rel.deadName) || null, latelyWitnessed: !!(r.rel && r.rel.witnessed), latelyKind: r.latelyKind || null, griefAtStage, namingAtStage, witnessServed, transcript: path.basename(fn), transcriptDup });
      st.count++;
      st.speakers.add(String(speakerId));
      witSitCount++;
      E(`  WIT-SIT [${phase}] d${phase === 'pre' ? '' : '+'}${dplus}: ${speakerFirst} sits for witnessed ${deadFirst} (sitSeq=${sitSeq}, freshPersonN=${freshPersonN}, latelyDead=${(r.rel && r.rel.deadName) || 'none'}, latelyKind=${r.latelyKind || 'none'}, witnessed=${!!(r.rel && r.rel.witnessed)}, witnessServed=${witnessServed || 'none'}) refused=${r.refused}${transcriptDup ? ' TRANSCRIPT-DUP' : ''}`);
    } catch (e) { rec.anomalies.push(`wit-sit threw: ${e.message}`); }
  }

  // ---- phase A: real competent play to ~d40 (death-aware stop) ----
  let organic = null; // { day, deadId, newId } if the mantle passed organically in phase A
  let lastPre = null; // r42: villager records as of the morning before the death day
  for (let d = 1; d <= PHASE_A_DAYS; d++) {
    if (Game.over) break;
    lastPre = { vill: snapshotVillagers(Game), scholarAbilities: scholarAbilityIds(Game), scholarDay: dayOf(Game) };
    rec.relPre = relSnap(Game);
    const beforeId = Game.villagerId;
    await runDays(Game, competent, { days: 1 });
    sampleMantle('phaseA'); // r187: fine series — one sample per phase-A day
    // r279 WIT-SIT v4: the phase-A pre-death scan is RESTORED (v2
    // behavior, removed in v3) — a witnessed death in phase A is stale
    // by the time the post-death scan starts (Karimi on 34403, r262).
    // dplus here is the ABSOLUTE day (the analyzer join label; see
    // tryWitSit). The scan is pure reads; the sitting itself consumes
    // RNG/time and perturbs the seed's later trajectory — declared in
    // the prereg; the smoke control guards driver inertness.
    tryWitSit(dayOf(Game), dayOf(Game), 'pre');
    if (Game.over || Game.villagerId == null) break;
    if (Game.villagerId !== beforeId) {
      organic = { day: dayOf(Game), deadId: beforeId, newId: Game.villagerId };
      rec.notes.push(`organic mantle during phase A: ${firstName(rawName(Game, beforeId))} -> ${firstName(rawName(Game, Game.villagerId))} d${organic.day}`);
      break;
    }
  }
  if (Game.over || Game.villagerId == null) {
    rec.notes.push(`village over at d${dayOf(Game)} before any kill — seed skipped (death-aware stop)`);
    finish(); return;
  }

  // ---- the leg's death: organic (already passed in phase A) or scripted via the REAL playerDeath ----
  handoffStart = sayLog.length;
  let deathCause, scripted, oldId, killDay;
  if (organic) {
    // The mantle already passed through the REAL death machinery in phase A.
    // Record the handoff from the pre-death state; no second kill.
    oldId = organic.deadId;
    rec.preDeathSnap = lastPre;
    deathCause = 'organic (phase A)';
    scripted = false;
    killDay = organic.day;
    handoffStart = 0; // death machinery already ran inside phase A; scan the whole log
    // Trust snapshot for the record (post-death; others' trust entries unchanged by the handoff).
    const livePost0 = livingRoster(Game);
    const trustSnap0 = livePost0.map(id => ({ id: firstName(rawName(Game, id)), t: Math.round(trustOf(Game, id)) }))
      .sort((a, b) => b.t - a.t);
    rec.preDeath = { day: organic.day, topTrust: trustSnap0.slice(0, 6), roster: livePost0.length, note: 'post-organic-death state' };
    rec.preDeathEligible = null; // r45: organic death already happened at detection — no pre-snapshot
    rec.inhPreScholar = null; // r54: organic path cannot capture the dead bearer's pre-death scholar state
    E(`\nORGANIC DEATH d${organic.day}: ${firstName(rawName(Game, organic.deadId))} -> ${firstName(rawName(Game, organic.newId))}, topTrust=${JSON.stringify(trustSnap0.slice(0, 4))}`);
  } else {
    oldId = Game.villagerId;
    // Pre-death trust snapshot: voucher eligibility for the vouch contract.
    const livePre = livingRoster(Game);
    const trustSnap = livePre.map(id => ({ id: firstName(rawName(Game, id)), t: Math.round(trustOf(Game, id)) }))
      .sort((a, b) => b.t - a.t);
    rec.preDeath = { day: dayOf(Game), topTrust: trustSnap.slice(0, 6), roster: livePre.length };
    // r45 VOUCH SNAPSHOT: full eligible set BEFORE the kill (living, trust >= 60,
    // not the old bearer). The successor is removed post-hoc (cannot vouch for
    // self). r44's 25003 artifact: vouchers who vouched and died the same day
    // were invisible to every post-death snapshot.
    rec.preDeathEligible = livePre.filter(id => id !== oldId && trustOf(Game, id) >= 60)
      .map(id => firstName(rawName(Game, id)));
    E(`\nPRE-DEATH d${dayOf(Game)}: bearer <redacted>, topTrust=${JSON.stringify(trustSnap.slice(0, 4))}, roster=${livePre.length}`);
    killDay = dayOf(Game);
    deathCause = KILL_CAUSE;
    scripted = true;
    rec.preDeathSnap = { vill: snapshotVillagers(Game), scholarAbilities: scholarAbilityIds(Game), scholarDay: dayOf(Game) };
    // r54 INH-DEAD: dead bearer's full pre-death scholar state, before the
    // death machinery runs (scholarSnap's counts alone cannot answer
    // which plants/skills/items the bearer held).
    rec.inhPreScholar = { inv: scholarInvIds(Game), codexPlants: codexPlants(Game),
      codexSkills: codexSkillList(Game), abilities: scholarAbilityIds(Game),
      trust: Math.round(trustOf(Game, oldId)), scholarSnap: scholarSnap(Game) };
    // r54-fix: sentimental flag per pre-death item (object flag OR
    // def.class) — the ledger.js DEATH PACK rule buries sentimentals.
    (function () {
      try {
        const defs = {}; (Game.data.items || []).forEach(i => { defs[i.id] = i; });
        const sc = Game.state.scholar || {};
        const flags = {};
        const mark = (it) => { const gid = itemIdOf(it); if (!gid) return; const def = defs[gid] || {};
          flags[gid] = !!((it && it.sentimental) || def.class === 'sentimental'); };
        (sc.inventory || []).forEach(mark);
        Object.keys(sc.equipped || {}).forEach(k => mark(sc.equipped[k]));
        rec.inhPreScholar.sentimental = flags;
      } catch (e) { rec.inhPreScholar.sentimental = {}; }
    })();
    rec.armorMaps.push({ at: 'pre-death', day: dayOf(Game), map: armorMap(Game) }); // r48 A1
    rec.relPreDeath = relSnap(Game); // r55: same-day pre-death REL (no lag)
    Game.playerDeath(KILL_CAUSE);
    sampleMantle('scripted-kill'); // r187: bearer sampled the same tick as the kill
  }
  const oldName = rawName(Game, oldId);
  oldFirst = firstName(oldName);
  const newId = organic ? organic.newId : Game.villagerId;
  const newName = rawName(Game, newId);
  const newFirst = firstName(newName);
  // r42: parity — the successor's post-death scholar build vs their own pre-death record.
  const succPre = (rec.preDeathSnap && rec.preDeathSnap.vill && rec.preDeathSnap.vill[newId]) || null;
  const postAbilities = scholarAbilityIds(Game);
  const deadBearerAbilities = (rec.preDeathSnap && rec.preDeathSnap.scholarAbilities) || [];
  const succPreIds = succPre ? succPre.abilities.slice() : [];
  const inherited = succPre ? postAbilities.filter(a => deadBearerAbilities.includes(a) && !succPreIds.includes(a)) : [];
  rec.parity = {
    readable: !!succPre,
    preNpcAbilities: succPreIds,
    postAbilities: postAbilities.slice(),
    deadBearerAbilities: deadBearerAbilities.slice(),
    equal: !!succPre && JSON.stringify(postAbilities.slice().sort()) === JSON.stringify(succPreIds.slice().sort()),
    inherited: inherited,
  };
  // r54 INH-POST: successor's takeover state vs their own pre-death NPC
  // record vs the dead bearer's pre-death scholar state.
  (function () {
    const succPreFull = (rec.preDeathSnap && rec.preDeathSnap.vill && rec.preDeathSnap.vill[newId]) || null;
    const succPostInv = scholarInvIds(Game);
    const succPostCodex = codexPlants(Game);
    const succPostSkills = codexSkillList(Game);
    const deadPre = rec.inhPreScholar || null;
    const deadPreItems = deadPre ? deadPre.inv.pack.concat(deadPre.inv.worn) : [];
    const disp = deadPre ? itemDisposition(Game, deadPreItems, newId, oldId) : null;
    const succPrePlants = succPreFull ? (succPreFull.plantKnow || []) : [];
    const succPreSkills = succPreFull ? (succPreFull.skills || []) : [];
    const inheritedPlants = deadPre ? succPostCodex.filter(p => deadPre.codexPlants.includes(p) && !succPrePlants.includes(p)) : [];
    const keptPlants = succPostCodex.filter(p => succPrePlants.includes(p));
    const inheritedSkills = deadPre ? succPostSkills.filter(x => deadPre.codexSkills.includes(x) && !succPreSkills.includes(x)) : [];
    const keptSkills = succPostSkills.filter(x => succPreSkills.includes(x));
    const transferred = disp ? disp.filter(d => d.presentSuccessor) : [];
    const vanished = disp ? disp.filter(d => d.vanished) : [];
    rec.inh = { readable: !!succPreFull, scripted: scripted, deadBearerPre: deadPre, succPre: succPreFull,
      succPost: { inv: succPostInv, codexPlants: succPostCodex, codexSkills: succPostSkills,
        abilities: postAbilities.slice(), trust: Math.round(trustOf(Game, newId)) },
      disposition: disp, inheritedPlants, keptPlants, inheritedSkills, keptSkills,
      transferredIds: transferred.map(d => d.id), vanishedIds: vanished.map(d => d.id),
      deadPreItemN: deadPreItems.length, deadPreDistinctN: disp ? disp.length : 0,
      keepsakeLineFired: lastPdKeepsake ? lastPdKeepsake.fired : null, keepsakeLineText: lastPdKeepsake ? lastPdKeepsake.text : null, keepsakeSource: lastPdKeepsake ? 'playerDeath-wrapper' : 'none' };
    E(`INH readable=${rec.inh.readable} scripted=${scripted} deadItems=${deadPreItems.length} distinct=${rec.inh.deadPreDistinctN} transferred=${transferred.length} vanished=${vanished.length} keptPlants=${keptPlants.length} inheritedPlants=${inheritedPlants.length} keptSkills=${keptSkills.length} inheritedSkills=${inheritedSkills.length} succTrustPre=${succPreFull ? succPreFull.trust : 'n/a'} succTrustPost=${Math.round(trustOf(Game, newId))}`);
  })();
  // r54-fix: bearer-corpse debug — the DEATH PACK rule says non-sentimental
  // gear rides home on the corpse; v1 found corpse=0 for every dead-bearer
  // item, so record the corpse's actual items list at handoff.
  (function () {
    try { const c = bearerCorpse(Game, oldId);
      rec.inhCorpse = c ? { found: true, items: (c.items || []).map(itemIdOf).filter(Boolean) } : { found: false, items: [] };
    } catch (e) { rec.inhCorpse = { found: false, items: [], error: String(e && e.message) }; }
  })();
  rec.relPost = relSnap(Game); // r55
  rec.origSuccId = newId; // r64: original successor, for dual-keyed relEnd
  rec.scholarBase = scholarSnap(Game);
  rec.pantryBase = pantryKcal(Game);
  E(`PARITY readable=${rec.parity.readable} equal=${rec.parity.equal} inherited=${JSON.stringify(inherited)} pre=${JSON.stringify(succPreIds)} post=${JSON.stringify(postAbilities)}`);

  const lin = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];  const lastLin = lin[lin.length - 1] || {};
  const mo = ((Game.state.village || {}).mantleOf || []);
  const lastMo = mo[mo.length - 1] || {};
  const passed = newId !== oldId && !Game.over && !Game.villageLost;
  // r41b: use the TRUE death day (captured at playerDeath entry) for every
  // window below. Scripted kills set it too (same wrapper); organic deaths
  // need it (detected a day late). Falls back to dayOf when unset.
  deathDay = (trueDeathDay != null) ? trueDeathDay : dayOf(Game);
  if (trueDeathDay != null && trueDeathDay !== dayOf(Game)) {
    rec.notes.push(`death-day correction: detected d${dayOf(Game)}, true d${trueDeathDay} (organic off-by-one)`);
  }
  // Voucher eligibility at the funeral (ledger.js rule: trust[id] >= 60,
  // living, not the successor).
  const livePost = livingRoster(Game);
  vouchers = livePost.filter(id => id !== newId && trustOf(Game, id) >= 60);
  rec.death = {
    day: deathDay, cause: deathCause, scripted, oldFirst, newFirst, passed,
    linOk: !!(lastLin.cause && lastLin.villagerId === oldId),
    moOk: lastMo.from === oldId && lastMo.to === newId,
    newTrust: Math.round(trustOf(Game, newId)),
    alive: livePost.length,
    fallen: ((Game.state.village || {}).fallen || []).length,
    vouchersEligible: vouchers.map(id => firstName(rawName(Game, id))),
    vouchersN: vouchers.length,
    eligibleAtDeath: (rec.preDeathEligible || null) ? rec.preDeathEligible.filter(n => n !== newFirst) : null,
    eligibleAtDeathN: (rec.preDeathEligible || null) ? rec.preDeathEligible.filter(n => n !== newFirst).length : null,
  };
  rec.sayLogLenAtDeath = sayLog.length; // r127: capped-log length at death detection (eviction check denominator)
  E(`DEATH d${deathDay} (${deathCause}${scripted ? ', scripted' : ''}): ${oldFirst} -> ${newFirst} | passed=${passed} lin=${rec.death.linOk} mo=${rec.death.moOk} trust=${rec.death.newTrust} vouchers=${vouchers.length}`);
  postDeathActive = true;
  rec.armorMaps.push({ at: 'post-handoff', day: dayOf(Game), map: armorMap(Game, oldId) }); // r49 A1v2: focus = just-died bearer (deadBearerAccess proof); scripted kills run synchronously, so this IS the end-of-death-day state
  rec.trustPanels.push(Object.assign({ dplus: 0, day: deathDay }, trustPanel(Game, newId)));
  rec.officeDaily.push({ day: deathDay, dplus: 0, bearer: newFirst, office: Math.round(trustOf(Game, newId)), villageMean: trustPanel(Game, newId).villageMean, pantryKcal: pantryKcal(Game) }); // r44: series starts AT the handoff, so the mantle->d+1 move is not invisible
  if (!passed) { rec.notes.push('mantle FAILED — seed skipped'); finish(); return; }

  const deathWindow = () => sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 2);
  const findLine = (re, win) => (win || sayLog).filter(h => re.test(h.text)).map(h => `d${h.day}: ${h.text.slice(0, 300)}`);

  // ---- post-death: POST_DAYS of competent play as the successor ----
  let buriedBy = null;
  const ledgerDone = new Set();
  const convoDone = new Set();
  let deaths = 1; // bearer deaths total (scripted + any successor chains)
  let secondKillDone = false; // r64
  let secondKillThisIter = false; // r64: tags this iteration's chain entry
  let thirdKillDone = false; // r79
  let thirdKillThisIter = false; // r79: tags this iteration's chain entry
  let fourthKillDone = false; // r79
  let fourthKillThisIter = false; // r79: tags this iteration's chain entry
  let fifthKillDone = false; // r117
  let fifthKillThisIter = false; // r117: tags this iteration's chain entry
  chainBearer = Game.villagerId; chainRecording = true; // r117: recorder armed; first successor is the chain baseline
  for (let d = 1; d <= POST_DAYS; d++) {
    currentIter = d; // r117: stamp this iteration on any chain entry recorded inside it (organic runDays death or scripted kill after it)
    if (Game.over) break;
    const beforeId = Game.villagerId;
    // r47 CALL-SCOPED capture (r46 capture + bearer-own delta): mark the say log + trust map before the call.
    const callMark = sayLog.length;
    const bumpMark = rec.bumpLog.length; // r50: bump slice for this runDays call
    const callTrustBefore = trustMap(Game);
    const callBearerBefore = Game.villagerId;
    const callOfficeBefore = Math.round(trustOf(Game, callBearerBefore));
    await runDays(Game, competent, { days: 1 });
    sampleMantle('post'); // r187: fine series — one sample per post day
    // r64 SECOND KILL (chain probe): at the first iteration with pre-call
    // daysSince >= SECOND_KILL_DPLUS, kill the current bearer <redacted> the
    // REAL playerDeath before this day's play, so the day plays as the
    // second successor. The iteration's chain detection below then records
    // it, tagged scriptedSecond=true.
    if (SECOND_KILL_DPLUS > 0 && !secondKillDone && !Game.over && Game.villagerId != null
        && (dayOf(Game) - deathDay) >= SECOND_KILL_DPLUS) {
      secondKillThisIter = true;
      const succ1Id = Game.villagerId;
      const snap2pre = snapshotVillagers(Game);
      rec.relPreDeath2 = relSnap(Game);
      rec.inhPreScholar2 = { inv: scholarInvIds(Game), codexPlants: codexPlants(Game),
        codexSkills: codexSkillList(Game), abilities: scholarAbilityIds(Game),
        trust: Math.round(trustOf(Game, succ1Id)), scholarSnap: scholarSnap(Game) };
      (function () {
        try {
          const defs = {}; (Game.data.items || []).forEach(i => { defs[i.id] = i; });
          const sc = Game.state.scholar || {};
          const flags = {};
          const mark = (it) => { const gid = itemIdOf(it); if (!gid) return; const def = defs[gid] || {};
            flags[gid] = !!((it && it.sentimental) || def.class === 'sentimental'); };
          (sc.inventory || []).forEach(mark);
          Object.keys(sc.equipped || {}).forEach(k => mark(sc.equipped[k]));
          rec.inhPreScholar2.sentimental = flags;
        } catch (e) { rec.inhPreScholar2.sentimental = {}; }
      })();
      E(`\nSECOND-KILL d+${dayOf(Game) - deathDay}: ${firstName(rawName(Game, succ1Id))} -> ? (scripted r64 chain probe)`);
      Game.playerDeath('scripted second handoff (r64 chain probe)');
      const succ2Id = Game.villagerId;
      rec.relPost2 = relSnap(Game);
      const lin2 = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];
      const lastLin2 = lin2[lin2.length - 1] || {};
      const mo2 = ((Game.state.village || {}).mantleOf || []);
      const lastMo2 = mo2[mo2.length - 1] || {};
      const succ2Pre = (snap2pre && snap2pre[succ2Id]) || null;
      const succ2PostInv = scholarInvIds(Game);
      const succ2PostCodex = codexPlants(Game);
      const succ2PostSkills = codexSkillList(Game);
      const succ1PreItems = rec.inhPreScholar2.inv.pack.concat(rec.inhPreScholar2.inv.worn);
      const disp2 = itemDisposition(Game, succ1PreItems, succ2Id, succ1Id);
      const succ2PrePlants = succ2Pre ? (succ2Pre.plantKnow || []) : [];
      const succ2PreSkills = succ2Pre ? (succ2Pre.skills || []) : [];
      rec.inh2 = { readable: !!succ2Pre, scriptedSecond: true,
        succ1Pre: rec.inhPreScholar2, succ2Pre,
        succ2Post: { inv: succ2PostInv, codexPlants: succ2PostCodex, codexSkills: succ2PostSkills,
          abilities: scholarAbilityIds(Game), trust: Math.round(trustOf(Game, succ2Id)) },
        disposition: disp2,
        inheritedPlants: succ2PostCodex.filter(pp => rec.inhPreScholar2.codexPlants.includes(pp) && !succ2PrePlants.includes(pp)),
        keptPlants: succ2PostCodex.filter(pp => succ2PrePlants.includes(pp)),
        inheritedSkills: succ2PostSkills.filter(xx => rec.inhPreScholar2.codexSkills.includes(xx) && !succ2PreSkills.includes(xx)),
        keptSkills: succ2PostSkills.filter(xx => succ2PreSkills.includes(xx)),
        transferredIds: disp2.filter(dd => dd.presentSuccessor).map(dd => dd.id),
        vanishedIds: disp2.filter(dd => dd.vanished).map(dd => dd.id) };
      rec.secondDeath = { day: dayOf(Game), dplus: dayOf(Game) - deathDay,
        oldFirst: firstName(rawName(Game, succ1Id)), newFirst: firstName(rawName(Game, succ2Id)),
        scripted: true, passed: succ2Id !== succ1Id && !Game.over,
        linOk: !!(lastLin2.cause && lastLin2.villagerId === succ1Id),
        moOk: lastMo2.from === succ1Id && lastMo2.to === succ2Id };
      secondKillDone = true;
      E(`SECOND DEATH d+${rec.secondDeath.dplus}: ${rec.secondDeath.oldFirst} -> ${rec.secondDeath.newFirst} passed=${rec.secondDeath.passed} lin=${rec.secondDeath.linOk} mo=${rec.secondDeath.moOk}`);
    }

    // r79 THIRD KILL (chain probe): at the first iteration with days since
    // the SECOND death >= THIRD_KILL_DPLUS, kill the current bearer <redacted>
    // the REAL playerDeath before this day's remaining play, mirroring the
    // r64 second kill exactly. The iteration's chain detection below then
    // records it, tagged scriptedThird=true.
    if (THIRD_KILL_DPLUS > 0 && !thirdKillDone && secondKillDone && rec.secondDeath && !Game.over && Game.villagerId != null
        && (dayOf(Game) - rec.secondDeath.day) >= THIRD_KILL_DPLUS) {
      thirdKillThisIter = true;
      const succ2Id = Game.villagerId;
      const snap3pre = snapshotVillagers(Game);
      rec.relPreDeath3 = relSnap(Game);
      rec.inhPreScholar3 = { inv: scholarInvIds(Game), codexPlants: codexPlants(Game),
        codexSkills: codexSkillList(Game), abilities: scholarAbilityIds(Game),
        trust: Math.round(trustOf(Game, succ2Id)), scholarSnap: scholarSnap(Game) };
      (function () {
        try {
          const defs = {}; (Game.data.items || []).forEach(i => { defs[i.id] = i; });
          const sc = Game.state.scholar || {};
          const flags = {};
          const mark = (it) => { const gid = itemIdOf(it); if (!gid) return; const def = defs[gid] || {};
            flags[gid] = !!((it && it.sentimental) || def.class === 'sentimental'); };
          (sc.inventory || []).forEach(mark);
          Object.keys(sc.equipped || {}).forEach(k => mark(sc.equipped[k]));
          rec.inhPreScholar3.sentimental = flags;
        } catch (e) { rec.inhPreScholar3.sentimental = {}; }
      })();
      E(`\nTHIRD-KILL d+${dayOf(Game) - rec.secondDeath.day} since second death: ${firstName(rawName(Game, succ2Id))} -> ? (scripted r79 chain probe)`);
      Game.playerDeath('scripted third handoff (r79 chain probe)');
      const succ3Id = Game.villagerId;
      rec.relPost3 = relSnap(Game);
      const lin3 = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];
      const lastLin3 = lin3[lin3.length - 1] || {};
      const mo3 = ((Game.state.village || {}).mantleOf || []);
      const lastMo3 = mo3[mo3.length - 1] || {};
      const succ3Pre = (snap3pre && snap3pre[succ3Id]) || null;
      const succ3PostInv = scholarInvIds(Game);
      const succ3PostCodex = codexPlants(Game);
      const succ3PostSkills = codexSkillList(Game);
      const succ2PreItems = rec.inhPreScholar3.inv.pack.concat(rec.inhPreScholar3.inv.worn);
      const disp3 = itemDisposition(Game, succ2PreItems, succ3Id, succ2Id);
      const succ3PrePlants = succ3Pre ? (succ3Pre.plantKnow || []) : [];
      const succ3PreSkills = succ3Pre ? (succ3Pre.skills || []) : [];
      rec.inh3 = { readable: !!succ3Pre, scriptedThird: true,
        succ2Pre: rec.inhPreScholar3, succ3Pre,
        succ3Post: { inv: succ3PostInv, codexPlants: succ3PostCodex, codexSkills: succ3PostSkills,
          abilities: scholarAbilityIds(Game), trust: Math.round(trustOf(Game, succ3Id)) },
        disposition: disp3,
        inheritedPlants: succ3PostCodex.filter(pp => rec.inhPreScholar3.codexPlants.includes(pp) && !succ3PrePlants.includes(pp)),
        keptPlants: succ3PostCodex.filter(pp => succ3PrePlants.includes(pp)),
        inheritedSkills: succ3PostSkills.filter(xx => rec.inhPreScholar3.codexSkills.includes(xx) && !succ3PreSkills.includes(xx)),
        keptSkills: succ3PostSkills.filter(xx => succ3PreSkills.includes(xx)),
        transferredIds: disp3.filter(dd => dd.presentSuccessor).map(dd => dd.id),
        vanishedIds: disp3.filter(dd => dd.vanished).map(dd => dd.id) };
      rec.thirdDeath = { day: dayOf(Game), dplus: dayOf(Game) - rec.secondDeath.day,
        dplusFirst: dayOf(Game) - deathDay,
        oldFirst: firstName(rawName(Game, succ2Id)), newFirst: firstName(rawName(Game, succ3Id)),
        scripted: true, passed: succ3Id !== succ2Id && !Game.over,
        linOk: !!(lastLin3.cause && lastLin3.villagerId === succ2Id),
        moOk: lastMo3.from === succ2Id && lastMo3.to === succ3Id };
      thirdKillDone = true;
      E(`THIRD DEATH d+${rec.thirdDeath.dplus} since second death: ${rec.thirdDeath.oldFirst} -> ${rec.thirdDeath.newFirst} passed=${rec.thirdDeath.passed} lin=${rec.thirdDeath.linOk} mo=${rec.thirdDeath.moOk}`);
    }

    // r79 FOURTH KILL (chain probe): at the first iteration with days since
    // the THIRD death >= FOURTH_KILL_DPLUS, kill the current bearer <redacted>
    // the REAL playerDeath before this day's remaining play, mirroring the
    // r72 third kill exactly. The iteration's chain detection below then
    // records it, tagged scriptedFourth=true.
    if (FOURTH_KILL_DPLUS > 0 && !fourthKillDone && thirdKillDone && rec.thirdDeath && !Game.over && Game.villagerId != null
        && (dayOf(Game) - rec.thirdDeath.day) >= FOURTH_KILL_DPLUS) {
      fourthKillThisIter = true;
      const succ3Id = Game.villagerId;
      const snap4pre = snapshotVillagers(Game);
      rec.relPreDeath4 = relSnap(Game);
      rec.inhPreScholar4 = { inv: scholarInvIds(Game), codexPlants: codexPlants(Game),
        codexSkills: codexSkillList(Game), abilities: scholarAbilityIds(Game),
        trust: Math.round(trustOf(Game, succ3Id)), scholarSnap: scholarSnap(Game) };
      (function () {
        try {
          const defs = {}; (Game.data.items || []).forEach(i => { defs[i.id] = i; });
          const sc = Game.state.scholar || {};
          const flags = {};
          const mark = (it) => { const gid = itemIdOf(it); if (!gid) return; const def = defs[gid] || {};
            flags[gid] = !!((it && it.sentimental) || def.class === 'sentimental'); };
          (sc.inventory || []).forEach(mark);
          Object.keys(sc.equipped || {}).forEach(k => mark(sc.equipped[k]));
          rec.inhPreScholar4.sentimental = flags;
        } catch (e) { rec.inhPreScholar4.sentimental = {}; }
      })();
      E(`\nFOURTH-KILL d+${dayOf(Game) - rec.thirdDeath.day} since third death: ${firstName(rawName(Game, succ3Id))} -> ? (scripted r79 chain probe)`);
      Game.playerDeath('scripted fourth handoff (r79 chain probe)');
      const succ4Id = Game.villagerId;
      rec.relPost4 = relSnap(Game);
      const lin4 = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];
      const lastLin4 = lin4[lin4.length - 1] || {};
      const mo4 = ((Game.state.village || {}).mantleOf || []);
      const lastMo4 = mo4[mo4.length - 1] || {};
      const succ4Pre = (snap4pre && snap4pre[succ4Id]) || null;
      const succ4PostInv = scholarInvIds(Game);
      const succ4PostCodex = codexPlants(Game);
      const succ4PostSkills = codexSkillList(Game);
      const succ3PreItems = rec.inhPreScholar4.inv.pack.concat(rec.inhPreScholar4.inv.worn);
      const disp4 = itemDisposition(Game, succ3PreItems, succ4Id, succ3Id);
      const succ4PrePlants = succ4Pre ? (succ4Pre.plantKnow || []) : [];
      const succ4PreSkills = succ4Pre ? (succ4Pre.skills || []) : [];
      rec.inh4 = { readable: !!succ4Pre, scriptedFourth: true,
        succ3Pre: rec.inhPreScholar4, succ4Pre,
        succ4Post: { inv: succ4PostInv, codexPlants: succ4PostCodex, codexSkills: succ4PostSkills,
          abilities: scholarAbilityIds(Game), trust: Math.round(trustOf(Game, succ4Id)) },
        disposition: disp4,
        inheritedPlants: succ4PostCodex.filter(pp => rec.inhPreScholar4.codexPlants.includes(pp) && !succ4PrePlants.includes(pp)),
        keptPlants: succ4PostCodex.filter(pp => succ4PrePlants.includes(pp)),
        inheritedSkills: succ4PostSkills.filter(xx => rec.inhPreScholar4.codexSkills.includes(xx) && !succ4PreSkills.includes(xx)),
        keptSkills: succ4PostSkills.filter(xx => succ4PreSkills.includes(xx)),
        transferredIds: disp4.filter(dd => dd.presentSuccessor).map(dd => dd.id),
        vanishedIds: disp4.filter(dd => dd.vanished).map(dd => dd.id) };
      rec.fourthDeath = { day: dayOf(Game), dplus: dayOf(Game) - rec.thirdDeath.day,
        dplusSecond: dayOf(Game) - rec.secondDeath.day,
        dplusFirst: dayOf(Game) - deathDay,
        oldFirst: firstName(rawName(Game, succ3Id)), newFirst: firstName(rawName(Game, succ4Id)),
        scripted: true, passed: succ4Id !== succ3Id && !Game.over,
        linOk: !!(lastLin4.cause && lastLin4.villagerId === succ3Id),
        moOk: lastMo4.from === succ3Id && lastMo4.to === succ4Id };
      fourthKillDone = true;
      E(`FOURTH DEATH d+${rec.fourthDeath.dplus} since third death: ${rec.fourthDeath.oldFirst} -> ${rec.fourthDeath.newFirst} passed=${rec.fourthDeath.passed} lin=${rec.fourthDeath.linOk} mo=${rec.fourthDeath.moOk}`);
    }

    // r117 FIFTH KILL (chain probe): at the first iteration with days since
    // the FOURTH death >= FIFTH_KILL_DPLUS, kill the current bearer <redacted>
    // the REAL playerDeath before this day's remaining play, mirroring the
    // r79 fourth kill exactly. The iteration's chain detection below then
    // records it, tagged scriptedFifth=true.
    if (FIFTH_KILL_DPLUS > 0 && !fifthKillDone && fourthKillDone && rec.fourthDeath && !Game.over && Game.villagerId != null
        && (dayOf(Game) - rec.fourthDeath.day) >= FIFTH_KILL_DPLUS) {
      fifthKillThisIter = true;
      const succ4Id = Game.villagerId;
      const snap5pre = snapshotVillagers(Game);
      rec.relPreDeath5 = relSnap(Game);
      rec.inhPreScholar5 = { inv: scholarInvIds(Game), codexPlants: codexPlants(Game),
        codexSkills: codexSkillList(Game), abilities: scholarAbilityIds(Game),
        trust: Math.round(trustOf(Game, succ4Id)), scholarSnap: scholarSnap(Game) };
      (function () {
        try {
          const defs = {}; (Game.data.items || []).forEach(i => { defs[i.id] = i; });
          const sc = Game.state.scholar || {};
          const flags = {};
          const mark = (it) => { const gid = itemIdOf(it); if (!gid) return; const def = defs[gid] || {};
            flags[gid] = !!((it && it.sentimental) || def.class === 'sentimental'); };
          (sc.inventory || []).forEach(mark);
          Object.keys(sc.equipped || {}).forEach(k => mark(sc.equipped[k]));
          rec.inhPreScholar5.sentimental = flags;
        } catch (e) { rec.inhPreScholar5.sentimental = {}; }
      })();
      E(`\nFIFTH-KILL d+${dayOf(Game) - rec.fourthDeath.day} since fourth death: ${firstName(rawName(Game, succ4Id))} -> ? (scripted r117 chain probe)`);
      Game.playerDeath('scripted fifth handoff (r123 chain probe)');
      const succ5Id = Game.villagerId;
      rec.relPost5 = relSnap(Game);
      const lin5 = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];
      const lastLin5 = lin5[lin5.length - 1] || {};
      const mo5 = ((Game.state.village || {}).mantleOf || []);
      const lastMo5 = mo5[mo5.length - 1] || {};
      const succ5Pre = (snap5pre && snap5pre[succ5Id]) || null;
      const succ5PostInv = scholarInvIds(Game);
      const succ5PostCodex = codexPlants(Game);
      const succ5PostSkills = codexSkillList(Game);
      const succ4PreItems = rec.inhPreScholar5.inv.pack.concat(rec.inhPreScholar5.inv.worn);
      const disp5 = itemDisposition(Game, succ4PreItems, succ5Id, succ4Id);
      const succ5PrePlants = succ5Pre ? (succ5Pre.plantKnow || []) : [];
      const succ5PreSkills = succ5Pre ? (succ5Pre.skills || []) : [];
      rec.inh5 = { readable: !!succ5Pre, scriptedFifth: true,
        succ4Pre: rec.inhPreScholar5, succ5Pre,
        succ5Post: { inv: succ5PostInv, codexPlants: succ5PostCodex, codexSkills: succ5PostSkills,
          abilities: scholarAbilityIds(Game), trust: Math.round(trustOf(Game, succ5Id)) },
        disposition: disp5,
        inheritedPlants: succ5PostCodex.filter(pp => rec.inhPreScholar5.codexPlants.includes(pp) && !succ5PrePlants.includes(pp)),
        keptPlants: succ5PostCodex.filter(pp => succ5PrePlants.includes(pp)),
        inheritedSkills: succ5PostSkills.filter(xx => rec.inhPreScholar5.codexSkills.includes(xx) && !succ5PreSkills.includes(xx)),
        keptSkills: succ5PostSkills.filter(xx => succ5PreSkills.includes(xx)),
        transferredIds: disp5.filter(dd => dd.presentSuccessor).map(dd => dd.id),
        vanishedIds: disp5.filter(dd => dd.vanished).map(dd => dd.id) };
      rec.fifthDeath = { day: dayOf(Game), dplus: dayOf(Game) - rec.fourthDeath.day,
        dplusThird: dayOf(Game) - rec.thirdDeath.day,
        dplusSecond: dayOf(Game) - rec.secondDeath.day,
        dplusFirst: dayOf(Game) - deathDay,
        oldFirst: firstName(rawName(Game, succ4Id)), newFirst: firstName(rawName(Game, succ5Id)),
        scripted: true, passed: succ5Id !== succ4Id && !Game.over,
        linOk: !!(lastLin5.cause && lastLin5.villagerId === succ4Id),
        moOk: lastMo5.from === succ4Id && lastMo5.to === succ5Id };
      fifthKillDone = true;
      E(`FIFTH DEATH d+${rec.fifthDeath.dplus} since fourth death: ${rec.fifthDeath.oldFirst} -> ${rec.fifthDeath.newFirst} passed=${rec.fifthDeath.passed} lin=${rec.fifthDeath.linOk} mo=${rec.fifthDeath.moOk}`);
    }

    if (Game.over || Game.villagerId == null) break;
    // r117 SWEEP: the wrapper records every playerDeath handoff; this only
    // fires for a bearer change that bypassed playerDeath (none known).
    // All-false flags: a bypass entry must never steal a scripted flag.
    if (Game.villagerId !== chainBearer) recordChain(chainBearer, Game.villagerId, { second: false, third: false, fourth: false, fifth: false }, 'sweep');
    secondKillThisIter = false; // r64: flag consumed by this iteration's chain entry (or no chain)
    thirdKillThisIter = false; // r79: same
    fourthKillThisIter = false; // r79: same
    fifthKillThisIter = false; // r117: same
    const curDay = dayOf(Game);
    const daysSince = curDay - deathDay;
    // r262 WIT-SIT: post-death call of the factored tryWitSit (same
    // scan as phase A, dplus = days-since-death here).
    tryWitSit(curDay, daysSince, 'post');
    // r47 CALL-SCOPED attribution (r46 + bearerDeltaExact/soloOffice/eventClass): if this call moved the office entry,
    // record the call's own lines (bucketed, r45 buckets) + the trust diff.
    // A bearer change mid-call is a chain handoff, not a trust move — flagged
    // so the analysis never mistakes an inheritance entry for a trust move.
    (function () {
      const callLines = sayLog.slice(callMark);
      const callTrustAfter = trustMap(Game);
      const callBearerAfter = Game.villagerId;
      const callOfficeAfter = Math.round(trustOf(Game, callBearerAfter));
      const bearerChanged = callBearerAfter !== callBearerBefore;
      if (callOfficeAfter === callOfficeBefore && !bearerChanged) return;
      const movers = [];
      const ids = new Set([...Object.keys(callTrustBefore), ...Object.keys(callTrustAfter)]);
      for (const id of ids) {
        const b = callTrustBefore[id], a = callTrustAfter[id];
        if (b == null && a == null) continue;
        const dd = (a == null ? 0 : a) - (b == null ? 0 : b);
        if (Math.abs(dd) >= 3) movers.push({ id: firstName(rawName(Game, id)), from: b == null ? null : b, to: a == null ? null : a, delta: dd });
      }
      movers.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
      // r48 E1b MOVER-NAMING: does any call line NAME a mover? Computed
      // from the raw call lines (not the bucket samples) so naming is
      // not bucket-gated. movers is |delta|-sorted, so movers[0] is the
      // top mover.
      const namedMovers48 = [];
      for (const mv of movers) {
        const mre = new RegExp(`\\b${mv.id}\\b`, 'i');
        if (callLines.some(h => mre.test(h.text))) namedMovers48.push(mv.id);
      }
      const topMover48 = movers[0] || null;
      const bearerRe46 = new RegExp(`\\b${firstName(rawName(Game, callBearerAfter))}\\b`, 'i');
      const b = { bearer: [], gift: [], rumor: [], crisis: [], other: 0 };
      for (const h of callLines) {
        const t = h.text;
        if (bearerRe46.test(t)) b.bearer.push(t.slice(0, 200));
        else if (/give|gift|share|donat/i.test(t)) b.gift.push(t.slice(0, 200));
        else if (/rumor|gossip|word travels|reputation/i.test(t)) b.rumor.push(t.slice(0, 200));
        else if (/◈|SYSTEM|raid|monster|arena|contest/i.test(t)) b.crisis.push(t.slice(0, 200));
        else b.other++;
      }
      const bearerAfterName47 = firstName(rawName(Game, callBearerAfter));
      const bearerDeltaExact47 = bearerChanged ? null
        : ((callTrustAfter[callBearerAfter] == null || callTrustBefore[callBearerBefore] == null) ? null
          : callTrustAfter[callBearerAfter] - callTrustBefore[callBearerBefore]);
      const bBuckets47 = b; // buckets object built below; eventClass filled after bucketing
      rec.officeCallMoves.push({ day: curDay, dplus: daysSince,
        bumpEntries: rec.bumpLog.slice(bumpMark),
        bearerBefore: firstName(rawName(Game, callBearerBefore)), bearerAfter: bearerAfterName47,
        bearerChanged, from: callOfficeBefore, to: callOfficeAfter, delta: callOfficeAfter - callOfficeBefore,
        bearerDeltaExact: bearerDeltaExact47,
        moverNamedN: namedMovers48.length, moverNamedMovers: namedMovers48,
        topMoverNamed: topMover48 ? namedMovers48.includes(topMover48.id) : null,
        e1bClass: namedMovers48.length > 0 ? 'mover-named' : 'unnamed',
        bearerIsMover: movers.some(m => m.id === bearerAfterName47),
        soloOffice: movers.length === 0,
        movers, totalLines: callLines.length,
        donationLines: callLines.filter(h => /Donated .*Trust \+/i.test(h.text)).map(h => h.text.slice(0, 200)),
        buckets: { bearerN: b.bearer.length, giftN: b.gift.length, rumorN: b.rumor.length, crisisN: b.crisis.length, otherN: b.other,
          bearerSample: b.bearer.slice(0, 3), giftSample: b.gift.slice(0, 3), rumorSample: b.rumor.slice(0, 3), crisisSample: b.crisis.slice(0, 3) } });
      (function () { const m47 = rec.officeCallMoves[rec.officeCallMoves.length - 1];
        if (m47 && !m47.bearerChanged) {
          const bk = m47.buckets;
          m47.eventClass = (bk.crisisN > 0 && bk.giftN === 0) ? 'event-only'
            : (bk.giftN > 0 && bk.crisisN === 0) ? 'deed-only'
            : (bk.crisisN > 0 && bk.giftN > 0) ? 'both' : 'neither';
        } else if (m47) { m47.eventClass = 'handoff'; } })();
    })();
    rec.officeDaily.push({ day: curDay, dplus: daysSince, bearer: firstName(rawName(Game, Game.villagerId)), office: Math.round(trustOf(Game, Game.villagerId)), villageMean: trustPanel(Game, Game.villagerId).villageMean, pantryKcal: pantryKcal(Game) });
    // r187 TALKREQ-DAILY: talk requests filed to the bearer + bond-key diff
    // since the previous post-death day, split bearer-involved vs NPC-NPC.
    // First post-death day sets the bond baseline (no diff). Reads only.
    (function () {
      try {
        const v = Game.state.village || {};
        const self = Game.villagerId;
        const curSet = bondKeySet(Game);
        const reqs = [];
        for (const [rid, rq] of Object.entries(v.talkRequests || {})) {
          // r187-smoke: a request filed by the successor-to-be BEFORE the
          // handoff survives under the bearer's own id (self-request) —
          // class it separately; it is not a stranger opportunity, and
          // bondedToBearer is null (not false) for it.
          const isSelf = (rid === self);
          reqs.push({ who: rid, whoName: firstName(rawName(Game, rid)),
            day: (rq && rq.day) || null,
            selfRequest: isSelf,
            bondedToBearer: isSelf ? null : pairBondedFromSet(curSet, self, rid),
            line: String((rq && rq.line) || '').slice(0, 160) });
        }
        let newBearer = [], newNpc = [];
        if (rec._prevBondKeys) {
          for (const k of curSet) {
            if (rec._prevBondKeys.has(k)) continue;
            const pr = bondNamePair(Game, k);
            if (pr.a === self || pr.b === self) newBearer.push({ key: k, aName: pr.aName, bName: pr.bName });
            else newNpc.push({ key: k, aName: pr.aName, bName: pr.bName });
          }
        }
        rec._prevBondKeys = curSet;
        rec.talkreqDaily = rec.talkreqDaily || [];
        rec.bondDaily = rec.bondDaily || [];
        rec.talkreqDaily.push({ day: curDay, dplus: daysSince, bearer: firstName(rawName(Game, self)), reqs });
        // r187 BONDDAILY-BEARER: record WHO holds the mantle this day, so
        // chained seeds attribute each bond to its bearer (r133 mixed them).
        rec.bondDaily.push({ day: curDay, dplus: daysSince, bearerId: self, bearer: firstName(rawName(Game, self)), newBearer, newNpc });
      } catch (e) { rec.anomalies.push('talkreq-daily threw: ' + e.message); }
    })();
    // r52 DEED-OPPORTUNITY SNAPSHOT: the gates as they stood after this day's
    // competent play, so deed days contrast against no-deed days gate by gate.
    (function () {
      const sk = scholarKcal(Game), cap = kcalCap(Game);
      rec.deedContext.push({ day: curDay, dplus: daysSince,
        bearer: firstName(rawName(Game, Game.villagerId)),
        knownPlants: codexPlants(Game).length, teachablePairs: teachablePairs(Game),
        scholarKcal: sk, kcalCap: cap,
        kcalGateOpen: (sk != null && cap != null) ? (sk > cap * 1.5) : null,
        packKcal: packKcal(Game), pantryKcal: pantryKcal(Game), hallGated: hallGated(Game),
        deedsToday: (rec.deedLedger || []).filter(d => d.day === curDay).length });
    })();

    // r41b: fire on the FIRST day with daysSince >= 3 (was === 3). A runDays
    // call can advance 2 day-parts/days at once (r38 instrument quirk), which
    // skipped the === 3 day entirely on 20013 and left the burial unproven.
    if (daysSince >= 3 && buriedBy == null) {
      const c = bearerCorpse(Game, oldId);
      if (c) {
        const r1 = _respects(c.id);
        const r2 = _bury(c.id);
        buriedBy = 'scripted';
        rec.funeral.scriptedBurial = {
          found: true, respectsOk: r1 === true, buryOk: r2 === true,
          buried: !!(bearerCorpse(Game, oldId) || {}).buried,
        };
        E(`  BURIAL d+${daysSince}: corpse found=${!!c} respects=${r1 === true} bury=${r2 === true}`);
      } else {
        rec.funeral.scriptedBurial = { found: false };
        rec.anomalies.push(`d+3: no corpse for ${oldFirst} — nothing to bury (funeral arc gap)`);
        E(`  BURIAL d+${daysSince}: NO CORPSE for ${oldFirst} — arc gap`);
        buriedBy = 'missing';
      }
    }
    if (rec.organicBurial.bury && buriedBy == null) buriedBy = 'organic';
    // r54 INH-D3: disposition re-check on the first day with daysSince >= 3
    // (items may arrive later, e.g. via corpse looting, so handoff-only
    // would undercount transfers).
    if (daysSince >= 3 && rec.inh && rec.inh.deadBearerPre && !rec.inhD3) {
      const deadPreItems = rec.inh.deadBearerPre.inv.pack.concat(rec.inh.deadBearerPre.inv.worn);
      rec.inhD3 = { day: curDay, dplus: daysSince,
        disposition: itemDisposition(Game, deadPreItems, Game.villagerId, oldId) };
      const v3 = rec.inhD3.disposition.filter(d => d.vanished);
      const t3 = rec.inhD3.disposition.filter(d => d.presentSuccessor);
      try { const c3 = bearerCorpse(Game, oldId);
        rec.inhCorpseD3 = c3 ? { found: true, items: (c3.items || []).map(itemIdOf).filter(Boolean) } : { found: false, items: [] };
      } catch (e) { rec.inhCorpseD3 = { found: false, items: [] }; }
      E(`  INH d+${daysSince}: transferred=${t3.length} vanished=${v3.length} of ${rec.inh.deadPreDistinctN} distinct dead-bearer items`);
    }
    for (const cp of [7, 14, 30]) {
      if (daysSince >= cp && !ledgerDone.has(cp)) {
        ledgerDone.add(cp);
        rec.ledger = rec.ledger || [];
        rec.ledger.push({ dplus: daysSince, day: curDay, bearer: firstName(rawName(Game, Game.villagerId)),
          alive: livingRoster(Game).length, fallen: ((Game.state.village || {}).fallen || []).length,
          successorTrust: Math.round(trustOf(Game, Game.villagerId)), pantryKcal: pantryKcal(Game),
          trustPanel: trustPanel(Game, Game.villagerId),
          scholar: scholarSnap(Game) });
        rec.trustPanels.push(Object.assign({ dplus: daysSince, day: curDay }, trustPanel(Game, Game.villagerId)));
        rec.armorMaps.push({ at: 'ledger-d+' + cp, day: curDay, map: armorMap(Game) }); // r48 A1
        if (cp === 14 && !rec.relD14) rec.relD14 = relSnap(Game); // r55
        if (cp === 30 && !rec.relD30) rec.relD30 = relSnap(Game); // r123
      }
    }
    if (d === POST_DAYS && !ledgerDone.has('end')) {
      ledgerDone.add('end');
      rec.ledger = rec.ledger || [];
      rec.ledger.push({ dplus: daysSince, day: curDay, bearer: firstName(rawName(Game, Game.villagerId)),
        alive: livingRoster(Game).length, fallen: ((Game.state.village || {}).fallen || []).length,
        successorTrust: Math.round(trustOf(Game, Game.villagerId)), pantryKcal: pantryKcal(Game),
          trustPanel: trustPanel(Game, Game.villagerId),
        scholar: scholarSnap(Game) });
        rec.trustPanels.push(Object.assign({ dplus: daysSince, day: curDay }, trustPanel(Game, Game.villagerId)));
        rec.armorMaps.push({ at: 'end', day: curDay, map: armorMap(Game) }); // r48 A1
        rec.relEnd = relSnap(Game); // r55
        rec.relEndOrigId = rec.origSuccId || null; // r64 dual-keyed end
        rec.relEndFinalId = Game.villagerId || null; // r64 dual-keyed end
    }
    // ---- r41: meal-gate audit — every post-death day, what did the bearer eat? ----
    // Verifies Steve's 2026-10-23 ruling in the wild: an established-villager
    // successor (bodyIsNew=false) at trust<30 must bank a FULL share (~2000)
    // with NO "Half ration" voice; only new bodies are gated.
    try {
      const v = Game.state.village || {};
      const meId = Game.villagerId;
      const lin = (typeof Game.lineage === 'function' ? Game.lineage() : []) || [];
      const newc = (typeof Game.isNewcomer === 'function') ? !!Game.isNewcomer(meId) : false;
      const daySay = sayLog.filter(h => h.day === curDay);
      rec.mealAudit = rec.mealAudit || [];
      rec.mealAudit.push({
        day: curDay, dplus: daysSince, vid: firstName(rawName(Game, meId)),
        trust: Math.round(trustOf(Game, meId)),
        kcal: v.lastPlayerMeal || 0,
        bodyIsNew: lin.length === 0 || newc,
        halfVoice: daySay.some(h => /Half ration/.test(h.text)),
        halfVoiceMeal: daySay.some(h => /^Village meal: .*\(Half ration/.test(h.text)),
      });
    } catch (e) {}
    const convoLinesBefore48 = rec.convoLines.length; // r48 C1v2: convo-window baseline
    const bumpMarkConvo = rec.bumpLog.length; // r50: bump slice for the convo window
    for (const cp of CONVO_DAYS) {
      if (daysSince < cp || convoDone.has(cp) || Game.over) continue;
      convoDone.add(cp);
      const daysSinceLabel = cp;
      const v = Game.state.village || {};
      const self = Game.villagerId;
      const byTrust = (v.roster || []).filter(id => id !== self).sort((a, b) => trustOf(Game, b) - trustOf(Game, a));
      for (const vid of byTrust.slice(0, 2)) {
        try {
          const r = driveConvo(Game, vid, `successor-life d+${daysSinceLabel}`, 12);
          currentConvoTag = null; currentPick = null;
          const fn = path.join(EVID_DIR, `journey-succession-${PREFIX}-transcript-${SEED}-dplus${daysSince}-${firstName(rawName(Game, vid))}.txt`);
          fs.writeFileSync(fn, r.text);
          rec.convoReads.push({ day: curDay, dplus: daysSinceLabel, vid: firstName(rawName(Game, vid)), refused: r.refused, want: r.flags.want, rel: r.rel || null });
          if (r.fullText) for (const ln of r.fullText.split('\n')) {
            if (/^NPC:/.test(ln)) rec.convoLines.push({ day: curDay, text: ln.replace(/^NPC:\s*/, '').slice(0, 600) });
          }
          E(`  CONVO d+${daysSinceLabel} with ${firstName(rawName(Game, vid))} (refused=${r.refused})`);
        } catch (e) { rec.anomalies.push(`successor convo d+${daysSinceLabel} threw: ` + e.message); }
      }
    }
    // ---- r187 NEWCOMER-PROBE: the first newcomer who arrives after the
    // handoff and talks to the bearer. Baseline = the relPost living
    // roster (relSnap affinityNames keys); any living id outside it is
    // a newcomer (visjoin/app arrival). Detection runs every iteration
    // (so _newcomerSeen stays complete for OPP arrival counts even
    // after the probe fires); the probe fires on the first newcomer
    // seen. If that newcomer was already talked to at this checkpoint
    // (top-2 block runs first), the checkpoint convo IS the probe
    // conversation — no double convo. Deadline = max(arrivalDplus,
    // probeDplus) + 14, scored analyzer-side off bondDaily (snapshots
    // may not align with the per-seed deadline). A newcomer who arrives
    // AND dies inside one runDays call before any detection is missed —
    // stated limitation, not hidden.
    (function () {
      try {
        if (!rec.relPost) return;
        if (!rec._relPostRoster) {
          rec._relPostRoster = Object.keys(rec.relPost.affinityNames || {});
          rec._newcomerSeen = {};
        }
        const self = Game.villagerId;
        const curSet = bondKeySet(Game);
        const living = livingRoster(Game).filter(id => id !== self);
        const baseline = new Set(rec._relPostRoster);
        for (const id of living) {
          if (!baseline.has(id) && !(id in rec._newcomerSeen)) {
            rec._newcomerSeen[id] = { day: curDay, dplus: daysSince, name: firstName(rawName(Game, id)) };
          }
        }
        if (rec._newcomerProbeDone) return;
        const unseen = Object.keys(rec._newcomerSeen);
        if (!unseen.length) return;
        // first newcomer seen (insertion order = arrival order)
        const nid = unseen[0];
        const seen = rec._newcomerSeen[nid];
        rec._newcomerProbeDone = true;
        if (pairBondedFromSet(curSet, self, nid)) {
          rec.newcomerProbe = { arrivalDay: seen.day, arrivalDplus: seen.dplus,
            probeDay: curDay, probeDplus: daysSince, vid: seen.name, vidId: nid,
            bearerId: self, bearer: firstName(rawName(Game, self)),
            trust: Math.round(trustOf(Game, nid)), bondedBefore: true };
          E(`  NEWCOMER-PROBE: ${seen.name} already bonded on arrival day — no convo driven`);
          return;
        }
        const already = (rec.convoReads || []).find(c => c.dplus === daysSince && c.vid === seen.name);
        if (already) {
          // Checkpoint convo already talked to this newcomer today: it IS
          // the probe conversation. Transcript lives under the checkpoint
          // filename (journey-succession-${PREFIX}-transcript-<seed>-dplus<dplus>-<name>.txt).
          rec.newcomerProbe = { arrivalDay: seen.day, arrivalDplus: seen.dplus,
            probeDay: curDay, probeDplus: daysSince, vid: seen.name, vidId: nid,
            bearerId: self, bearer: firstName(rawName(Game, self)),
            trust: Math.round(trustOf(Game, nid)), bondedBefore: false, refused: already.refused, want: already.want,
            viaCheckpoint: true, deadlineDplus: Math.max(seen.dplus, daysSince) + 14 };
          E(`  NEWCOMER-PROBE d+${daysSince} with ${seen.name} via checkpoint convo (arrived d+${seen.dplus}, trust=${Math.round(trustOf(Game, nid))} refused=${already.refused})`);
          return;
        }
        const r = driveConvo(Game, nid, 'newcomer-probe', 12);
        currentConvoTag = null; currentPick = null;
        const fn = path.join(EVID_DIR, `journey-succession-${PREFIX}-transcript-${SEED}-dplus${daysSince}-NEWCOMER-${seen.name}.txt`);
        fs.writeFileSync(fn, r.text);
        rec.newcomerProbe = { arrivalDay: seen.day, arrivalDplus: seen.dplus,
          probeDay: curDay, probeDplus: daysSince, vid: seen.name, vidId: nid,
          bearerId: self, bearer: firstName(rawName(Game, self)),
          trust: Math.round(trustOf(Game, nid)), bondedBefore: false, refused: r.refused, want: r.flags.want,
          deadlineDplus: Math.max(seen.dplus, daysSince) + 14 };
        rec.convoReads.push({ day: curDay, dplus: daysSince, vid: seen.name, refused: r.refused, want: r.flags.want, newcomerProbe: true, rel: r.rel || null });
        if (r.fullText) for (const ln of r.fullText.split('\n')) {
          if (/^NPC:/.test(ln)) rec.convoLines.push({ day: curDay, text: ln.replace(/^NPC:\s*/, '').slice(0, 600) });
        }
        E(`  NEWCOMER-PROBE d+${daysSince} with ${seen.name} (arrived d+${seen.dplus}, trust=${Math.round(trustOf(Game, nid))} refused=${r.refused})`);
      } catch (e) { rec.anomalies.push('newcomer-probe threw: ' + e.message); }
    })();
    // ---- r187 STRANGER-PROBE (d+3 only): one driven convo with the
    // highest-trust living villager NOT bonded to the successor at relPost
    // (fallback: not bonded now), excluding anyone already talked to at
    // this checkpoint. Tests capacity (can a bearer bond with a stranger?)
    // separately from opportunity (does anyone ever come to the bearer?).
    (function () {
      try {
        if (rec._strangerProbeDone || daysSince < 3 || !rec.relPost) return;
        const self = Game.villagerId;
        const bondedAtPost = new Set();
        for (const b of (rec.relPost.bonds || [])) {
          if (b.a === self && b.b) bondedAtPost.add(b.b);
          if (b.b === self && b.a) bondedAtPost.add(b.a);
        }
        const curSet = bondKeySet(Game);
        const living = livingRoster(Game).filter(id => id !== self);
        const talked = new Set((rec.convoReads || []).filter(c => c.dplus === 3).map(c => c.vid));
        const cands = living.filter(id => !bondedAtPost.has(id) && !pairBondedFromSet(curSet, self, id))
          .filter(id => !talked.has(firstName(rawName(Game, id))))
          .sort((a, b) => trustOf(Game, b) - trustOf(Game, a));
        rec._strangerProbeDone = true;
        if (!cands.length) {
          rec.strangerProbe = { day: curDay, dplus: daysSince, none: 'no stranger pool' };
          E('  STRANGER-PROBE d+3: no unbonded living villager');
          return;
        }
        const vid = cands[0];
        const r = driveConvo(Game, vid, 'stranger-probe d+3', 12);
        currentConvoTag = null; currentPick = null;
        const fn = path.join(EVID_DIR, `journey-succession-${PREFIX}-transcript-${SEED}-dplus3-STRANGER-${firstName(rawName(Game, vid))}.txt`);
        fs.writeFileSync(fn, r.text);
        rec.strangerProbe = { day: curDay, dplus: daysSince, vid: firstName(rawName(Game, vid)),
          vidId: vid, bearerId: self,
          trust: Math.round(trustOf(Game, vid)), bondedBefore: false, refused: r.refused, want: r.flags.want };
        rec.convoReads.push({ day: curDay, dplus: 3, vid: firstName(rawName(Game, vid)), refused: r.refused, want: r.flags.want, strangerProbe: true, rel: r.rel || null });
        if (r.fullText) for (const ln of r.fullText.split('\n')) {
          if (/^NPC:/.test(ln)) rec.convoLines.push({ day: curDay, text: ln.replace(/^NPC:\s*/, '').slice(0, 600) });
        }
        E(`  STRANGER-PROBE d+3 with ${firstName(rawName(Game, vid))} (trust=${Math.round(trustOf(Game, vid))} refused=${r.refused})`);
      } catch (e) { rec.anomalies.push('stranger-probe threw: ' + e.message); }
    })();
    // ---- r55: bond-partner convos (d+3, d+14) — the successor's own
    // strongest-bond living partner, when not already talked to above.
    // Same driven-convo machinery and transcript filing as the top-2.
    (function () {
      try {
        const self = Game.villagerId;
        const wantCp = (daysSince >= 3 && !rec._bondDone3) ? 3 : (daysSince >= 14 && !rec._bondDone14) ? 14 : null;
        if (wantCp == null || !rec.relPost) return;
        const top = relTopPartner(Game, rec.relPost, self);
        if (!top) { rec._bondDone3 = rec._bondDone3 || wantCp === 3; rec._bondDone14 = rec._bondDone14 || wantCp === 14; return; }
        if (wantCp === 3) rec._bondDone3 = true; else rec._bondDone14 = true;
        const already = (rec.convoReads || []).some(c => c.dplus === wantCp && c.vid === top.partnerName && c.bond);
        const top2Names = (rec.convoReads || []).filter(c => c.dplus === wantCp).map(c => c.vid);
        if (top2Names.includes(top.partnerName)) return; // already talked to this checkpoint
        const r = driveConvo(Game, top.partnerId, `bond-partner d+${wantCp} (bond depth ${top.depth}, v ${top.v})`, 12);
        currentConvoTag = null; currentPick = null;
        const fn = path.join(EVID_DIR, `journey-succession-${PREFIX}-transcript-${SEED}-dplus${daysSince}-${top.partnerName}.txt`);
        fs.writeFileSync(fn, r.text);
        rec.convoReads.push({ day: curDay, dplus: wantCp, vid: top.partnerName, refused: r.refused, want: r.flags.want, bond: true, bondDepth: top.depth, bondV: top.v, rel: r.rel || null });
        if (r.fullText) for (const ln of r.fullText.split('\n')) {
          if (/^NPC:/.test(ln)) rec.convoLines.push({ day: curDay, text: ln.replace(/^NPC:\s*/, '').slice(0, 600) });
        }
        E(`  BOND-CONVO d+${wantCp} with ${top.partnerName} (depth=${top.depth} v=${top.v} refused=${r.refused})`);
      } catch (e) { rec.anomalies.push(`bond convo threw: ` + e.message); }
    })();
    // ---- r48: convo-window capture (C1v2) + intraday armor snapshots ----
    // The officeDaily entry for this iteration was pushed BEFORE the convo
    // block; the next iteration's callTrustBefore is taken AFTER it. A
    // move inside this window is invisible to both series unless captured
    // here (r47's 26021 day-21 0 → 8 class).
    (function () {
      const postConvoOffice = Math.round(trustOf(Game, Game.villagerId));
      const postConvoMean = trustPanel(Game, Game.villagerId).villageMean;
      rec.officeDailyPostConvo.push({ day: curDay, dplus: daysSince, bearer: firstName(rawName(Game, Game.villagerId)), office: postConvoOffice, villageMean: postConvoMean });
      const dayEntry = rec.officeDaily[rec.officeDaily.length - 1];
      if (dayEntry && dayEntry.day === curDay && postConvoOffice !== dayEntry.office) {
        rec.convoWindowMoves.push({ day: curDay, dplus: daysSince,
          bumpEntries: rec.bumpLog.slice(bumpMarkConvo),
          bearerBefore: dayEntry.bearer, bearerAfter: firstName(rawName(Game, Game.villagerId)),
          from: dayEntry.office, to: postConvoOffice, delta: postConvoOffice - dayEntry.office,
          convoLines: rec.convoLines.slice(convoLinesBefore48).map(l => l.text.slice(0, 200)) });
      }
      if (daysSince === 1 || daysSince === 2 || daysSince === 3) {
        rec.armorMaps.push({ at: 'd+' + daysSince, day: curDay, map: armorMap(Game) });
      }
    })();
  }
  // r187: no newcomer ever arrived during the window — saturation datapoint.
  if (!rec.newcomerProbe) {
    rec.newcomerProbe = { none: 'no newcomer arrived', seen: rec._newcomerSeen || {}, relPostRosterN: (rec._relPostRoster || []).length };
  }
  if (endDay == null) endDay = dayOf(Game);

  // ---- funeral arc evidence ----
  const win = deathWindow();
  const f = rec.funeral;
  f.deathBeat = findLine(/🕯️|is dead/, win);
  f.recoverHome = findLine(/bring .* home|grave is dug|dug by the fire/i, win);
  f.vouch = findLine(/At the grave, .* speak/, win);
  f.systemVoice = findLine(/◈ SYSTEM|SYSTEM:/, win);
  f.burialWindowSay = findLine(/bury|grave|ashes|words for/i, sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 4));
  // r127 FUNERAL-WIDE + EVICTION CHECK + INCALL (independent of capped-log windows)
  f.windowSliceN = sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 2).length;
  f.deathBeatWide14 = findLine(/🕯️|is dead/, sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 14));
  f.recoverWide14 = findLine(/bring .* home|grave is dug|dug by the fire/i, sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 14));
  f.burialWide14 = findLine(/bury|grave|ashes|words for/i, sayLog.filter(h => h.day >= deathDay && h.day <= deathDay + 14));
  f.sayLogLenAtFinish = sayLog.length;
  const legCall = pdCalls.find(c => c.deadId === oldId) || null;
  f.inCall = legCall ? { entryDay: legCall.entryDay, cause: legCall.cause, nLines: legCall.lines.length,
    deathBeatLines: legCall.lines.filter(x => /🕯️|is dead/.test(x.text)).map(x => `d${x.day}: ${x.text.slice(0, 300)}`),
    recoverLines: legCall.lines.filter(x => /bring .* home|grave is dug|dug by the fire/i.test(x.text)).map(x => `d${x.day}: ${x.text.slice(0, 300)}`) } : null;
  rec.pdCalls = pdCalls.map(c => ({ deadId: c.deadId, newId: c.newId, entryDay: c.entryDay, cause: c.cause, nLines: c.lines.length,
    deathBeatN: c.lines.filter(x => /🕯️|is dead/.test(x.text)).length })); // r127: per-call summaries; full in-call texts in rec.pdCallTexts
  rec.pdCallTexts = pdCalls.map(c => ({ deadId: c.deadId, entryDay: c.entryDay, cause: c.cause, lines: c.lines.map(x => `d${x.day}: ${x.text.slice(0, 300)}`) }));
  const pend = ((Game.state.village || {}).pendingBurials || []).length;
  const cEnd = bearerCorpse(Game, oldId);
  f.pendingBurialsLeft = pend;
  f.corpseEnd = cEnd ? { recovered: !!cEnd.recovered, buried: !!cEnd.buried, looted: !!cEnd.looted } : 'gone';
  const fallen = ((Game.state.village || {}).fallen || []);
  const fEntry = fallen.find(x => x && (x.villagerId === oldId || (x.name && String(x.name).split(' ')[0] === oldFirst)));
  f.fallenEntry = fEntry ? { day: fEntry.day, cause: fEntry.cause, name: fEntry.name } : null;
  // Social echo (r37 method, verbatim): true-name mentions in villager talk,
  // funeral-arc system beats excluded.
  const nameRe = new RegExp(`\\b${oldFirst}\\b`, 'i');
  const funeralArcRe = /bring .* home|grave|bury|words for|🕯️|Codex turns|mantle passes|MANTLE TRANSFER|starts digging|brought home/i;
  const villagerTalkRe = /Overheard|^[A-Z][a-z]+ (says|said|tells|asks|murmurs|whispers)|^\s*"[A-Z]/;
  const convoEcho = rec.convoLines.filter(l => l.day > deathDay && l.day <= deathDay + 7 && nameRe.test(l.text));
  const sayEcho = sayLog.filter(h => h.day > deathDay && h.day <= deathDay + 7
    && nameRe.test(h.text) && !funeralArcRe.test(h.text) && villagerTalkRe.test(h.text));
  const mentions = convoEcho.concat(sayEcho.map(h => ({ day: h.day, text: h.text })));
  f.echoMentions = mentions.length;
  f.echoConvo = convoEcho.length;
  f.echoSay = sayEcho.length;
  f.echoSample = mentions.slice(0, 6).map(h => `d${h.day}: ${h.text.slice(0, 220)}`);
  // r44 ECHO V2: same window + funeral-arc exclusion, NO villager-talk format restriction.
  const sayEchoV2 = sayLog.filter(h => h.day > deathDay && h.day <= deathDay + 7 && nameRe.test(h.text) && !funeralArcRe.test(h.text));
  const sayEchoV2Delta = sayEchoV2.filter(h => !sayEcho.includes(h));
  f.echoV2 = convoEcho.length + sayEchoV2.length;
  f.echoV2Convo = convoEcho.length;
  f.echoV2Say = sayEchoV2.length;
  f.echoV2Delta = sayEchoV2Delta.length;
  f.echoV2Sample = sayEchoV2.slice(0, 8).map(h => `d${h.day}: ${h.text.slice(0, 220)}`);
  f.echoV2DeltaSample = sayEchoV2Delta.slice(0, 8).map(h => `d${h.day}: ${h.text.slice(0, 220)}`);
  f.echoV2ExcludedByArc = sayLog.filter(h => h.day > deathDay && h.day <= deathDay + 7 && nameRe.test(h.text) && funeralArcRe.test(h.text)).length;
  // r46 ECHO V2B: v2 minus inventory-transfer lines ("You take ...").
  const lootRe = /^You take /i;
  const sayEchoV2b = sayEchoV2.filter(h => !lootRe.test(h.text));
  f.echoV2b = convoEcho.length + sayEchoV2b.length;
  f.echoV2bSay = sayEchoV2b.length;
  f.echoV2bExcluded = sayEchoV2.length - sayEchoV2b.length;
  f.echoV2bExcludedSample = sayEchoV2.filter(h => lootRe.test(h.text)).slice(0, 4).map(h => `d${h.day}: ${h.text.slice(0, 220)}`);
  f.nameCollision = livingRoster(Game).filter(id => id !== oldId && firstName(rawName(Game, id)) === oldFirst).map(id => firstName(rawName(Game, id)));
  // Trust-trap observation (Steve's call — document only): half-ration lines
  // after the death + successor trust at end.
  f.halfRationLines = sayLog.filter(h => h.day > deathDay && /Half ration|don't trust you yet/i.test(h.text))
    .map(h => `d${h.day}: ${h.text.slice(0, 160)}`);
  f.successorTrustEnd = Math.round(trustOf(Game, newId));
  f.deathsTotal = deaths;
  E(`\nFUNERAL: deathBeat=${f.deathBeat.length} recover=${f.recoverHome.length} vouch=${f.vouch.length} (eligible=${vouchers.length}) echo=${f.echoMentions} organicBurial=${JSON.stringify(rec.organicBurial)} halfRation=${f.halfRationLines.length}`);
  // r41b: meal-gate verdict (MG2, pre-registered): an established-villager
  // successor must NEVER be half-rationed nor voiced at. The gate's
  // observable signature is the VOICE — voice==share by construction (the
  // same boolean feeds both; R41 comment), so halfVoice is necessary and
  // sufficient for a gate event. A small positive draw with no voice is a
  // room-limited draw (want=min(share,room); "You're full" only at want<=0)
  // or a thin pantry — honest, not gated. kcal==0 with no voice is no meal
  // drawn that day (camp wild / full). Both are tallied for the run note.
  const audit = rec.mealAudit || [];
  const viol = audit.filter(m => !m.bodyIsNew && m.halfVoice);
  const smallDraw = audit.filter(m => !m.bodyIsNew && !m.halfVoice && m.kcal > 0 && m.kcal < 1500);
  const noMeal = audit.filter(m => !m.bodyIsNew && m.kcal === 0 && !m.halfVoice);
  const gatedNew = audit.filter(m => m.bodyIsNew && m.trust < 30);
  rec.mg2 = viol.length === 0 && audit.length > 0;
  rec.mealGateViolations = viol;
  // r49 MG2v2: meal-line only — a real gate event must be the meal line
  // itself, not safetynet advice text (r48's false-positive class).
  const violMeal = audit.filter(m => !m.bodyIsNew && m.halfVoiceMeal);
  rec.mg2v2 = violMeal.length === 0 && audit.length > 0;
  rec.mealGateViolationsMeal = violMeal;
  E(`\nMEAL-GATE: audited=${audit.length} violations=${viol.length} noMealDays=${noMeal.length} newBodyGatedDays=${gatedNew.length} (voiced=${gatedNew.filter(m => m.halfVoice).length})`);
  E(`MEAL-GATE-V2 (meal line only): violations=${violMeal.length} mg2v2=${rec.mg2v2}`);
  for (const mv of viol.slice(0, 6)) E(`  VIOLATION d+${mv.dplus}: ${mv.vid} trust=${mv.trust} kcal=${mv.kcal} halfVoice=${mv.halfVoice}`);

  // r42: scholar-function signals (post-death window; computed here so tele carries them)
  const postSay42 = sayLog.filter(h => h.day >= deathDay);
  const systemLines42 = postSay42.filter(h => /◈/.test(h.text));
  const offerLines42 = postSay42.filter(h => /offer|grant|level[- ]up|choose.*ability|ability.*choice/i.test(h.text));
  const endSnap42 = scholarSnap(Game);
  const base42 = rec.scholarBase || {};
  const signals42 = {
    levelUp: (endSnap42.levelUpQueue || 0) > 0 || offerLines42.some(h => /level[- ]up|choose.*ability/i.test(h.text)),
    systemVoice: systemLines42.length,
    offerLines: offerLines42.length,
    codexPlantsDelta: (endSnap42.codexPlants || 0) - (base42.codexPlants || 0),
    codexSkillsDelta: (endSnap42.codexSkills || 0) - (base42.codexSkills || 0),
    codexAbilitiesDelta: (endSnap42.codexAbilities || 0) - (base42.codexAbilities || 0),
    xpDelta: (endSnap42.xpTotal || 0) - (base42.xpTotal || 0),
  };
  signals42.any = signals42.levelUp || signals42.offerLines > 0 || signals42.codexPlantsDelta > 0 || signals42.codexSkillsDelta > 0 || signals42.codexAbilitiesDelta > 0 || signals42.xpDelta > 0;
  rec.functionSignals = signals42;
  rec.scholarEnd = endSnap42;
  rec.pantryEnd = pantryKcal(Game);
  rec.dayAdv = (endDay != null) ? (endDay - deathDay) : 0;
  E(`SUCCESSOR-LIFE: dayAdv=${rec.dayAdv} signals=${JSON.stringify(signals42)} pantry ${rec.pantryBase}->${rec.pantryEnd}`);

  // r43: TRUST VERDICT — both dials, mantle vs last panel, plus movers.
  (function () {
    const panels = rec.trustPanels || [];
    const first = panels[0], last = panels[panels.length - 1];
    if (!first || !last) { rec.trustVerdict = { readable: false }; return; }
    const officeDelta = (last.office || 0) - (first.office || 0);
    const villageDelta = Math.round(((last.villageMean || 0) - (first.villageMean || 0)) * 10) / 10;
    const firstPer = {}; for (const p of (first.per || [])) firstPer[p.id] = p.t;
    const movers = (last.per || []).map(p => ({ id: p.id, from: (firstPer[p.id] == null ? null : firstPer[p.id]), to: p.t, delta: (firstPer[p.id] == null ? null : p.t - firstPer[p.id]) }))
      .filter(m => m.delta != null && Math.abs(m.delta) >= 5).sort((a, b) => b.delta - a.delta);
    rec.trustVerdict = { readable: true,
      officeMantle: first.office, officeLast: last.office, officeDelta, officeClass: trustClass(officeDelta),
      villageMantle: first.villageMean, villageLast: last.villageMean, villageDelta, villageClass: trustClass(villageDelta),
      villageGe60Mantle: first.villageGe60, villageGe60Last: last.villageGe60,
      movers };
    const byDeed = {};
    for (const d of (rec.deedLedger || [])) {
      const b = (byDeed[d.deed] = byDeed[d.deed] || { calls: 0, ok: 0, deltaSum: 0, deltaN: 0, positive: 0 });
      b.calls++; if (d.ok) b.ok++;
      if (d.delta != null) { b.deltaSum += d.delta; b.deltaN++; if (d.delta > 0) b.positive++; }
    }
    for (const k of Object.keys(byDeed)) { const b = byDeed[k]; b.meanDelta = b.deltaN ? Math.round((b.deltaSum / b.deltaN) * 100) / 100 : null; }
    rec.deedSummary = byDeed;
    E(`TRUST-DIALS: office ${first.office}->${last.office} (${officeDelta >= 0 ? '+' : ''}${officeDelta}, ${trustClass(officeDelta)}) | villageMean ${first.villageMean}->${last.villageMean} (${villageDelta >= 0 ? '+' : ''}${villageDelta}, ${trustClass(villageDelta)}) | ge60 ${first.villageGe60}->${last.villageGe60} | movers>=5: ${JSON.stringify(movers)}`);
    E(`DEED-LEDGER: calls=${(rec.deedLedger || []).length} summary=${JSON.stringify(byDeed)}`);
  })();

  // r45 OFFICE MOVES: every post-death day the office entry moved, with a
  // FULL bucketed census of that day's say lines (never claimed as cause —
  // a bucket's presence is a candidate writer, not an attribution).
  // Bucket precedence (first match wins, so counts sum to the day total):
  // bearer-name > gift/share > rumor/reputation > crisis/System > other.
  // Driven-convo lines that day are counted separately (they do not flow
  // through Game.say, so they are not in the say-log total).
  (function () {
    const daily = rec.officeDaily || [];
    const moves = [];
    const bearerRe = new RegExp(`\\b${newFirst}\\b`, 'i');
    for (let i = 1; i < daily.length; i++) {
      if (daily[i].office !== daily[i-1].office) {
        const day = daily[i].day;
        const lines = sayLog.filter(h => h.day === day);
        const b = { bearer: [], gift: [], rumor: [], crisis: [], other: 0 };
        for (const h of lines) {
          const t = h.text;
          if (bearerRe.test(t)) b.bearer.push(t.slice(0, 200));
          else if (/give|gift|share|donat/i.test(t)) b.gift.push(t.slice(0, 200));
          else if (/rumor|gossip|word travels|reputation/i.test(t)) b.rumor.push(t.slice(0, 200));
          else if (/◈|SYSTEM|raid|monster|arena|contest/i.test(t)) b.crisis.push(t.slice(0, 200));
          else b.other++;
        }
        const convoDay = (rec.convoLines || []).filter(l => l.day === day).length;
        const vmFrom = (daily[i - 1].villageMean == null) ? null : daily[i - 1].villageMean;
        const vmTo = (daily[i].villageMean == null) ? null : daily[i].villageMean;
        moves.push({ day, dplus: daily[i].dplus, bearer: daily[i].bearer,
          from: daily[i - 1].office, to: daily[i].office, delta: daily[i].office - daily[i - 1].office,
          villageMeanFrom: vmFrom, villageMeanTo: vmTo,
          villageMeanDelta: (vmFrom == null || vmTo == null) ? null : Math.round((vmTo - vmFrom) * 10) / 10,
          totalLines: lines.length, convoLines: convoDay,
          buckets: { bearerN: b.bearer.length, giftN: b.gift.length, rumorN: b.rumor.length, crisisN: b.crisis.length, otherN: b.other,
            bearerSample: b.bearer.slice(0, 3), giftSample: b.gift.slice(0, 3), rumorSample: b.rumor.slice(0, 3), crisisSample: b.crisis.slice(0, 3) } });
      }
    }
    rec.officeMoves = moves;
  })();
  // Telemetry-baseline fields (same contract as telemetry-baselines/succession.json)
  rec.tele = {
    'deaths.bearer': deaths,
    'census.alive': livingRoster(Game).length,
    'census.fallen': ((Game.state.village || {}).fallen || []).length,
    'census.integrationStage': (function () { try { return (typeof Game.integrationStage === 'function') ? Game.integrationStage() : 0; } catch (e) { return 0; } })(),
    'week2.deadBearerMentions': sayLog.filter(h => h.day > deathDay && h.day <= deathDay + 7 && nameRe.test(h.text)).length,
    'succession.parityEqual': (rec.parity && rec.parity.equal) ? 1 : 0,
    'succession.parityInherited': (rec.parity && rec.parity.inherited) ? rec.parity.inherited.length : -1,
    'succession.functionAny': rec.functionSignals && rec.functionSignals.any ? 1 : 0,
    'succession.dayAdv': rec.dayAdv || 0,
    'succession.pantryEnd': rec.pantryEnd || 0,
    'succession.trustOfficeDelta': (rec.trustVerdict && rec.trustVerdict.officeDelta != null) ? rec.trustVerdict.officeDelta : -999,
    'succession.trustVillageDelta': (rec.trustVerdict && rec.trustVerdict.villageDelta != null) ? rec.trustVerdict.villageDelta : -999,
    'succession.deedCalls': (rec.deedLedger || []).length,
    'succession.echoOld': (rec.funeral && rec.funeral.echoMentions) || 0,
    'succession.echoV2': (rec.funeral && rec.funeral.echoV2) || 0,
    'succession.echoV2b': (rec.funeral && rec.funeral.echoV2b) || 0,
    'succession.callMoves': (rec.officeCallMoves || []).length,
    // r50 tele (computed DIRECTLY from the raw arrays — same trap as r48).
    'succession.bumpCalls': (rec.bumpLog || []).length,
    'succession.bumpWithReason': (rec.bumpLog || []).filter(b => b.reason != null).length,
    'succession.callMovesWithBump': (rec.officeCallMoves || []).filter(m => (m.bumpEntries || []).length > 0).length,
    'succession.callMovesWithDonation': (rec.officeCallMoves || []).filter(m => (m.donationLines || []).length > 0).length,
    // r52 tele (computed DIRECTLY from the raw array — same trap as r51).
    'succession.deedContextDays': (rec.deedContext || []).length,
    'succession.callMovesSoloOffice': (rec.officeCallMoves || []).filter(m => !m.bearerChanged && m.soloOffice).length,
    'succession.callMovesEventOnly': (rec.officeCallMoves || []).filter(m => !m.bearerChanged && m.eventClass === 'event-only').length,
    // r48 tele (computed DIRECTLY from the raw arrays — tele is written
    // before finish(), so finish-time objects like callCheck must never
    // be read here; same trap r47 fixed for soloOffice/eventOnly).
    'succession.convoWindowMoves': (rec.convoWindowMoves || []).length,
    'succession.callMovesMoverNamed': (rec.officeCallMoves || []).filter(m => !m.bearerChanged && m.e1bClass === 'mover-named').length,
    'succession.armorMaps': (rec.armorMaps || []).length,
    'succession.armorHolders': (function () { const ms = rec.armorMaps || []; if (!ms.length) return -1; return Object.keys((ms[ms.length - 1].map || {}).holders || {}).length; })(),
    'succession.mealAuditDays': (rec.mealAudit || []).length,
    'succession.armorBarkLast': (function () { const ms = rec.armorMaps || []; if (!ms.length) return -1; let t = 0; const b = (ms[ms.length - 1].map || {}).bark || {}; for (const k of Object.keys(b)) t += (b[k] || []).length; return t; })(),
    'succession.callCensus': (rec.officeCallMoves || []).filter(m => m.buckets).length,
    'succession.chainDeaths': (rec.chainDeaths || []).length,
    'succession.relSnapshots': [rec.relPre, rec.relPreDeath, rec.relPost, rec.relD14, rec.relEnd].filter(Boolean).length,
    'succession.relD30': rec.relD30 ? 1 : 0,
    'succession.secondDeath': rec.secondDeath ? 1 : 0,
    'succession.thirdDeath': rec.thirdDeath ? 1 : 0,
    'succession.relSnapshots3': [rec.relPreDeath3, rec.relPost3].filter(Boolean).length,
    'succession.fourthDeath': rec.fourthDeath ? 1 : 0,
    'succession.relSnapshots4': [rec.relPreDeath4, rec.relPost4].filter(Boolean).length,
    'succession.fifthDeath': rec.fifthDeath ? 1 : 0,
    'succession.relSnapshots5': [rec.relPreDeath5, rec.relPost5].filter(Boolean).length,
    'succession.relSnapshots2': [rec.relPreDeath2, rec.relPost2].filter(Boolean).length,
    'succession.relBondsPost': (rec.relPost && rec.relPost.bonds) ? rec.relPost.bonds.length : -1,
    'succession.chainCausesKnown': (rec.chainDeaths || []).filter(c => c.causeKnown).length,
    'succession.officeMoves': (rec.officeMoves || []).length,
    'succession.vouchSnap': (rec.preDeathEligible != null) ? 1 : 0,
    'succession.moveCensus': (rec.officeMoves || []).filter(m => m.buckets).length,
  };
  try {
    fs.writeFileSync(path.join(EVID_DIR, `journey-succession-${PREFIX}-tele-${SEED}.json`), JSON.stringify(rec.tele, null, 1));
  } catch (e) { E('tele write failed: ' + e.message); }

  finish();

  function finish() {
    // r233 WITNESS CENSUS (diagnostic): every corpse on record at end of
    // run — person corpses with populated witnesses are the only ones
    // that can ever serve a witness mourning variant. Read-only snapshot;
    // corpses() is capped at 40 by registerDeath, so this is the live
    // list, not all-time history.
    try {
      rec.corpseCensus = corpses(Game).map(c => ({
        villagerId: c.villagerId || null, name: firstName(c.name || ''),
        kind: c.kind || null, cause: c.cause || null,
        witnessN: (c.witnesses || []).length,
        witnessNames: (c.witnesses || []).map(id => firstName(rawName(Game, id))),
      }));
    } catch (e) { rec.corpseCensus = []; }
    // r279 WIT-SIT v4 SKIP LEDGER (unscanned): witnessed non-lineage
    // person corpses with NO witSit record at all (fired or !fired) —
    // the scan-timing miss measure the r268 filing asked for. Lower
    // bound (the corpse list is capped at 40); a death on the final
    // panel day may be unscanned because no scan ran after it —
    // dayDied lets the analyzer say so. Lineage bearer deaths are
    // excluded (never stageable — the successor never sits for
    // their own predecessor's death).
    try {
      const linIdsF = new Set(((typeof Game.lineage === 'function' ? Game.lineage() : []) || []).map(x => x && x.villagerId).filter(Boolean));
      const seenDead = new Set((rec.witSits || []).map(w => w.deadId).filter(Boolean));
      rec.witUnscanned = (corpses(Game) || [])
        .filter(c => c && (c.kind === 'person' || c.kind === 'villager') && (c.witnesses || []).length > 0 && c.villagerId && !linIdsF.has(c.villagerId) && !seenDead.has(c.villagerId))
        .map(c => ({ deadFirst: firstName(c.name || ''), deadId: c.villagerId, cause: c.cause || null, dayDied: c.dayDied != null ? c.dayDied : null, finalDay: (function () { try { return dayOf(Game); } catch (e) { return null; } })(), witnessN: (c.witnesses || []).length, witnessNames: (c.witnesses || []).map(id => firstName(rawName(Game, id))) }));
    } catch (e) { rec.witUnscanned = []; }
    try { if (!rec.relEnd && rec.death) rec.relEnd = relSnap(Game); } catch (e) {}
    try { if (!rec.relEndOrigId) rec.relEndOrigId = rec.origSuccId || null; } catch (e) {}
    try { if (!rec.relEndFinalId) rec.relEndFinalId = Game.villagerId || null; } catch (e) {}
    try { Game.say = _say; } catch (e) {}
    try { if (_sayLineRaw) Game.sayLine = _sayLineRaw; } catch (e) {}
    try { for (const fn of Object.keys(_poolRaw)) Game[fn] = _poolRaw[fn]; } catch (e) {}
    try { Game.buryCorpse = _bury; Game.payRespects = _respects; } catch (e) {}
    try { for (const fn of Object.keys(_deedOrig)) Game[fn] = _deedOrig[fn]; } catch (e) {}
    try { if (_bumpOrig) Game.bumpTrust = _bumpOrig; } catch (e) {}
    try { if (_pd) Game.playerDeath = _pd; } catch (e) {}
    capturing = false;
    const f = rec.funeral;
    const arcOk = f.deathBeat && f.deathBeat.length > 0
      && f.recoverHome && f.recoverHome.length > 0
      && f.scriptedBurial && f.scriptedBurial.found && f.scriptedBurial.respectsOk && f.scriptedBurial.buryOk;
    rec.m1 = !!arcOk;
    rec.m2a_contract = vouchers.length === 0 ? 'n/a (none eligible)' : (f.vouch.length > 0);
    // r45 VOUCH SNAPSHOT verdict. "Alive at funeral" is operationalized as
    // alive in the immediate post-death roster: vouch lines fire inside the
    // death machinery, so a voucher alive right after the kill was alive at
    // vouch time. Died-in-between = eligible-at-death but gone from the
    // post-death roster (the 25003 class: vouched and died the same day).
    (function () {
      const atDeath = (rec.death && rec.death.eligibleAtDeath) || null;
      const postNames = vouchers.map(id => firstName(rawName(Game, id)));
      const fallenList = ((Game.state.village || {}).fallen || []);
      if (atDeath == null) {
        rec.vouch45 = { rule: 'organic-n/a', verdict: (f.vouch && f.vouch.length > 0) ? 'PASS-fired' : 'n/a-organic',
          detail: 'organic death: no pre-death snapshot; r44 funeral-snapshot rule applies as detail only' };
      } else {
        const diedBetween = atDeath.filter(n => !postNames.includes(n)).map(n => {
          const fe = fallenList.find(x => x && x.name && String(x.name).split(' ')[0] === n);
          return { name: n, cause: fe ? (fe.cause || 'UNKNOWN-nocause') : 'UNKNOWN-not-in-fallen' };
        });
        const fired = !!(f.vouch && f.vouch.length > 0);
        let verdict;
        if (atDeath.length === 0) verdict = 'n/a-none-eligible';
        else if (fired) verdict = 'PASS-fired';
        else if (postNames.filter(n => atDeath.includes(n)).length > 0) verdict = 'FAIL-alive-silent';
        else if (diedBetween.length > 0 && diedBetween.every(d => !String(d.cause).startsWith('UNKNOWN'))) verdict = 'OPEN-all-died-known-cause';
        else verdict = 'OPEN-all-died-unknown-cause';
        rec.vouch45 = { rule: 'snapshot', eligibleAtDeath: atDeath,
          alivePostDeath: postNames.filter(n => atDeath.includes(n)),
          diedBetween, vouchLines: (f.vouch || []).length, verdict };
      }
    })();
    rec.m2b_eligible = vouchers.length >= 1;
    rec.m2b_detail = `vouchersEligible=${rec.death ? JSON.stringify(rec.death.vouchersEligible) : 'n/a-no-death'} vouchLines=${(f.vouch || []).length}`;
    rec.m3 = (f.echoMentions || 0) >= 2;
    rec.m3v2b = (f.echoV2b || 0) >= 2;
    rec.m3v2bDetail = `echoV2b=${f.echoV2b} (v2=${f.echoV2}, excludedLoot=${f.echoV2bExcluded})`;
    rec.m3detail = `echoMentions=${f.echoMentions} (convo=${f.echoConvo}, say=${f.echoSay})`;
    rec.m4 = !!(rec.death && rec.death.passed && rec.death.linOk && rec.death.moOk);
    rec.m5 = 'manual';
    const post = sayLog.slice(handoffStart);
    const src = post.concat(rec.convoLines.filter(l => l.day >= (rec.death ? rec.death.day : 0)).map(l => ({ day: l.day, text: l.text })));
    const trips = [];
    if (oldFirst) {
      const addrRe = new RegExp(`\\b${oldFirst}\\b.*(you|your)|you.*\\b${oldFirst}\\b`, 'i');
      for (const h of src) {
        // r41b: only post-death lines can be identity failures. The organic
        // path scans the whole log (handoffStart=0); pre-death lines address
        // the OLD bearer as themselves (e.g. a d8 SYSTEM grant to Riley the
        // then-player) and tripped the wire as false positives on 20013/20014.
        if ((h.day || 0) < deathDay) continue;
        if (addrRe.test(h.text) && !/is dead|died|'s gone|was |buried|bury|grave|mourn|miss |take .* from|not the office, the person|keep expecting|ashes|words for|say a few words/i.test(h.text)) {
          trips.push({ day: h.day, text: h.text.slice(0, 200) });
        }
      }
    }
    rec.identityTripsRaw = trips.slice(0, 10);
    // r43 grief exclusion: reminiscence about the dead is not misaddressing
    // (r42's false positives: "Vivian is gone and the world just continues",
    // "Stanley always took the burnt piece"). The filtered count is the
    // quoted wire; the raw count stays auditable above.
    const griefRe = /is gone|'s gone|died|is dead|was |buried|grave|mourn|miss|remember|always took|burnt piece|took the|owed|name.*right/i;
    const tripsF = trips.filter(t => !griefRe.test(t.text));
    rec.identityTrips = tripsF.slice(0, 10);
    E(`\nIDENTITY TRIPS: raw=${trips.length} grief-excluded=${tripsF.length}`);
    E(`METRICS: m1=${rec.m1} m2a=${JSON.stringify(rec.m2a_contract)} m2b=${rec.m2b_eligible} m3=${rec.m3}(${rec.m3detail}) m4=${rec.m4} m5=${rec.m5} | endDay=${endDay} alive=${livingRoster(Game).length} over=${!!Game.over}`);
    E(`anomalies: ${rec.anomalies.length}`); for (const a of rec.anomalies.slice(0, 8)) E('  ANOMALY: ' + a);
    if (process.env.DUMP_SAY) {
      try {
        fs.writeFileSync(process.env.DUMP_SAY, sayLog.map(h => `d${h.day}: ${h.text}`).join('\n') + '\n');
        E(`say dump -> ${process.env.DUMP_SAY}`);
      } catch (e) { E('say dump failed: ' + e.message); }
    }
    if (rec.death) {
      const sg = rec.functionSignals || { any: false };
      rec.s1 = !!(!Game.over && Game.villagerId != null && (rec.dayAdv || 0) >= 25);
      rec.s2 = !!(rec.parity && rec.parity.readable && rec.parity.equal && (rec.parity.inherited || []).length === 0);
      rec.s3 = !!sg.any;
      rec.s4 = !!(!Game.over && Game.villagerId != null);
      rec.s5 = !!(rec.m1 && rec.m4 && rec.mg2);
      const panels43 = rec.trustPanels || [];
      rec.t1 = !!(panels43.length && panels43[0].dplus === 0 && panels43.some(p => p.dplus >= 14));
      rec.t2 = !!((rec.deedLedger || []).length > 0);
      rec.t1detail = `panels=${panels43.map(p => 'd+' + p.dplus).join(',')}`;
      rec.t2detail = `deedCalls=${(rec.deedLedger || []).length}`;
      E(`S-METRICS: s1=${rec.s1} s2=${rec.s2} s3=${rec.s3} s4=${rec.s4} s5=${rec.s5} dayAdv=${rec.dayAdv}`);
      E(`T-METRICS: t1=${rec.t1}(${rec.t1detail}) t2=${rec.t2}(${rec.t2detail}) trustVerdict=${JSON.stringify(rec.trustVerdict || {})}`);
      rec.e1 = { old: (rec.funeral && rec.funeral.echoMentions) || 0, v2: (rec.funeral && rec.funeral.echoV2) || 0, v2Say: (rec.funeral && rec.funeral.echoV2Say) || 0, v2Delta: (rec.funeral && rec.funeral.echoV2Delta) || 0, arcExcluded: (rec.funeral && rec.funeral.echoV2ExcludedByArc) || 0, teleWeek2: (rec.tele && rec.tele['week2.deadBearerMentions']) || 0, collision: (rec.funeral && rec.funeral.nameCollision) || [] };
      rec.e2 = { chainN: (rec.chainDeaths || []).length, known: (rec.chainDeaths || []).filter(c => c.causeKnown).length, unknown: (rec.chainDeaths || []).filter(c => !c.causeKnown).length };
      rec.e3 = { dailyDays: (rec.officeDaily || []).length, moves: (rec.officeMoves || []).length };
      rec.e4 = rec.vouch45 || null;
      rec.e5 = { moves: (rec.officeMoves || []).length, withCensus: (rec.officeMoves || []).filter(m => m.buckets).length,
        upMoves: (rec.officeMoves || []).filter(m => m.delta > 0).length, downMoves: (rec.officeMoves || []).filter(m => m.delta < 0).length };
      rec.e6 = { callMoves: (rec.officeCallMoves || []).length,
        withCensus: (rec.officeCallMoves || []).filter(m => m.buckets).length,
        chainHandoffs: (rec.officeCallMoves || []).filter(m => m.bearerChanged).length,
        trustMoves: (rec.officeCallMoves || []).filter(m => !m.bearerChanged).length };
      (function () { const tm = (rec.officeCallMoves || []).filter(m => !m.bearerChanged);
        const solo = tm.filter(m => m.soloOffice);
        const single = tm.filter(m => (m.movers || []).length === 1);
        const ec = { 'event-only': 0, 'deed-only': 0, both: 0, neither: 0 };
        for (const m of tm) if (ec[m.eventClass] !== undefined) ec[m.eventClass]++;
        rec.e7 = { trustMoves: tm.length, soloOffice: solo.length,
          soloOfficeDeltas: solo.map(m => m.delta),
          soloBearerDeltaExact: solo.map(m => m.bearerDeltaExact),
          singleMoverBearer: single.filter(m => m.bearerIsMover).length,
          singleMoverOther: single.filter(m => !m.bearerIsMover).length,
          eventClass: ec,
          bearerDeltaExactMissing: tm.filter(m => typeof m.bearerDeltaExact !== 'number').length }; })();
      // r48 C1v2 cross-check: every officeDaily move day must have a
      // callMove day OR a convoWindowMove day (r47's 26021 class: a move
      // inside the driven-convo window is covered by the convo capture,
      // not by any runDays call). Days covered by BOTH are counted in
      // callMoveDays; convoCoveredDays lists days covered ONLY by the
      // convo window — the instrument's new coverage, reported plainly.
      (function () {
        const dailyMoves = [];
        const daily = rec.officeDaily || [];
        for (let i = 1; i < daily.length; i++) if (daily[i].office !== daily[i - 1].office) dailyMoves.push(daily[i].day);
        const callDays = new Set((rec.officeCallMoves || []).map(m => m.day));
        const convoDays = new Set((rec.convoWindowMoves || []).map(m => m.day));
        const convoOnly = dailyMoves.filter(d => convoDays.has(d) && !callDays.has(d));
        const missing = dailyMoves.filter(d => !callDays.has(d) && !convoDays.has(d));
        rec.callCheck = { dailyMoveDays: dailyMoves.length, callMoveDays: callDays.size,
          convoWindowDays: convoDays.size, convoCoveredDays: convoOnly,
          missingDays: missing, ok: missing.length === 0 };
        rec.callCheckV2 = rec.callCheck;
      })();
      // r49 C1v3 TRANSITION RULE: a daily transition (prevEntry -> entry)
      // is covered by a callMove on the ENTRY's day OR a convoWindowMove
      // on the PREVIOUS entry's day (r48: convo moves d19/d26 manifested
      // as daily transitions d20/d27). C1v2 same-day is continuity only.
      (function () {
        const daily = rec.officeDaily || [];
        const callDays = new Set((rec.officeCallMoves || []).map(m => m.day));
        const convoDays = new Set((rec.convoWindowMoves || []).map(m => m.day));
        const transitions = [];
        for (let i = 1; i < daily.length; i++) {
          if (daily[i].office !== daily[i - 1].office) {
            transitions.push({ entryDay: daily[i].day, prevDay: daily[i - 1].day,
              from: daily[i - 1].office, to: daily[i].office, delta: daily[i].office - daily[i - 1].office,
              byCall: callDays.has(daily[i].day), byConvoPrev: convoDays.has(daily[i - 1].day) });
          }
        }
        const missing = transitions.filter(t => !t.byCall && !t.byConvoPrev);
        rec.callCheckV3 = { transitions: transitions.length,
          coveredByCall: transitions.filter(t => t.byCall).length,
          coveredByConvoPrev: transitions.filter(t => !t.byCall && t.byConvoPrev).length,
          missing: missing.map(t => ({ entryDay: t.entryDay, prevDay: t.prevDay, from: t.from, to: t.to })),
          missingDays: missing.map(t => t.entryDay), ok: missing.length === 0 };
      })();
      // r49 OVER-CAUSE: what ended the village, in the run's own words.
      (function () {
        try {
          rec.overCause = { over: !!Game.over, villageLost: !!Game.villageLost, won: !!Game.won,
            alive: livingRoster(Game).length, pantryEnd: rec.pantryEnd,
            lastSay: sayLog.slice(-5).map(h => `d${h.day}: ${String(h.text).slice(0, 200)}`) };
        } catch (e) { rec.overCause = { over: !!Game.over, error: String(e && e.message) }; }
      })();
      E(`E6/CALLCHECK: e6=${JSON.stringify(rec.e6)} callCheck=${JSON.stringify(rec.callCheck)} m3v2b=${rec.m3v2b}(${rec.m3v2bDetail})`);
      E(`E7/R47: e7=${JSON.stringify(rec.e7)}`);
      E(`E-METRICS: e1=${JSON.stringify(rec.e1)} e2=${JSON.stringify(rec.e2)} e3=${JSON.stringify(rec.e3)}`);
    }
    console.log(JSON.stringify(rec, null, 1));
  }
}

main().catch(e => { console.error('FATAL', e && e.stack || e); process.exit(1); });
