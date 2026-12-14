# Why ordinary villages never unlock wave 5 — PREREG (arm sim-wave5gate-a, FROZEN)

Run fleshout-20261212T1215Z Loop A, axis scale-onramp.
Base 0c82b48b1. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (wave 4 standing>=100; wave 5
standing>=200 AND wave-4 faced, Steve 2026-10-13
flexible route), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-stackenable-a.md (predecessor:
wave-5 unlocked 7/16 both legs, 9/16 never; where
unlocked deed 0/7->3/7 armed; full-ever 0/16 — unlock
is the first gate, stack cannot act before it).
INSTRUMENTS ONLY — zero src/js change whatever the
verdict. Loop B live on conversation.js/competent.js;
sibling sim-stackflip-a flipping stack defaults in
win-plan.js/villager-agency.js — neither touched; this
substrate pins every stack flag explicitly =0 so the
flip cannot contaminate the census.

## Gate verified in code (before corpus)

unlockedWave() (src/js/game.js:35341): wave 5 iff w3
(day>=dayFloor 25 AND wave-2 ledger points >= bar2)
AND villageStandingTotal() >= t5=200 AND
waveEngaged(4)>0 (distinct wave-4 monsters faced,
deedState wavesFaced). standingCfg (src/js/standing.js
:37): warPerKill 25 (wave-3+ ledger kill points,
per-type cap 2 in ledger), diplomacyPerLink 34
(seasoned REGIONAL+ links only), plentyPerFeast 20
(major feasts quality>=1), plentyCapT5 100.
villageStanding() (:123) exposes the honest breakdown
{total,war,diplomacy,plenty,warPts,links,feasts} —
pure read, used for components. villageStandingTotal()
(:175) is the GATED number: plenty-cap hold (raw>=200
but capped<200 pins 199), combat-readiness deferral
(capped>=200 but waveUnlockReady(5) unready pins 199;
demand armored4@P15/armed6/tricks3/veterans2 living
wave-4+ killers), peak ratchet. It has side effects
(peak record + beats), so the census reuses the clone
driver's existing gated read (w5Census, stackenable
lineage) and adds only pure reads: villageStanding(),
standingPlentyCappedTotal-equivalent capped math from
components, waveCombatReadiness(5), standingDeferral,
_linkSeasoned/hierarchyState counts, feastLog,
waveKillLog. No invented component math: capped =
war+diplomacy+min(plenty,100) exactly as standing.js.

## Design (frozen)

Fresh band 232101-232116: whole-token git-grep over
evidence/**/*.md + scripts/*.js (no hits), tracked
filenames in evidence/2026-12-12 + scripts (none);
coordinator claim check concurred. SINGLE leg,
competent, 120d death-aware win-truncated (predecessor
median sit ~90; covers late unlock), harness substrate
identical to stackenable control leg: COMPETENT_TALK/
PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/COURT_ANSWER=1,
COURT_SHAPE=host, DOORCHOICE/DOORPERSON=1, SITVERB/
DOORVOICE/DOORREACT default-ON unset; stack flags ALL
explicitly 0 (W5SEEK/MEETSUPPLY/SIGNSCHOLAR/SIGNLAUNCH/
FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/HOLDERSUCC/
RANGERSTAMP/FRAGILESWEEP/WINDOWRESTRAINT=0, INITSTAMP
unset/inert under W5SEEK=0) — shipped-defaults ordinary
villages; this census is about the gate upstream of
the stack. Driver wave5gate-driver-20261212.js
(stackenable clone + daily gate census: day, standing
total+components+counts, capped, gated, peak, rd5
bars/short, defer5, engaged4, ledger pts, unlockedWave,
scale/national, links total/seasoned/regional, feasts,
wave-4 killers living/dead; record-only, no RNG, no
mutating calls beyond clone lineage). Analyzer
wave5gate-analyze-20261212.js. Pilot 8 (232101-108)
first; extend pooled 16 if pilot gate passes. Proof
scripts/test-sim-wave5gate-a.js green pre+post corpus:
classifier exhaustive on staged fixtures (every
terminal class + residual), component/capped math vs
villageStandingTotal on staged state, census
non-perturbation (staged pure-read assertion + identity
check: 2 pilot seeds re-run CENSUS=0, outcome fields
identical). §15 panel N/A: truly single-leg census, no
before/after intervention to compare (launchpool/
stackenable-control precedent for single-leg reads);
stated, not skipped silently. Telemetry vs scale-wall
baseline attempted; recorder refusal known; never roll.

## Terminal classes (frozen, exhaustive, precedence order)

Per seed over daily census rows day<=endDay (sit day
if sat, else gameDays), exactly one class:
A unlocked: unlockedWave>=5 on any census row (unlock
  day = first such row; else wave-5 unlockBeat day).
D-w3: never unlocked AND w3 rung never met
  (day>=25 && ledger2>=bar2 on no row).
B1 readiness-held: cappedMax>=200 AND w4 faced AND
  w3 met, never unlocked — standing terms met, gated
  pinned at 199 by readiness deferral (rd5 short bars
  recorded at max-capped day). If rd5 ready on every
  capped>=200 row yet never unlocked => residual
  (instrument contradiction, named).
B2 plenty-cap-held: rawMax>=200 AND cappedMax<200 AND
  w4 faced AND w3 met — plentyCapT5 binding.
C w4-never-faced: rawMax>=200 AND w4 never faced
  (sub: capped-met vs cap-held; rd5 state recorded).
B standing-short: w4 faced AND rawMax<200 — standing
  is the missing term (shortfall 200-cappedMax +
  component split at max-capped day recorded).
D both-incomplete: rawMax<200 AND w4 never faced —
  sat/lost/ended with both terms incomplete.
Residual: no usable census rows, or B1 contradiction
  above. Residual must be 0 or verdict NO-GO instrument.

## Bars (frozen, §14 binding; judged pooled 16 if extended)

GATE: instrument errors 0, equal n, recorded flags
exact (all stack 0, INITSTAMP unset), stack silence
(initStamps/sweeps/launches/bypass ticks 0).
COMPLETENESS: every seed exactly one terminal class,
residual 0; daily census rows present >=90% of days
1..endDay pooled, unlock fields non-null on >=95% rows.
CONTACT: >=4/16 seeds never-unlock, else census has
nothing to classify (insufficient-data, named).
IDENTITY: 2 seeds CENSUS=0 vs census-on outcome fields
(won/lost/gameDays/maxWave/deaths/sit) identical.
GO (instrument valid + census answered) = all above.
Any miss = NO-GO / insufficient-data as named, no
re-scoring. Pilot gate: extend unless GATE or
COMPLETENESS fails at pilot 8 (contact judged pooled;
pilot never-unlock count reported either way).

## Reporting

Per-seed table: class, unlock/sit/lost day, max raw/
capped/gated standing + day, component split at max,
crossing days 100/150/200 (raw + capped), w4-faced
day, unlock-vs-sit gap, rd5 short at max, links/
feasts/warPts at max. Distributions: max standing,
component shares at max, never-unlock seeds within
34 (one link) / 25 (one war point) / 20 (one feast)
of 200 capped, plentyCapT5 binding count, w4-faced
binding count, readiness short-bar counts. Wall:
national/sat/full-ever/wins/wave4/wave5-unlocked/
median/lost/starvation, people vs monster deaths +
people cause shares. Sense-read sample transcripts
around links/feasts/kills feeding standing (villagers
act like people?). Village assessment, metric review,
plain convergence statement (measures the gate, moves
nothing), findings lines, successor lever smallest-
first priced in standing points (named, not landed).
