# sim-opinionwarm-b — prereg (frozen before pilot sims)

Arm sim-opinionwarm-b, run fleshout-loop-b-20261218T1930Z,
axis winnability-chain. Base 5fb9d2f24. Canon read:
docs/CANON.md (no hierarchy/charter canon doc; hierarchy.js
opinion header + courtship wraps are the canon),
docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-courtwarm-b.md + prereg,
sim-chartercourt-b.md.

## Blank / substrate (§14b)

sim-courtwarm-b killed-at-pilot SUBSTRATE-MISSING: 12
courtship studies (+3 opinion once each), primary reach
opinion>=10 known+unlinked+pre-national 0=0, bonds 1=1,
national 6/8 vs 7/8, wins 7/8=7/8, wave5 2/8 vs 4/8.
Evidence conclusion: returns only with a new opinion verb
in src/js (share/talk moving opinion, not just trust).
CHARTERCOURT: in-window opinion max 0-4, never >=10;
lead absorption ~d12-13 beats broadcast warming.
Contact: courtwarm trips arrived 12/39 attempts; pack
empty at dawn on 11/12 arrived trips (share rarely
fires), so talk must carry the verb, share is bonus.
Pool: known unlinked fires exist d4-8 at opinion 0-4.
Verb: this arm builds it. Horizon: warming must land
before absorption (~d12-13); 150d for wall guardrails.

## Lever (build, opt-in OPINIONWARM=1, off = identity)

Game verb (src/js/hierarchy.js wraps, beside the study
wrap; no win-plan.js/table.js/conversation.js touched):
when OPINIONWARM=1 and the scholar actually sits at a
known, unlinked village's fire (villageTalk success,
dist<=1 face-to-face) or shares food there
(villageShareFood success, real pack cost), that
village's opinion of Haven also moves, voiced in plain
words with the number (no silent actions; only what the
scholar witnessed). Calls made here (Steve: figure it
out): talk +2, share +3, per-day cap +5/village,
diminishing (once a village has gained >=8 from this
verb, talk/share gains halve, rounded down, min +1),
lifetime cap +12/village from this verb. Linked fires,
exiled/joined scholar, unknown village: no gain (the
charter blank is the unlinked third fire; linked regard
already has tend/gift lanes). Study +3 once unchanged.
Arithmetic: start 0, visit1 talk+study = 5 (8 with
share), then talk +2/visit reaches >=10 by visit 3-4 —
before absorption if courted early and repeatedly, not
farmable in one sitting (talk once/day engine-side,
share opinion once/day via the day cap, spacing below).

Policy overlay (scripts/policies/competent.js, same env
gate; off = exact courtwarm): COURTWARM trips may
REVISIT the same fire (done/codex-given no longer
exclude), spacing >=2d between arrived trips, caps
<=6 arrived trips, <=12 attempts, gift request 700
only from pack >=1,400 (unchanged), study only if book
unhonored. Warmest-first targeting sticks to the chosen
fire until opinion>=10 excludes it. Blocked walks record
a reason in the trip log (fight / still-traveling dist);
no new player voice for blockage this arm (documented).

Gift ceiling fix: courtwarm sense failed on one gift
715>700 — villageShareFood spends whole food units
(ceil), so an exact 700 ceiling is unachievable when a
unit straddles it. Sense ceiling here is gift <=800/trip
(one-unit rounding allowance, still bounded) and
<=2,400/seed total. The 700 request and pack>=1,400
gate are unchanged; gift cost stays real.

## Design of run (§§9-11,15)

Paired pilot 8, identical seeds, shipped defaults
otherwise (clone of courtwarm-b-driver flag discipline):
BOTH legs TRADEPEER=1 + CHARTERCOURT=1 + COURTWARM=1,
sole delta OPINIONWARM absent vs =1. Horizon 150d
death-aware (bonds season 30d, national/table/wave5
guardrails, median sit ~d93). Seeds pilot
269201-269208, extension 269209-269216 (pooled 16)
ONLY if pilot extension passes; else killed-at-pilot,
extension unspent. Band whole-token verified: suggested
269101-269116 had a hit (269113 value in
evidence/2026-10-13/r8-ison.json), shifted to
269201-269216 — no hits in tracked repo files (incl.
.json, git grep -w) or hidden_files md/json. Loop A
~267/268 bands, journey 265/266 avoided.

## Bars (binding, §14)

Primary metric (ONE), courtwarm definition verbatim:
distinct villages reaching opinion>=10 while known +
unlinked + pre-national (daily census), summed over
seeds. Secondary: proposals/bonds by timing, trips/
arrived/studies/gift, opinionwarm voiced gains, max
unlinked opinion, blocked-walk reasons.

- GATE: instrument errors 0, residual 0, flags exact
  (TRADEPEER/CHARTERCOURT/COURTWARM=1 both legs;
  OPINIONWARM absent control / =1 treatment).
- SENSE: every trip target known+unlinked+opinion<10
  at trip; arrived <=6/seed; attempts <=12/seed; >=2d
  arrived spacing; gift <=800/trip, <=2,400/seed; study
  only trust>=10 and book unhonored; per-trip opinion
  gain <=8 (talk2+share3+study3); opinionwarm voice
  lines truthful (carry Opinion +N, now M); proposals
  opinion>=10 under CHARTERCOURT rules; lines quoted
  and judged (people courting a neighbor, not spam).
- PILOT EXTENSION (n=8): primary >=3 AND >=control+3,
  seeds with primary>=1 >=control+2, GATE+SENSE+
  GUARDRAILS. Smallest obvious mechanism signal (§9),
  same bar courtwarm failed 0=0.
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
- No flip: OPINIONWARM stays opt-in regardless; a GO
  earns a flip arm next run.

Kill taxonomy (§14a) named in evidence if NO-GO:
CONCEPT-DEAD (verb fires, opinion moves, still no
reach on merits), METRIC-BROKEN (bar vs pool),
SUBSTRATE-MISSING (trips cannot arrive/repeat in time).
Metric review mandatory; no re-scoring.

## Instruments

Driver scripts/opinionwarm-b-driver.js (clone
courtwarm-b-driver; says filter adds regard/opinion
lines), analyzer scripts/analyze-opinionwarm-b.js
(--selftest), proof scripts/test-opinionwarm-b.js
BEFORE corpus (gate off-identity probe, perception
gate, caps/diminishing, voiced line, real-engine
fixture share/talk -> opinion moves), panel builder
scripts/build-opinionwarm-b-panels.js (§15 compare
attached; panel is instrument, bars are judge),
telemetry-check vs scale-wall baseline (quote refusal
verbatim if recorder-corpus; never roll baseline).
Corpus evidence/2026-12-18/perseed-opinionwarm-b/.
Convergence: converging | converged | parked |
killed-at-pilot.
