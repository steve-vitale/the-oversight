# sim-courtprice-b — prereg (frozen before any sims)

Arm sim-courtprice-b, Loop B run
fleshout-loop-b-20261218T2330Z, axis winnability-chain
blank (2): opinionwarm national-cost separation before
any flip. Base 24099304a. Canon read: docs/CANON.md —
no hierarchy/charter canon doc exists; hierarchy.js
header + courtship wraps are the canon. Read:
evidence/2026-12-18/sim-opinionrejudge-b.md +
sim-charterready-b.md + sim-opinionwarm-b.md,
docs/MEASUREMENT.md §§9-12,14-15.

ZERO src/js, ZERO policy edits: measurement only with
existing flags. Sibling sim-askwarm-b edits
competent.js/hierarchy opt-in flags; Loop A live on
win-plan/table — none of those files touched. Distinct
courtprice script/evidence names. No flip regardless
of verdict; a verdict at most earns (or kills) a
separate flip arm.

## Question

opinionrejudge pilot n=8 (274201-274208): primary
reach 0->7, GATE+SENSE pass, sole guardrail fail
national 8->5 (control at ceiling). Its frozen rule
forbade spending its extension — that corpus stays
killed-at-pilot, unspent seeds stay unspent. This is a
NEW prereg on a fresh band asking only: is the national
drop a courting cost (scholar-days, gift kcal, bond
timing) or ceiling-band noise?

Prior context only, never verdict: opinionwarm pooled
n=16 national 12->13; opinionrejudge pilot n=8 national
8->5. Pooling those unlike bands/stages is context for
band-setting below, not evidence in this arm's verdict.

## Design (§§9-11,15)

Paired, identical seeds, shipped defaults otherwise
(clone of opinionrejudge-b-driver flag discipline):
BOTH legs TRADEPEER=1 + CHARTERCOURT=1 + COURTWARM=1,
sole delta OPINIONWARM absent (control) vs =1
(treatment). Horizon 150d death-aware, matching
opinionrejudge (bonds season 30d; national/table/wave5
terms; median sit ~d91-93; dead villages stop).
Pilot seeds 277101-277108, extension 277109-277116
(pooled 16). Band verified unused before sims:
whole-token rg -w '27710[1-9]|27711[0-6]' over
evidence/ scripts/ docs/ (*.md/*.js/*.json) — no hits;
same over goal hidden_files (*.md/*.json, incl.
preregs/forbidden/claims) — no hits; no evidence
filename contains 2771. Substring hits would not be
seed use; there were none to adjudicate.

EXTENSION RULE (the opinionrejudge trap, named):
extension to pooled 16 is earned iff pilot GATE+SENSE
pass — NOT conditional on the national term or any
guardrail, because the national delta IS the primary
question; conditioning extension on national passing
would censor exactly the outcome under test. If pilot
GATE or SENSE fails, stop: killed-at-pilot, extension
unspent, no verdict band claimed.

## Primary + decision bands (binding, §14)

Primary (one): pooled-16 national delta =
treatment national count − control national count
(national = daily nationalLive ever, analyzer classify).

- COST-CONFIRMED: pooled delta <= -3 AND pilot delta
  same direction (pilot delta < 0).
- NOISE/CEILING: pooled delta >= -1.
- INCONCLUSIVE: pooled delta = -2, or pooled <= -3
  with pilot delta >= 0 (direction disagreement).
Band justification, frozen: -3/16 repeats the
opinionrejudge pilot's -3 at double n (a cost that
size is not ceiling noise); >=-1 is inside the old
guardrail allowance (control-1) at pooled n and
consistent with opinionwarm's +1; -2 is exactly the
zone where one seed-pair flips the story, so it earns
no flip and no kill.

Secondary replication (not verdict-changing): reach =
distinct villages opinion>=10 while known+unlinked+
pre-national summed over seeds (opinionrejudge
definition verbatim); replication bar pooled reach
>=6 and >=control+5, seeds reach>=1 >=5 and
>=control+3. If reach does not replicate, a
NOISE/CEILING national verdict does NOT earn a flip
(the verb did not demonstrably fire) — stated now.

## Mechanism pricing (secondary, never verdict-changing)

Per seed, both legs, from courtWarmLog + daily census:
courting scholar-days (distinct courtWarmLog days),
attempts, arrived, gift kcal, studied; extra cost =
treatment − control per seed for attempts/arrived/
gift/courting-days. Ladder timing: first regional day,
first national day (nationalLive), max leadLinks, day
leadLinks>=2 first reached, proposals/bonds/early.
Pre-registered mechanism check: among treatment seeds,
compare mean extra attempts / arrived / gift /
courting-days on national-miss seeds vs national-hit
seeds, and on discordant seeds (control national,
treatment miss) vs the rest. A cost story predicts
miss/discordant seeds paid more; equal-or-less payment
on misses weakens the scholar-days/gift mechanism and
points at bond-timing/perturbation. Reported as a
table; it cannot move the verdict band.

## GATE / SENSE / guardrails

- GATE: instrument errors 0, residual 0, flags exact
  (TRADEPEER/CHARTERCOURT/COURTWARM=1 both legs;
  OPINIONWARM absent control / =1 treatment, recorded
  as flags.courtprice), control voiced 0 regard lines.
- SENSE (opinionrejudge verbatim): targets
  known+unlinked+opinion<10; arrived <=6/seed;
  attempts <=12/seed; >=2d arrived spacing; gift
  <=800/trip, <=2,400/seed; study only
  trustAtStudy>=10 (missing = bad; trustAfter reported,
  never gated); per-trip gain <=8; voiced lines carry
  truthful Opinion +N, now M; >=2 distinct regard
  templates if >=6 voiced lines; proposals opinion>=10
  under CHARTERCOURT rules. Lines quoted verbatim and
  judged (sense-read).
- GUARDRAILS, other terms (national is primary, judged
  by bands above, not double-judged as guardrail):
  wins/sat/full/wave5 >=control-1 each, lost
  <=control+1, median gameDays >=control-5, people
  deaths <=max(+10%, +5). Judged at pooled; reported
  at pilot. A pooled breach does not move the national
  band but blocks any flip-earning conclusion.
- Wall every leg, pilot and pooled: national/sat/full/
  wins/wave4/wave5/median/lost/people (+causes).

## Flip consequence (pre-registered)

- NOISE/CEILING + reach replicates + other guardrails
  pass => earns a flip arm next run (not here),
  sequenced with askwarm's conversion result.
- COST-CONFIRMED => flip killed for OPINIONWARM as-is;
  needs askwarm conversion and/or a courting-cost
  reduction first, then a fresh re-judge.
- INCONCLUSIVE, or reach/guardrail failure => no flip;
  askwarm conversion first, then fresh band if still
  open. Verdict is on OPINIONWARM as-is; askwarm may
  change conversion downstream of reach.

## Instruments

Driver scripts/courtprice-b-driver.js (copy-adapt of
opinionrejudge-b-driver, courtprice names only),
analyzer scripts/analyze-courtprice-b.js (--selftest
incl. broken controls: trustAtStudy low/missing
flagged, cratered trustAfter passes, verdict-band
edges -3/-2/-1, extension earned on national breach
but not on GATE/SENSE fail), proof
scripts/test-courtprice-b.js, panel builder
scripts/build-courtprice-b-panels.js (§15 pooled
compare attached; panel is instrument, bands are
judge), telemetry-check vs scale-wall baseline (quote
verbatim; baseline never rolled). Corpus
evidence/2026-12-18/perseed-courtprice-b/.
Convergence: converging | converged | parked |
killed-at-pilot. Metric review mandatory; no re-scoring.
