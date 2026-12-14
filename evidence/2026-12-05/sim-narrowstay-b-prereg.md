# sim-narrowstay-b — prereg (narrower stay: leader-margin gate, blank #1)

Run `fleshout-loop-b-20261205T1130Z`, Loop B, axis winnability-chain,
arm 2 (sim-narrowstay-b). Base master `bfa11db08` (sim-corpsegear-b
merged GO, CORPSEGEAR default OFF — unset in both legs here, not
flipped). Branch `sim-narrowstay-b` in worktree
`~/workspace/worktrees/sim-fleestay-b`, clean at start, heartbeat OK.
Canon read first (`docs/CANON.md`), then `sim-fleestay2-b.md` +
`sim-fleestay2-b-prereg.md` + `sim-fleestay-b.md` (full),
`docs/MEASUREMENT.md` §§9–12, 14–15, corpsegear prereg/evidence for
current defaults. **No canon doc covers the flee stay-decision**
(`docs/PARTY.md`/`docs/MONSTER-WAVES.md` nearest); this arm invents
no canon. This arm flips NO default regardless of verdict.

## 1. Blank + Step-0 corpus characterization (before prereg)

FLEESTAY broad (expedition wave≥4, party≥2 live, tier>1 weapon in
party, rtk≤6, party margin ×1.5, leader margin ×1.25, voiced once)
converted eligible rows 51%→86% vKill (+34.8pp, eligible kills
19→31, total kills 40→48, 24 seeds, fleestay2) but PILOT-NO-GO:
lead deaths 4→6 (bar ≤+1), villages lost 8→12 (bar ≤+3). Old
fleestay pooled NO-GO and fleestay2 PILOT-NO-GO stand, not re-scored.
Named next mechanism: narrower stay under fresh prereg, or close.

Step 0 (this worker, from landed fleestay2 per-seed `allFights`,
eligible = expedition wave-4+ `fleeStay.eligibleRow`, firstEligible
inputs; village state from `daily` roster at/before fight day):

- After leg 36 eligible: vKill 31 / vFlee 2 / vDie 3. Before 37:
  19/17/1. Party size is 3 in every eligible row both legs — party
  size cannot narrow anything. Lead tier does not separate: after
  vDie lead tiers {3,1,3}, vKill tiers {1:18, 2:3, 3:8, 4:2} —
  "leader not tier-1" would exclude 18/31 kills and keep 2/3 deaths;
  refuted. Party ratio (rtdParty/rtk) medians: vKill 8.92, vDie
  4.02, but ≥4 keeps 26 kills + 2 deaths, ≥3 keeps 29 + 3 — weak.
  rtk medians vKill 2.63, vDie 1.99 — deaths are not long fights;
  an rtk cap is refuted (rtk≤3 keeps 2/3 deaths, drops 14 kills).
- **Leader margin separates.** After vDie leaderMargin (first
  eligible check) = 1.51 (119004 audit, leadHp 25), 2.69 (119006
  influencer, hp 57), 1.79 (119018 strike, hp 23); median 1.79 vs
  vKill median 4.68. Gate leaderMargin ≥2.0 (vs current >1.25)
  would have excluded 2/3 fatal rows at first check while keeping
  27/31 kill rows (87%) and both flee rows; excluded set = 2 vDie +
  4 vKill. ≥2.5 keeps 22 kills + 1 death; ≥3 keeps 19 kills + 0
  deaths (retention 61% — too much conversion paid away). Lead-HP
  floor >40 separates the same two deaths and keeps 28/31 kills,
  but it is an absolute wound line, not a fight margin: it cannot
  tell a 45-HP leader facing a weak hitter from one facing a strong
  hitter, and the margin already prices exactly that (leader HP vs
  projected leader damage over rtk). One gate only, chosen:
  **leader margin ≥2.0**.
- Village state: roster at fight day median 8 (vKill) vs 6 (vDie,
  n=3: rosters 6/6/7); all four village flips (119006/119011/
  119018/119023 survived→lost, none saved) — only 119006's flip
  contains an eligible vDie the gate would NOT have stopped
  (margin 2.69); 119011/119023 flips contain only eligible kills
  (standing 199→450 / 199→555, village lost anyway — trajectory
  knock-on, not a fatal stay); 119018's vDie (d127, margin 1.79)
  is gate-excluded but the village was already churning (7 eligible
  rows, 6 kills). Honest limit stated up front: the margin gate
  targets the fatal-stay tail and lead deaths; village-loss flips
  are only partly stay-caused, so the villages guardrail below may
  still breach on churn. That is priced, not explained away.
- Wave: all 3 vDie are wave-4; vKill 20 wave-4 / 11 wave-5. A
  wave-5-only stay would keep 11/31 kills — refuted as the gate.

## 2. Build (frozen shape)

`FLEESTAY=narrow` in the same morale site in `src/js/fieldFights.js`
as FLEESTAY: stay fires only when the broad eligible test passes
AND leader margin ≥2.0 (`vHp >= leaderRate * rtk * 2.0`; margin
Infinity when leaderRate=0 passes). `FLEESTAY=1` broad behavior
unchanged. Default OFF: unset/`0`/any other value = off, env read
only, no RNG, off leg byte-identical (proof-pinned, incl.
off-after-narrow). Counters record-only both legs, denominator
definition UNCHANGED so conversion cannot be gamed by shrinking
the pool: `eligibleChecks`/`eligibleRow` still count the broad
test; new `narrowChecks` counts eligible checks also passing
margin ≥2.0, `narrow` records mode. `fires` counts actual
suppressions (narrow mode: fires ≤ narrowChecks ≤ eligibleChecks).
Voice line retained verbatim ("…No. We are winning this. We
stay.") — the people and the sentence are unchanged; only who
gets to say it narrows. [needs-eyes] on build commit (player-visible
behavior when enabled; default off).

Instruments clone-adapted from fleestay2, old ones unbroken:
`scripts/narrowstay-field-driver-b.js` (arm `narrowstay-b`, prefix
`narrowstay-b-`), `scripts/analyze-narrowstay-b.js` (+`--selftest`),
`scripts/build-narrowstay-b-panels.js`, proof
`scripts/test-narrowstay-b.js`. Driver refusals: substrate pins
both legs (below); SITVERB/COURT_ANSWER unset both legs (default
ON — corpsegear precedent; fleestay2's `=1` pins are stale);
COUNTER_ANSWER unset (default state, recorded); CORPSEGEAR unset
both legs; LEADSHIELD=0 explicit; before `FLEESTAY=0`, after
`FLEESTAY=narrow` exact; REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/
ALLYSLOT3/DMGPIN/FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/
FREESTRIKE/CHAMPRESTRAINT off/unset as fleestay2.

## 3. Design + sizing

- **Pilot: 24 paired seeds 122101–122124. Confirm: fresh 16 paired
  122201–122216, only on pilot GO. Judged pooled pilot+confirm
  (40 paired)** — frozen here; confirm-only reported beside, never
  judged instead. Pilot 24 (not 16): fleestay2 staged 37 eligible
  rows/24 at 150d with wins 0/24; current substrate wins ~15/16 at
  ~d90 (corpsegear), so exposure is win-truncated and the eligible
  pool per seed will be smaller — 24 is the contact-rate sizing,
  and the insufficient clause below prices a pool that never stages.
- **Freshness:** 1221xx/1222xx grepped 2026-12-05 by this worker:
  0 hits for `\b122[12][0-9][0-9]\b` over all
  `evidence/*/*prereg*.md` in the main tree, goal `hidden_files/*.md`
  (tracker + sim-findings), and no `perseed-*122*` dirs. The
  fleestay2 confirm band 119101–119116 is reserved-named in its
  prereg; named = used (seed-band-freshness skill), NOT claimed
  here despite being unrun. Naming 122101–122124 + 122201–122216
  here reserves both, including if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10): corpsegear games
  ended ~d90–103 by win/loss under SITVERB+COURT_ANSWER default ON;
  150d would mostly simulate post-win nothing, 120d keeps a tail
  past the win point for villages that neither win nor die early.
  Win-truncation stated: eligible-row exposure ends when a village
  wins (~d90), so conversion is priced on the pre-win expedition
  window only — that is the window the lever can affect in the
  current game, and both legs share it.
- Before: `GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0 FLEESTAY=0`.
  After: same, `FLEESTAY=narrow`. Substrate both legs:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1`. SITVERB/COURT_ANSWER/GEARVOICE
  default ON unset; CORPSEGEAR unset (OFF).
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixture (tier>1 in party, party ≥2, hatchet+hide lead),
  never fresh un-geared solo; narrow fixture must stage a
  broad-eligible fight with leader margin in [1.25, 2.0) (broad
  fires, narrow does not) and one ≥2.0 (both fire), or state why
  the band could not be staged and pin the gate arithmetic instead.

## 4. Primary definition

Eligible row, conversion share, eligible kills: exactly fleestay2
§4 (broad denominator, both legs). Retention bar sized honestly:
broad fleestay2 conversion Δ was +34.8pp; Step-0 audit says the
narrow gate keeps 87% of kill rows at first check, so retaining
≥+15pp pilot / ≥+15pp pooled (≈43% of broad Δ, allowing for
win-truncated pool + substrate shift) with eligible kills Δ≥+1
pilot / ≥+3 pooled is the frozen retention claim. WinnableFixed
continuity only, not a bar.

**Pricing: ABSOLUTE, stated explicitly** (fleestay2 metric review
§2): lead deaths and villages lost are priced as absolute deltas
over the band at the same bars broad FLEESTAY failed — a village
lost is a village lost, not discounted per conversion. Per-
conversion prices (lead/villages per eligible kill gained) are
reported descriptively only and cannot rescue a breach.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 122101–122124, judged before confirm spend. Δ = narrow − off:

- **INSUFFICIENT-DATA (pilot):** before-leg eligibleRows < 8 ⇒
  pool never staged at win-truncated contact; verdict
  INSUFFICIENT-DATA, no confirm, denominators are the priced
  result. (Fleestay2 staged 37/24 pre-win-truncation; 8 is the
  floor for a share to mean anything, not a lowered effect bar.)
- **P-FIRES:** expedition wave-4+ narrow fires ≥3, fire rows ≥2
  seeds; narrowChecks ≥ fires; fires ≤ eligibleChecks.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); before-leg fires = 0 everywhere.
- **P-PRIMARY:** conversion share Δ ≥ +15pp AND eligible vKill
  Δ ≥ +1 AND total kills Δ ≥ 0.
- **P-LEAD:** lead deaths Δ ≤ +1.
- **P-DEATHS:** vp (villager+person, NOT all-deaths) deaths/100d
  Δ ≤ +2.0.
- **P-VILLAGES:** villages lost Δ ≤ +3.
- **P-ALLY:** ally downs Δ ≤ +5.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (40):

- **INSUFFICIENT (pooled):** before eligibleRows < 12 ⇒
  INSUFFICIENT-DATA, never GO.
- **PRIMARY:** share Δ ≥ +15pp AND eligible vKill Δ ≥ +3 AND
  expW4 fires ≥ 5.
- **G-KILLS:** total kills Δ ≥ +2.
- **G-SPREAD:** seeds with positive total-kill Δ ≥ 2 (kill-spread,
  not one village's luck) AND after eligible vKill spans ≥3 seeds.
- **G-LEAD:** lead deaths Δ ≤ +1 pooled.
- **G-DEATHS:** vp deaths/100d Δ ≤ +2.0 pooled.
- **G-VILLAGES:** villages lost Δ ≤ +3 pooled (tightened from
  fleestay2's +4: narrow exists to cut this price).
- **G-ALLY:** ally downs Δ ≤ +5 pooled.
- **G-GATE:** as P-GATE pooled.
- **G-PANEL:** balanced-panel communityLost Δ ≤ +0.125 pooled
  (corpsegear precedent; panel is instrument, this bar is frozen).
- **W0:** national after ≥ before; wins Δ ≥ −1 (corpsegear-priced
  trajectory churn on a win-saturated substrate); wave-5 Δ ≥ −5;
  median survival Δ ≥ −10d. Table reported as observed/not.
- **Validity:** exact seed sets, env labels exact (`fleestayEnv`
  `0`/`narrow`, pair 1/1, leadshield `0`, corpsegear unset),
  arm `narrowstay-b` exact, 0 instrument errors, `allFights`
  every file, expW4 fires `allFights` = `w4dmgFights` sum,
  narrowChecks ≥ fires after leg, eligible outcomes sum to
  eligibleRows. Validity failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO ⇒ `FLEESTAY=narrow` becomes a
flip candidate (coordinator/Steve decides default; broad
`FLEESTAY=1` stays refused either way). NO-GO ⇒ stay decision
closes at this scope: conversion priced three times, price refused
three times — a further arm would need a new mechanism (e.g.
village-state gate with its own Step-0), not a fourth margin.
Kill taxonomy (§14a) classified in evidence either way. Scale wall
every stage: national/table/wins, wave-4/5, median survival, lost,
max standing, both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-narrowstay-b.js`: gate arithmetic + staged
encounter-gear fixtures (margin ≥2 fires voiced once, counters
agree narrowChecks≥fires; broad-eligible margin in [1.25,2):
broad fires / narrow inert on identical seed+staging; un-geared,
wave-3, non-expedition, solo inert; OFF/unset/off-after-narrow
byte-identical outcome+log) + analyzer `--selftest` (conversion
fixtures, each bar pass/fail, insufficient, gate) + inherited
`test-fleestay-b.js` regression unmodified (broad path unchanged).
Balanced panel (§15) clone builder on judged seeds, compare `.md`
attached. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected,
reported as-is, baseline never re-seeded. Sense-test: stay lines
+ eligible-row logs read for meaning; who stood, who died, why.

Convergence entering: converging, lever priced twice — this arm
prices the narrower scope once, then closes or flips.
