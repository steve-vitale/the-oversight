// probe-endgame-r335-20261205.js — journey-endgame r335 (lane B, 2026-12-05).
// R326 probe verbatim EXCEPT renames r326->r335, PLAN 118601-118608, evidence dir
// 2026-12-05/perseed-endgame-r335, header, substrate comment
// 0e5ab3314. The r326 header follows: R311 probe verbatim EXCEPT renames
// r311->r326, PLAN 118401-118408, + the r311 instruments (M18b
// ghost-say, handoff-case counter), named in
// journey-endgame-r311-prereg.md. The r264 additions
// below are carried verbatim (+ M23b gate-ok tally, + §NO-OVER-ATTEMPT,
// verbatim (+ M23b gate-ok tally, + §NO-OVER-ATTEMPT, + §REFUSAL-WINDOW,
// + the r219 C-wide band 89730-89737, kept in the map for reference).
// The r203 additions below are carried verbatim.
// The r194 additions below are carried verbatim.
// R171 = r162 probe verbatim EXCEPT renames r162->r171, evidence dir
// 2026-11-10/perseed-endgame-r171, header, + the r171 CAPSTONE LEG
// (prereg §CAPSTONE POLICY): a probe-side, flag-gated (CAPSTONE=1)
// delivery of the ladder capstone via Game.ladderDeliverCapstone
// (the leg-3 Haven panel fn) once peak >= 3 AND deedGateReady().ok,
// plus a read-only daily deedGate snapshot on both passes. Pass A
// (CAPSTONE unset) is the pure matched re-run; pass B (CAPSTONE=1)
// is the delivery pass.
// r249 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89822-89827 'waves' + 89820-89821 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89812-89817 'waves'
// + 89810-89811 'wavesnw' are the r246 C-wide band, kept in the map
// for reference).
// r296 ADDITIONS (prereg §FRESH-BAND + Q1/Q5, probe-side only, zero src/js):
// PLAN-map entries 107758-107759 'wavesnw' + 107760-107765 'waves'
// (fresh band 107758-107765, verified fresh per
// local_seed_band_freshness; the r275 instruments are carried
// verbatim, zero other logic change). M18b GHOST-SAY: ambient
// `💬 <Name> says:` lines captured in the Game.say wrapper and
// classified with the same identity-aware rule as ghostHits.
// HANDOFF-CASE COUNTER: winPlanHomebodyHandoff wrapped pass-through;
// each call recorded {day, holder, wave, target, result, leader, party}.
// r275 ADDITIONS (prereg §FRESH-BAND, probe-side only, zero src/js):
// PLAN-map entries 107582-107583 'wavesnw' + 107584-107589 'waves'
// (fresh band 107582-107589, verified fresh per
// local_seed_band_freshness; the r270 instruments are carried
// verbatim, zero other logic change).
// r270 ADDITIONS (prereg §FRESH-BAND, probe-side only, zero src/js):
// PLAN-map entries 107501-107502 'wavesnw' + 107503-107508 'waves'
// (fresh band 107501-107508, verified fresh per
// local_seed_band_freshness; the r267 instruments are carried
// verbatim, zero other logic change).
// r267 ADDITIONS (prereg §FRESH-BAND, probe-side only, zero src/js):
// PLAN-map entries 107329-107330 'wavesnw' + 107331-107336 'waves'
// (fresh band 107329-107336, verified fresh per
// local_seed_band_freshness; the r264 instruments are carried
// verbatim, zero other logic change).
// r264 ADDITIONS (prereg Q2/Q3, probe-side only, zero src/js):
// TRIBUTE_FIRST order flag (Q2): a ready+payable military_tribute jumps
// the delivery queue ahead of feast_embassy. CHARTER census (Q3):
// per-kind readiness + hierarchy snapshot saved on EVERY peak>=3 day
// (capstoneReadinessDaily). STALL-FATES (Q1) is analyzer-side only.
// r263 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89852-89857 'waves' + 89850-89851 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89842-89847 'waves'
// + 89840-89841 'wavesnw' are the r259 C-wide band, kept in the map
// for reference). WARPATH diagnostic carried verbatim from r259.
// r259 ADDITIONS (prereg §PASS-C-WIDE + §WARPATH, probe-side only, zero src/js):
// PLAN-map entries 89842-89847 'waves' + 89840-89841 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89832-89837 'waves'
// + 89830-89831 'wavesnw' are the r255 C-wide band, kept in the map
// for reference). WARPATH diagnostic: warpathDeedsAtSit snapshot in
// the daily hook (first day pg.tableDone flips) + warpathDeeds field
// on the per-seed JSON — pure reads of tableDeedRecords() +
// monsterNoun + codex villageNames, zero RNG, zero state writes.
// r255 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89832-89837 'waves' + 89830-89831 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89822-89827 'waves'
// + 89820-89821 'wavesnw' are the r249 C-wide band, kept in the map
// for reference).
// r246 ADDITIONS (prereg §PASS-C-WIDE + §INSTRUMENT, probe-side only, zero src/js):
// PLAN-map entries 89812-89817 'waves' + 89810-89811 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89792-89797 'waves'
// + 89790-89791 'wavesnw' are the r243 C-wide band, kept in the map
// for reference. NOTICK/CARRY instrument: daily vbrainLogs scan +
// live-commit scan, persisted as noTickDeferrals + trioCarry on the
// per-seed JSON (see the scan below and the rec fields).
// r243 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89792-89797 'waves' + 89790-89791 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89782-89787 'waves'
// + 89780-89781 'wavesnw' are the r239 C-wide band, kept in the map
// for reference; 89772-89777 'waves' + 89770-89771 'wavesnw' are the
// r237 C-wide band, kept in the map for reference; 89762-89767 'waves'
// + 89760-89761 'wavesnw' are the r233 C-wide band, kept in the map
// for reference; 89752-89757 'waves' + 89750-89751 'wavesnw' are the
// r230 C-wide band; 89732-89737 'waves' + 89730-89731 'wavesnw' are the
// r219 C-wide band; 89724-89729 'waves' + 89722-89723 'wavesnw' are the
// r211 C-wide band; 89714-89715 'wavesnw' + 89716-89721 'waves' are the
// r203 wide band; 89706/89707 'wavesnw' + 89708-89713 'waves' are
// the r194 wide band).
// r233 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89762-89767 'waves' + 89760-89761 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89752-89757 'waves'
// + 89750-89751 'wavesnw' are the r230 C-wide band, kept in the map
// for reference; 89732-89737 'waves' + 89730-89731 'wavesnw' are the
// r219 C-wide band; 89724-89729 'waves' + 89722-89723 'wavesnw' are the
// r211 C-wide band; 89714-89715 'wavesnw' + 89716-89721 'waves' are the
// r203 wide band; 89706/89707 'wavesnw' + 89708-89713 'waves' are
// the r194 wide band).
// r230 ADDITIONS (prereg §PASS-C-WIDE, probe-side only, zero src/js):
// PLAN-map entries 89752-89757 'waves' + 89750-89751 'wavesnw' (fresh
// seeds for the pass-C-wide starvation-watch band; 89732-89737 'waves'
// + 89730-89731 'wavesnw' are the r219 C-wide band, kept in the map
// for reference; 89724-89729 'waves' + 89722-89723 'wavesnw' are the
// r211 C-wide band; 89714-89715 'wavesnw' + 89716-89721 'waves' are the
// r203 wide band; 89706/89707 'wavesnw' + 89708-89713 'waves' are
// the r194 wide band).
// r178 ADDITIONS, carried (prereg §PASS-C + §M24b, probe-side only, zero
// src/js): (1) BUYOUT-EARLY LEG — BUYOUT_EARLY=1 (pass C): in the
// same peak>=3 window, when no kind is ready and the embassy blocker
// is 'no-bundle-feast', drive Game.feastBundleBuyOut() WITHOUT
// waiting for deedGateReady().ok, then re-read readiness and attempt
// delivery; a per-day early window (buyoutWindowEarly) records
// coverage for M25c. (2) PAYABLE — readyDetail now carries the
// readiness return's `payable` (non-scholar veterans), so M24b can
// tell a scholar+1 readiness from a payable pair; the delivery
// refusal's reason is the game's own 'veterans-short', and the
// naming lives in the recorded readiness (veterans>=need,
// payable<need), not in the reason string.
// r171 ADDITIONS (prereg §BUYOUT POLICY + §M2b REVISION, probe-side
// only, zero src/js): (1) BUYOUT LEG — BUYOUT=1 (pass B): in the same
// window as delivery attempts, when no kind is ready and the embassy
// blocker is 'no-bundle-feast', drive Game.feastBundleBuyOut() (the
// designed Joja path, 8000 kcal), then re-read readiness and attempt
// delivery; pantryKcal + atHaven ride the daily snapshot on both
// passes. (2) M2b REVISION — diedInFight is restricted to the fight's
// party (open-snapshot non-monster fighters + explicit scholar-death
// read); the roster-wide day-window list is kept as diedDayWindow.
// measures whether the full seat opens in bot play. Zero src/js diff.
// R158 = r156 probe verbatim EXCEPT renames r156->r171, evidence dir
// 2026-11-10/perseed-endgame-r171, header, + the read-only ladder
// snapshot instrument below (r171 prereg: daily ladder state + end
// summary + ladder-voicing scan; no policy change, no gate change).
// Carried from r156: the withdrawal-detector widening (the withdrawal
// regex, daily slice + end-of-run rescan, also matches tableWithdrawLine's
// "The table is withdrawn — for now" text).
// Substrate: master 0e5ab3314 EXACTLY, no build this run; see
// journey-endgame-r335-prereg.md.
// R130 OUTDIR FIX: EVID is overridable via env EVIDDIR; diagnostics
// MUST run with EVIDDIR pointing at perseed-endgame-r335-diag-<name>/
// and never write into the pilot dir.
// R128 = r124 probe verbatim EXCEPT renames + the TWO read-only instruments
// below (named in the r128 prereg). NO policy change, no gate change,
// zero src/js diff.
// R128 NEW INSTRUMENTS (read-only):
//  1. HURTRETURN: full-capture scan for the hurt-return SAY line
//     (sim-hurthome-fix-a). The announce-sliced transcript cannot show
//     these (they fire mid-run, pre-announce), so the scan is probe-side.
//  2. FALLEN-villagerId: censusOf fallen mapping reads e.vid ||
//     e.villagerId || e.id (r125 ambush entries carry villagerId).
// probe-endgame-r335-20261205.js — journey-endgame r335 (lane B, 2026-12-05).
// R124 = r121 probe verbatim EXCEPT renames + the FIRENARR scan above (read-only, full SAY capture).
// R118 = r110 instrument verbatim EXCEPT the two read-only instruments
// below, both named in r110's metric review. NO policy change, no gate
// change, zero src/js diff. DELIBERATE seed reuse: seeds 89701-89707 are
// r110's seeds, re-run on current HEAD (which now includes winnability
// push arm 2: field-fight damage and staying, d8f334da8, plus arm 4
// natwindow) — a MATCHED before/after: same seeds, same probe policy,
// only the game code changed. Comparison is descriptive (n=7 seeds);
// no significance claim. See compare-endgame-r135-vs-r110.js.
// R118 NEW INSTRUMENTS (read-only):
//  1. MFLEE ROUTED-PATH: closeFightRec records gotAwayLines (the SAY
//     lines carrying 'It got away', up to 3) and closeSnapResult (a
//     fresh snapFighters result at close when the fight ref still
//     matches, else null). The fast branch records the same. This
//     closes r110's gap: mFlee counts were SAY-line counts because
//     the snapshot predated settlement and result read null.
//  2. SIT-DAY DEATHS (analyzer-side, no probe change): deaths on the
//     sat day and in the pre-sit week, flagged veteran or not.
//     Diana's d120 sit-day 'alien' death in r110 is the first of its
//     class; r124 names sit-day deaths as their own class.
//
// R105 = r101 instrument verbatim (renames + fresh seeds only) EXCEPT the
// three read-only instruments below, all named in r101's metric review.
// No policy change, no gate change, zero src/js diff.
// R105 NEW INSTRUMENTS:
//  1. KILL-ANATOMY (r101's named next question: what turns a wave-4
//     fight into a kill?): snapFighters now carries per-fighter detail
//     (key/kind/mid/hp/fled); every fight open stores openSnap; at close
//     the record carries anatomy {partySize, partyKeys, monsterCount,
//     openMonsterHp, closeMonsterHp, dmgDealt, feastedAtStart}.
//     Fast single-call fights carry anatomy:null (no open snapshot exists
//     for them; they stay out of anatomy tallies, never merged in).
//  2. MENTION-KIND MARKER-FIRST (r101 gap 1): kindOf110 checks line
//     markers BEFORE content — 'ability-text' for lines starting
//     with the ABILITY marker, 'broadcast' for ANY SYSTEM line (not
//     just SEASON FINALE APPROACHES), 'proverb' for a standalone
//     quoted one-liner — then the r101 content rules. The analyzer's
//     cleaned-presence is now presence/crew-beat kinds ONLY.
//  3. M17 SURGE ARMING/SPEND SPLIT (r101 gap 2): surge-spend receipts
//     are now also sampled at every policy.fight call (pre + post),
//     so a spend inside a fight cannot be overwritten before the
//     dusk/post-daily samples; the summary carries surgeEndState
//     {banked, used, useReceipt} so a surged-no-spend seed classifies
//     as surge-unspent vs other-kind-spend vs capture-gap.
//
// R109 NEW INSTRUMENTS (read-only, no policy change — the three gaps
// r105's metric review named, applied to THIS run's probe only):
//  1. MENTION-KIND 'codex' + 'telegraph': kindOf110 adds 'codex' for
//     Codex-marker lines and 'telegraph' for Rerun fight telegraphs,
//     before the 'other' fallback. Cleaned-presence stays
//     presence/crew-beat kinds ONLY (positive list).
//  2. walkedBranch sourcing: telemetry table_won moral NO LONGER fills
//     walkedBranch. walkedBranch comes from tableState().branch only;
//     telemetry moral is recorded separately as walkedMoral.
//  3. FEASTED-AT-OPEN: each fight-open record carries feastedAtOpen
//     (feastedActive() sampled at open, beside openSnap). Anatomy
//     reports feastedAtStart = feastedAtOpen when present, else the
//     old post-daily day-set value (flagged feastedSource=fallback).
//  4. SECOND-VETERAN raw log: veterans summary carries killLog, the
//     waveKillLog w>=4 entries in order {d, mid, type, killer, w},
//     so the analyzer can walk kill chronology + previous-killer fate.
//     Pure read of state.waveKillLog; no policy change.
//
// R110 NEW INSTRUMENTS (read-only, no policy change — r110's metric review):
//  1. MENTION-KIND 'producer-name': kindOf110 adds 'producer-name' for
//     the producers-naming beat ("producers name it:") before the 'other'
//     fallback. Cleaned-presence stays presence/crew-beat kinds ONLY.
//  2. PAIR-LIFETIME + KILL-CHANNEL (analyzer-side, no probe change):
//     the analyzer matches each killLog entry (day, mid) against
//     fightCensus.fights: a vKill fight ending that day on that monster
//     with turnsObserved -> 'census'; a matching fight with
//     anatomy null -> 'fast'; no matching fight -> 'villager-side'.
//     Pair lifetime = days from the second-bank kill to the first pair
//     death, sit, or scatter, read from peakLivingVetKillers + death
//     records + satDay/loss day.
//
//
// R95 = r92 instrument verbatim (renames only) EXCEPT the two fixes below,
// both read-only instrumentation, no policy change. Carried comments that
// say "r95" for earlier instruments refer to the r92 instrument as copied.
// R95 NEW INSTRUMENT FIXES (named in r92's metric review):
//  - VETCONV BASELINE: first vetFights increment of a seed now logs
//    (null baseline treated as 0; r92 lost exactly 1 per incrementing seed).
//  - VETCONV PRE-CALL CAPTURE: the tbfight monster list is captured BEFORE
//    the inner fight call, so end-and-clear resolving turns attribute to
//    their fight (preCall flag) instead of reading 'unseen' with no monsters.
//  Analyzer rule change (same file pair): with both fixes landed, an
//  increment log whose deltas sum to vetFights AND whose every increment
//  carries monsters (post- or pre-call) reconciles even on a seed with
//  zero committed census fights — that seed's increments rode engine-only
//  fights, which are now attributed, not unexplained. A seed is
//  mismatch-unexplained only if its increment sum != vetFights, or an
//  increment still carries no monsters. See prereg for the binding text.
//
// R92 NEW INSTRUMENTS (read-only, no policy change):
//  - VETCONV RECONCILIATION (r77 metric-review question): the probe wraps
//    policy.fight, so it sees the same ctx vetcommit increments. It samples
//    ctx.vetFights BEFORE the inner fight (lastPreVet) and AFTER it
//    (lastPostVet); each census fight carries vetAtOpen/vetAtClose/vetDelta
//    so the analyzer can test whether vetFights counts fight-TURNS (one
//    increment per policy.fight call while commitLive holds) or
//    ENGAGEMENTS (one per fight). Engine-only records carry vetAtOpen null
//    (no ctx at startCombat) and vetDelta null; adoption fills vetAtOpen
//    from the adopting call's pre value.
//  - LOSS-KIND (r77 metric-review item 2): at summary the probe records
//    loss = { scattered/extinct flags, loss SAY line + day (dayBounds),
//    kind, kindSource, alive/pantry at end } so every village-lost seed
//    names the condition that fired it (scattering / extinction /
//    no-successor / other).
//
// R77 NEW INSTRUMENT (read-only, no policy change):
//  - FULL-RUN W3 MENTION LOG (r75 metric-review fix): the r75 analyzer
//    scanned the ANNOUNCE-SLICED transcript for wave-3 roster names, which
//    cannot show pre-announce arrivals — its "never-mentioned" labels are
//    VOID. This probe scans the FULL-RUN capture (all SAY lines, day-mapped
//    via dayBounds) for each wave-3 roster display name and records, per
//    roster id, firstDay + mention count in rec.w3Mentions. The analyzer
//    classifies faced vs mentioned-not-faced vs never-mentioned from this
//    full-run log, never from the sliced transcript.
//
// LEG QUESTION (r68's carried items, on r68's substrate exactly):
//  1. FULL SEAT LAST MILE — r68's 88931 met every bar except one distinct
//     wave-5 type faced (w5:1/2). Does ANY fresh waves seed face a second
//     distinct wave-5 type, or earn the FULL seat?
//  2. PEAK LIVING VETERANS, replication — r68 met the bar once (88931: 3).
//     Does a second block peak >=2 anywhere?
//  3. RELEASE-DAY SNAPSHOT — r68 proved it non-vacuously (88931 d70).
//     Does any fresh seed reach uw=5 with its snapshot?
//  4. NOWALKIN REPLICATION, fifth block (tally 2-2 across r60/r61/r65/r68).
//     Tally only — no lever fate on small counts.
//  5. RELAY-BRANCH TALLY (dark 3, grey 1, light 1 across r59-r65 + r68).
//  6. FEAST-CHAIN CENSUS + DUSK TEST + SURGE MODES (r71 NEW instruments,
//     read-only — see below).
//  7. DECLINE vs SILENT NO-SHOW — r68 showed decline-then-announce
//     (88935). Does any fresh seed decline and return, or decline and
//     never return?
//  8. GHOST LINES — does the post-death companion return recur?
//
// R71 NEW INSTRUMENTS (read-only, no policy change):
//  - DUSK CENSUS: scholar haven-presence sampled at every dusk upkeep
//    call (dayPart===2, once per day, before the original upkeep runs).
//    Tests r68's hypothesis that the deed-hunt road keeps the scholar
//    out at dusk, starving waves-road feasts (1-3 vs control 18).
//  - SURGE-SPEND LOG: every feastBuff.use spend recorded (sampled at
//    dusk upkeep AND post-daily, deduped by day+kind) — kind 'combat'
//    vs 'healing', and banker prog.feastSurgeBy ('p' vs 'v:<id>').
//    Resolves r68's unnamed-mode disjunction per seed.
//  - GHOST-LINE SCAN: every "is back with X" SAY line captured with its
//    day, classified at summary against the death roster.
//
// R72 NEW INSTRUMENTS (read-only, no policy change):
//  - GRANT LOG: Game.grantFeastBuff wrapped (pass-through, same this/args/
//    return). Each call records day, reactorOnline, progFeastSurge,
//    feast.surge, quality, granted/refreshed, and the refusal class
//    ('reactor' / 'devotion-gate' / other). Tests r71's open question:
//    why 88941's 8 scale feasts went 0 armed while devotion read armed
//    on 136 post-daily samples (fusion-reactor ceiling vs devotion
//    timing at grant time). The wrapper records pre-call arming, so a
//    grant refused by the ceiling is distinguishable from an unarmed one.
//  - STANDING TRACE: daily pure-read sample (villageStanding breakdown
//    + waveUnlockReady(4/5) + standingCfg once). The gated total is
//    DERIVED in the analyzer from the standing.js formula (plenty cap,
//    defer4/defer5 holds, peak floor) — villageStandingTotal() is NOT
//    called daily because it fires release/hold beats (side effects).
//    Tests the 199-peak attractor: a gated 199 with raw>=200 and a
//    named defer5/cap hold is the mechanism, not a coincidence.
// R74 NEW INSTRUMENT (read-only, no policy change):
//  - IDENTITY-AWARE GHOST CLASSIFICATION: a back-with line is a CONFIRMED
//    ghost only when a same-first-name death predates the line AND no
//    same-first-name death falls on/after the line day AND no final-alive
//    roster person shares the first name. The old first-name rule is kept
//    as firstNameHit and reported alongside. Conservative direction:
//    a post-line joiner sharing the first name makes a true ghost read
//    unconfirmed (false negatives, not false positives).
// R75 NEW INSTRUMENT (read-only, no policy change):
//  - LAST-MILE TRACE: the daily standing-trace hook also pushes a
//    waveTrace entry (wavesOf w1..w5 + deedGateReady crisesN/contestsN,
//    pure reads). At run end the record carries wavesFacedKeys (full
//    wavesFaced mid->wave map) and crisisKeys (pg.crises keys).
// R73 NEW INSTRUMENT (read-only, no policy change):
//  - FEAST-HOLD DIAGNOSTIC: every dusk (pre-upkeep, same hook as the
//    dusk census) samples the full scaleFeast gate state — atHaven,
//    feastDay, armed devotion, reactor, ctx._fsLastFeastDay + cadence,
//    7-day contribution replicated READ-ONLY from ctx histories (no
//    mutation of ctx: gives-delta computed on a copy of _givesHist,
//    tribute summed from a copy of _tribHist), and a feastPlan()
//    snapshot (ok/why/have/cost/buffer/guests). hostFeast is wrapped
//    pass-through and every call logged (day/ok/why). The analyzer
//    classifies each dusk HELD/AWAY/ALREADY_FED_TODAY/PLAN_REFUSED/
//    BUFFER_SHORT/CADENCE/CONTRIBUTION/UNEXPLAINED. feastPlan() draws
//    on a pantry COPY (menu preview) and is read-only.
//  - AUDIT CROSS-CHECK fields ride on the existing auditLine +
//    satWaves + census (analyzer M21): audit w1-3/w4/w5 numbers vs
//    satWaves, census fight count vs audit distinct-type count.
//
// THE INSTRUMENT (arm A): same fight-outcome census as r68. Arm B differs
// by CAPABLE_NOWALKIN_W4=1 only (env-gated, default off).
//
// SUBSTRATE (7 seeds, 180d, death-aware): r68 exactly — capable +
// deedhunt + vetcommit + greedy deferral (defaults MAXTIER 4 / LASTDAY
// 145, NOT tuned) + armorydrive + fullseat-diag + vetguard on waves
// seeds; forcedrift control clean. FULLSEAT=1, VETCOMMIT=1,
// CAPABLE_GREEDY=1, ARMORYDRIVE=1, CAPABLE_VETGUARD=1 (waves only),
// TELEMETRY_FULL=1, RELAYGREY=1. Seeds fresh 88981-88987 (verified unused
// in prior endgame notes/probes). Arm A: 89008-89010 waves. Control:
// 89011 forcedrift. Arm B: 89012-89014 wavesnw (waves + NOWALKIN_W4).
//
// BINDINGS (a miss is NO-GO, never re-scored mid-run):
//  M1 GUARD, M2 CENSUS, M2c ENGINE COVERAGE, M2d COMMIT-GATE NAMED,
//  M3 CONVERSION (tally), M3b-peak PEAK LIVING VETERAN >=1 seed peaks >=2,
//  M4 WAVE-5/FULL, M4b CONJUNCTION (unlock AND announced; expected NO-GO,
//  tally), M5 VOICING CANONICAL, M5b RELAY-BRANCH TABULATION, M6 GUARD
//  NAMED, M7 PEOPLE, M8 EXIT CANON, M9 SUPPLY, M10 FULL-SEAT GAP,
//  M11 STANDING PEAK, M12 READINESS-BAR TABLE, M13 RELEASE SNAPSHOT,
//  M14 INVITE CLASSIFICATION. REG: r35 auditNamed, r37 satPenalty.
//  PRIMARY gates on all except M3/M4b (tally/question metrics).
//
// Usage:
//   FULLSEAT=1 VETCOMMIT=1 CAPABLE_GREEDY=1 ARMORYDRIVE=1 CAPABLE_VETGUARD=1 TELEMETRY_FULL=1 RELAYGREY=1 node scripts/probe-endgame-r335-20261205.js
//   SMOKE=1 ...  # 1 seed x 120d (pipeline only)
//   DET=1 ...    # instrument-on twice byte-identical (2 x 120d on SEEDS[0])
//   FID=1 ...    # env unset: wrapped == pure capable+deedhunt (mini)
//
const fs = require('fs');
const path = require('path');
const DS = require('./policies/deed-seeking');
const CAP = require('./policies/capable');
const FSD = require('./policies/fullseat-diag');
const RG = require('./policies/relaygrey');
const VC = require('./policies/vetcommit');
const AD = require('./policies/armorydrive');
const { loadGame, setupGame, runDays, quietLog } = require('./sim-harness');

const MODE = process.env.DET === '1' ? 'det'
  : process.env.FID === '1' ? 'fid'
  : process.env.SMOKE === '1' ? 'smoke' : 'sweep';

if (process.env.FULLSEAT !== '1' && process.env.FID !== '1') { console.error('SWEEP STOP: FULLSEAT=1 required (the diag layer). FID mode may unset it.'); process.exit(2); }
if (process.env.VETCOMMIT !== '1' && process.env.FID !== '1') { console.error('SWEEP STOP: VETCOMMIT=1 required (the commit lever). FID mode may unset it.'); process.exit(2); }
if (process.env.CAPABLE_GREEDY !== '1' && process.env.FID !== '1') { console.error('SWEEP STOP: CAPABLE_GREEDY=1 required (the deferral lever, waves seeds). FID mode may unset it.'); process.exit(2); }
if (process.env.ARMORYDRIVE !== '1' && process.env.FID !== '1') { console.error('SWEEP STOP: ARMORYDRIVE=1 required (the armory lever, waves seeds). FID mode may unset it.'); process.exit(2); }
if (process.env.CAPABLE_VETGUARD !== '1' && process.env.FID !== '1') { console.error('SWEEP STOP: CAPABLE_VETGUARD=1 required (the vetguard lever, waves seeds). FID mode may unset it.'); process.exit(2); }

// RELAY OWNERSHIP (r43 fix — replaces the r41 process-wide default): the
// ownership toggle is per-seed, set inside runSeed. Grey-owned plans
// (grey/forcedrift/forcedrift-deep) keep CAPABLE_RELAYROAD=0 (one player,
// one set of hands — the r40b lesson); base plans DELETE it so the capable
// base runs its own natural relay road (r41's base seed accidentally ran
// with the road OFF — process-wide default leaked onto the base plan).

// R118 MATCHED REUSE: seeds are r110's, deliberately, not fresh.
const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10))
  : [89701, 89702, 89703, 89704, 89705, 89706, 89707]).filter(Number.isFinite);
// seed plan: 89701-89703 waves (capable+deedhunt+vetcommit+greedy+armory + fullseat diag),
// 89704 forcedrift (capable + relaygrey FORCEDRIFT=1 + fullseat diag, greedy OFF, armory OFF)
// 89705-89707 wavesnw; 89708-89713 waves (r194 C-wide band);
// 89714-89715 wavesnw, 89716-89721 waves (r203 C-wide band, kept for
// reference); 89722-89723 wavesnw, 89724-89729 waves (r211 C-wide fresh band);
// 89730-89731 wavesnw, 89732-89737 waves (r219 C-wide fresh band);
// 89740-89741 wavesnw, 89742-89747 waves (r230 C-wide fresh band)
// 89750-89751 wavesnw, 89752-89757 waves (r230 C-wide fresh band)
// 89790-89791 wavesnw, 89792-89797 waves (r243 C-wide fresh band)
// 89780-89781 wavesnw, 89782-89787 waves (r239 C-wide fresh band)
// 89770-89771 wavesnw, 89772-89777 waves (r237 C-wide fresh band)
// 89760-89761 wavesnw, 89762-89767 waves (r233 C-wide fresh band)
const PLAN = { 89701: 'waves', 89702: 'waves', 89703: 'waves', 89704: 'forcedrift', 89705: 'wavesnw', 89706: 'wavesnw', 89707: 'wavesnw', 89708: 'waves', 89709: 'waves', 89710: 'waves', 89711: 'waves', 89712: 'waves', 89713: 'waves', 89714: 'wavesnw', 89715: 'wavesnw', 89716: 'waves', 89717: 'waves', 89718: 'waves', 89719: 'waves', 89720: 'waves', 89721: 'waves', 89722: 'wavesnw', 89723: 'wavesnw', 89724: 'waves', 89725: 'waves', 89726: 'waves', 89727: 'waves', 89728: 'waves', 89729: 'waves', 89730: 'wavesnw', 89731: 'wavesnw', 89732: 'waves', 89733: 'waves', 89734: 'waves', 89735: 'waves', 89736: 'waves', 89737: 'waves', 89740: 'wavesnw', 89741: 'wavesnw', 89742: 'waves', 89743: 'waves', 89744: 'waves', 89745: 'waves', 89746: 'waves', 89747: 'waves', 89750: 'wavesnw', 89751: 'wavesnw', 89752: 'waves', 89753: 'waves', 89754: 'waves', 89755: 'waves', 89756: 'waves', 89757: 'waves', 89760: 'wavesnw', 89761: 'wavesnw', 89762: 'waves', 89763: 'waves', 89764: 'waves', 89765: 'waves', 89766: 'waves', 89767: 'waves', 89770: 'wavesnw', 89771: 'wavesnw', 89772: 'waves', 89773: 'waves', 89774: 'waves', 89775: 'waves', 89776: 'waves', 89777: 'waves', 89780: 'wavesnw', 89781: 'wavesnw', 89782: 'waves', 89783: 'waves', 89784: 'waves', 89785: 'waves', 89786: 'waves', 89787: 'waves', 89790: 'wavesnw', 89791: 'wavesnw', 89792: 'waves', 89793: 'waves', 89794: 'waves', 89795: 'waves', 89796: 'waves', 89797: 'waves', 89810: 'wavesnw', 89811: 'wavesnw', 89812: 'waves', 89813: 'waves', 89814: 'waves', 89815: 'waves', 89816: 'waves', 89817: 'waves', 89820: 'wavesnw', 89821: 'wavesnw', 89822: 'waves', 89823: 'waves', 89824: 'waves', 89825: 'waves', 89826: 'waves', 89827: 'waves', 89830: 'wavesnw', 89831: 'wavesnw', 89832: 'waves', 89833: 'waves', 89834: 'waves', 89835: 'waves', 89836: 'waves', 89837: 'waves', 89840: 'wavesnw', 89841: 'wavesnw', 89842: 'waves', 89843: 'waves', 89844: 'waves', 89845: 'waves', 89846: 'waves', 89847: 'waves', 89850: 'wavesnw', 89851: 'wavesnw', 89852: 'waves', 89853: 'waves', 89854: 'waves', 89855: 'waves', 89856: 'waves', 89857: 'waves', 107329: 'wavesnw', 107330: 'wavesnw', 107331: 'waves', 107332: 'waves', 107333: 'waves', 107334: 'waves', 107335: 'waves', 107336: 'waves', 107501: 'wavesnw', 107502: 'wavesnw', 107503: 'waves', 107504: 'waves', 107505: 'waves', 107506: 'waves', 107507: 'waves', 107508: 'waves', 107582: 'wavesnw', 107583: 'wavesnw', 107584: 'waves', 107585: 'waves', 107586: 'waves', 107587: 'waves', 107588: 'waves', 107589: 'waves', 107758: 'wavesnw', 107759: 'wavesnw', 107760: 'waves', 107761: 'waves', 107762: 'waves', 107763: 'waves', 107764: 'waves', 107765: 'waves', 118201: 'wavesnw', 118202: 'wavesnw', 118203: 'waves', 118204: 'waves', 118205: 'waves', 118206: 'waves', 118207: 'waves', 118208: 'waves', 118401: 'wavesnw', 118402: 'wavesnw', 118403: 'waves', 118404: 'waves', 118405: 'waves', 118406: 'waves', 118407: 'waves', 118408: 'waves', 118601: 'wavesnw', 118602: 'wavesnw', 118603: 'waves', 118604: 'waves', 118605: 'waves', 118606: 'waves', 118607: 'waves', 118608: 'waves' };
// r51 FIX (seed-order bug, found live): runSeed DELETES CAPABLE_GREEDY /
// ARMORYDRIVE / CAPABLE_VETGUARD on forcedrift seeds, so a waves seed
// AFTER a forcedrift seed failed its own env check (r49 never hit this:
// its control was last). Snapshot the invoked env here and restore it at
// each waves seed's start — the loud check still fires if the INVOCATION
// lacked the vars; only cross-seed mutation is repaired.
const ORIG_ENV = {
  GREEDY: process.env.CAPABLE_GREEDY,
  ARMORY: process.env.ARMORYDRIVE,
  VETGUARD: process.env.CAPABLE_VETGUARD,
};
const planOf = (seed) => PLAN[seed] || 'grey';
const DAYS = process.env.DAYS ? parseInt(process.env.DAYS, 10)
  : (MODE === 'smoke' ? 120 : MODE === 'det' ? 120 : MODE === 'fid' ? 120 : 180);
const EVID = process.env.EVIDDIR || path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-endgame-r335');

function writeFileRetry(fp, data) {
  let last = null;
  for (let i = 0; i < 15; i++) {
    try { fs.writeFileSync(fp, data); return; }
    catch (e) { last = e; if (e && e.code === 'EPERM') { const t = Date.now(); while (Date.now() - t < 4000) {} continue; } throw e; }
  }
  throw last;
}

function dayOf(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function wavesOf(G) {
  try {
    const d = (G.deedState ? G.deedState() : {}).wavesFaced || {};
    const out = { w1: 0, w2: 0, w3: 0, w4: 0, w5: 0 };
    for (const mid of Object.keys(d)) { const w = d[mid] | 0; if (w >= 1 && w <= 5) out['w' + w]++; }
    return out;
  } catch (e) { return {}; }
}
function aliveOf(G) {
  try {
    const ids = ((G.state || {}).village || {}).roster || [];
    let n = 0;
    for (const id of ids) { try { const p = G.getPerson ? G.getPerson(id) : null; if (p && !p.dead) n++; } catch (e) {} }
    return n;
  } catch (e) { return 0; }
}
function pantryOf(G) { try { return Math.round((((G.state || {}).village || {}).pantryKcal) || 0); } catch (e) { return 0; } }

// censusOf — FIXED (journey-endgame r40; r39's caveat resolved, r40b
// correction): formerOccupation is the canonical person field (not
// occupation/role/job — p.occupation is always null; occupationId is the
// identity-layer disguise, not the true occupation), village.npcAbilities[vid]
// (not p.abilities), scholar.villagerId -> name (not scholar.name), dead
// filter corrected.
function censusOf(Game) {
  try {
    const v = (Game.state || {}).village || {};
    const abilMap = v.npcAbilities || {};
    const people = (v.roster || []).map(id => {
      let p = null;
      try { p = Game.getPerson ? Game.getPerson(id) : null; } catch (e) {}
      const abil = (abilMap[id] && abilMap[id].length) || 0;
      return {
        id, name: (p && (p.name || p.displayName)) || String(id),
        dead: !!(p && p.dead),
        occupation: (p && p.formerOccupation) || null,
        npcAbilities: abil,
      };
    });
    let bearerName = null;
    try {
      const vid = ((Game.state || {}).scholar || {}).villagerId;
      const bp = (vid && Game.getPerson) ? Game.getPerson(vid) : null;
      bearerName = (bp && (bp.name || bp.displayName)) || vid || null;
    } catch (e) {}
    // r47: the fallen ledger alongside the living (r46 census-tool gap).
    let fallen = [];
    try {
      const raw = v.fallen || v.dead || [];
      const arr = Array.isArray(raw) ? raw : Object.values(raw);
      fallen = arr.map(e => {
        if (e && typeof e === 'object') {
          const vid = e.vid || e.villagerId || e.id || null;
          let nm = e.name || null;
          if (!nm && vid) { try { const pp = Game.getPerson ? Game.getPerson(vid) : null; nm = (pp && (pp.name || pp.displayName)) || null; } catch (e2) {} }
          return { id: vid, name: nm, day: e.day != null ? e.day : (e.d != null ? e.d : null), cause: e.cause || e.how || null };
        }
        return { id: String(e) };
      });
    } catch (e2) { fallen = [{ error: String(e2 && e2.message) }]; }
    return {
      alive: people.filter(p => !p.dead).length,
      dead: people.filter(p => p.dead).length,
      people, fallen, pantryKcal: Math.round(v.pantryKcal || 0),
      scale: (Game.scaleRank ? Game.scaleRank() : '?'),
      mantle: bearerName,
    };
  } catch (e) { return { error: String(e && e.message) }; }
}

// capable+deedhunt (r45): the courtship-survival base with the wave-deed
// hunt layered on — capable.daily (courtship, real fleeing, abilities,
// feasts, its own relay road) runs first, then deed-seeking's patrol and
// surge layers. Built fresh per seed (Object.assign copy, like the other
// composed policies).
function capableDeedHunt() {
  const p = Object.assign({}, CAP.capable);
  const oDaily = p.daily.bind(p);
  p.id = 'capable-deedhunt';
  p.desc = 'capable base (courtship, fleeing, abilities) + deed-seeking patrols/surge';
  p.daily = (G, c) => { oDaily(G, c); DS.deedPatrol(G, c); DS.surgeUpkeep(G, c); };
  return p;
}

async function runSeed(seed, days) {
  const plan = planOf(seed);
  // r45: only the forcedrift plan wraps the relaygrey layer (the canonical
  // voicing control, on the capable substrate per r44 metric-review #4).
  // waves plans are capable+deedhunt (courtship survival + wave-deed
  // patrols) + the diag. The diag layer is pure-read (FULLSEAT=1);
  // relaygrey's own daily is self-gating on RELAYGREY=1, so unset env on
  // plans that don't wrap it is belt-and-suspenders.
  // RELAY OWNERSHIP (r43 canonical): grey-owned plans keep
  // CAPABLE_RELAYROAD=0 (one player, one set of hands — the r40b lesson);
  // waves plans DELETE it so capable runs its own natural relay road.
  const useGrey = plan === 'forcedrift';
  const isNW = plan === 'wavesnw';
  delete process.env.RELAYGREY_FORCEDRIFT;
  // r49 GREEDY + ARMORY OWNERSHIP: waves seeds defer (greedy ON, defaults
  // MAXTIER 4 / LASTDAY 145 as-shipped) AND arm the fighters (armory ON);
  // the forcedrift control keeps greedy OFF and armory OFF so the voicing
  // control stays r47-comparable. FID unsets both on both sides (greedy
  // is part of capable, armory is a gated layer).
  if (!useGrey && MODE !== 'fid') {
    // Restore the invoked waves env (see ORIG_ENV above): a forcedrift
    // seed earlier in this process deleted these; the check below must
    // judge the invocation, not the previous seed's cleanup.
    if (ORIG_ENV.GREEDY !== undefined) process.env.CAPABLE_GREEDY = ORIG_ENV.GREEDY;
    if (ORIG_ENV.ARMORY !== undefined) process.env.ARMORYDRIVE = ORIG_ENV.ARMORY;
    if (ORIG_ENV.VETGUARD !== undefined) process.env.CAPABLE_VETGUARD = ORIG_ENV.VETGUARD;
    if (process.env.CAPABLE_GREEDY !== '1') { console.error('SWEEP STOP: CAPABLE_GREEDY=1 required for the waves plan.'); process.exit(2); }
    if (process.env.ARMORYDRIVE !== '1') { console.error('SWEEP STOP: ARMORYDRIVE=1 required for the waves plan.'); process.exit(2); }
    if (process.env.CAPABLE_VETGUARD !== '1') { console.error('SWEEP STOP: CAPABLE_VETGUARD=1 required for the waves plan.'); process.exit(2); }
    if (isNW) process.env.CAPABLE_NOWALKIN_W4 = '1'; else delete process.env.CAPABLE_NOWALKIN_W4;
  } else if (useGrey) { delete process.env.CAPABLE_GREEDY; delete process.env.ARMORYDRIVE; delete process.env.CAPABLE_VETGUARD; delete process.env.CAPABLE_NOWALKIN_W4; }
  if (MODE === 'fid') { delete process.env.CAPABLE_GREEDY; delete process.env.ARMORYDRIVE; delete process.env.CAPABLE_VETGUARD; delete process.env.CAPABLE_NOWALKIN_W4; }
  if (useGrey && MODE !== 'fid') {
    if (process.env.RELAYGREY !== '1') { console.error('SWEEP STOP: RELAYGREY=1 required for the forcedrift plan.'); process.exit(2); }
    process.env.RELAYGREY_FORCEDRIFT = '1';
    process.env.CAPABLE_RELAYROAD = '0';
  } else {
    delete process.env.CAPABLE_RELAYROAD;
  }
  if (MODE === 'fid') { delete process.env.FULLSEAT; delete process.env.RELAYGREY; delete process.env.RELAYGREY_FORCEDRIFT; delete process.env.CAPABLE_RELAYROAD; delete process.env.CAPABLE_GREEDY; delete process.env.ARMORYDRIVE; delete process.env.CAPABLE_VETGUARD;; delete process.env.CAPABLE_NOWALKIN_W4; }
  const capture = [];
  let lastCap = null;
  const cap = (line) => {
    if (line == null) return;
    const s = String(line).slice(0, 700);
    if (s === lastCap) return;
    lastCap = s;
    capture.push(s);
  };
  let announceDay = null, satDay = null, satSeatKind = null, satWaves = null;
  let warpathDeedsAtSit = null; // r259 WARPATH diagnostic (prereg §WARPATH): snapshot of the
  // war-path deed records on the first day pg.tableDone flips — the same
  // daily-hook block that records satDay. Pure reads only.
  let satPenalty = null;
  // r233 CAPSTONE LEG (prereg §CAPSTONE POLICY): probe-side delivery of
  // the ladder capstone via Game.ladderDeliverCapstone (the same fn the
  // leg-3 Haven panel calls). Flag-gated by CAPSTONE=1 (pass B); pass A
  // carries only the read-only deedGate snapshot below. Delivery rule:
  // ladder peak >= 3 AND deedGateReady().ok — the capstone is the last
  // missing piece; a player does not pay two veterans while wave-5
  // faces are still unbanked.
  // r233 BUYOUT LEG (prereg §BUYOUT POLICY): probe-side drive of the
  // designed Joja path — Game.feastBundleBuyOut() (the same fn the leg-3
  // Haven panel calls, 8000 kcal from the pantry) — in the SAME window
  // as delivery attempts (peak >= 3 AND deedGate ok), when no kind is
  // ready and the feast_embassy blocker is 'no-bundle-feast'. Flag-gated
  // by BUYOUT=1 (pass B); pass A carries only the read-only pantry /
  // atHaven snapshot below. The buy rule is the game's own price
  // (pantry >= 8000, the fn's gate), no invented margin.
  // r233 BUYOUT-EARLY LEG (prereg §PASS-C): probe-side drive of the
  // designed Joja path on peak>=3 days WITHOUT waiting for
  // deedGateReady().ok (the bundle is itself a deed). Flag-gated by
  // BUYOUT_EARLY=1 (pass C only); pass B keeps the deedGate-gated
  // leg above. Pass A carries only the read-only windows below.
  const BUYOUT_EARLY_ON = process.env.BUYOUT_EARLY === '1';
  const CAPSTONE_ON = process.env.CAPSTONE === '1';
  const BUYOUT_ON = process.env.BUYOUT === '1';
  const TRIBUTE_FIRST_ON = process.env.TRIBUTE_FIRST === '1'; // r264 Q2: tribute jumps the delivery queue when ready+payable
  let capstoneAttempts = [], capstoneDelivery = null, capstoneMissedSit = null;
  let capstoneReadinessDaily = []; // r264 Q3: per-kind readiness + hierarchy snapshot on EVERY peak>=3 day
  let capstoneRefusalVoicing = []; // r233 §REFUSAL-WINDOW: one entry per refused-despite-ready attempt — the SAY lines emitted during that attempt call (expected EMPTY for engine-silent refusals; the record proves the absence instead of the transcript window implying it)
  let firstRefusalCapIdx = null; // r233 §REFUSAL-WINDOW: day-start capture index of the earliest refused-despite-ready attempt
  let buyoutAttempts = [];
  let buyoutWindow = []; // r233: one read-only entry per in-window day, so M25 checks coverage day by day
  let buyoutWindowEarly = []; // r233: one read-only entry per peak>=3 day (deedGate ok or not), so M25c checks early coverage day by day
  let deedGateSnap = null; // last daily deedGate read once peak >= 3
  let deedGateFirstOkDay = null;
  let maxTierSeen = 0;
  let peakLivingVets = 0, peakLivingVetDay = null, peakLivingVetKillers = [];
  let feastedDays = 0, armedDays = 0, surgeDay = null; // r68 feast-chain census
  let ladderSnap = null, ladderPeak = null, ladderPeakDay = null, ladderCapstoneDay = null; // r233 ladder snapshot (read-only)
  // r71 DUSK CENSUS + SURGE-SPEND LOG + GHOST SCAN (read-only).
  const duskCensus = { days: [], atHaven: 0, away: 0, unknown: 0 };
  const surgeSpends = [];
  const surgeSpendDays = new Set();
  const ghostLines = [];
  const ghostSayLines = []; // r335 M18b GHOST-SAY (prereg Q5, probe-side only, zero src/js): ambient `💬 <Name> says:` lines, classified with the same identity-aware rule as ghostHits at summary time.
  const handoffCases = []; // r335 HANDOFF-CASE COUNTER (prereg Q1, probe-side only, zero src/js): winPlanHomebodyHandoff calls, pass-through wrapped below.
  let handoffWrapAttached = null; // r335: true iff the handoff wrapper attached (method present on Game); the analyzer fails LOUD if false, so a silent non-attachment never reads as 'no case'.
  const grantLog = []; // r72: grantFeastBuff calls (read-only wrapper)
  const feastHoldLog = []; // r73: dusk scaleFeast-gate sample (read-only)
  const hostLog = []; // r73: hostFeast calls (read-only wrapper)
  const standingTrace = []; // r72: daily pure-read standing sample
  const waveTrace = []; // r75: daily wavesOf + crisesN/contestsN (pure reads)
  const w5FaceEvents = []; // r98: first-faced day per wave-5 type (pure reads)
  const w5FaceSeen = new Set();
  let standingCfg = null; // r72: standingCfg once per seed
  const recordSurgeSpend = (G) => {
    try {
      const sch = ((G.state || {}).scholar || {});
      const u = (sch.feastBuff || {}).use;
      if (!u || u.day == null) return;
      const key = u.day + ':' + (u.kind || '?');
      if (surgeSpendDays.has(key)) return;
      surgeSpendDays.add(key);
      surgeSpends.push({ day: u.day, kind: u.kind || null, bonusHp: u.bonusHp | 0, by: ((sch.prog || {}).feastSurgeBy || null) });
    } catch (e) { instrumentErrors++; }
  };
  // r73 FEAST-HOLD SAMPLE (read-only): replicates scaleFeast's gates from
  // feastscale.js WITHOUT calling policy code or mutating ctx. Gives-delta
  // is computed on a COPY of _givesHist with the same trim rule
  // recentGives applies; tribute is summed from a copy of _tribHist.
  // feastPlan() is a pure read (menu preview draws on a pantry copy).
  const feastHoldSample = (G, c) => {
    try {
      const day = dayOf(G);
      const sch = ((G.state || {}).scholar || {});
      const vv = ((G.state || {}).village || {});
      let at = null;
      try { at = !!(G.playerAtHaven && G.playerAtHaven()); } catch (e2) { at = null; }
      let reactor = null;
      try { reactor = (typeof G.fusionReactorOnline === 'function') ? !!G.fusionReactorOnline() : null; } catch (e2) {}
      const armed = !!((sch.prog || {}).feastSurge);
      const armedForFeast = armed && !reactor;
      const cadence = armedForFeast ? 7 : 14;
      const lastFs = (c && c._fsLastFeastDay != null) ? c._fsLastFeastDay : null;
      const cadenceBlocked = !!(lastFs && (day - lastFs) < cadence);
      let contrib = { gives: 0, trib: 0, total: 0 };
      try {
        const me = G.villagerId;
        const g = ((vv.gives || {})[me]) || 0;
        const hist = (((c || {})._givesHist) || []).slice();
        const last = hist[hist.length - 1];
        if (!last || last.day !== day) hist.push({ day, g });
        while (hist.length > 1 && hist[1].day <= day - 7) hist.shift();
        while (hist.length > 8) hist.shift();
        const gives = hist.length ? g - (hist[0].g || 0) : 0;
        let trib = 0;
        for (const e of (((c || {})._tribHist) || [])) if (e && e.day > day - 7) trib += (e.kcal || 0);
        contrib = { gives, trib, total: gives + trib };
      } catch (e2) {}
      let plan = null;
      try {
        const pl = (typeof G.feastPlan === 'function') ? G.feastPlan() : null;
        if (pl) plan = { ok: !!pl.ok, why: pl.why || null, have: pl.have | 0, cost: pl.cost | 0,
          bufferOk: (pl.have | 0) >= (pl.cost | 0) * 1.5,
          invitable: Array.isArray(pl.guests) ? pl.guests.filter(x => x.status !== 'hostile').length : null,
          away: Array.isArray(pl.away) ? pl.away.length : null };
      } catch (e2) { plan = null; }
      feastHoldLog.push({ day, atHaven: at, feastDay: (sch.feastDay != null ? sch.feastDay : null),
        armed, reactor, lastFs, cadence, cadenceBlocked, contrib,
        plan, fsFeastsCum: (c && c.fsFeasts) | 0, feastsCum: (c && c.feasts) | 0 });
    } catch (e) { instrumentErrors++; }
  };
  const feastedDaySet = new Set();
  let releaseSnap = null; // r65: first day unlockedWave() hits 5 — rd5 + living vets, from the daily hook
  let walkedPath = null, walkedBranch = null, walkedMoral = null, won = false;
  let instrumentErrors = 0;
  const ctx = {};
  const chooserCtx = {};   // the chooseTableOption interceptor's ctx (door/cockpit/final picks)
  // relay state snapshots
  let atSit = null;          // {lean, band, grounding, bond, held, verbs, communes}
  let atDoorOffer = null;    // relay offered? (earned paths at door)
  const weekly = [];
  const relayTrace = [];   // r43: policy-neutral weekly relay snapshot (all plans)
  let snapCursor = null;
  let lastDailyCtx = null; // r43: runDays' daily ctx (cap bump fields live here)
  let guardTrace = [];       // r49: pre-sit window decisions, one per window day
  let noTickDeferrals = [];  // r246 INSTRUMENT: party_launch:no-tick-exact deferrals (day, vid, pick)
  let trioCarry = [];        // r246 INSTRUMENT: party_launch commits carrying companion2/3 (day, vid, companions)
  const noTickSeen = {};     // dedup (day:vid) for the daily log scan
  const trioSeen = {};       // dedup (day:vid:c2:c3) for the daily commit scan
  let windowEndGuard = null; // r49: decision on the sat day (or last window decision)
  let announceCapIdx = null; // r49: capture index at the start of the announce day
  let dayStartCapIdx = 0;    // r49: capture length at the start of today's wrapper call

  const { Game } = await loadGame({ seed, mode: 'endgame-r40', fullTelemetry: true });
  await setupGame(Game);
  const oSay = Game.say.bind(Game);
  Game.say = function (l) { try { cap(l); } catch (e) {} try { const m = /is back with ([A-Z][a-z]+)/.exec(String(l == null ? '' : l)); if (m) ghostLines.push({ day: dayOf(Game), companion: m[1], line: String(l).slice(0, 300) }); } catch (e2) {} try { const m2 = /💬\s*([A-Z][a-z]+)\s+says:/.exec(String(l == null ? '' : l)); if (m2) ghostSayLines.push({ day: dayOf(Game), companion: m2[1], line: String(l).slice(0, 300) }); } catch (e3) {} return oSay.apply(this, arguments); };
  // r335 HANDOFF-CASE COUNTER (read-only wrapper): pass-through on winPlanHomebodyHandoff.
  // Cases presented = calls returning 'launch'/'hold' (a range-0 holder's wave-4+ plan
  // with walkable companions considered); converted = 'launch'. The leader/party are
  // read AFTER the call from agencyState exped entries (the leader is the first
  // candidate whose startExpedition stuck); a pure read, zero trajectory effect.
  try {
    const oHandoff = Game.winPlanHomebodyHandoff ? Game.winPlanHomebodyHandoff.bind(Game) : null;
    try { handoffWrapAttached = !!oHandoff; } catch (e2) {}
    if (oHandoff) Game.winPlanHomebodyHandoff = function (vid, hx, hy, announce, opts, c, fill) {
      let pre = null;
      try {
        const vv = ((Game.state || {}).village || {});
        const plan = (vv.winPlan || {})[vid] || null;
        pre = { wave: plan ? (plan.needWave | 0) : null, target: plan && typeof plan.target === 'string' ? plan.target : null };
      } catch (e) {}
      let r = null, threw = null;
      try { r = oHandoff.apply(this, arguments); } catch (e) { threw = e; }
      try {
        let leader = null; const party = [];
        try {
          const a = Game.agencyState ? Game.agencyState() : null;
          const cands = [c && c.companion, c && c.companion2, c && c.companion3];
          for (const cid of cands) {
            if (!cid) continue;
            if (a && a.exped && a.exped[cid]) { party.push(cid); if (!leader) leader = cid; }
          }
        } catch (e2) {}
        handoffCases.push({ day: dayOf(Game), holder: vid || null, wave: pre ? pre.wave : null, target: pre ? pre.target : null, result: r, leader, party });
      } catch (e2) {}
      if (threw) throw threw;
      return r;
    };
  } catch (e) { instrumentErrors++; }
  // r72 GRANT LOG (read-only wrapper): pass-through on grantFeastBuff.
  try {
    const oGrant = Game.grantFeastBuff ? Game.grantFeastBuff.bind(Game) : null;
    if (oGrant) Game.grantFeastBuff = function (feast) {
      let pre = null;
      try {
        const sch = ((Game.state || {}).scholar || {});
        pre = { reactor: (typeof Game.fusionReactorOnline === 'function') ? !!Game.fusionReactorOnline() : null,
          progSurge: ((sch.prog || {}).feastSurge != null ? (sch.prog || {}).feastSurge : null),
          feastSurge: (feast && feast.surge != null ? feast.surge : null),
          quality: (feast && feast.quality != null ? feast.quality : null) };
      } catch (e) {}
      let r = null, threw = null;
      try { r = oGrant.apply(this, arguments); } catch (e) { threw = e; }
      try {
        let whyClass = null;
        if (r && !r.granted && typeof r.why === 'string') {
          if (/reactor/.test(r.why)) whyClass = 'reactor';
          else if (/devotion gate/.test(r.why)) whyClass = 'devotion-gate';
          else whyClass = 'other-refusal';
        }
        grantLog.push({ day: dayOf(Game), pre, granted: !!(r && r.granted), refreshed: !!(r && r.refreshed),
          mult: (r && r.mult != null ? r.mult : null), quality: (r && r.quality != null ? r.quality : null),
          draw: (r && r.draw != null ? r.draw : null), whyClass });
      } catch (e) { instrumentErrors++; }
      if (threw) throw threw;
      return r;
    };
  } catch (e) { instrumentErrors++; }
  // r73 HOST LOG (read-only wrapper): pass-through on hostFeast.
  try {
    const oHost = Game.hostFeast ? Game.hostFeast.bind(Game) : null;
    if (oHost) Game.hostFeast = function () {
      let r = null, threw = null;
      try { r = oHost.apply(this, arguments); } catch (e) { threw = e; }
      try { hostLog.push({ day: dayOf(Game), ok: !!(r && r.ok), why: (r && r.why) || null }); } catch (e) { instrumentErrors++; }
      if (threw) throw threw;
      return r;
    };
  } catch (e) { instrumentErrors++; }
  // r233 QUOTE FIX (journey-endgame r233): mirror game.js sysSay — the
  // wrapper already marks the voice, so a leading 📺, a leading
  // "SYSTEM: " and one redundant quote at EACH edge are stripped for
  // DISPLAY ONLY before wrapping in exactly one pair. Without this
  // the transcripts render 📺 SYSTEM: ""..."" (r198 finding (c),
  // recurred r203; r233 pass A v1 still showed 27 doubled lines:
  // 18 quote-open-only, 9 quote-close-only). The game-side sysSay
  // owns the same rule; this replica must stay in sync with it.
  Game.sysSay = function (text) {
    try {
      if (!((Game.state || {}).systemArrived)) return;
      let shown = String(text == null ? '' : text).replace(/^📺\s*/, '').replace(/^SYSTEM:\s*/, '');
      if (shown.startsWith('"')) shown = shown.slice(1);
      if (shown.endsWith('"')) shown = shown.slice(0, -1);
      return Game.say(`📺 SYSTEM: "${shown}"`);
    } catch (e) {}
  };
  // ---- r51 FIGHT-CAUSAL DEATH ATTRIBUTION (probe-local, read-only) ----
  // Wraps registerDeath (corpses.js choke point: success returns the
  // corpse object, the double-death guard returns null) AND tbVillagerFalls
  // (the combat death path, cause 'combat') OUTSIDE the game's own load-time
  // wrappers. Each wrapper records the death with the live tbfight object
  // at call time, then passes through untouched (same this, same args,
  // same return). A death whose fightRef matches a census fight's ref died
  // IN that fight; anything else is day-window only. The serializable
  // record and the object ref ride in parallel arrays (same order).
  const deathRecords = [];
  const deathFightRefs = [];
  let deathWrapErrors = 0;
  function recordDeath(channel, vid, name, cause) {
    try {
      // DEATH-DEDUP (r156, r124 proposal): one death rides two channels
      // (registerDeath + tbVillagerFalls) — the same vid dying once
      // records twice (89705 Sam Wilson d44, pre-fix corpus). A villager
      // dies once, so vid+day identifies a death: a second record for
      // the same vid on the same day is the same death through the other
      // channel, and is skipped. First channel wins; the surviving entry
      // keeps its channel label. Vids that are null cannot be identified
      // and are never deduped. Pure recording change: no game state, no
      // RNG, no trajectory effect.
      if (vid != null) {
        const dayNow = dayOf(Game);
        if (deathRecords.some(dr => dr && String(dr.vid) === String(vid) && (dr.day | 0) === (dayNow | 0))) return;
      }
      let f = null; try { f = Game.tbfight || null; } catch (e) {}
      let mons = [];
      try {
        if (f) mons = (f.fighters || []).filter(x => x && x.kind === 'monster').map(x => ({ id: x.monsterId || (x.mdef || {}).id || '?', wave: ((x.mdef || {}).wave) || 0 }));
      } catch (e) {}
      deathRecords.push({ channel, vid: vid != null ? String(vid) : null, name: name || null, cause: cause || null, day: dayOf(Game), fightLive: !!f, fightOver: f ? !!f.over : null, monsters: mons });
      deathFightRefs.push(f);
    } catch (e) { deathWrapErrors++; }
  }
  try {
    const oReg = Game.registerDeath ? Game.registerDeath.bind(Game) : null;
    if (oReg) Game.registerDeath = function (opts) {
      let r = null, threw = null;
      try { r = oReg.apply(this, arguments); } catch (e) { threw = e; }
      try {
        opts = opts || {};
        if (r !== null && (opts.kind === 'person' || opts.kind === 'villager' || opts.villagerId)) {
          recordDeath('registerDeath', opts.villagerId, opts.name, opts.cause);
        }
      } catch (e) { deathWrapErrors++; }
      if (threw) throw threw;
      return r;
    };
  } catch (e) { deathWrapErrors++; }
  try {
    const oFalls = Game.tbVillagerFalls ? Game.tbVillagerFalls.bind(Game) : null;
    if (oFalls) Game.tbVillagerFalls = function (t) {
      let before = false;
      try { before = !!(((Game.state || {}).village || {}).roster || []).includes(t && t.villagerId); } catch (e) {}
      let r = null, threw = null;
      try { r = oFalls.apply(this, arguments); } catch (e) { threw = e; }
      try {
        let after = true;
        try { after = !!(((Game.state || {}).village || {}).roster || []).includes(t && t.villagerId); } catch (e2) {}
        // Only a real removal is a death: the guard's early return (vid
        // already off the roster) records nothing.
        if (before && !after && t && t.villagerId) recordDeath('tbVillagerFalls', t.villagerId, t.name || null, 'combat');
      } catch (e) { deathWrapErrors++; }
      if (threw) throw threw;
      return r;
    };
  } catch (e) { deathWrapErrors++; }

  if (useGrey) RG.installRelayGreyChooser(Game, chooserCtx);

  // ---- r41 FINAL-LIVE-CHOICE instrument ----
  // Record every tablePrompt frame (door/cockpit/final frames all route
  // through tablePrompt) and every dispatched chooseTableOption id, so the
  // final beat can be judged as played: options offered, choice dispatched,
  // consequence voiced. The recorder wraps OUTSIDE the grey chooser (when
  // installed), so it sees the final dispatched id.
  const promptFrames = [];
  const dispatched = [];
  try {
    const oPrompt = Game.tablePrompt.bind(Game);
    Game.tablePrompt = function (promptHtml, options, frame) {
      try {
        promptFrames.push({
          day: dayOf(Game),
          frame: String(frame || ''),
          options: (options || []).map(o => ({ id: String(o.id || ''), label: String(o.label || '').slice(0, 120) })),
        });
      } catch (e) {}
      return oPrompt.apply(this, arguments);
    };
  } catch (e) { instrumentErrors++; }
  let finalDispatchLine = null;
  try {
    const oChoose = Game.chooseTableOption.bind(Game);
    Game.chooseTableOption = function (id) {
      try {
        const tc = ((Game.state || {}).scholar || {}).tableChoices || {};
        const opts = (tc.options || []).map(o => String(o.id || ''));
        const entry = { day: dayOf(Game), id: String(id), options: opts, line: capture.length };
        dispatched.push(entry);
        if (String(id).indexOf('final:') === 0) finalDispatchLine = entry;
      } catch (e) {}
      return oChoose.apply(this, arguments);
    };
  } catch (e) { instrumentErrors++; }

  // fullseat-diag wraps OUTSIDE everything (its own compose rule: it sits
  // outside tribfloor/windefer/seatdrive — here outside relaygrey too).
  const withDiag = (inner, id, desc) => FSD.withFullseatDiag(inner, id, desc);
  // r43 canonical control deployment: capable base + the grey road.
  const base = useGrey ? RG.withRelayGrey(Object.assign({}, CAP.capable), 'capable+relaygrey', 'capable + the grey road')
                       : AD.withArmoryDrive(VC.withVetCommit(capableDeedHunt(), 'capabledeedhunt+vetcommit', 'capable + deed-hunt + VETCOMMIT committed wave-4 fights'), 'capabledeedhunt+vetcommit+armorydrive', 'capable + deed-hunt + vetcommit + ARMORYDRIVE weapons in hands');
  const policy = withDiag(
    base,
    useGrey ? 'capable+relaygrey+fullseatdiag' : (isNW ? 'capabledeedhunt+vetcommit+armorydrive+nowalkin+fullseatdiag' : 'capabledeedhunt+vetcommit+armorydrive+fullseatdiag'),
    useGrey ? 'capable + forcedrift road + full-seat component recorder'
            : 'capable + deed-hunt + vetcommit + armorydrive + full-seat component recorder');

  // ---- r54 COMMIT-GATE SNAPSHOT (probe-local, read-only) ----
  // vetcommit's commitLive gate, snapshotted per fight: opted in,
  // unlockedWave == 4, veterans bar still short, scholar HP >= 50%.
  // scholarHpPct is inlined (vetcommit does not export it) with the
  // same formula. A snapshot names WHY a fight never committed; it
  // never changes the turn.
  function gateSnap(G) {
    try {
      const s = ((G.state || {}).scholar || {});
      const maxHp = G.maxHealth ? G.maxHealth() : 100;
      const hpPct = Math.round(((s.hp || s.health || 100) / Math.max(1, maxHp)) * 1000) / 1000;
      return { vetcommitOn: VC.vetcommitOn(), uw: VC.unlockedWave(G), veteransShort: VC.veteransShort(G), hpPct, commitLive: VC.commitLive(G) };
    } catch (e) { return { error: String(e && e.message) }; }
  }

  // ---- r51 FIGHT-OUTCOME CENSUS (probe-local, read-only) ----
  // Wraps policy.fight: observes every fight turn, tracks the live
  // tbfight by object identity, and closes each COMMITTED wave-4 fight
  // (vetcommit's ctx._w5Commit set on that turn) with one primary
  // outcome + flags. Never changes the turn: the inner fight's return
  // value and exceptions pass through untouched. Non-committed wave-4
  // fights are tallied as nonCommittedW4 (pending record, dropped at
  // close), never counted as census fights.
  let fightCensus = [];
  let nonCommittedW4 = 0;
  let censusErrors = 0;
  let openFight = null;
  let pendingNonCommit = null;
  let lastPreVet = null, lastPostVet = null; // r95 VETCONV: ctx.vetFights sampled pre/post inner fight
  let vetIncrements = []; let lastVetCtx = null; // r95 PILOT AMENDMENT: every vetFights increase, with the fight it rode on
  // r51 FAST-FIGHT TALLY (census blind-spot fix, proven by 88062): a fight
  // that resolves inside a SINGLE policy.fight call is never opened by the
  // census (the old code returned early on f.over) — 88062's in-window
  // Suburb/Reunion fights left zero census trace despite '⚔' lines and
  // 5 wave-4 facings. A just-ended over fight never seen before, with
  // wave-4 monsters by DATA lookup (not mdef.wave, not hp>0 — the dead
  // and fled have no live hp), is tallied here, separately from the
  // multi-turn census, never merged into its outcome distribution.
  // Causal deaths match by tbfight identity (the death wrappers record
  // the live fight object), so fast fights DO carry named deaths; kills
  // are day-granular (waveKillLog day + monster id) and flagged as such.
  let fastW4 = [];
  let fastNonCommittedW4 = 0;
  let lastFastRef = null;
  let capLenAtLastObserve = 0;
  function dataWaveOf(G, mid) {
    try {
      const def = ((G.data || {}).monsters || []).find(d => d && d.id === mid);
      return (def && def.wave) || 0;
    } catch (e) { return 0; }
  }
  function fastMonsOf(G) {
    try {
      const f = G.tbfight;
      if (!f) return [];
      return (f.fighters || []).filter(x => x && x.kind === 'monster' && dataWaveOf(G, x.monsterId || (x.mdef || {}).id || x.id) >= 4);
    } catch (e) { return []; }
  }
  function killCountW4(G) { try { return ((G.state || {}).waveKillLog || []).filter(e => (e.w | 0) >= 4).length; } catch (e) { return 0; } }
  function aliveSetOf(G) {
    const s = new Set();
    try {
      for (const id of (((G.state || {}).village || {}).roster || [])) {
        let p = null;
        try { p = G.getPerson ? G.getPerson(id) : null; } catch (e2) {}
        if (p && !p.dead) s.add(id);
      }
    } catch (e) {}
    return s;
  }
  function snapFighters(G, f0) {
    try {
      const f = f0 || G.tbfight;
      if (!f) return null;
      const fs = f.fighters || [];
      return {
        result: f.result || null, over: !!f.over,
        playerFled: !!fs.find(x => x.key === 'p' && x.fled),
        villFled: !!fs.filter(x => (x.kind === 'villager' || x.kind === 'ally') && x.fled).length,
        monFled: !!fs.filter(x => x.kind === 'monster' && x.fled).length,
        fighters: fs.map(x => ({ key: x.key || null, kind: x.kind || null,
          mid: x.monsterId || (x.mdef || {}).id || x.id || null,
          vid: x.villagerId || null,
          hp: (x.hp | 0), fled: !!x.fled })),
      };
    } catch (e) { return null; }
  }
  function feastedNow(G) { try { return !!(G && G.feastedActive && G.feastedActive()); } catch (e) { return null; } }
  function wave4Mons(G) {
    try {
      const f = G.tbfight;
      if (!f) return [];
      return (f.fighters || []).filter(x => x && x.kind === 'monster' && (x.hp || 0) > 0 && ((dataWaveOf(G, x.monsterId || (x.mdef || {}).id || x.id) || ((x.mdef || {}).wave) || 0) >= 4));
    } catch (e) { return []; }
  }
  function closeFightRec(G, rec0, why) {
    if (!rec0 || rec0.closed) return;
    rec0.closed = true;
    try { if (engineOpen.has(rec0.ref)) engineOpen.delete(rec0.ref); } catch (e) {}
    try { closedEngineRefs.add(rec0.ref); } catch (e) {}
    try { adoptedEngineRefs.delete(rec0.ref); } catch (e) {} // r233 §M2c FIX: lifecycle ends at close
    try {
      const endKills = killCountW4(G);
      const endAlive = aliveSetOf(G);
      const died = [...rec0.startAlive].filter(id => !endAlive.has(id));
      // M2b SCHOLAR-AT-OPEN FIX (r233 adoption): the scholar's id for the
      // party read must be the one at FIGHT OPEN, not at close. When the
      // scholar dies the mantle passes immediately, so G.villagerId at
      // close is the SUCCESSOR — mapping 'p' through it drops the dead
      // scholar from the party and the fight reads otherEnd instead of
      // vDie (89702 d56: Ivy Wang, Ines Duarte, Wanjiru Kamau). Records
      // carry scholarIdAtOpen, captured at fight open; fall back to the
      // close-time id only when a record predates the field.
      const scholarIdAtOpen = (rec0.scholarIdAtOpen != null) ? rec0.scholarIdAtOpen : ((G && G.villagerId) || null);
      // R171 M2b REVISION (prereg §M2b REVISION, adopted from r162's
      // metric review): diedInFight is restricted to the fight's PARTY
      // (open-snapshot non-monster fighters: villagerId fields + the
      // scholar's id for key 'p'). The old roster-wide day-window list
      // is kept as diedDayWindow for audit. A solo scholar death must
      // still read vDie, so the scholar gets an explicit read alongside:
      // scholarDiedInFight is true when the scholar was in the party
      // AND is dead at close (person record, not just roster absence).
      let partyVids = null, partyFallback = false;
      try {
        const openSnap = rec0.openSnap || null;
        const scholarId = scholarIdAtOpen;
        if (openSnap && Array.isArray(openSnap.fighters)) {
          partyVids = new Set();
          for (const x of openSnap.fighters) {
            if (!x || x.kind === 'monster') continue;
            if (x.key === 'p') { if (scholarId) partyVids.add(scholarId); }
            else if (x.vid) partyVids.add(x.vid);
          }
        } else { partyFallback = true; }
      } catch (e2) { partyVids = null; partyFallback = true; }
      const diedParty = partyVids ? died.filter(id => partyVids.has(id)) : died.slice();
      let scholarDiedInFight = false;
      try {
        const scholarId = scholarIdAtOpen;
        if (scholarId && partyVids && partyVids.has(scholarId)) {
          let pDead = false;
          try { const sp = (typeof G.getPerson === 'function') ? G.getPerson(scholarId) : null; pDead = !!(sp && sp.dead); } catch (e2) {}
          if (!pDead && rec0.startAlive && rec0.startAlive.has(scholarId) && !endAlive.has(scholarId)) pDead = true;
          scholarDiedInFight = pDead;
        }
      } catch (e2) {}
      const diedInFight = diedParty.slice();
      try {
        const scholarId = scholarIdAtOpen;
        if (scholarDiedInFight && scholarId && diedInFight.indexOf(scholarId) < 0) diedInFight.push(scholarId);
      } catch (e2) {}
      const slice = capture.slice(rec0.startCap);
      const talkDown = slice.some(s => /They stand down|Walk In: the fight ends/.test(s));
      const gotAway = slice.some(s => /It got away/.test(s));
      // R118 MFLEE ROUTED-PATH (read-only): the actual SAY lines + a
      // fresh settlement-time result snapshot (lastSnap predates
      // settlement, which is why r110's result read null).
      const gotAwayLines = slice.filter(x => /It got away/.test(x)).slice(-3).map(x => String(x));
      let closeSnapResult = null;
      try { if (G.tbfight === rec0.ref) { const cs = snapFighters(G); if (cs) closeSnapResult = cs.result || null; } } catch (e) {}
      const killFlag = endKills > rec0.startKills;
      const dieFlag = diedInFight.length > 0;
      const last = rec0.lastSnap || {};
      // R105 KILL-ANATOMY (read-only): party + monster-HP pool at open vs
      // close, from the stored open snapshot and the last snapshot.
      // A monster missing from the close snapshot counts as 0 hp
      // (killed or gone); fled monsters still listed keep their hp.
      let anatomy = null;
      try {
        const openSnap = rec0.openSnap || null;
        if (openSnap && Array.isArray(openSnap.fighters)) {
          const openM = openSnap.fighters.filter(x => x.kind === 'monster');
          const closeFs = Array.isArray(last.fighters) ? last.fighters : [];
          const closeByKey = {}; closeFs.forEach(x => { if (x.key != null) closeByKey[x.key] = x; });
          const openHp = openM.reduce((s, x) => s + (x.hp | 0), 0);
          let closeHp = 0;
          openM.forEach(x => { const c = (x.key != null) ? closeByKey[x.key] : null; closeHp += c ? (c.hp | 0) : 0; });
          const party = openSnap.fighters.filter(x => x.kind !== 'monster');
          anatomy = { partySize: party.length, partyKeys: party.map(x => x.key),
            monsterCount: openM.length, openMonsterHp: openHp, closeMonsterHp: closeHp,
            dmgDealt: Math.max(0, openHp - closeHp), feastedAtStart: null };
        }
      } catch (e) { anatomy = { error: String(e && e.message) }; }
      try { if (anatomy && !anatomy.error) { anatomy.feastedAtOpen = rec0.feastedAtOpen != null ? rec0.feastedAtOpen : null; anatomy.feastedSource = rec0.feastedAtOpen != null ? 'open' : 'postdaily-fallback'; anatomy.feastedAtStart = rec0.feastedAtOpen != null ? rec0.feastedAtOpen : feastedDaySet.has(rec0.startDay); } } catch (e) {}
      let outcome = 'otherEnd';
      if (killFlag) outcome = 'vKill';
      else if (dieFlag) outcome = 'vDie';
      else if (talkDown) outcome = 'talkDown';
      else if (last.playerFled || last.villFled) outcome = 'vFlee';
      else if (last.monFled || gotAway) outcome = 'mFlee';
      // r51: fight-causal deaths = death records whose tbfight object IS
      // this fight (identity, not day-window). Dedupe by vid: a death can
      // ride both channels (registerDeath + tbVillagerFalls) for one body.
      const causalByVid = {};
      for (let i = 0; i < deathRecords.length; i++) {
        if (deathFightRefs[i] === rec0.ref) {
          const dr = deathRecords[i];
          if (!causalByVid[dr.vid]) causalByVid[dr.vid] = dr;
        }
      }
      const causalDeaths = Object.values(causalByVid);
      const escapeKind = slice.some(x => /ESCAPED|BARRIER CROSSED|last streetlight|crash through to a new area/.test(x)) ? 'designed' : 'break';
      const arenaMention = slice.some(x => /arena/i.test(x));
      const deathCauses = [...new Set(causalDeaths.map(d => d.cause || '?'))];
      const vetAtClose = lastPostVet;
      const vetDelta = (rec0.vetAtOpen == null || vetAtClose == null) ? null : (vetAtClose - rec0.vetAtOpen);
      fightCensus.push({
        monsters: rec0.monsters, startDay: rec0.startDay, endDay: dayOf(G),
        turns: rec0.turns, turnsObserved: !!rec0.turnsObserved, outcome, killFlag, dieFlag, talkDown, gotAway, gotAwayLines, closeSnapResult,
        escapeKind, openDriver: rec0.openDriver || 'policy', source: rec0.source || 'policy',
        committed: rec0.committed !== false, arenaMention, deathCauses,
        gateAtOpen: rec0.gateAtOpen || null, gateAtFirstObserve: rec0.gateAtFirstObserve || null, ctxCommitAtFirstObserve: rec0.ctxCommitAtFirstObserve != null ? rec0.ctxCommitAtFirstObserve : null,
        anatomy: anatomy,
        playerFled: !!last.playerFled, villFled: !!last.villFled,
        monFled: !!last.monFled, result: last.result || null, closeWhy: why,
        diedInFight, diedDayWindow: died, scholarDiedInFight, partyFallback, scholarIdAtOpen,
        causalDeaths, causalFlag: causalDeaths.length > 0,
        vetAtOpen: rec0.vetAtOpen != null ? rec0.vetAtOpen : null, vetAtClose, vetDelta,
      });
    } catch (e) { censusErrors++; }
  }
  function closeFight(G, why) {
    if (!openFight) return;
    const rec0 = openFight;
    openFight = null;
    closeFightRec(G, rec0, why);
  }
  function closePending(G, why) {
    if (!pendingNonCommit) return;
    const p = pendingNonCommit;
    pendingNonCommit = null;
    closeFightRec(G, {
      ref: p.ref, monsters: p.monsters || [], startDay: p.startDay, startCap: p.startCap,
      startKills: p.startKills, startAlive: p.startAlive, turns: p.turns || 1,
      turnsObserved: true, lastSnap: null, openSnap: p.openSnap || null, source: 'policy', openDriver: 'policy',
      committed: false, scholarIdAtOpen: p.scholarIdAtOpen != null ? p.scholarIdAtOpen : ((G && G.villagerId) || null),
      vetAtOpen: p.vetAtOpen != null ? p.vetAtOpen : null,
      gateAtOpen: p.gateAtOpen || null, gateAtFirstObserve: p.gateAtFirstObserve || null, ctxCommitAtFirstObserve: p.ctxCommitAtFirstObserve != null ? p.ctxCommitAtFirstObserve : null,
    }, why);
  }
  function censusObserve(G, c) {
    const f = G.tbfight;
    if (openFight && f === openFight.ref) {
      const sn = snapFighters(G);
      if (sn) openFight.lastSnap = sn;
      openFight.turns++;
      openFight.turnsObserved = true;
      if (f.over) closeFight(G, 'over');
      return;
    }
    if (openFight) closeFight(G, 'ref-change');
    if (pendingNonCommit && f !== pendingNonCommit.ref) { closePending(G, 'ref-change'); }
    // r51 FAST BRANCH: a just-ended over fight never opened above. Only
    // when no open fight and no pending entry claims this ref (a pending
    // fight that ended keeps its tally-at-next-fight path, never double).
    if (f && f.over && f !== lastFastRef && !(pendingNonCommit && pendingNonCommit.ref === f) && !engineOpen.has(f) && !closedEngineRefs.has(f)) {
      lastFastRef = f;
      try {
        const fm = fastMonsOf(G);
        if (fm.length) {
          const slice = capture.slice(capLenAtLastObserve);
          const committed = !!(c && c._w5Commit === true);
          const mids = fm.map(m => (m.monsterId || (m.mdef || {}).id || '?'));
          const causalByVid = {};
          for (let i = 0; i < deathRecords.length; i++) {
            if (deathFightRefs[i] === f) {
              const dr = deathRecords[i];
              if (!causalByVid[dr.vid]) causalByVid[dr.vid] = dr;
            }
          }
          let dayKills = [];
          try {
            dayKills = ((G.state || {}).waveKillLog || []).filter(e => e && e.d === dayOf(G) && mids.indexOf(e.mid) >= 0);
          } catch (e2) {}
          policyOnlyOpensW4++;
          const fGotAway = slice.some(x => /It got away/.test(x));
          const fGotAwayLines = slice.filter(x => /It got away/.test(x)).slice(-3).map(x => String(x));
          const fEscaped = slice.some(x => /You escape\. The thicket/.test(x));
          let fOutcome = 'otherEnd';
          if (dayKills.length) fOutcome = 'vKill';
          else if (Object.values(causalByVid).length) fOutcome = 'vDie';
          else if (fGotAway) fOutcome = 'mFlee';
          else if (fEscaped) fOutcome = 'vFlee';
          fightCensus.push({
            monsters: mids, startDay: dayOf(G), endDay: dayOf(G),
            turns: 1, turnsObserved: true, outcome: fOutcome,
            killFlag: dayKills.length > 0, dieFlag: Object.values(causalByVid).length > 0,
            talkDown: slice.some(x => /They stand down|Walk In: the fight ends/.test(x)),
            gotAway: fGotAway, gotAwayLines: fGotAwayLines, closeSnapResult: f.result || null, escapeKind: (fEscaped || slice.some(x => /ESCAPED|BARRIER CROSSED|last streetlight|crash through/.test(x))) ? 'designed' : 'break',
            openDriver: 'policy', source: 'policy-fast', committed, anatomy: null,
            arenaMention: slice.some(x => /arena/i.test(x)),
            deathCauses: [...new Set(Object.values(causalByVid).map(d => d.cause || '?'))],
            playerFled: false, villFled: false, monFled: fGotAway,
            result: f.result || null, closeWhy: 'fast-single-call',
            gateAtOpen: null, gateAtFirstObserve: gateSnap(G), ctxCommitAtFirstObserve: committed,
            diedInFight: [], causalDeaths: Object.values(causalByVid),
            vetAtOpen: lastPreVet, vetAtClose: lastPostVet, vetDelta: (lastPreVet == null || lastPostVet == null) ? null : (lastPostVet - lastPreVet),
            causalFlag: Object.values(causalByVid).length > 0,
            dayKills: dayKills.map(e => ({ mid: e.mid, by: e.by || null, via: e.via || null })),
          });
        }
      } catch (e) { censusErrors++; }
    }
    capLenAtLastObserve = capture.length;
    if (!f || f.over) return;
    const mons = wave4Mons(G);
    if (!mons.length) return;
    const committed = !!(c && c._w5Commit === true);
    const types = mons.map(m => (m.monsterId || (m.mdef || {}).id || '?'));
    // r52 ENGINE ADOPTION: a fight the startCombat wrapper already opened
    // is the SAME fight by object identity — adopt it (engine start
    // snapshots are earlier and complete) instead of opening a second
    // record. Non-committed engine fights stay in the engine map until
    // they commit; the policy pending record is unnecessary then.
    if (engineOpen.has(f)) {
      const er = engineOpen.get(f);
      er.turnsObserved = true;
      er.lastSnap = snapFighters(G);
      er.turns++;
      if (!er.gateAtFirstObserve) { er.gateAtFirstObserve = gateSnap(G); er.ctxCommitAtFirstObserve = committed; }
      if (!committed) {
        if (pendingNonCommit && pendingNonCommit.ref === f) pendingNonCommit = null;
        return;
      }
      er.source = 'engine+policy';
      if (er.vetAtOpen == null) er.vetAtOpen = lastPreVet;
      er.committed = true;
      engineOpen.delete(f);
      adoptedEngineRefs.add(f); // r233 §M2c FIX: adopted live ref must not re-count
      if (pendingNonCommit && pendingNonCommit.ref === f) pendingNonCommit = null;
      openFight = er;
      return;
    }
    // Conversion: a pending fight that LATER commits (commitLive turned
    // true mid-fight) joins the census with its ORIGINAL start snapshots,
    // so kills/deaths from the fight's start are not lost.
    if (pendingNonCommit && pendingNonCommit.ref === f) {
      if (!committed) return; // still waiting for commit; stay pending
      openFight = {
        ref: f, monsters: types, startDay: pendingNonCommit.startDay,
        startCap: pendingNonCommit.startCap,
        vetAtOpen: pendingNonCommit.vetAtOpen != null ? pendingNonCommit.vetAtOpen : null,
        startKills: pendingNonCommit.startKills,
        startAlive: pendingNonCommit.startAlive,
        scholarIdAtOpen: pendingNonCommit.scholarIdAtOpen != null ? pendingNonCommit.scholarIdAtOpen : ((G && G.villagerId) || null),
        turns: (pendingNonCommit.turns | 0) + 1,
        gateAtOpen: pendingNonCommit.gateAtOpen || null, gateAtFirstObserve: pendingNonCommit.gateAtFirstObserve || null, ctxCommitAtFirstObserve: pendingNonCommit.ctxCommitAtFirstObserve != null ? pendingNonCommit.ctxCommitAtFirstObserve : null,
        turnsObserved: true,
        lastSnap: snapFighters(G), openSnap: pendingNonCommit.openSnap || snapFighters(G),
        feastedAtOpen: pendingNonCommit.feastedAtOpen != null ? pendingNonCommit.feastedAtOpen : feastedNow(G),
        source: 'policy', openDriver: 'policy', committed: true,
      };
      pendingNonCommit = null;
      return;
    }
    if (committed) {
      policyOnlyOpensW4++;
      openFight = {
        ref: f, monsters: types, startDay: dayOf(G), startCap: capture.length,
        vetAtOpen: lastPreVet,
        startKills: killCountW4(G), startAlive: aliveSetOf(G), turns: 1,
        scholarIdAtOpen: (G && G.villagerId) || null,
        turnsObserved: true,
        lastSnap: snapFighters(G), openSnap: snapFighters(G),
        feastedAtOpen: feastedNow(G),
        source: 'policy', openDriver: 'policy', committed: true,
      };
    } else {
      policyOnlyOpensW4++;
      pendingNonCommit = {
        ref: f, monsters: types, startDay: dayOf(G), startCap: capture.length,
        vetAtOpen: lastPreVet, openSnap: snapFighters(G), feastedAtOpen: feastedNow(G),
        startKills: killCountW4(G), startAlive: aliveSetOf(G), turns: 1, gateAtFirstObserve: gateSnap(G), ctxCommitAtFirstObserve: committed,
        scholarIdAtOpen: (G && G.villagerId) || null,
      };
    }
  }
  const oFight = policy.fight ? policy.fight.bind(policy) : null;
  if (oFight) {
    policy.fight = (G, c) => {
      let r = null, threw = null;
      // R95 FIX 1+2 (named in r92's metric review, applied here, read-only):
      // (1) baseline: the run's FIRST increment was lost because lastVetCtx
      // starts null — treat a null baseline as 0 so the first increment logs.
      // (2) pre-call capture: a fight's resolving turn increments and then
      // clears tbfight before this post-call sample, so capture the fight's
      // monster list BEFORE the inner call and attribute to it when the
      // post-call fight object is gone (end-and-clear turn).
      let preTf = null, preMons = [];
      try { if (c && typeof c.vetFights === 'number') lastPreVet = c.vetFights; } catch (e) {}
      try {
        preTf = G.tbfight || null;
        preMons = preTf ? (preTf.fighters || []).filter(x => x && x.kind === 'monster').map(x => {
          const mid = x.monsterId || (x.mdef || {}).id || x.id || '?';
          return { mid, dataWave: dataWaveOf(G, mid), mdefWave: ((x.mdef || {}).wave) || 0, hp: x.hp || 0 };
        }) : [];
      } catch (e) {}
      try { recordSurgeSpend(G); } catch (e) {}
      try { r = oFight(G, c); } catch (e) { threw = e; }
      try { recordSurgeSpend(G); } catch (e) {}
      try {
        if (c && typeof c.vetFights === 'number') {
          const postVet = c.vetFights;
          const prevVet = (lastVetCtx === null && lastPostVet == null) ? 0 : lastPostVet;
          if ((lastVetCtx === c || lastVetCtx === null) && prevVet != null && postVet > prevVet) {
            const tf = G.tbfight || null;
            const attrTf = tf || preTf;
            const mons = tf ? (tf.fighters || []).filter(x => x && x.kind === 'monster').map(x => {
              const mid = x.monsterId || (x.mdef || {}).id || x.id || '?';
              return { mid, dataWave: dataWaveOf(G, mid), mdefWave: ((x.mdef || {}).wave) || 0, hp: x.hp || 0 };
            }) : preMons;
            let censusState = 'unseen';
            if (attrTf) {
              if (openFight && attrTf === openFight.ref) censusState = 'open';
              else if (pendingNonCommit && attrTf === pendingNonCommit.ref) censusState = 'pending';
              else if (engineOpen.has(attrTf)) censusState = 'engine';
            }
            vetIncrements.push({ day: dayOf(G), delta: postVet - prevVet, committed: !!(c && c._w5Commit === true), over: tf ? !!tf.over : (preTf ? true : null), censusState, monsters: mons, preCall: !tf && !!preTf });
          }
          lastPostVet = postVet; lastVetCtx = c;
        }
      } catch (e2) {}
      try { censusObserve(G, c); } catch (e2) { censusErrors++; }
      if (threw) throw threw;
      return r;
    };
  }
  // ---- r52 ENGINE-LEVEL CENSUS (startCombat wrapper, read-only) ----
  // Every fight opener funnels through Game.startCombat(mid): record the
  // open here (wave by DATA lookup, fallback mdef.wave) so fights that
  // open and close inside one daily — invisible to the policy.fight
  // wrapper — are still census fights. The wrapper passes through
  // untouched (same this, same args, same return, same throw).
  const engineOpen = new Map();
  const closedEngineRefs = new Set();
  // r233 §M2c FIX: refs adopted by the policy census leave engineOpen
  // without entering closedEngineRefs — a re-entrant startCombat on the
  // same live ref counted a second open (r188: 89705-A d65 algorithm,
  // 89701-C d122 eulogy). adoptedEngineRefs closes that hole; the
  // wrapper guard consults it and closeFightRec clears it.
  // engineOpenRefs records every DISTINCT ref the wrapper counted, so
  // the summary can emit engineOpensDistinctW4 beside the legacy call
  // count engineOpensW4.
  const adoptedEngineRefs = new Set();
  const engineOpenRefs = new Set();
  let engineOpensW4 = 0, policyOnlyOpensW4 = 0;
  try {
    const oStart = Game.startCombat ? Game.startCombat.bind(Game) : null;
    if (oStart) Game.startCombat = function (mid) {
      let r = null, threw = null;
      try { r = oStart.apply(this, arguments); } catch (e) { threw = e; }
      try {
        const f = Game.tbfight || null;
        if (f && !engineOpen.has(f) && !closedEngineRefs.has(f) && !adoptedEngineRefs.has(f)) {
          const mons = (f.fighters || []).filter(x => x && x.kind === 'monster');
          const w4 = mons.filter(x => { const w = dataWaveOf(Game, x.monsterId || (x.mdef || {}).id || x.id) || ((x.mdef || {}).wave) || 0; return w >= 4; });
          if (w4.length) {
            engineOpensW4++;
            engineOpenRefs.add(f);
            engineOpen.set(f, {
              ref: f, monsters: w4.map(x => (x.monsterId || (x.mdef || {}).id || '?')),
              startDay: dayOf(Game), startCap: capture.length,
              vetAtOpen: null,
              startKills: killCountW4(Game), startAlive: aliveSetOf(Game),
              scholarIdAtOpen: (Game && Game.villagerId) || null,
              turns: 1, turnsObserved: false, lastSnap: snapFighters(Game, f), openSnap: snapFighters(Game, f), feastedAtOpen: feastedNow(Game),
              source: 'engine', openDriver: 'engine', committed: false,
              gateAtOpen: gateSnap(Game),
            });
          }
        }
      } catch (e) { censusErrors++; }
      if (threw) throw threw;
      return r;
    };
  } catch (e) { censusErrors++; }
  function closeEngineOpen(G, why) {
    for (const [ref, rec] of Array.from(engineOpen.entries())) {
      try {
        if (ref.over || !G.tbfight || G.tbfight !== ref) closeFightRec(G, rec, why);
        else { rec.lastSnap = snapFighters(G, ref); }
      } catch (e) { censusErrors++; }
    }
  }
  // r71 DUSK CENSUS (read-only): sample haven-presence at each dusk
  // upkeep call (dayPart===2), once per day, BEFORE the original upkeep
  // runs — so the feast gate sees the same position this sample reads.
  // Also samples the surge-spend receipt here (a spend in an early part
  // is caught before any dusk re-grant can overwrite the receipt).
  const duskSeenDays = new Set();
  try {
    const oUpkeep = policy.upkeep ? policy.upkeep.bind(policy) : null;
    if (oUpkeep) policy.upkeep = (G, c) => {
      try {
        if (G.dayPart === 2) {
          const d = dayOf(G);
          if (!duskSeenDays.has(d)) {
            duskSeenDays.add(d);
            let at = null;
            try { at = !!(G.playerAtHaven && G.playerAtHaven()); } catch (e2) { at = null; }
            duskCensus.days.push({ day: d, atHaven: at });
            if (at === true) duskCensus.atHaven++; else if (at === false) duskCensus.away++; else duskCensus.unknown++;
            try { feastHoldSample(G, c); } catch (e2) { instrumentErrors++; }
          }
        }
      } catch (e) { instrumentErrors++; }
      // r233 LADDER SNAPSHOT (read-only): daily ladder state — live
      // stage, peak stage, counted points, per-track detail, bundle
      // stages, capstone. villageLadder() is leg 1's pure-read API;
      // ladderPeakStage() is the monotonic peak marker (ladderTick's
      // write); progState().ladderCapstone is leg 2's delivery record.
      // No behavior change: no policy is called, no state is written.
      try {
        const lad = (typeof G.villageLadder === 'function') ? G.villageLadder() : null;
        if (lad) {
          const pgL = (G.progState ? G.progState() : {});
          ladderSnap = { day: dayOf(G), stage: lad.stage | 0, peak: lad.peakStage | 0,
            counted: lad.counted | 0, total: lad.total | 0,
            tracks: lad.tracks || null, countedTracks: lad.countedTracks || null,
            capped: lad.capped || null, shortfall: lad.shortfall,
            bundleBonus: lad.detail ? (lad.detail.bundleBonus | 0) : 0,
            bundleStages: lad.detail ? (lad.detail.bundleStages || []) : [],
            capstone: pgL.ladderCapstone || null };
          if (ladderPeak == null || (lad.peakStage | 0) > ladderPeak) { ladderPeak = lad.peakStage | 0; ladderPeakDay = dayOf(G); }
          if (pgL.ladderCapstone && ladderCapstoneDay == null) ladderCapstoneDay = dayOf(G);
        }
      } catch (e) { instrumentErrors++; }
      try { recordSurgeSpend(G); } catch (e) { instrumentErrors++; }
      // r72 STANDING TRACE (pure reads only — see header note): daily
      // breakdown + readiness, so the analyzer can derive the gated
      // total and test the 199 attractor without firing beats.
      try {
        if (!standingCfg && typeof G.standingCfg === 'function') { try { standingCfg = G.standingCfg(); } catch (e2) {} }
        const vs = (typeof G.villageStanding === 'function') ? G.villageStanding() : null;
        const rd4 = (typeof G.waveUnlockReady === 'function') ? G.waveUnlockReady(4) : null;
        const rd5 = (typeof G.waveUnlockReady === 'function') ? G.waveUnlockReady(5) : null;
        if (vs) standingTrace.push({ day: dayOf(G), war: vs.war | 0, diplomacy: vs.diplomacy | 0, plenty: vs.plenty | 0,
          raw: vs.total | 0, warPts: vs.warPts | 0, links: vs.links | 0, feasts: vs.feasts | 0,
          rd4ready: rd4 ? !!rd4.ready : null, rd5ready: rd5 ? !!rd5.ready : null,
          rd5short: rd5 ? (rd5.short || []) : null,
          rd5: rd5 ? { armored: rd5.armored | 0, armed: rd5.armed | 0, tricks: rd5.tricks | 0, veterans: rd5.veterans | 0 } : null });
        try {
          const wv = wavesOf(G);
          let dg = null; try { dg = (typeof G.deedGateReady === 'function') ? G.deedGateReady() : null; } catch (e2) {}
          waveTrace.push({ day: dayOf(G), w1: wv.w1 | 0, w2: wv.w2 | 0, w3: wv.w3 | 0, w4: wv.w4 | 0, w5: wv.w5 | 0,
            crises: dg ? (dg.crisesN | 0) : null, contests: dg ? (dg.contestsN | 0) : null });
          try {
            const faced98 = (G.deedState ? G.deedState() : {}).wavesFaced || {};
            for (const mid of Object.keys(faced98)) {
              if ((faced98[mid] | 0) === 5 && !w5FaceSeen.has(mid)) { w5FaceSeen.add(mid); w5FaceEvents.push({ day: dayOf(G), id: mid }); }
            }
          } catch (e2) { instrumentErrors++; }
        } catch (e2) { instrumentErrors++; }
      } catch (e) { instrumentErrors++; }
      return oUpkeep(G, c);
    };
  } catch (e) { instrumentErrors++; }
  const oDaily = policy.daily.bind(policy);
  let todayPreSnap = null; // r49: pre-daily guard snapshot for THIS day (see below)
  let withdrawal = null;
  let dayBounds = []; // r54 FIX: (day, capture idx) at each daily start — the rescan below maps a hit to its day
  let dayStartDay = 0;
  policy.daily = (G, c) => {
    dayStartCapIdx = capture.length;
    dayStartDay = dayOf(G);
    dayBounds.push({ day: dayStartDay, idx: dayStartCapIdx });
    try {
      if (openFight && (!G.tbfight || G.tbfight !== openFight.ref)) closeFight(G, 'day-boundary');
      if (pendingNonCommit && (!G.tbfight || G.tbfight !== pendingNonCommit.ref)) { closePending(G, 'day-boundary'); }
      closeEngineOpen(G, 'day-boundary');
    } catch (e) { censusErrors++; }
    todayPreSnap = null;
    // r49 GUARD SNAPSHOT (pre-sit): while the window is open, read the
    // live preview BEFORE the day's policy runs, and compute the greedy
    // decision from the same fields greedyWaits reads (capable.js:
    // key, tier vs MAXTIER, day vs LASTDAY, losses vs 3, roster vs 5,
    // bearer hp frac vs 0.4, vetguard living veteran - in that order).
    // r49 ANNOUNCE-DAY FIX (r48 metric-review item 5a): detect the
    // announce BEFORE snapshotting, so the announce day itself gets a
    // guard entry (r48's trace only covered days AFTER the announce day,
    // leaving same-day sits 'unknown'). snapCursor is set here too, so
    // the post-daily detector (which only fires while announceDay is
    // still null) stays consistent.
    try {
      const pg0 = (G.progState ? G.progState() : {});
      if (announceDay == null && pg0.tableAnnounced) {
        announceDay = dayOf(G);
        if (announceCapIdx == null) announceCapIdx = dayStartCapIdx;
        if (snapCursor == null) snapCursor = dayOf(G) + 7;
      }
    } catch (e) {}
    // The pre-daily snapshot is computed EVERY day (preview permitting),
    // not only once announced: the retroactive announce-day entry below
    // needs the day-start state even on days the announce flips mid-day.
    // It is PUSHED to guardTrace only once the window exists (announced),
    // or retroactively when the announce is first detected post-daily.
    try {
      if (satDay == null) {
        const pv = (typeof G.tablePreview === 'function') ? G.tablePreview() : null;
        if (pv) {
          const roster = (((G.state || {}).village || {}).roster || []).length;
          let hp = 1;
          try { const s = (G.state || {}).scholar || {}; hp = (s.health || 0) / Math.max(1, (G.maxHealth ? G.maxHealth() : s.maxHealth) || 100); } catch (e2) {}
          let vets = 0;
          try { const rd = (typeof G.waveCombatReadiness === 'function') ? G.waveCombatReadiness(5) : null; vets = rd ? (rd.veterans | 0) : 0; } catch (e2) {}
          let decision = null;
          if (!pv.ready) decision = 'not-ready:' + String(pv.why || '');
          else if (pv.key) decision = 'key';
          else if ((pv.overtime | 0) >= (parseInt(process.env.CAPABLE_GREEDY_MAXTIER || '4', 10))) decision = 'tier-cap';
          else if (dayOf(G) >= (parseInt(process.env.CAPABLE_GREEDY_LASTDAY || '145', 10))) decision = 'horizon';
          else if ((pv.losses | 0) >= 3) decision = 'losses';
          else if (roster < 5) decision = 'roster';
          else if (hp < 0.4) decision = 'hp';
          else if (process.env.CAPABLE_VETGUARD === '1' && vets >= 1) decision = 'veteran-banked';
          else if (process.env.CAPABLE_GREEDY === '1') decision = 'wait';
          else decision = 'sit-promptly';
          todayPreSnap = { day: dayOf(G), decision, overtime: pv.overtime | 0, losses: pv.losses | 0, roster, vets, seat: pv.seat };
          if (announceDay != null && !guardTrace.some(e => e.day === todayPreSnap.day)) {
            guardTrace.push(todayPreSnap);
            if (guardTrace.length > 120) guardTrace.splice(0, guardTrace.length - 120);
          }
        }
      }
    } catch (e) { instrumentErrors++; }
    let r;
    try { r = oDaily(G, c); } catch (e) { instrumentErrors++; }
    try { lastDailyCtx = c; } catch (e) {}
    // r246 NOTICK/CARRY INSTRUMENT (prereg §INSTRUMENT, probe-side only,
    // zero src/js): daily scan. The brain log is a rolling 400-entry
    // buffer (LOG_CAP), so end-of-run counting would see only the last
    // days — scan daily, count only entries from today. The deferral
    // flag is set on the same entry object after pushLog, so it is
    // visible here. The carry is NOT on the log entry (annotateCand
    // drops companion2/3) — it lives on the live commit (writeCommit
    // carries companion2/3 + day/part), so scan live commits too.
    // Read-only: no RNG consumed, no game state written.
    try {
      const _today = dayOf(G);
      const _bl = (typeof G.vbrainLogs === 'function') ? (G.vbrainLogs() || []) : [];
      for (const _e of _bl) {
        if (!_e || _e.day !== _today) continue;
        if (_e.deferred === 'party_launch:no-tick-exact') {
          const _k = _e.day + ':' + String(_e.vid);
          if (!noTickSeen[_k]) { noTickSeen[_k] = 1; noTickDeferrals.push({ day: _e.day, vid: _e.vid, pick: _e.pick || null }); }
        }
      }
      let _roster = [];
      try { _roster = (((G.state || {}).village || {}).roster || []); } catch (e2) { _roster = []; }
      for (const _person of _roster) {
        const _vid = _person && (_person.vid || _person.id);
        if (_vid == null) continue;
        let _commit = null;
        try { _commit = (typeof G.vbrainCommit === 'function') ? G.vbrainCommit(_vid) : null; } catch (e2) { _commit = null; }
        if (!_commit || _commit.winPlanAction !== 'party_launch') continue;
        const _c2 = _commit.companion2 || null, _c3 = _commit.companion3 || null;
        if (!_c2 && !_c3) continue;
        const _k2 = String(_commit.day == null ? _today : _commit.day) + ':' + String(_vid) + ':' + String(_c2 || '') + ':' + String(_c3 || '');
        if (!trioSeen[_k2]) { trioSeen[_k2] = 1; trioCarry.push({ day: (_commit.day == null ? null : _commit.day), vid: _vid, companion: _commit.companion || null, companion2: _c2, companion3: _c3 }); }
      }
    } catch (e) { instrumentErrors++; }
    // r52: close engine fights that opened AND closed inside this daily
    // (the finishLiveFight class — never touches policy.fight), and
    // detect the table WITHDRAWAL beat on the day it fires.
    try { closeEngineOpen(G, 'day-end'); } catch (e) { censusErrors++; }
    try {
      if (!withdrawal) {
        const slice = capture.slice(dayStartCapIdx);
        const hit = slice.find(x => /PELLET HUMS|the mantle may pass to hungrier hands|The table is withdrawn — for now/.test(x));
        if (hit) withdrawal = { day: dayStartDay, line: hit };
      }
    } catch (e) { instrumentErrors++; }
    // CTX SYNC (r40 fix): runDays owns the daily ctx — the grey layer's
    // road state lives on it, not on this probe's outer ctx. Mirror the
    // reference so the summary below reads the real road state.
    try { if (c && c._relaygrey && ctx._relaygrey !== c._relaygrey) ctx._relaygrey = c._relaygrey; } catch (e) {}
    // r233 CAPSTONE LEG (prereg §CAPSTONE POLICY): daily deedGate snapshot
    // once peak >= 3 (read-only, both passes) + delivery attempt (pass B
    // only, CAPSTONE=1). Runs after oDaily so today's deeds land first;
    // if the village already sat today, delivery is skipped and the
    // missed opportunity is recorded instead of silently lost.
    try {
      const pgC = (G.progState ? G.progState() : {});
      let peakC = 0;
      try {
        if (typeof G.villageLadder === 'function') { const L = G.villageLadder() || {}; peakC = (L.peakStage | 0) || 0; }
        else if (typeof G.ladderPeakStage === 'function') peakC = (G.ladderPeakStage() | 0) || 0;
      } catch (e2) {}
      if (peakC >= 3) {
        let dg = null;
        try { dg = (typeof G.deedGateReady === 'function') ? G.deedGateReady() : null; } catch (e2) {}
        if (dg) {
          // r233 BUYOUT LEG: pantry + atHaven ride the daily snapshot on
          // BOTH passes, so the Joja path's affordability is measured
          // even where no buy is attempted.
          let snapPantry = null, snapHaven = null;
          try { snapPantry = pantryOf(G); } catch (e2) {}
          try { snapHaven = (typeof G.playerAtHaven === 'function') ? !!G.playerAtHaven() : null; } catch (e2) {}
          deedGateSnap = { day: dayOf(G), ok: !!dg.ok, waves: !!dg.waves, contests: !!dg.contests, crises: !!dg.crises, scale: !!dg.scale, stageOk: !!dg.stageOk, foodDeeds: !!dg.foodDeeds, w1: dg.w1 | 0, w2: dg.w2 | 0, w3: dg.w3 | 0, w4: dg.w4 | 0, w5: dg.w5 | 0, contestsN: dg.contestsN | 0, crisesN: dg.crisesN | 0, rank: dg.rank || null, pantryKcal: snapPantry, atHaven: snapHaven };
          if (dg.ok && deedGateFirstOkDay == null) deedGateFirstOkDay = dayOf(G);
        }
        // Per-kind capstone readiness (read-only; recorded on every attempt
        // and on a missed sit so the blocker is named, not reconstructed).
        let readyDetail = [];
        for (const k of ['feast_embassy', 'trade_charter', 'military_tribute']) {
          try {
            const r = (typeof G.ladderCapstoneReady === 'function') ? G.ladderCapstoneReady(k) : null;
            readyDetail.push({ kind: k, ready: !!(r && r.ready), reason: (r && r.reason) || null, veterans: (r && r.veterans != null) ? r.veterans : null, need: (r && r.need != null) ? r.need : null, payable: (r && r.payable != null) ? r.payable : null, charteredLinks: (r && r.charteredLinks != null) ? r.charteredLinks : null, bundle: (r && r.bundle != null) ? r.bundle : null, stage: (r && r.stage != null) ? r.stage : null });
          } catch (e2) { readyDetail.push({ kind: k, ready: false, reason: 'throw:' + String(e2 && e2.message) }); }
        }
        // r264 CHARTER CENSUS (prereg Q3): save the per-kind readiness on
        // EVERY peak>=3 day (not just attempt days) + the day's hierarchy
        // snapshot, so the charter's never-ready decomposes into no-links
        // vs links-unchartered vs chartered-but-not-ready. Pure reads;
        // hierarchyState is the same fn the charter delivery reads.
        try {
          let hierSnap = null;
          try {
            const hs = (typeof G.hierarchyState === 'function') ? G.hierarchyState() : [];
            const ls = Array.isArray(hs) ? hs : [];
            hierSnap = { links: ls.length, trade: ls.filter(l => l && l.kind === 'trade').length, tradeActive: ls.filter(l => l && l.kind === 'trade' && l.status === 'active').length, chartered: ls.filter(l => l && l.kind === 'trade' && l.chartered === true).length, activeChartered: ls.filter(l => l && l.kind === 'trade' && l.status === 'active' && l.chartered === true).length };
          } catch (e2) { hierSnap = null; }
          capstoneReadinessDaily.push({ day: dayOf(G), deedGateOk: !!(dg && dg.ok), readiness: readyDetail, hierarchy: hierSnap });
        } catch (e2) { instrumentErrors++; }
        // r233 BUYOUT WINDOW (read-only, both passes): one entry per
        // in-window day (peak >= 3 AND deedGate ok, capstone not yet
        // delivered) so M25 can check buy-out coverage day by day, not
        // just from the last snapshot. The entry records the same
        // conditions the buy-out leg tests: pantry, at-Haven, bundle
        // done, any kind ready.
        if (dg && dg.ok && !capstoneDelivery && !pgC.ladderCapstone) {
          let wPantry = null, wHaven = null;
          try { wPantry = pantryOf(G); } catch (e2) {}
          try { wHaven = (typeof G.playerAtHaven === 'function') ? !!G.playerAtHaven() : null; } catch (e2) {}
          const wEmbassy = readyDetail.find(x => x.kind === 'feast_embassy');
          const wAnyReady = readyDetail.some(x => x.ready);
          buyoutWindow.push({ day: dayOf(G), pantryKcal: wPantry, atHaven: wHaven, bundleDone: !!(wEmbassy && wEmbassy.bundle), anyReady: wAnyReady, attempted: false, buyOk: null });
        }
        // r233 BUYOUT-EARLY WINDOW (read-only, all passes): one entry
        // per peak>=3 day (deedGate ok or not, capstone not yet
        // delivered) so M25c can check early buy-out coverage day by
        // day, not just from the last snapshot. Same conditions the
        // early leg tests: pantry, at-Haven, bundle done, any kind ready.
        if (!capstoneDelivery && !pgC.ladderCapstone) {
          let ePantry = null, eHaven = null;
          try { ePantry = pantryOf(G); } catch (e2) {}
          try { eHaven = (typeof G.playerAtHaven === 'function') ? !!G.playerAtHaven() : null; } catch (e2) {}
          const eEmbassy = readyDetail.find(x => x.kind === 'feast_embassy');
          const eAnyReady = readyDetail.some(x => x.ready);
          buyoutWindowEarly.push({ day: dayOf(G), deedGateOk: !!(dg && dg.ok), pantryKcal: ePantry, atHaven: eHaven, bundleDone: !!(eEmbassy && eEmbassy.bundle), anyReady: eAnyReady, attempted: false, buyOk: null });
        }
        // r233 BUYOUT-EARLY LEG (pass C only, prereg §PASS-C): same
        // Joja buy-out as the pass-B leg, but attempted on peak>=3 days
        // WITHOUT waiting for deedGateReady().ok. Runs before the
        // delivery block below so a bought bundle can deliver the same
        // day. The pass-B leg skips days this leg already tried (see
        // alreadyTriedToday below) — one buy attempt per day, ever.
        if (BUYOUT_EARLY_ON && BUYOUT_ON && CAPSTONE_ON && !capstoneDelivery && !pgC.ladderCapstone) {
          const embassyE = readyDetail.find(x => x.kind === 'feast_embassy');
          const anyReadyE = readyDetail.some(x => x.ready);
          if (!anyReadyE && embassyE && embassyE.reason === 'no-bundle-feast') {
            let bPantry = null, bHaven = null;
            try { bPantry = pantryOf(G); } catch (e2) {}
            try { bHaven = (typeof G.playerAtHaven === 'function') ? !!G.playerAtHaven() : null; } catch (e2) {}
            let bRes = null;
            try { bRes = (typeof G.feastBundleBuyOut === 'function') ? G.feastBundleBuyOut() : null; } catch (e2) { bRes = { ok: false, why: 'throw:' + String(e2 && e2.message) }; }
            let bAfter = null;
            try { bAfter = pantryOf(G); } catch (e2) {}
            // r233 §PANTRYAFTER: pantryOf reads state.village.pantryKcal,
            // which does not reflect the buy inside the same tick — the
            // post-buy read echoes the pre-buy pantry (r188 footnote).
            // pantryAfter is the honest computed value (before - spent);
            // pantryAfterRead keeps the raw post-buy read.
            const bAfterComputed = (bRes && bRes.ok && bRes.spent != null && bPantry != null) ? (bPantry - bRes.spent) : bAfter;
            buyoutAttempts.push({ day: dayOf(G), early: true, atHaven: bHaven, pantryKcal: bPantry, result: bRes ? { ok: !!bRes.ok, why: bRes.why || null, spent: bRes.spent != null ? bRes.spent : null, bundleStage: bRes.bundleStage != null ? bRes.bundleStage : null, pantryAfter: bAfterComputed, pantryAfterRead: bAfter } : { ok: false, why: 'no-result' } });
            try { const wToday = buyoutWindowEarly[buyoutWindowEarly.length - 1]; if (wToday && wToday.day === dayOf(G)) { wToday.attempted = true; wToday.buyOk = !!(bRes && bRes.ok); } } catch (e2) {}
            try { const wToday = buyoutWindow[buyoutWindow.length - 1]; if (wToday && wToday.day === dayOf(G)) { wToday.attempted = true; wToday.buyOk = !!(bRes && bRes.ok); } } catch (e2) {}
            if (bRes && bRes.ok) {
              try {
                const rr = (typeof G.ladderCapstoneReady === 'function') ? G.ladderCapstoneReady('feast_embassy') : null;
                const idx = readyDetail.findIndex(x => x.kind === 'feast_embassy');
                if (idx >= 0) readyDetail[idx] = { kind: 'feast_embassy', ready: !!(rr && rr.ready), reason: (rr && rr.reason) || null, veterans: null, need: null, payable: null, charteredLinks: null, bundle: (rr && rr.bundle != null) ? rr.bundle : null, stage: (rr && rr.stage != null) ? rr.stage : null };
              } catch (e2) {}
            }
          }
        }
        // r233 §NO-OVER-ATTEMPT (prereg): no delivery attempt once the
        // game is over or the seat is taken — r194's 4th 89704 attempt
        // returned reason 'over' (ladderDeliverCapstone refuses once
        // this.over). A refused attempt records nothing in the game, so
        // the guard is trajectory-neutral by construction.
        if (CAPSTONE_ON && !capstoneDelivery && !pgC.ladderCapstone && dg && dg.ok && !Game.over && !pgC.tableDone) {
          // r233 BUYOUT LEG (prereg §BUYOUT POLICY): when no kind is ready
          // and the embassy blocker is the missing bundle, try the Joja
          // path first — Game.feastBundleBuyOut() is the same fn the
          // Haven panel calls. The buy rule is the game's own price
          // (pantry >= 8000, the fn's gate); the fn refuses honestly when
          // short or away from Haven, and that refusal IS the record.
          // On a successful buy, re-read feast_embassy readiness so the
          // delivery attempt below sees the bought bundle.
          if (BUYOUT_ON) {
            const embassy = readyDetail.find(x => x.kind === 'feast_embassy');
            const anyReady = readyDetail.some(x => x.ready);
            // r233: one buy attempt per day — the early leg (pass C)
            // may already have tried today.
            const alreadyTriedToday = buyoutAttempts.some(a => a.day === dayOf(G));
            if (!alreadyTriedToday && !anyReady && embassy && embassy.reason === 'no-bundle-feast') {
              let bPantry = null, bHaven = null;
              try { bPantry = pantryOf(G); } catch (e2) {}
              try { bHaven = (typeof G.playerAtHaven === 'function') ? !!G.playerAtHaven() : null; } catch (e2) {}
              let bRes = null;
              try { bRes = (typeof G.feastBundleBuyOut === 'function') ? G.feastBundleBuyOut() : null; } catch (e2) { bRes = { ok: false, why: 'throw:' + String(e2 && e2.message) }; }
              let bAfter = null;
              try { bAfter = pantryOf(G); } catch (e2) {}
              // r233 §PANTRYAFTER: see the early leg above — same stale-read
              // shape, same computed fix.
              const bAfterComputed = (bRes && bRes.ok && bRes.spent != null && bPantry != null) ? (bPantry - bRes.spent) : bAfter;
              buyoutAttempts.push({ day: dayOf(G), early: false, atHaven: bHaven, pantryKcal: bPantry, result: bRes ? { ok: !!bRes.ok, why: bRes.why || null, spent: bRes.spent != null ? bRes.spent : null, bundleStage: bRes.bundleStage != null ? bRes.bundleStage : null, pantryAfter: bAfterComputed, pantryAfterRead: bAfter } : { ok: false, why: 'no-result' } });
              // Mark today's window entry attempted, so M25 reads coverage
              // from the window, not from the last snapshot.
              try { const wToday = buyoutWindow[buyoutWindow.length - 1]; if (wToday && wToday.day === dayOf(G)) { wToday.attempted = true; wToday.buyOk = !!(bRes && bRes.ok); } } catch (e2) {}
              if (bRes && bRes.ok) {
                try {
                  const rr = (typeof G.ladderCapstoneReady === 'function') ? G.ladderCapstoneReady('feast_embassy') : null;
                  const idx = readyDetail.findIndex(x => x.kind === 'feast_embassy');
                  if (idx >= 0) readyDetail[idx] = { kind: 'feast_embassy', ready: !!(rr && rr.ready), reason: (rr && rr.reason) || null, veterans: null, need: null, charteredLinks: null, bundle: (rr && rr.bundle != null) ? rr.bundle : null, stage: (rr && rr.stage != null) ? rr.stage : null };
                } catch (e2) {}
              }
            }
          }
          const readyKinds = readyDetail.filter(x => x.ready);
          // r264 TRIBUTE-FIRST (prereg Q2): when TRIBUTE_FIRST=1, a
          // ready+payable military_tribute jumps the queue ahead of
          // feast_embassy — the r263 panel never let tribute go first
          // (embassy won the order 4/4). Only when payable>=need: a
          // ready-but-unpayable tribute must not block the embassy
          // delivery day after day (the delivery would refuse
          // 'veterans-short' every day and the embassy would never go).
          let tributeFirstApplied = false;
          if (TRIBUTE_FIRST_ON) {
            const ti = readyKinds.findIndex(x => x.kind === 'military_tribute');
            if (ti > 0 && (readyKinds[ti].payable | 0) >= (readyKinds[ti].need | 0)) {
              const t = readyKinds.splice(ti, 1)[0];
              readyKinds.unshift(t);
              tributeFirstApplied = true;
            }
          }
          const attempt = { day: dayOf(G), deedGateOk: true, readyKinds: readyKinds.map(x => x.kind), readiness: readyDetail, result: null, capIdx: dayStartCapIdx, tributeFirst: tributeFirstApplied };
          if (readyKinds.length) {
            const kind = readyKinds[0].kind;
            let res = null;
            // r233 §REFUSAL-WINDOW: capture the SAY lines the engine
            // emits DURING the delivery call itself (capBefore..after).
            // The refusal voicing lives in app.js, not the node engine,
            // so this slice is expected EMPTY for a 'veterans-short'
            // refusal — the record proves the absence in-sim.
            let capBefore = null; try { capBefore = capture.length; } catch (e2) {}
            try { res = (typeof G.ladderDeliverCapstone === 'function') ? G.ladderDeliverCapstone(kind) : null; } catch (e2) { res = { ok: false, reason: 'throw:' + String(e2 && e2.message) }; }
            attempt.result = res ? { ok: !!res.ok, kind: res.kind || kind, reason: res.reason || null, veterans: res.veterans || null, names: res.names || null, day: res.day != null ? res.day : null } : { ok: false, reason: 'no-result' };
            if (res && res.ok) capstoneDelivery = { day: dayOf(G), kind, veterans: res.veterans || null, names: res.names || null, readyVeterans: readyKinds[0].veterans, readyNeed: readyKinds[0].need != null ? readyKinds[0].need : null };
            if (attempt.result && !attempt.result.ok && attempt.result.reason !== 'none-ready') {
              if (firstRefusalCapIdx == null) firstRefusalCapIdx = dayStartCapIdx;
              try { capstoneRefusalVoicing.push({ day: dayOf(G), kind, reason: attempt.result.reason, capIdx: capBefore, lines: capBefore != null ? capture.slice(capBefore).map(x => String(x).slice(0, 300)) : [] }); } catch (e2) {}
            }
          } else {
            attempt.result = { ok: false, kind: null, reason: 'none-ready' };
          }
          capstoneAttempts.push(attempt);
        }
        if (!capstoneDelivery && pgC.tableDone && dg && dg.ok && !capstoneMissedSit) {
          capstoneMissedSit = { satDay: dayOf(G), deedGateOk: true, readyKinds: readyDetail.filter(x => x.ready).map(x => x.kind), readiness: readyDetail };
        }
      }
    } catch (e) { instrumentErrors++; }
    try {
      const pg = (G.progState ? G.progState() : {});
      const d = dayOf(G);
      if (pg.tableAnnounced && announceDay == null) {
        announceDay = d; snapCursor = d + 7; if (announceCapIdx == null) announceCapIdx = dayStartCapIdx;
        // r49 RETROACTIVE ANNOUNCE-DAY ENTRY: the announce usually flips
        // INSIDE today's oDaily (progression beats), so the pre-daily
        // snapshot above could not see it — the r48 'unknown' class.
        // The day-start preview is the honest cause ONLY when it already
        // implied a sit (sit guards are stable-or-worsening intraday:
        // losses/hp/tier move toward sit, never away); a 'wait' or
        // 'not-ready' day-start state means the sit's cause formed during
        // the announce day itself, recorded as 'intraday' — named, not
        // 'unknown', and never dressed up as a guard that was not there.
        if (todayPreSnap && !guardTrace.some(e => e.day === todayPreSnap.day)) {
          const sitGuards = ['key', 'tier-cap', 'horizon', 'losses', 'roster', 'hp', 'veteran-banked', 'sit-promptly'];
          const retro = sitGuards.indexOf(todayPreSnap.decision) >= 0
            ? Object.assign({}, todayPreSnap, { retro: true })
            : Object.assign({}, todayPreSnap, { decision: 'intraday', retro: true });
          guardTrace.push(retro);
          if (guardTrace.length > 120) guardTrace.splice(0, guardTrace.length - 120);
        }
      }
      const inWindow = announceDay != null && satDay == null && !pg.tableDone;
      if (inWindow && snapCursor != null && d >= snapCursor) {
        let tier = 0; try { tier = G.overtimeTier ? G.overtimeTier() | 0 : 0; } catch (e) {}
        weekly.push({ day: d, tier, alive: aliveOf(G), pantry: pantryOf(G) });
        snapCursor += 7;
      }
      if (pg.tableDone && satDay == null) {
        satDay = d; satWaves = wavesOf(G);
        // r49: the window-end guard is the pre-sit decision recorded this
        // morning (same-day entry if present, else the last window entry).
        try {
          let g = null;
          for (const e of guardTrace) { if (e.day <= d) g = e; }
          windowEndGuard = g ? g.decision : 'unknown';
        } catch (e2) { windowEndGuard = 'unknown'; }
        try { const st = G.tableSeat ? G.tableSeat() : null; satSeatKind = st ? st.seat : null; } catch (e) {}
        try { satPenalty = G.overtimeStanding ? G.overtimeStanding() : null; } catch (e) { instrumentErrors++; }
        // r259 WARPATH DIAGNOSTIC (prereg §WARPATH, probe-side only, zero src/js):
        // snapshot the deed records the war-path lines just rendered from,
        // with each mid's monsterNoun + settled villageName + System name.
        // tableDeedRecords() is documented pure-read (table.js:450);
        // monsterNoun / codex reads are pure; mulberry32 is hash-seeded,
        // not Math.random — zero trajectory effect. Kills carry their day
        // so a post-scene kill (day > satDay) is visible; engagements are
        // append-only, so the first two are stable from the scene on.
        try {
          const recD = (typeof G.tableDeedRecords === 'function') ? G.tableDeedRecords() : null;
          if (recD) {
            const codex = (((G.state || {}).codex || {}).monsters || {});
            const nounOf = (mid) => { try { return G.monsterNoun ? G.monsterNoun(mid) : null; } catch (e) { return null; } };
            const sysOf = (mid) => { try { const dd = (G.data.monsters || []).find(m => m.id === mid); return dd ? dd.name : null; } catch (e) { return null; } };
            warpathDeedsAtSit = {
              day: d,
              systemArrived: !!((G.state || {}).systemArrived),
              kills: (recD.kills || []).map(k => ({ mid: k.mid, day: k.day, by: k.by, noun: nounOf(k.mid), villageName: (codex[k.mid] || {}).villageName || null, systemName: sysOf(k.mid) })),
              engagements: (recD.engagements || []).map(g => ({ mid: g.mid, wave: g.wave, noun: nounOf(g.mid), villageName: (codex[g.mid] || {}).villageName || null, systemName: sysOf(g.mid) })),
            };
          }
        } catch (e) { instrumentErrors++; }
      }
      try { if (G.overtimeTier) maxTierSeen = Math.max(maxTierSeen, G.overtimeTier() | 0); } catch (e) {}
      // r65 DAILY VETERAN / RELEASE SNAPSHOT (read-only): living veterans =
      // waveKillLog w>=4 killers currently on the living roster. Peak tracked
      // daily (r61's end-state bar missed transient peaks); the first day
      // unlockedWave() hits 5 snapshots rd5 + living veterans in place.
      try {
        const log65 = ((G.state || {}).waveKillLog || []).filter(e => (e.w | 0) >= 4);
        const roster65 = ((G.state || {}).village || {}).roster || [];
        const living65 = new Set();
        for (const id of roster65) { try { const pp = G.getPerson ? G.getPerson(id) : null; if (pp && !pp.dead) living65.add(id); } catch (e2) {} }
        const killers65 = [];
        for (const e of log65) { const k = e.killer || e.by || e.vid || '?'; if (living65.has(k) && killers65.indexOf(k) < 0) killers65.push(k); }
        if (killers65.length > peakLivingVets) { peakLivingVets = killers65.length; peakLivingVetDay = dayOf(G); peakLivingVetKillers = killers65.slice(); }
        let uw65 = null;
        try { uw65 = (typeof G.unlockedWave === 'function') ? G.unlockedWave() : null; } catch (e2) {}
        if ((uw65 | 0) >= 5 && !releaseSnap) {
          let rd65 = null;
          try { rd65 = (typeof G.waveUnlockReady === 'function') ? G.waveUnlockReady(5) : null; } catch (e2) {}
          releaseSnap = { day: dayOf(G), unlockedWave: uw65, livingVeterans: killers65.slice(), livingVeteranCount: killers65.length,
            rd5: rd65 ? { ready: !!rd65.ready, short: rd65.short || null, veterans: rd65.veterans | 0, armored: rd65.armored | 0, armed: rd65.armed | 0, tricks: rd65.tricks | 0 } : null };
        }
      } catch (e) { instrumentErrors++; }
      // r68 FEAST-CHAIN CENSUS (read-only): post-daily sample of the feast
      // chain stages. feastedActive at post-daily is a LOWER BOUND on window
      // days (the 2-dawn window may open/close intraday); surgeDay is the
      // first day prog.feastSurgeUsed reads true.
      try {
        const s68 = (G.state || {}).scholar || {};
        const pg68 = s68.prog || {};
        if (G.feastedActive && G.feastedActive()) { feastedDays++; feastedDaySet.add(dayOf(G)); }
        if (pg68.feastSurge) armedDays++;
        if (pg68.feastSurgeUsed && surgeDay == null) surgeDay = dayOf(G);
      } catch (e) { instrumentErrors++; }
      try { recordSurgeSpend(G); } catch (e) { instrumentErrors++; }
      if (c && c.capTablePath) walkedPath = walkedPath || c.capTablePath;
      try { const T = G.tableState ? G.tableState() : {}; if (T.path) walkedPath = T.path; if (T.branch) walkedBranch = T.branch; } catch (e) {}
      // r43 POLICY-NEUTRAL relay trace (feeds the grey-door census on base
      // seeds): weekly {lean, band, bond, held, grounding} for every plan.
      try {
        if (d % 7 === 0) {
          relayTrace.push({
            day: d,
            lean: RG.leanOf(G), band: RG.bandOf(G),
            grounding: RG.groundingOf(G), bond: RG.bondOf(G),
            held: (typeof G.relayHeldByBearer === 'function') ? !!G.relayHeldByBearer() : null,
          });
          if (relayTrace.length > 60) relayTrace.splice(0, relayTrace.length - 60);
        }
      } catch (e) { instrumentErrors++; }
    } catch (e) { instrumentErrors++; }
    return r;
  };

  let result;
  await quietLog(async () => { result = await runDays(Game, policy, { days, manifest: undefined, sampleEvery: 1 }); });
  try {
    if (openFight) closeFight(Game, 'run-end');
    if (pendingNonCommit) { closePending(Game, 'run-end'); }
    closeEngineOpen(Game, 'run-end');
  } catch (e) { censusErrors++; }
  won = !!Game.won;

  // ---- r54 FIX: end-of-run withdrawal rescan ----
  // r54 found the daily-slice detector MISSING a real PELLET HUMS decline
  // (88095: the line is in the full transcript, withdrawal field null).
  // The decline fires on a day-transition the daily slice does not cover
  // (it sits between night camp and the next day's actions — outside the
  // wrapper's per-day slice). The per-day detector stays as-is; this
  // post-hoc, read-only rescan catches what it missed, tagged
  // source:'end-rescan' so a daily hit and a rescan hit stay distinct.
  // It reads capture only — it changes no gameplay, no policy, no seed.
  if (!withdrawal) {
    try {
      const hitIdx = capture.findIndex(x => /PELLET HUMS|the mantle may pass to hungrier hands|The table is withdrawn — for now/.test(x));
      if (hitIdx >= 0) {
        let d = null;
        for (const b of dayBounds) if (b.idx <= hitIdx) d = b.day;
        withdrawal = { day: d, line: capture[hitIdx], source: 'end-rescan' };
      }
    } catch (e) { instrumentErrors++; }
  }

  // ---- relay road summary from the layer ctx ----
  let rgSum = null;
  try {
    const L = ctx._relaygrey;       // daily road state (inner ctx, synced)
    const LC = chooserCtx._relaygrey || {};  // door/cockpit/final picks
    if (L) {
      // verbs: ALL relay verb invocations (deepen/reroute/commune answers
      // are all real uses of the office — r40 pilot instrument
      // clarification, see metric review).
      const verbs = (L.deepens | 0) + (L.rerouteEff | 0) + (L.rerouteHon | 0) + (L.communes | 0);
      rgSum = {
        active: !!L.active, claimDone: !!L.claimDone, claimDay: L.claimDay,
        claimTried: L.claimTried | 0, claimWaiting: L.claimWaiting | 0,
        firstAvailableDay: L.firstAvailableDay,
        deepens: L.deepens | 0, rerouteEff: L.rerouteEff | 0, rerouteHon: L.rerouteHon | 0,
        verbs, communes: L.communes | 0, floorStops: L.floorStops | 0,
        doorRelay: LC.doorRelay | 0, doorDelegated: LC.doorDelegated | 0,
        cockpitPicks: LC.cockpitPicks || {}, finalPick: LC.finalPick || null,
        leanTrace: L.leanTrace || [], communeLean: L.communeLean || [],
        rgError: (L.rgError | 0) + (LC.rgError | 0),
      };
      const tr = L.leanTrace || [];
      rgSum.leanTraceHead = tr.slice(0, 3);
      rgSum.leanTraceTail = tr.slice(-8);
      // at-sit lean/band: last trace point at or before satDay
      if (satDay != null && tr.length) {
        let pt = tr[0];
        for (const q of tr) { if (q.day <= satDay) pt = q; }
        atSit = pt;
      }
      rgSum.atSit = atSit;
    }
  } catch (e) { instrumentErrors++; }

  // relay offered at the door? (from the transcript's path-offer lines)
  try {
    const offerIdx = capture.findIndex(s => s.indexOf('Choose your door') >= 0 || s.indexOf('Walk the path of') >= 0);
    atDoorOffer = offerIdx >= 0 ? capture.slice(Math.max(0, offerIdx - 2), offerIdx + 3).join(' ').slice(0, 400) : null;
  } catch (e) {}

  // ---- audit line as spoken (r35 regression datum) ----
  const auditIdx = capture.findIndex(s => s.indexOf('◈ THE AUDIT') === 0);
  const auditLine = auditIdx >= 0 ? capture[auditIdx] : null;
  const w45 = satWaves ? (satWaves.w4 | 0) + (satWaves.w5 | 0) : 0;
  let auditNamed = null;
  if (auditLine && satWaves && w45 > 0) {
    if (satSeatKind === 'full') auditNamed = /every wave faced/.test(auditLine);
    else {
      const namesW4 = (satWaves.w4 | 0) > 0 ? /wave-4/.test(auditLine) : true;
      const namesW5 = (satWaves.w5 | 0) > 0 ? /wave-5/.test(auditLine) : true;
      auditNamed = namesW4 && namesW5;
    }
  } else if (auditLine && satWaves && w45 === 0) auditNamed = true;

  // ---- r37 regression: satPenalty present + voiced match ----
  let otMismatch = null;
  if (satDay != null) {
    const sp = satPenalty;
    const fieldsOk = sp && typeof sp === 'object'
      && Number.isFinite(sp.tier) && Number.isFinite(sp.losses) && Number.isFinite(sp.penalty);
    let voiced = null;
    const m = capture.join('\n').match(/Every door's standing −(\d+)/);
    voiced = m ? parseInt(m[1], 10) : null;
    if (!fieldsOk) otMismatch = 'OT-RECORD-MISSING';
    else if (sp.penalty > 0 && voiced == null) otMismatch = 'OT-VOICED-LINE-MISSING';
    else if (voiced != null && voiced !== sp.penalty) otMismatch = `OT-MISMATCH record=${sp.penalty} voiced=${voiced}`;
  }

  // ---- M4: lean legibility ----
  const allText = capture.join('\n');
  const noticeLines = capture.filter(s => /NOTICED\. (YOUR REGISTER|YOU ARE BACK)/.test(s));
  const noticedCount = noticeLines.length;
  let ledgerLine = null;
  try {
    const li = capture.findIndex(s => s.indexOf('The table has read your ledger') === 0);
    ledgerLine = li >= 0 ? capture[li] : null;
  } catch (e) {}

  let tele = [];
  try {
    tele = ((Game.state || {}).telemetry || [])
      .filter(e => e.type === 'table_entered' || e.type === 'table_won' || e.type === 'table_lost')
      .map(e => ({ type: e.type, day: e.day, path: e.tablePath, moral: e.moral, ending: e.ending, endingKind: e.endingKind }));
  } catch (e) {}
  for (const t of tele) if (t.type === 'table_won' && t.path) { walkedPath = walkedPath || t.path; walkedMoral = walkedMoral || t.moral; }

  // ---- r41: final live choice verdict fields ----
  const allText2 = capture.join('\n');
  const finalBeat = allText2.indexOf("the last choice is yours, and it's live") >= 0;
  const finalFrames = promptFrames.filter(f => f.options.some(o => o.id.indexOf('final:') === 0));
  const finalFrame0 = finalFrames.length ? finalFrames[finalFrames.length - 1] : null;
  const finalOptsCount = finalFrame0 ? finalFrame0.options.length : 0;
  const finalPickId = finalDispatchLine ? finalDispatchLine.id : null;
  // resolution voiced: the 'X — "<label>"' line naming the chosen final's label
  let finalLabel = null, finalResolved = false, finalOutcomeLines = [];
  if (finalFrame0 && finalPickId) {
    const opt = finalFrame0.options.find(o => o.id === finalPickId);
    finalLabel = opt ? opt.label : null;
  }
  if (finalLabel && finalDispatchLine) {
    const after = capture.slice(finalDispatchLine.line);
    // the resolution line is ◈ <PATH> — "<label>"
    const lab = finalLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const resRe = new RegExp('◈ .* — "' + lab + '"');
    finalResolved = after.some(s => resRe.test(s));
    // outcome SAY lines: the next up-to-12 SAY lines after the pick
    finalOutcomeLines = after.slice(0, 12).filter(s => s && s.indexOf('◈') === 0);
  }
  // band crossings from the lean trace (drift control datum)
  let bandCrossings = 0;
  try {
    const tr = (rgSum && rgSum.leanTrace) || [];
    let last = null;
    for (const q of tr) { if (last != null && q.band !== last) bandCrossings++; last = q.band; }
  } catch (e) {}

  // ---- r43: the relay-door census datum (policy-neutral) ----
  // On base seeds the capable base runs its own relay road (cap bumps on the
  // daily ctx); on grey-owned seeds the grey layer owns it (rgSum above).
  let relayDoor = null;
  try {
    let atSitTrace = null;
    if (relayTrace.length) {
      atSitTrace = relayTrace[0];
      for (const q of relayTrace) { if (satDay != null && q.day <= satDay) atSitTrace = q; else if (satDay == null) atSitTrace = q; }
    }
    const doorFrame = promptFrames.find(f => f.options.some(o => String(o.id).indexOf('path:') === 0));
    const dc = lastDailyCtx || {};
    relayDoor = {
      heldAtSit: atSitTrace ? atSitTrace.held : null,
      leanAtSit: atSitTrace ? atSitTrace.lean : null,
      bandAtSit: atSitTrace ? atSitTrace.band : null,
      bondAtSit: atSitTrace ? atSitTrace.bond : null,
      groundingAtSit: atSitTrace ? atSitTrace.grounding : null,
      capClaimed: (dc.capRelayClaimed | 0),
      capAppointed: (dc.capRelayAppointed | 0),
      capAnswers: (dc.capRelayAnswers | 0),
      capCommunes: (dc.capRelayCommunes | 0),
      capReroutes: (dc.capRelayReroutes | 0),
      doorsOffered: doorFrame ? doorFrame.options.map(o => o.id) : null,
      doorWalked: walkedPath || null,
    };
  } catch (e) { instrumentErrors++; }

  // ---- r44: the full-seat component record (pure-read diag layer) ----
  // The diag layer stores on the daily ctx (captured as lastDailyCtx by the
  // instrumented wrapper above — the same object the layers saw).
  let fullseat = null;
  try {
    const D = (lastDailyCtx || {})._fullseatdiag;
    if (D) {
      const snap = (s) => !s ? null : ({
        day: s.day, seat: s.seat, wavesOk: s.wavesOk, contestsOk: s.contestsOk,
        crisesOk: s.crisesOk, stageOk: s.stageOk, foodDeedsOk: !!(s.foodDeeds && s.foodDeeds.ok),
        binding: s.binding, worst: s.worst,
        unlock: s.unlock ? {
          standing: s.unlock.standing, t4: s.unlock.t4, t5: s.unlock.t5,
          unlockedWave: s.unlock.unlockedWave, w4faced: s.unlock.w4faced,
          holdKind: s.unlock.holdKind, rd5short: s.unlock.rd5short,
        } : null,
      });
      fullseat = {
        days: D.days | 0, errs: D.errs | 0, bestSeat: D.bestSeat || 'none',
        max: Object.assign({}, D.max),
        sentDay: D.sentDay == null ? null : D.sentDay,
        surgeDay: D.surgeDay == null ? null : D.surgeDay,
        firstLesserDay: D.firstLesserDay == null ? null : D.firstLesserDay,
        firstFullSeatDay: D.firstFullSeatDay == null ? null : D.firstFullSeatDay,
        firstFullSeat: snap(D.firstFullSeatSnap),
        indispEver: !!D.indispEver,
        firstIndispDay: D.firstIndispDay == null ? null : D.firstIndispDay,
        winDay: D.winDay == null ? null : D.winDay,
        winSeat: snap(D.winSnap),
      };
    }
  } catch (e) { instrumentErrors++; }


  // ---- r46/r47: veterans census (the leg's question, read from the engine) ----
  let veterans = null;
  try {
    const rd5 = (typeof Game.waveUnlockReady === 'function') ? Game.waveUnlockReady(5) : null;
    const log = ((Game.state || {}).waveKillLog || []).filter(e => (e.w | 0) >= 4);
    const roster = ((Game.state || {}).village || {}).roster || [];
    const living = new Set();
    for (const id of roster) { try { const pp = Game.getPerson ? Game.getPerson(id) : null; if (pp && !pp.dead) living.add(id); } catch (e) {} }
    const byKiller = {};
    for (const e of log) {
      const k = e.killer || e.by || e.vid || '?';
      if (!byKiller[k]) byKiller[k] = { kills: 0, types: [], mids: [], days: [] };
      byKiller[k].kills++;
      if (e.type && byKiller[k].types.indexOf(e.type) < 0) byKiller[k].types.push(e.type);
      // r60 types fill: waveKillLog entries carry mid, not type — record the
      // monster id in mids and in types (types was empty on every r59 kill).
      if (e.mid && byKiller[k].mids.indexOf(e.mid) < 0) byKiller[k].mids.push(e.mid);
      if (e.mid && byKiller[k].types.indexOf(e.mid) < 0) byKiller[k].types.push(e.mid);
      if (e.d != null) byKiller[k].days.push(e.d);
    }
    const livingVets = Object.keys(byKiller).filter(k => living.has(k));
    const dc = lastDailyCtx || {};
    veterans = {
      rd5ready: rd5 ? !!rd5.ready : null,
      rd5short: rd5 ? (rd5.short || null) : null,
      rd5veterans: rd5 ? (rd5.veterans | 0) : null,
      rd5armored: rd5 ? (rd5.armored | 0) : null,
      rd5armed: rd5 ? (rd5.armed | 0) : null,
      rd5tricks: rd5 ? (rd5.tricks | 0) : null,
      rd5demand: rd5 ? (rd5.demand || null) : null,
      unlockedWave: (typeof Game.unlockedWave === 'function') ? Game.unlockedWave() : null,
      w4plusKills: log.length,
      killLog: log.map(e => ({ d: e.d != null ? e.d : null, mid: e.mid || null, type: e.type || null, killer: e.killer || e.by || e.vid || '?', w: e.w | 0 })),
      killers: byKiller,
      livingVeterans: livingVets,
      livingVeteranCount: livingVets.length,
      vetFights: (dc.vetFights | 0),
      vetFirstDay: dc.vetFirstDay || null,
      vetDpsFledSeen: (dc.vetDpsFledSeen | 0),
    };
  } catch (e) { veterans = { error: String(e && e.message) }; }

  // ---- r47: deferral record (greedy bumps live on lastDailyCtx) ----
  let greedy = null;
  try {
    const dc = lastDailyCtx || {};
    greedy = {
      waits: (dc.capGreedyWaits | 0),
      maxTier: (dc.capGreedyMaxTier | 0),
      seatDay: dc.capSeatDay != null ? dc.capSeatDay : null,
      seatKind: dc.capSeatKind != null ? dc.capSeatKind : null,
    };
  } catch (e) { greedy = { error: String(e && e.message) }; }
  // ---- r49: armory record (armorydrive bumps live on lastDailyCtx) ----
  let armory = null;
  try {
    const dc = lastDailyCtx || {};
    let units = null;
    try { units = AD.armoryUnits(Game); } catch (e) {}
    armory = {
      donations: (dc.adDonations | 0),
      craftDonations: (dc.adCraftDonations | 0),
      donatedBonus: (dc.adDonatedBonus | 0),
      donateFailed: (dc.adDonateFailed | 0),
      vinebankDeferred: (dc.adVinebankDeferred | 0),
      knapWasted: (dc.adKnapWasted | 0),
      errors: (dc.adArmoryError | 0),
      unitsAtEnd: units,
    };
  } catch (e) { armory = { error: String(e && e.message) }; }
  const deferDays = (announceDay != null && satDay != null) ? (satDay - announceDay) : null;
  let overtimeLines = 0;
  try { overtimeLines = capture.filter(l => l.indexOf('OVERTIME') >= 0).length; } catch (e) {}
  // ---- r51 ENCOUNTER SUPPLY: wave-4 arrivals that never became fights ----
  // Scans the full-run capture for the arrival/boundary lines and pairs
  // each boundary-blocked arrival with the monster named just before it.
  // (The transcript file only covers announce->end; the capture is full-run.)
  const WAVE4_NAMES = { 'The Suburb': 'suburb', 'The Strike': 'strike', 'The Influencer': 'influencer', 'The Congregation': 'congregation', 'The Reunion': 'reunion', 'The Eater': 'eater', 'The Algorithm': 'algorithm', 'The Audit': 'audit', 'The Eulogy': 'eulogy', 'The Herald': 'herald' };
  const WAVE5_NAMES = { 'The Cancellation': 'cancellation', 'The Editor': 'editor', 'The Rerun': 'rerun', 'The Spoiler': 'spoiler', 'The Timeslot': 'timeslot', 'The Nielsen': 'nielsen', 'The Finale': 'finale', 'The Network Note': 'network_note', 'The Commercial Break': 'finale_crew', 'The Opening Credits': 'finale_opening' }; // r98
  function blockedArrivalsOf() {
    const out = [];
    try {
      for (let i = 0; i < capture.length; i++) {
        const line = capture[i];
        if (/stops at the boundary|Something else is already here/.test(line)) {
          // r51 PILOT FIX: the monster's name is IN the boundary line
          // itself ("The Reunion stops at the boundary") — the original
          // lookback scanned only lines BEFORE it and always missed.
          // Scan the line itself plus the 6 lines before it; also record
          // the raw name so non-wave-4 arrivals are visible too (the slot
          // is near-always occupied — the supply mechanism itself).
          let mon = null, rawName = null, wv98 = null;
          for (let j = Math.max(0, i - 6); j <= i; j++) {
            const mName = capture[j].match(/The ([A-Z][A-Za-z' -]+?) stops at the boundary/);
            if (mName) rawName = 'The ' + mName[1];
            for (const nm of Object.keys(WAVE4_NAMES)) {
              if (capture[j].indexOf(nm) >= 0) { mon = WAVE4_NAMES[nm]; wv98 = 4; }
            }
            for (const nm of Object.keys(WAVE5_NAMES)) {
              if (capture[j].indexOf(nm) >= 0) { mon = WAVE5_NAMES[nm]; wv98 = 5; }
            }
          }
          let day98 = null;
          for (const b of dayBounds) { if (b.idx <= i) day98 = b.day; else break; }
          out.push({ line: line.slice(0, 200), monster: mon, rawName, wave: wv98, capIdx: i, day: day98 != null ? day98 : ((dayBounds.length ? dayBounds[0].day : 0)) });
        }
      }
    } catch (e) {}
    return out;
  }

  // r68 FEAST-CHAIN CENSUS (read-only): counters live on runDays' single
  // ctx, captured as lastDailyCtx by the daily wrapper. Feasted-day fights
  // are census fights starting on a post-daily-sampled feasted day.
  const fc68 = lastDailyCtx || {};
  const feastChain = {
    feasts: fc68.feasts | 0, armedFeasts: fc68.armedFeasts | 0,
    fsFeasts: fc68.fsFeasts | 0, fsArmedFeasts: fc68.fsArmedFeasts | 0,
    facedDraw: fc68.facedDraw | 0, devotionChannels: fc68.devotionChannels | 0,
    huntSorties: fc68.capHuntSorties | 0, huntFeastFights: fc68.capHuntFeastFights | 0,
    huntWaveFights: fc68.capHuntWaveFights | 0, huntNoTarget: fc68.capHuntNoTarget | 0,
    huntGone: fc68.capHuntGone | 0, huntUnreached: fc68.capHuntUnreached | 0,
    feastedDays, armedDays, surgeDay, surgeSpends, surgeMode: surgeSpends.length ? surgeSpends[0].kind : null,
    feastedDayFights: (fightCensus || []).filter(f => feastedDaySet.has(f.startDay)).map(f => ({ day: f.startDay, monsters: f.monsters, outcome: f.outcome })),
    surgeDayFights: surgeDay == null ? null : (fightCensus || []).filter(f => f.startDay === surgeDay).map(f => ({ monsters: f.monsters, outcome: f.outcome })),
  };
  // r74 IDENTITY-AWARE GHOST CLASSIFICATION: first-name death-before-day
  // alone is only a firstNameHit (r73's 88966 d49 Grace false positive:
  // Grace Sullivan died d16, but grace_obi was alive at d49, died d81).
  // CONFIRMED requires no same-first-name villager alive on the line day:
  // no same-first-name death on/after the line day, and no final-alive
  // roster person sharing the first name.
  const finalAliveFirst = new Set();
  try {
    const v = (Game.state || {}).village || {};
    for (const id of (v.roster || [])) {
      let pp = null;
      try { pp = Game.getPerson ? Game.getPerson(id) : null; } catch (e) {}
      if (pp && !pp.dead) { const nm = pp.name || pp.displayName || ''; finalAliveFirst.add(String(nm).split(' ')[0]); }
    }
  } catch (e) {}
  const ghostHits = ghostLines.map(gl => {
    const first = gl.companion;
    const earlier = deathRecords.filter(dr => dr && dr.name && String(dr.name).split(' ')[0] === first && (dr.day | 0) < (gl.day | 0));
    const aliveLater = deathRecords.some(dr => dr && dr.name && String(dr.name).split(' ')[0] === first && (dr.day | 0) >= (gl.day | 0));
    const aliveAtEnd = finalAliveFirst.has(first);
    return { day: gl.day, companion: first, line: gl.line,
      hit: earlier.length > 0 && !aliveLater && !aliveAtEnd,
      firstNameHit: earlier.length > 0,
      deathDay: earlier.length ? earlier[0].day : null,
      deathCause: earlier.length ? earlier[0].cause : null,
      aliveCandidate: aliveLater || aliveAtEnd };
  });
  // r335 M18b GHOST-SAY (prereg Q5): the same identity-aware rule as ghostHits,
  // applied to ambient `💬 <Name> says:` lines. CONFIRMED only when a same-first-name
  // death predates the line AND no same-first-name death falls on/after the line day
  // AND no final-alive roster person shares the first name.
  const classifyGhost = (gl) => {
    const first = gl.companion;
    const earlier = deathRecords.filter(dr => dr && dr.name && String(dr.name).split(' ')[0] === first && (dr.day | 0) < (gl.day | 0));
    const aliveLater = deathRecords.some(dr => dr && dr.name && String(dr.name).split(' ')[0] === first && (dr.day | 0) >= (gl.day | 0));
    const aliveAtEnd = finalAliveFirst.has(first);
    return { day: gl.day, companion: first, line: gl.line,
      hit: earlier.length > 0 && !aliveLater && !aliveAtEnd,
      firstNameHit: earlier.length > 0,
      deathDay: earlier.length ? earlier[0].day : null,
      deathCause: earlier.length ? earlier[0].cause : null,
      aliveCandidate: aliveLater || aliveAtEnd };
  };
  const ghostSayHits = ghostSayLines.map(classifyGhost);
  // R76 FULL-RUN W3 MENTION LOG (read-only): scan the FULL capture (not the
  // announce-sliced transcript) for each wave-3 roster monster's display name
  // (plus id-derived forms, e.g. focus_group -> "focus group"), day-mapped via
  // dayBounds (last bound with idx <= line index; pre-first-daily lines take
  // the first bound's day). One count per line per monster, firstDay kept.
  let w3Mentions = [];
  try {
    const mons = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'monsters.json'), 'utf8'));
    const roster = mons.filter(m => m && m.wave === 3);
    const dayFor = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    w3Mentions = roster.map(m => {
      const forms = [];
      if (m.name) forms.push(String(m.name).toLowerCase());
      if (m.id) { forms.push(String(m.id).toLowerCase()); forms.push(String(m.id).toLowerCase().replace(/_/g, ' ')); }
      // R77 FIX (v1 bug, found via firstLine): v1 used substring matching,
      // so Static's reveal line ("it has to re-spool before it rushes")
      // counted as a Spool mention. Word-boundary matching only: a form
      // must appear as whole words. Common-noun lookalikes that ARE whole
      // words (e.g. "gavel" in a TV blurb) still count — firstLine exists
      // so the analyzer/reader can classify those by line-kind.
      const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Boundary = NOT a letter/digit/underscore/hyphen on either side:
      // plain \\b fails here because '-' is a non-word char, so \\bspool\\b
      // still matches "re-spool". This is the actual v1 bug.
      const res = forms.filter(f => f).map(f => new RegExp('(^|[^A-Za-z0-9_-])' + esc(f) + '([^A-Za-z0-9_-]|$)', 'i'));
      let firstDay = null, count = 0, firstLine = null;
      for (let i = 0; i < capture.length; i++) {
        const line = String(capture[i]);
        if (res.some(re => re.test(line))) { count++; const d = dayFor(i); if (firstDay == null || d < firstDay) firstDay = d; if (firstLine == null) firstLine = String(capture[i]).slice(0, 400); }
      }
      return { id: m.id, name: m.name || m.id, firstDay, count, firstLine };
    });
  } catch (e) { w3Mentions = [{ error: String(e && e.message) }]; }
  // R98 W5 MENTION LOG (read-only): same pattern as the r76 w3 log,
  // over the wave-5 roster, plus firstContext (2 lines either side of
  // the first hit) so the arrival path can be read, not guessed.
  let w5Mentions = [];
  try {
    const mons98 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'monsters.json'), 'utf8'));
    const roster98 = mons98.filter(m => m && m.wave === 5);
    const dayFor98 = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    const esc98 = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    w5Mentions = roster98.map(m => {
      const forms = [];
      if (m.name) forms.push(String(m.name).toLowerCase());
      if (m.id) { forms.push(String(m.id).toLowerCase()); forms.push(String(m.id).toLowerCase().replace(/_/g, ' ')); }
      const res = forms.filter(f => f).map(f => new RegExp('(^|[^A-Za-z0-9_-])' + esc98(f) + '([^A-Za-z0-9_-]|$)', 'i'));
      let firstDay = null, count = 0, firstLine = null, firstIdx = null;
      for (let i = 0; i < capture.length; i++) {
        const line = String(capture[i]);
        if (res.some(re => re.test(line))) { count++; const d = dayFor98(i); if (firstDay == null || d < firstDay) firstDay = d; if (firstLine == null) { firstLine = String(capture[i]).slice(0, 400); firstIdx = i; } }
      }
      // R101 KIND CLASSIFICATION (r98 metric-review gap 2): the raw
      // mention count mixes monster presence with lookalikes. Kinds are
      // grounded in r98's actual firstLines: SYSTEM 'SEASON FINALE
      // APPROACHES!' broadcast, Rerun's own move/buff lines ("tiger's
      // Rerun", "RERUN xN ... Overtime:"), feast-scavenger presence
      // ("circling the edge of the light", "Something moves out there"),
      // and the Finale-crew march beat ("broadcast tower", "its crew").
      // R105 MARKER-FIRST (r101 gap 1): markers outrank content, so a
      // war-table ABILITY line, any SYSTEM line, or a quoted proverb
      // can never read as monster presence again.
      const kindOf110 = (line) => {
        if (!line) return null;
        const t = String(line);
        if (/^\u25c8 ABILITY/.test(t)) return 'ability-text';
        if (/\ud83d\udcfa SYSTEM:/.test(t)) return 'broadcast';
        if (/^"[^"]{3,120}"\s*$/.test(t.trim())) return 'proverb';
        if (/SEASON FINALE APPROACHES/.test(t)) return 'broadcast';
        if (/RERUN \u00d7|tiger's Rerun|Overtime:/.test(t)) return 'buff-move';
        if (/circling the edge of the light|Something moves out there/.test(t)) return 'presence';
        if (/broadcast tower|its crew/.test(t)) return 'crew-beat';
        if (/\uD83D\uDCD6 Codex:/.test(t)) return 'codex';
        if (/winding up Rerun/.test(t)) return 'telegraph';
        if (/producers name it/i.test(t)) return 'producer-name';
        return 'other';
      };
      const firstLineKind = firstLine != null ? kindOf110(firstLine) : null;
      let firstContext = null;
      if (firstIdx != null) {
        firstContext = [];
        for (let j = Math.max(0, firstIdx - 2); j <= Math.min(capture.length - 1, firstIdx + 2); j++) firstContext.push(String(capture[j]).slice(0, 300));
      }
      return { id: m.id, name: m.name || m.id, firstDay, count, firstLine, firstLineKind, firstContext };
    });
  } catch (e) { w5Mentions = [{ error: String(e && e.message) }]; }
  // R92 LOSS-KIND (read-only): name the condition that fired a village loss.
  let loss = null;
  try {
    const vv = (Game.state || {}).village || {};
    const dayForLoss = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    const pats = [
      { kind: 'scattering', needle: "Haven couldn't hold" },
      { kind: 'extinction', needle: 'Nobody is left. Not scattered' },
      { kind: 'no-successor', needle: 'No one is left to pick up the Codex' },
    ];
    let hit = null;
    for (let i = 0; i < capture.length && !hit; i++) {
      const line = String(capture[i]);
      for (const p of pats) {
        if (line.indexOf(p.needle) >= 0) { hit = { kind: p.kind, line: line.slice(0, 300), capIdx: i, day: dayForLoss(i) }; break; }
      }
    }
    const cenL = censusOf(Game);
    loss = {
      endReason: Game.over ? (Game.villageLost ? 'village-lost' : 'over-other') : 'survived',
      scatteredFlag: !!vv.scattered, extinctFlag: !!vv.extinct,
      lineKind: hit ? hit.kind : null, line: hit ? hit.line : null, lineDay: hit ? hit.day : null,
      kind: vv.scattered ? 'scattering' : (vv.extinct ? 'extinction' : (hit ? hit.kind : (Game.over && Game.villageLost ? 'other' : 'na'))),
      kindSource: (vv.scattered || vv.extinct) ? 'flag' : (hit ? 'line' : 'na'),
      aliveAtEnd: (cenL && typeof cenL.alive === 'number') ? cenL.alive : null,
      pantryAtEnd: (cenL && typeof cenL.pantryKcal === 'number') ? cenL.pantryKcal : null,
    };
  } catch (e) { loss = { error: String(e && e.message) }; }
  // R124 FIRENARR (read-only, new): scan the FULL SAY capture for the
  // firenarr evening texts (de1271d6f, narration only). Kind order
  // matters: ESC contains 'fallen further still', E2 contains 'fallen
  // far', F contains 'keeps slipping', else E1. Day-mapped via dayBounds
  // like the R92 loss scan. No game state is read or written here.
  let firenarr = [];
  try {
    const dayForFn = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    for (let i = 0; i < capture.length; i++) {
      const line = String(capture[i]);
      let kind = null;
      if (/store has fallen further still/.test(line)) kind = 'ESC';
      else if (/store has fallen far from its recent high/.test(line)) kind = 'E2';
      else if (/store keeps slipping from its recent high/.test(line)) kind = 'F';
      else if (/store has fallen from its recent high/.test(line)) kind = 'E1';
      if (kind) firenarr.push({ day: dayForFn(i), kind, line: line.slice(0, 300), capIdx: i });
    }
  } catch (e) { firenarr = [{ error: String(e && e.message) }]; }
  // R128 HURTRETURN (read-only, new): scan the FULL SAY capture for the
  // hurt-return line (sim-hurthome-fix-a: "returns from the wilds hurt").
  // Day-mapped via dayBounds like the FIRENARR scan. No game state is
  // read or written here.
  let hurtreturn = [];
  try {
    const dayForHr = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    for (let i = 0; i < capture.length; i++) {
      const line = String(capture[i]);
      if (/returns from the wilds hurt/.test(line)) hurtreturn.push({ day: dayForHr(i), line: line.slice(0, 300), capIdx: i });
    }
  } catch (e) { hurtreturn = [{ error: String(e && e.message) }]; }

  // r233 LADDER SUMMARY (read-only): final ladder state from the live
  // API (authoritative end state) + a full-run capture scan for ladder
  // voicing — audit/shortfall lines naming the ladder, a capstone, or a
  // bundle. ladderSnap is the last daily sample; ladder.* is the end
  // state; the two agree unless the run ended mid-day.
  let ladder = null, ladderLines = [];
  try {
    const lad = (typeof Game.villageLadder === 'function') ? Game.villageLadder() : null;
    const pgL = (Game.progState ? Game.progState() : {});
    ladder = {
      stage: lad ? (lad.stage | 0) : null,
      stageName: lad ? (lad.stageName || null) : null,
      peak: lad ? (lad.peakStage | 0) : (ladderPeak != null ? ladderPeak : null),
      peakDay: ladderPeakDay,
      counted: lad ? (lad.counted | 0) : null,
      total: lad ? (lad.total | 0) : null,
      tracks: lad ? lad.tracks : null,
      countedTracks: lad ? lad.countedTracks : null,
      capped: lad ? lad.capped : null,
      nextThreshold: lad ? lad.nextThreshold : null,
      shortfall: lad ? lad.shortfall : null,
      bundleBonus: lad && lad.detail ? (lad.detail.bundleBonus | 0) : 0,
      bundleStages: lad && lad.detail ? (lad.detail.bundleStages || []) : [],
      capstone: pgL.ladderCapstone || null,
      capstoneDay: ladderCapstoneDay,
      dailyPeak: ladderPeak,
      lastDaily: ladderSnap,
    };
  } catch (e) { ladder = { error: String(e && e.message) }; }
  try {
    const dayForLad = (idx) => {
      let d = null;
      for (const b of dayBounds) { if (b.idx <= idx) d = b.day; else break; }
      return d != null ? d : ((dayBounds.length ? dayBounds[0].day : 0));
    };
    for (let i = 0; i < capture.length; i++) {
      const line = String(capture[i]);
      // 'Standing' is matched ONLY as a ladder stage name (Village /
      // Regional / National Standing): the bare word catches the
      // 'Standing Ovation' ability (smoke r233: 4/4 ladderLines were
      // the ability), which is not ladder voicing. Lowercase
      // 'standing' is the standing-peak tally and never matches.
      if (/ladder/i.test(line) || /capstone/i.test(line) || /feast bundle|bundle complete/i.test(line) || /(Village|Regional|National) Standing/.test(line))
        ladderLines.push({ day: dayForLad(i), line: line.slice(0, 300), capIdx: i });
    }
    if (ladderLines.length > 40) ladderLines = ladderLines.slice(0, 40);
  } catch (e) { ladderLines = [{ error: String(e && e.message) }]; }

  const rec = {
    seed, days, gameDays: dayOf(Game), deferDays, greedy, armory, w3Mentions, w5FaceEvents, w5Mentions,
    guardTrace, windowEndGuard, announceCapIdx, overtimeLines,
    plan: planOf(seed), competentPin: (process.env.COMPETENT_PIN === 'r127' ? 'r127' : 'live'), fullseat,
    endReason: Game.over ? (Game.villageLost ? 'village-lost' : 'over-other') : 'survived',
    won, announceDay, satDay, satSeatKind, satWaves, auditLine, auditNamed,
    satPenalty, maxTier: maxTierSeen, otMismatch,
    walkedPath, walkedBranch, walkedMoral, instrumentErrors, telemetry: tele,
    rg: rgSum, noticedCount, noticeLines, ledgerLine, bandCrossings,
    relayDoor, relayTrace,
    finalBeat, finalOptsCount, finalPickId, finalLabel, finalResolved,
    finalOutcomeLines, promptFrameCount: promptFrames.length, dispatchCount: dispatched.length,
    weekly, loss, vetIncrements, fightCensus: { fights: fightCensus, nonCommittedW4, censusErrors, fastW4, fastNonCommittedW4, engineOpensW4, engineOpensDistinctW4: engineOpenRefs.size, policyOnlyOpensW4 }, census: censusOf(Game), veterans, withdrawal,
    peakLivingVeterans: peakLivingVets, peakLivingVetDay, peakLivingVetKillers, releaseSnap, feastChain, duskCensus, surgeSpends, ghostLines, ghostHits, ghostSayLines, ghostSayHits, handoffCases, handoffWrapAttached,
    firenarr,
    hurtreturn,
    noTickDeferrals, trioCarry,
    warpathDeeds: warpathDeedsAtSit, // r259 WARPATH diagnostic (prereg §WARPATH)
    ladder, ladderLines,
    capstone: { enabled: CAPSTONE_ON, attempts: capstoneAttempts, delivery: capstoneDelivery, missedSit: capstoneMissedSit, deedGate: deedGateSnap, deedGateFirstOkDay, refusalVoicing: capstoneRefusalVoicing, firstRefusalCapIdx, readinessDaily: capstoneReadinessDaily, tributeFirst: TRIBUTE_FIRST_ON },
    buyout: { enabled: BUYOUT_ON, earlyEnabled: BUYOUT_EARLY_ON, attempts: buyoutAttempts, window: buyoutWindow, windowEarly: buyoutWindowEarly },
    surgeEndState: (function () { try { const s = (Game.state || {}).scholar || {}; const pg = s.prog || {}; const u = (s.feastBuff || {}).use || null; return { banked: !!pg.feastSurge, used: !!pg.feastSurgeUsed, useReceipt: u ? { day: u.day != null ? u.day : null, kind: u.kind || null, bonusHp: u.bonusHp | 0 } : null }; } catch (e) { return { error: String(e && e.message) }; } })(),
    grantLog, standingTrace, standingCfg, feastHoldLog, hostLog,
    waveTrace, wavesFacedKeys: (function () { try { return (Game.deedState ? Game.deedState() : {}).wavesFaced || {}; } catch (e) { return {}; } })(),
    crisisKeys: (function () { try { const pg = (typeof Game.progState === 'function') ? Game.progState() : null; return Object.keys((pg && pg.crises) || {}); } catch (e) { return []; } })(),
    inviteClass: announceDay != null ? 'announced' : (withdrawal ? 'withdrawal' : (Game.over && Game.villageLost ? 'village-lost' : 'silent')),
    deathRecords, deathWrapErrors,
    blockedArrivals: blockedArrivalsOf(),
    // r233 COMPANIONGUARD WATCH (prereg Q7, probe-side only, zero src/js):
    // read-only end-of-run sample of the shipped guard's village
    // counters (villager-agency.js: companionGuardSkips mirrors
    // medicDutyBlocked). Sampled at summary time, after the run ends —
    // a pure read, zero trajectory effect; a re-run of pass A with
    // this instrument must reproduce the pass-A trajectories exactly.
    companionGuard: (function () { try { const vv = ((Game.state || {}).village || {}); return { skips: vv.companionGuardSkips | 0, medicDutyBlocked: vv.medicDutyBlocked | 0 }; } catch (e) { return { error: String(e && e.message) }; } })(),
    // r249 PLAN-DEATH WATCH (prereg Q8, probe-side only, zero src/js):
    // read-only end-of-run sample of the win-plan cleanup counters
    // (win-plan.js: winPlanStats on the village record; deathCleanups
    // bumps when a holder's death cleans a plan, removalCleanups when
    // a leaver's plan dies). Pure read of an existing object — never
    // calls stateOf, so it cannot ignite the plan store in a sleeping
    // village. Same shape as the r233 companionGuard instrument.
    planDeath: (function () { try { const st = ((((Game.state || {}).village || {}).winPlanStats) || {}); return { deathCleanups: st.deathCleanups | 0, removalCleanups: st.removalCleanups | 0 }; } catch (e) { return { error: String(e && e.message) }; } })(),
  };
  if (process.env.DET !== '1' && process.env.FID !== '1') {
    try { fs.mkdirSync(EVID, { recursive: true }); } catch (e) {}
    writeFileRetry(path.join(EVID, `endgame-r335-${seed}.json`), JSON.stringify(rec, null, 1));
    // r49: slice from the ANNOUNCE day (r47 metric-review item 5) — the
    // deferral itself must be readable, not just counted. Fall back to
    // the TABLE IS SET / AUDIT lines if the announce capture is missing.
    // r233 §REFUSAL-WINDOW: start at the earliest refused-despite-ready
    // attempt's day when it precedes announce, so the refusal days'
    // SAY lines enter the transcript (r194: 89704's d87-d89 refusals
    // fell outside the d90->d90 window).
    const annIdx = capture.findIndex(s => s.indexOf('◈ THE TABLE IS SET') === 0);
    const auditIdx2 = capture.findIndex(s => s.indexOf('◈ THE AUDIT') === 0);
    const annStart = announceCapIdx != null ? announceCapIdx
      : Math.max(0, annIdx >= 0 ? annIdx : (auditIdx2 >= 0 ? auditIdx2 : 0));
    const start = (firstRefusalCapIdx != null && firstRefusalCapIdx < annStart) ? firstRefusalCapIdx : annStart;
    writeFileRetry(path.join(EVID, `endgame-r335-${seed}-transcript.txt`),
      `# journey-endgame r335 — seed ${seed}, competentPin ${rec.competentPin}, announced d${announceDay}, sat day ${satDay} (${satSeatKind} seat), ` +
      `walked ${walkedPath || '—'}/${walkedBranch || '?'}, won=${won}, relay=${rgSum ? JSON.stringify({ lean: atSit && atSit.lean, band: atSit && atSit.band, verbs: rgSum.verbs, communes: rgSum.communes }) : 'off'}\n` +
      (withdrawal ? `# withdrawal d${withdrawal.day}: ${withdrawal.line}\n` : '') +
      (ladder ? `# ladder peak=${ladder.peak} stage=${ladder.stage} counted=${ladder.counted} capstone=${ladder.capstone || 'none'} bundles=${(ladder.bundleStages || []).join(',') || 'none'}\n` : '') +
      (capstoneDelivery ? `# capstone delivered d${capstoneDelivery.day}: ${capstoneDelivery.kind}${capstoneDelivery.names ? ' (' + capstoneDelivery.names.join(' + ') + ')' : ''}\n` : (capstoneMissedSit ? `# capstone MISSED SIT d${capstoneMissedSit.satDay}: deed half complete, ready kinds: ${(capstoneMissedSit.readyKinds || []).join(',') || 'none'}\n` : '')) +
      (capstoneRefusalVoicing.length ? `# first capstone refusal d${capstoneRefusalVoicing[0].day}: ${capstoneRefusalVoicing[0].reason} (window starts at the refusal day; in-sim voicing lines during the attempt: ${capstoneRefusalVoicing[0].lines.length})\n` : '') +
      `# window: ${start === annStart ? 'the announce' : 'the first refusal day'} through the run's end (${capture.length - start} SAY lines)\n\n` +
      capture.slice(start).join('\n') + '\n');
  }
  return rec;
}

(async () => {
  if (MODE === 'det') {
    const a = await runSeed(SEEDS[0], DAYS, true, false);
    const b = await runSeed(SEEDS[0], DAYS);
    const sa = JSON.stringify(a), sb = JSON.stringify(b);
    console.log('DET ' + (sa === sb ? 'GREEN byte-identical' : 'RED differs'));
    if (sa !== sb) { console.log('a bytes', sa.length, 'b bytes', sb.length); process.exit(1); }
    return;
  }
  if (MODE === 'fid') {
    // FULLSEAT/RELAYGREY unset in this process: wrapped base must equal
    // the pure capable+deedhunt base (layers delegate byte-identically).
    const a = await runSeed(SEEDS[0], DAYS);
    const sa = JSON.stringify(a);
    console.log('FID wrapped=' + sa.length);
    const b = await (async () => {
      const { Game } = await loadGame({ seed: SEEDS[0], mode: 'endgame-r40', fullTelemetry: true });
      await setupGame(Game);
      const ctx = {};
      await quietLog(async () => { await runDays(Game, capableDeedHunt(), { days: DAYS, manifest: undefined, sampleEvery: 1 }); });
      return { gameDays: dayOf(Game), won: !!Game.won, alive: aliveOf(Game), pantry: pantryOf(Game) };
    })();
    const saMini = { gameDays: a.gameDays, won: a.won, alive: a.census.alive, pantry: a.census.pantryKcal };
    const ok = JSON.stringify(saMini) === JSON.stringify(b);
    console.log('FID ' + (ok ? 'GREEN byte-identical (mini)' : 'RED differs'));
    console.log('wrapped', JSON.stringify(saMini));
    console.log('pure   ', JSON.stringify(b));
    if (!ok) process.exit(1);
    return;
  }
  if (MODE === 'smoke') {
    const r = await runSeed(SEEDS[0], DAYS);
    console.log(`SMOKE seed=${r.seed} plan=${r.plan} announceDay=${r.announceDay} satDay=${r.satDay} seat=${r.satSeatKind} path=${r.walkedPath}/${r.walkedBranch} won=${r.won} end=${r.endReason} alive=${r.census.alive}`);
    console.log('LADDER', JSON.stringify(r.ladder ? { stage: r.ladder.stage, peak: r.ladder.peak, counted: r.ladder.counted, total: r.ladder.total, capstone: r.ladder.capstone, bundles: r.ladder.bundleStages, lines: (r.ladderLines || []).length } : null));
    console.log('CAPSTONE', JSON.stringify(r.capstone ? { enabled: r.capstone.enabled, attempts: (r.capstone.attempts || []).length, delivery: r.capstone.delivery, missedSit: r.capstone.missedSit, deedGate: r.capstone.deedGate, deedGateFirstOkDay: r.capstone.deedGateFirstOkDay, buyout: r.buyout ? { enabled: r.buyout.enabled, earlyEnabled: r.buyout.earlyEnabled, attempts: r.buyout.attempts || [], window: r.buyout.window || [], windowEarly: r.buyout.windowEarly || [] } : null } : null));
    console.log('FINAL', JSON.stringify({ finalBeat: r.finalBeat, finalOptsCount: r.finalOptsCount, finalPickId: r.finalPickId, finalLabel: r.finalLabel, finalResolved: r.finalResolved, outcomeLines: r.finalOutcomeLines.length, promptFrames: r.promptFrameCount, dispatches: r.dispatchCount }));
    console.log('CENSUS', JSON.stringify({ fights: (r.fightCensus && r.fightCensus.fights) || [], nonCommittedW4: r.fightCensus ? r.fightCensus.nonCommittedW4 : null, censusErrors: r.fightCensus ? r.fightCensus.censusErrors : null, engineOpens: r.fightCensus ? r.fightCensus.engineOpensW4 : null, engineOpensDistinct: r.fightCensus ? r.fightCensus.engineOpensDistinctW4 : null, policyOnlyOpens: r.fightCensus ? r.fightCensus.policyOnlyOpensW4 : null, withdrawal: r.withdrawal || null }));
    console.log('RG', JSON.stringify(r.rg ? { firstAvailableDay: r.rg.firstAvailableDay, claimDay: r.rg.claimDay, claimTried: r.rg.claimTried, claimWaiting: r.rg.claimWaiting, verbs: r.rg.verbs, communes: r.rg.communes, doorRelay: r.rg.doorRelay, cockpitPicks: r.rg.cockpitPicks, finalPick: r.rg.finalPick, atSit: r.rg.atSit, traceTail: r.rg.leanTraceTail } : null));
    return;
  }
  const out = [];
  for (const s of SEEDS) {
    const r = await runSeed(s, DAYS);
    const rd = r.relayDoor || {};
    const fs44 = r.fullseat || {};
    out.push({ seed: r.seed, plan: r.plan, competentPin: r.competentPin, announceDay: r.announceDay, satDay: r.satDay, deferDays: r.deferDays, greedyWaits: r.greedy && r.greedy.waits, greedyMaxTier: r.greedy && r.greedy.maxTier, maxTier: r.maxTier, satPenalty: r.satPenalty, overtimeLines: r.overtimeLines, armoryDonations: r.armory && r.armory.donations, armoryUnits: r.armory && r.armory.unitsAtEnd, windowEndGuard: r.windowEndGuard, livingVeterans: r.veterans && r.veterans.livingVeteranCount, peakLivingVeterans: r.peakLivingVeterans, peakLivingVetDay: r.peakLivingVetDay, releaseSnap: r.releaseSnap, feastChain: r.feastChain, inviteClass: r.inviteClass, unlockedWave: r.veterans && r.veterans.unlockedWave, seat: r.satSeatKind, path: r.walkedPath, branch: r.walkedBranch, moral: r.walkedMoral, won: r.won, end: r.endReason, alive: r.census.alive, ladderPeak: r.ladder && r.ladder.peak, ladderStage: r.ladder && r.ladder.stage, ladderCounted: r.ladder && r.ladder.counted, ladderCapstone: r.ladder && r.ladder.capstone, ladderBundles: r.ladder && r.ladder.bundleStages, ladderLines: (r.ladderLines || []).length, capstoneEnabled: r.capstone && r.capstone.enabled, capstoneAttempts: (r.capstone && r.capstone.attempts) || [], capstoneDelivery: r.capstone && r.capstone.delivery, capstoneMissedSit: r.capstone && r.capstone.missedSit, deedGate: r.capstone && r.capstone.deedGate, deedGateFirstOkDay: r.capstone && r.capstone.deedGateFirstOkDay, buyoutEnabled: r.buyout && r.buyout.enabled, buyoutEarlyEnabled: r.buyout && r.buyout.earlyEnabled, buyoutAttempts: (r.buyout && r.buyout.attempts) || [], buyoutWindow: (r.buyout && r.buyout.window) || [], buyoutWindowEarly: (r.buyout && r.buyout.windowEarly) || [], atSit: r.rg && r.rg.atSit, verbs: r.rg && r.rg.verbs, communes: r.rg && r.rg.communes, doorRelay: r.rg && r.rg.doorRelay, finalPickId: r.finalPickId, finalResolved: r.finalResolved, withdrawal: r.withdrawal || null, census: { n: ((r.fightCensus && r.fightCensus.fights) || []).length, outcomes: ((r.fightCensus && r.fightCensus.fights) || []).map(f => f.outcome), sources: ((r.fightCensus && r.fightCensus.fights) || []).map(f => f.source), escapeKinds: ((r.fightCensus && r.fightCensus.fights) || []).map(f => f.escapeKind), nonCommittedW4: r.fightCensus ? r.fightCensus.nonCommittedW4 : null, engineOpens: r.fightCensus ? r.fightCensus.engineOpensW4 : null, engineOpensDistinct: r.fightCensus ? r.fightCensus.engineOpensDistinctW4 : null, policyOnlyOpens: r.fightCensus ? r.fightCensus.policyOnlyOpensW4 : null, fastW4: ((r.fightCensus && r.fightCensus.fastW4) || []).map(f => f.monsters.join('+') + (f.committed ? '' : '(noncom)')), fastNonCom: r.fightCensus ? r.fightCensus.fastNonCommittedW4 : null }, noticed: r.noticedCount, bandCrossings: r.bandCrossings, fullseatMax: fs44.max, firstFullSeatDay: fs44.firstFullSeatDay, bestSeat: fs44.bestSeat, indispEver: fs44.indispEver, door: { held: rd.heldAtSit, lean: rd.leanAtSit, band: rd.bandAtSit, bond: rd.bondAtSit, capClaimed: rd.capClaimed, capCommunes: rd.capCommunes, capReroutes: rd.capReroutes, walked: rd.doorWalked } });
    console.log(JSON.stringify(out[out.length - 1]));
  }
})().catch(e => { console.error('FATAL', e && e.stack || e); process.exit(1); });
