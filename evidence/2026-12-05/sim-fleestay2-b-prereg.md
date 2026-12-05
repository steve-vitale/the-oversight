# sim-fleestay2-b — prereg (FLEESTAY re-judge pricing CONVERSION directly, blank #1)

Run `fleshout-loop-b-20261205T0930Z`, Loop B, axis winnability-chain,
arm 1 (sim-fleestay2-b). Base = master `9a4cb00ab` (sim-fleestay-b
evidence merged); branch `sim-fleestay2-b` (pre-created at that commit,
verified — `git checkout -b` reported it exists) in worktree
`~/workspace/worktrees/sim-fleestay-b`, clean at start, heartbeat OK.
Canon read first (`docs/CANON.md`), then `docs/MEASUREMENT.md`
§§9–12, 14–15, `sim-fleestay-b-prereg.md` + `sim-fleestay-b.md` (full),
`sim-leadshield2-b.md` summary. **No canon doc covers the flee
stay-decision** (`docs/PARTY.md`/`docs/MONSTER-WAVES.md` nearest);
this arm invents no canon and changes no game code expected — the
lever is already built. This arm flips NO default regardless of
verdict.

## 1. Problem, priced — and what this is NOT

FLEESTAY (env-gated OFF; expedition wave≥4, party≥2, tier>1,
clearly-winnable real margin rtk≤6, party ×1.5, leader ×1.25, voiced
once) PILOT-GO then pooled-40 **NO-GO on the winnableFixed term only**
(11→9 vs bar ≤−4; kills 12→18, lead 4→5, vp +0.07/100d, villages
27→27, ally +5 exact, fires 59 in 16 rows, scope-clean). That NO-GO
stands and is **not re-scored here** (§14). Its metric review named
the defect in the bar, not the lever: winnable-flee count is not
conserved under a stay lever — converting eligible flees keeps
parties/villages alive to generate new winnable flees (117115:
winnable 0→2 while gaining a kill and surviving). The pooled −2 mixes
conversion (−) with generation (+). This is a **new prereg on a fresh
band** pricing conversion directly, as that metric review proposed
for the next run: eligible-row outcome shift.

Eligible-row outcomes on the judged fleestay corpus (read from its
committed per-seed `allFights`, expedition wave-4+,
`fleeStay.eligibleRow`): pooled before **vKill 3/12 (25%), vFlee 9**;
after **vKill 9/16 (56%), vFlee 7** (share Δ +31pp, eligible kills
+6). Confirm-only: before 2/7 (29%) → after 6/11 (55%), Δ +26pp.
Pilot-only: 1/5 (20%) → 3/5 (60%). Conversion replicates across both
stages; the winnable count did not. Bars below are sized from these
rates, discounted (share bar +20pp pooled ≈ ⅔ of observed; eligible
kill count bar +3 = half of observed +6).

## 2. Lever (unchanged, exactly as built)

`FLEESTAY=1` vs `FLEESTAY=0` explicit; OFF default; scope/margin/voice
verbatim from sim-fleestay-b prereg §2. No `src/js` change in this arm
unless a defect is found and justified with proof (none expected).
Counters record-only both legs (`rec.fleeStay`: checks, shapeChecks,
hopelessShapeChecks, eligibleChecks, fires, eligibleRow,
firstEligible). Instruments clone-adapted, old ones unbroken:
`scripts/fleestay2-field-driver-b.js` (arm label `fleestay2-b`, file
prefix `fleestay2-b-`, same refusals), `scripts/analyze-fleestay2-b.js`
(conversion primary + inherited guardrails/wall), 
`scripts/build-fleestay2-b-panels.js`, proof
`scripts/test-fleestay2-b.js`.

## 3. Design + sizing

- **Pilot: 24 paired seeds, 119001–119024. Confirm: fresh 16 paired
  seeds, 119101–119116, only on pilot GO** (§9 kill rule). Judged on
  **pooled pilot+confirm (40 paired)** — frozen here, fleestay/leadshield2
  precedent; confirm-only reported beside, never judged instead.
  Justification for pooled over confirm-only: eligible rows are the
  scarce unit (~0.3/seed before-leg pooled fleestay: 12/40); confirm
  alone (16) expects ~5 before-leg eligible rows, too thin to price a
  share; pooled expects ~12, matching the corpus the bars were sized
  from.
- **Freshness check (recorded before running):** coordinator-suggested
  118001–118024 + 118101–118116 **fails** — `evidence/2026-12-05/
  journey-endgame-r311-prereg.md` names 118201–118208 and states
  neighbour **118101–118108 is r306** (named = used). Searched every
  `evidence/**/*prereg*.md` for `\b118\d{3}\b` (only r311 hits above),
  `\b119\d{3}\b` (zero hits), `\b120\d{3}\b` (zero); all
  `evidence/**/*.md` for `\b119\d{3}\b` (zero); goal `hidden_files/*.md`
  for `\b119\d{3}\b` (zero). 116xxx/117xxx reserved/used, untouched.
  Naming 119001–119024 and 119101–119116 here reserves both, including
  if the confirm never runs.
- Legs paired, identical seeds, competent policy verbatim
  (single-policy disclosed), **150d death-aware horizon** (§10
  reachability; dead villages stop).
- Before leg: `GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0 FLEESTAY=0`
  explicit. After leg: same pair, `LEADSHIELD=0 FLEESTAY=1` explicit.
- Substrate pins BOTH legs, identical to fleestay prereg §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1`,
  plus `COURT_ANSWER=1 COUNTER_ANSWER=1` pinned explicit both legs
  (inert if absent on this base; corpus self-describing).
- Driver refusals inherited verbatim: REALARMOR unset, FLEEGUARD,
  HYPOFLOOR, PINQUAD, ALLYSLOT3, DMGPIN, FLEEREPAIR3, DOORFLEE2,
  FIELDCAPDMG/RAGEFREE/FREESTRIKE, CHAMPRESTRAINT off/unset.
- Encounter-gear staging for proofs (Steve 2026-11-13): geared party
  fixture (tier>1 in party, party ≥2), never fresh un-geared solo.

## 4. Primary definition (precise, from existing counters)

An **eligible row** = an `allFights` row with `wave ≥ 4`,
`origin === 'expedition'`, and `fleeStay.eligibleRow === true`
(≥1 eligible check: hopeless P4 race + clearly-winnable real-margin
test passed; counted identically both legs, lever off or on).
**Conversion** per leg = (eligible rows with `outcome === 'vKill'`)
/ (eligible rows); eligible vFlee/vDie/other counts reported beside.
Primary quantities: conversion share Δ (after − before, percentage
points) and eligible vKill count Δ. WinnableFixed is reported for
continuity only — it is **not** a bar in this arm (that was the
non-conserved metric; re-using it would re-litigate the old verdict).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot gate, 119001–119024 both legs, judged before confirm spend.
Δ = FLEESTAY − pair-only:

- **INSUFFICIENT-DATA (pilot):** before-leg eligibleRows < 4 ⇒ pool
  never staged; verdict INSUFFICIENT-DATA, no confirm, denominators
  are the priced result. (Fleestay pilot staged 5; bar 4 is one row
  of slack, not a lowered effect bar.)
- **P-FIRES:** expedition wave-4+ stay fires ≥ 3.
- **P-GATE:** fires = 0 outside scope in BOTH legs (wave<4 and
  non-expedition wave-4+), before-leg fires = 0 everywhere.
- **P-PRIMARY:** conversion share Δ ≥ +15pp AND eligible vKill
  count Δ ≥ +1 AND total kills Δ ≥ 0.
- **P-LEAD:** lead deaths Δ ≤ +1.
- **P-DEATHS:** vp deaths/100d Δ ≤ +2.0 (never all-deaths).
- **P-VILLAGES:** villages lost Δ ≤ +3.

Pilot fail → stop, evidence as killed-at-pilot / insufficient-data,
no confirm. Pilot pass → confirm band both legs, judged pooled (40):

- **PRIMARY (pooled):** conversion share Δ ≥ **+20pp** AND eligible
  vKill count Δ ≥ **+3** AND expedition wave-4+ fires ≥ 5.
- **INSUFFICIENT (pooled):** before-leg eligibleRows < 8 pooled ⇒
  INSUFFICIENT-DATA, never GO. (Fleestay pooled staged 12.)
- **G-KILLS:** total kills Δ ≥ +2 pooled (conversion must reach the
  village ledger, not just eligible rows — leadshield2 trade refused).
- **G-SPREAD:** kill-seed count Δ ≥ +1 pooled AND after-leg eligible
  vKill rows span ≥ 3 distinct seeds (not one village's luck).
- **G-LEAD:** lead deaths Δ ≤ +1 pooled.
- **G-DEATHS:** vp deaths/100d Δ ≤ +2.0 pooled.
- **G-VILLAGES:** villages lost Δ ≤ +4 pooled.
- **G-ALLY:** ally downs Δ ≤ +5 pooled.
- **G-GATE:** scope fires = 0 both legs pooled; before fires = 0.
- **W0:** national/wins after ≥ before; wave-5 reach Δ ≥ −5; median
  survival Δ ≥ −10d. Table not observed in this corpus shape —
  reported not-observed, never imputed.
- **Validity:** exact seed sets, env labels exact (`fleestayEnv` 0/1,
  pair envs 1/1, leadshieldEnv 0, court/counter env 1/1), arm label
  `fleestay2-b` exact, 0 instrument errors, `allFights` on every file,
  expedition wave-4+ fires from `allFights` = `w4dmgFights` sum,
  after-leg eligibleChecks ≥ fires in scope, eligibleRows =
  eligible vKill+vFlee+vDie+other in each leg. Validity failure =
  INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO here means FLEESTAY becomes a
**flip candidate** — evidence for coordinator/Steve to decide a
default flip (with the ally/lead price stated); this arm flips no
default either way. NO-GO leaves FLEESTAY env-gated OFF and the
conversion hypothesis priced as failed on a fresh band; a second
re-judge would need a new mechanism, not a third metric. Kill
taxonomy (§14a) classified in evidence either way.

Scale wall every stage: national / table (not observed) / wins,
wave-4 and wave-5 unlocks, median survival, villages lost, max
standing.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-fleestay2-b.js`: conversion definition on staged
fixtures (eligible-row classification incl. wave<4 / non-expedition /
non-eligible exclusions, share/count arithmetic, each pilot/pooled
bar pass/fail in isolation, insufficient clauses, gate bar) via
analyzer `--selftest` + unit fixtures; **FLEESTAY off byte-identical
spot check** and scope audit by re-running the landed staged proof
shape (encounter-gear geared party: fires/voiced once/counters;
un-geared, wave-3, non-expedition, solo inert; OFF/unset/off-after-on
byte-identical) — inherited `test-fleestay-b.js` run unmodified
beside the new proof, counts reported separately. Balanced panel
(§15) clone builder on judged seeds (pilot 24 if killed at pilot,
pooled 40 if confirm runs), compare `.md` attached — panel is
instrument, frozen bars are judge. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected as in
every pair band, reported as-is, baseline never re-seeded.
Sense-test: read stay voice lines + eligible-row fight logs for
meaning (villagers act like people?), not just counts.

Convergence entering: converging (conversion observed on the judged
band; this arm prices it on fresh seeds under its own frozen bars).
