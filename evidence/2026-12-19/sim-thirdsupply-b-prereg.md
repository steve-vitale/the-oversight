# sim-thirdsupply-b — prereg (FROZEN before any sims)

Arm sim-thirdsupply-b, Loop B run
fleshout-loop-b-20261219T0630Z, winnability-chain
blank (2) from longdeadline 0530Z. Canon:
docs/CANON.md read — no hierarchy/charter canon doc
exists; hierarchy.js header + courtship wraps are
canon. Read: sim-longdeadline-b.md,
sim-delaythird-b.md, sim-thirdfire-b.md + preregs,
MEASUREMENT §§9-12,14-15. Loop A
(feasttiming/bundlesheet) untouched: no FEASTVERB,
bundle sheet/planner, table.js feast timing.
Territory: scripts/policies/competent.js courtWarm
region ONLY (policy-only) + own
scripts/evidence/test files. Zero src/js. No flip
in-arm regardless; every flag stays opt-in. Shaped
substrate — no organic claim. NO deadline variant.

## Audit first (why reachNow=2, candidateIds=[])

Control corpora of thirdfire+delaythird+
longdeadline (32 seeds, SHAPECOMMIT=commit, same
substrate), re-read for this arm:

- Sequential warming by construction: a fire needs
  ~4 arrived court trips (study +5, then +2/visit)
  at >=2d spacing, warmest-first sticks to one fire.
  Two bonds therefore consume d4-d19; at the bond-2
  instant a third warm candidate almost cannot
  exist yet. Of 14 seeds reaching bond 2: 8 had a
  known-but-cold unlinked third fire (opinion
  -3..6), 3 had every other fire already linked
  (lead-absorbed), 3 had only unknown unlinked
  fires; 0 had a genuine third warm candidate
  (the 2 apparent warms were the second bond target
  itself, pre-link in the daily snapshot). So
  discovery is NOT the main stage (8/14 perceived
  cold), ask-conversion is not it either (asks fire
  the dawn opinion crosses 10, courted waiver) —
  WARMING REACH binds.
- Warming reach failure mode, measured: 19/32
  control seeds log non-arrived court attempts
  (272 failed attempts total); 8/32 burn the whole
  24-attempt cap. Pattern: walkTo's first hop is
  refused at a blockage, the pending target is
  retried DAILY (continuing waives spacing), dist
  never changes, attempts burn in ~2 weeks, then
  courtWarm is cap-dead for the rest of the run —
  later-appearing fires are never courted either.
  Probe (287107 d15, 283104 d15, control flags):
  target fire known/cold/unlinked, edge tile
  reachable by an orthogonal detour around blocked
  tiles (travelBlockage grid), but walkTo stops at
  the first refused hop and never goes around —
  COMPETENT_ROUTE_AROUND is not set on this
  substrate and court trips have no scoped detour.
  A human player taps "Go around" (the blockage
  card's own offer); the policy scholar walks into
  the same fallen tree for 19 straight days.
- All-linked (3/14) and only-unknown (3/14) seeds
  are pool/discovery-bound; this lever does not
  claim them. It claims the 8/14 coldknown stage
  plus every seed whose second/third warming is
  currently eaten by failed walks.

## Lever (ONE, opt-in): THIRDSUPPLY=1 court detour

Policy-only, scripts/policies/competent.js.
THIRDSUPPLY=1 (absent/=0/other = exact identity,
zero extra reads): during a courtWarm trip ONLY
(outbound walk to the perceived target's edge +
the same-day walk home), walkTo may route around
a refused hop via the existing routeAround BFS
(engine travelBlockage steps only — perception-
lawful: own tile, perceived target, engine-offered
steps; unknown fires still never targeted, named,
or read for targeting). Scoped flag set/reset
around the court walks (tripHomeDetour pattern);
no other walkTo caller gains detour. Caps,
spacing, opinion floor, target choice, ask
throttle, SHAPECOMMIT modes: all unchanged.
Detour steps counted per trip
(entry.detourSteps, ctx.thirdSupplyDetours) so the
mechanism is auditable; absent/=0 entries carry no
new fields. Requires COURTWARM=1 to matter (inert
otherwise, since courtWarmVerb is the only caller).

Why not the alternatives: scout/discovery verb —
discovery is the minority stage (3/14) and unknown
fires may not be targeted under perception law;
ask-at-warm extension — asks already convert at
opinion>=10; caps raise — urgency already tested
caps/spacing/floor; park-and-rotate alone leaves a
sole coldknown fire permanently unwalked. Detour
attacks the audited refusal directly.

## Substrate + legs (one shared baseline)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1 (AB,
same as longdeadline), SHAPECOMMIT=commit BOTH
legs (commit timing held; supply is the only
difference). RESTRAINTRELEASE absent.
- control: THIRDSUPPLY absent.
- supply: THIRDSUPPLY=1.
Policy competent, horizon 150d death-aware.

## Seeds (fresh band, whole-token verified)

288101-288116. Verified at freeze in this tree:
git grep -lwE '28810[1-9]|28811[0-6]' over
evidence/**/*prereg*.md, docs/*.md, scripts/*.js,
scripts/**/*.js — zero hits (exit 1); 289101-116
also clean (held spare). Avoids 287101-116,
283101-116, 285101-116, 286101-108. Pilot
288101-288108 (8 paired x 2 legs); extension
288109-288116 ONLY if pilot GO (all terms),
control extended once and shared. Proof-only seed
288999 (outside band, identity probe, not judged).
Concurrent-lane use after freeze, if found at
evidence time, disclosed not re-banded.

## Primary + mechanism + guardrails (§14 binds)

Primary: national itself. Pilot GO: national
>=5/8 AND >=control+1. Pooled n=16 GO: national
>=10 AND >=control+2.
Mechanism (reported; supply question answered even
on NO-GO): detour steps/trips, court arrived vs
attempts per leg, failed-attempt burn (seeds with
>=6 non-arrived to one fire), seedsBond3,
third-bond day + lag-from-bond2 distribution,
seedsSeasoned3/2, charterReadyDays, proposals,
bondsFormed, maxLead/maxBonds lists, restraint
declines by reason, gift kcal, reach list.
Mechanism expectation (not a bar): supply arrived
trips up, failed burn down, third bonds earlier.
Guardrails vs control, pilot: wins and sat each
>=control-1; full >=control-1; wave5 >=control-1;
lost <=control+1; people deaths <=control+5;
median gameDays conditional on not-won not worse
by >7d (vacuous only if 0 not-won BOTH legs; a leg
with 0 not-won against >=1 passes; reported).
Pooled: wins/sat/full/wave5 >=control-2, lost
<=control+2, people <=control+10, median same.
Wall every leg: national/table sat/full/wins/
wave4/wave5/median (raw + not-won)/lost/people.
Pilot extension: GATE+SENSE+GUARDRAILS+primary
all pass. Any term failing = NO-GO killed-at-
pilot; extension unspent. No re-score; metric
review in evidence; no flip unless pooled GO
(and flip is coordinator/Steve, not in-arm).

## GATE

Flags exact per leg (incl. THIRDSUPPLY absent
control / =1 supply, SHAPECOMMIT=commit both);
instrumentErrors 0; residual 0; caps per leg
(arrived <=12, attempts <=24, gift <=800/trip,
total <=4800); restraint log all known=true,
bonds<3, term or shape-commit-trade; shape log
commit-mode only (<=1 commit/seed, thresholds, no
delay-start); supply detour entries only on court
trips to perceived targets (courtWarmLog ids are
known-fire trips by construction; detourSteps>=0,
sum matches ctx counter); control entries carry
no detour fields; zero decision on an unperceived
fire. Off identity: absent vs =0 deep-identical
full seed run (AB+commit on); prior SHAPECOMMIT
modes exact (proof matrix).

## SENSE

Proposals only known+opinion>=10, throttle >=7d;
askAtWarm only courted; courtWarm known+unlinked+
opinion in [-10,10), arrived spacing >=2d,
trustAtStudy>=10 when studied. Verbatim sense-read
of detour courting: scholar goes around a blockage
to a fire she knows, talks/shares/studies, comes
home — reads as a person, no line claiming
unperceived knowledge. No new player-facing voice
(log fields only; no [needs-eyes]).

## Panel + telemetry

Balanced panel §15: supply vs control on judged
seeds, compare attached (.md/.json + before/after
.json.gz); panel instrument, bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-thirdsupply-b.js, effect-first:
staged perceived cold candidate behind a refused
hop — THIRDSUPPLY=1 court trip detours and arrives
(talk/study fire, detourSteps>0 logged); absent/=0
same fixture does NOT arrive (exact old, no detour
fields); unknown fire never targeted/named even
with detour on; detour does not leak to non-court
walkTo; absent vs =0 deep identity full seed run
(AB+commit); prior SHAPECOMMIT mode matrix exact
(commit/early/guarded/earlyguarded/urgency/
delayed/delayed35). Analyzer
scripts/analyze-thirdsupply-b.js --selftest with
broken controls. Driver/panel builder cloned from
longdeadline under own names; theirs unedited.
