# sim-courtwarm-b — prereg (frozen before pilot sims)

Arm sim-courtwarm-b, run fleshout-loop-b-20261213T0030Z
(adoption of dead 2330Z), axis winnability-chain.
Base: worktree HEAD at freeze (recorded in evidence).
Canon read: docs/CANON.md (no hierarchy/charter/trade
canon doc exists; hierarchy.js header + courtship code
is the canon), docs/MEASUREMENT.md §§9–12,14–15,
evidence/2026-12-12/sim-chartercourt-b.md + prereg,
sim-tradepeer-b.md. No mechanic invented.

## Blank / substrate (§14b)

sim-chartercourt-b NO-GO SUBSTRATE-MISSING: early gate
open 112 census days 7/8 seeds, early proposals 0,
in-window max opinion 0–4, never >=10; known villages
were the subordinates. Opinion supply binds.
Audit of EXISTING opinion verbs for an unlinked known
fire (src/js, this run): studyVillageCodex +3 once at
their fire (card gate trust>=10); villageTalk and
villageShareFood raise ov.trust, NOT opinion (talk
+8/+4, share 700kcal +10 — they unlock the study);
broadcast contest wins +2 each to villages that know
Haven (_foreignEyes; a visit traces the mirror lore);
proposeAlliance/guestMeal require opinion>=10 already;
joinVillageReal +5 ends Haven standing; accord/
renegotiation/tend gifts are linked-only; succession
backing +8 and petition consequences are event-driven,
not a chosen-target verb. Stage-0 probe (seeds
254999/254998, outside band, control flags, 45d):
known unlinked fires exist d4–8 at opinion 0 (rumor-
delivered); lead road absorbs all by d14/d24; opinion
then rises ~+2/week on linked fires. So the only
chosen-target warming stack is visit+talk+share+study
(+3) plus broadcast exposure. Whether that beats
absorption to opinion>=10 is the pilot question; if
no existing verb stack can, that is the NO-GO finding.

## Lever (build, opt-in, policy-only)

`COURTWARM=1` in scripts/policies/competent.js ONLY,
layered on TRADEPEER=1 + CHARTERCOURT=1 in BOTH legs;
sole variable COURTWARM absent vs =1. Unset/`!=1` =
zero reads, exact prior behavior (proof-asserted).
Frozen design: at dawn after tradePeerVerb, if day>=4,
pre-national, bonds<3, capstone undelivered, no
pendingCounter, scholar kcal>=800/hydration>=30/
hp>=50%, and caps allow (<=3 arrived trips/run, <=6 attempts,
>=7d between arrived trips, one arrived trip per
fire; a journey that fails to arrive continues next
dawn to the same fire — stage-0 smoke seed 254999
showed far fires unreachable in one dawn walk), walk
to the chosen target's edge,
villageTalk, villageShareFood 700 kcal only if pack
>=1,400, studyVillageCodex only if trust>=10 after
talk/share, walk home same day. Target perception-
gated: knowsVillage(player) + no active link +
opinion in [-10,10) + codex unstudied; warmest first,
then farthest (lead road absorbs near fires first),
tie by id. No opinion writes from policy, no new
src/js mechanics. Lever stays opt-in regardless; a GO
earns confirm/flip evaluation later, no flip here.

## Design of run (§§9–11,15)

Paired pilot 8, identical seeds, shipped defaults
otherwise (clone of chartercourt-b-driver flag
discipline): control TRADEPEER=1 CHARTERCOURT=1
COURTWARM absent vs treatment same + COURTWARM=1.
Horizon 150d death-aware (match chartercourt: bonds
season 30d, national/table/wave5 guardrails, median
sit ~d93). Seeds pilot 254101–254108, extension
254109–254116 (pooled 16) ONLY if pilot extension
passes; else killed-at-pilot, extension unspent.
Band whole-token verified: no hits in scripts, docs,
all evidence prereg/screen files, or lever-claims
except the claim files suggesting this band.

## Bars (binding, §14)

Primary metric (ONE): distinct villages reaching
opinion>=10 while known + unlinked + pre-national
(daily census), summed over seeds — opinion-supply
contact, per chartercourt's metric review. Secondary:
early/pre-national proposals, bonds formed/seasoned,
trips/studies/gift kcal, target max opinion unlinked,
eligible-peer days.

- GATE: instrument errors 0, residual 0, flags exact
  (TRADEPEER=1, CHARTERCOURT=1 both legs; COURTWARM
  absent control / =1 treatment), control trips 0.
- SENSE: every trip target known+unlinked+opinion<10
  at trip, arrived trips <=3/seed, attempts <=6/seed, >=7d
spacing between arrived trips (continuation
attempts exempt), gift <=700/
  trip and <=2,100/seed, study only at trust>=10,
  proposals opinion>=10 with CHARTERCOURT rules;
  courtship lines quoted and judged (people courting
  a neighbor, not spam).
- PILOT EXTENSION (n=8): primary >=3 AND >=control+3,
  seeds with primary>=1 >=control+2, GATE+SENSE+
  GUARDRAILS. Sized as smallest obvious mechanism
  signal vs chartercourt 0 early proposals (§9).
- POOLED GO (n=16, only if extension passed): primary
  >=6 AND >=control+5, seeds>=1 >=5 AND >=control+3,
  GATE+SENSE+GUARDRAILS.
- GUARDRAILS (both stages): national/wins/sat/full/
  wave5-faced-or-unlocked >=control-1 each, lost
  <=control+1, median gameDays >=control-5, people
  deaths <=max(+10%, +5). GO with breach is NO-GO.
- Wall reported every leg: national/table sat/full/
  wins, wave4/5 unlock+faced, median survival, lost,
  people deaths by cause, bonds/charters by timing.

Kill taxonomy (§14a) named in evidence if NO-GO:
CONCEPT-DEAD (trips land, opinion moves, still no
reach/proposals on merits), METRIC-BROKEN (bar vs
pool), SUBSTRATE-MISSING (no existing verb stack can
raise a chosen unlinked fire to >=10 before
absorption). Metric review mandatory; no re-scoring.

## Instruments

Driver scripts/courtwarm-b-driver.js (clone
chartercourt-b-driver; daily village census incl.
known/linked/opinion/trust/codexGiven; courtWarm ctx
log), analyzer scripts/analyze-courtwarm-b.js
(--selftest), proof scripts/test-courtwarm-b.js
(gate, caps, perception, off identity, staged
fixture opinion moves via study), panel builder
scripts/build-courtwarm-b-panels.js (§15 compare
attached; panel is instrument, bars are judge),
telemetry-check vs scale-wall baseline (quote refusal
verbatim if recorder-corpus refusal; never roll
baseline). Corpus evidence/2026-12-12/
perseed-courtwarm-b/. Convergence state reported:
converging | converged | parked | killed-at-pilot.
