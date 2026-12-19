# sim-thirdpace-b — prereg (FROZEN before any sims)

Arm sim-thirdpace-b, Loop B run
fleshout-loop-b-20261219T0830Z, winnability-chain
blank (2), successor (a) from sim-thirdsupply-b.
Canon: docs/CANON.md read — no hierarchy/charter
canon doc; hierarchy.js header + courtship wraps
canon; wave law in src/js/standing.js header +
game.js unlockedWave (read for this arm). Read:
sim-thirdsupply-b.md + prereg, MEASUREMENT
§§9-12,14-15 (via thirdsupply prereg). Territory:
scripts/policies/competent.js THIRDSUPPLY/court-trip
dispatch region ONLY + own scripts/evidence/test
files. No src/js, no villager-objectives/app/table.
No flip in-arm; flags stay opt-in. Shaped substrate
(six opt-ins + commit + supply) — no organic claim.

## Audit (why converted seeds stopped facing wave 5)

thirdsupply corpus re-read (288103/288105, both legs,
daily gate census): wave 5 was never UNLOCKED on
either converted seed, so facing never had a chance.
Standing was not the bind: raw standing 227/377 at
sit, gated pinned at exactly 199 — the defer5
readiness hold. rd5 short = ['veterans'] ONLY on
both (armored/armed/tricks all pass): living wave-4
killers 0/0 vs demand 2 (288105 w4KillersAll 1, that
killer dead; 288103 zero wave-4 faced at all, deed
w=[17,12,5,0,0]). Control same seeds: wave5 unlock
d70/d75, faced 2/3. Court tempo is not the direct
bind: courting ended d47/d38, wave-4 unlocked
AFTER courting (d49/d48), sit d114/d90 — the scholar
had 40-65 post-court days and banked no living
wave-4 veterans in them. Courting-pause-after-
seasoned3 is therefore near-noop (courtWarm already
stops at bonds>=3/national, before seasoning
completes). Chosen lever: evidence option (a) first
form — scholar seeks/faces the next draft after
trade-commit, aimed at the audited bind (living
wave-4 veterans, then wave-5 facing itself).

## Lever (ONE, opt-in): THIRDPACE=1 layered on THIRDSUPPLY=1

Policy-only, scripts/policies/competent.js, verb
dispatched immediately after courtWarmVerb.
THIRDPACE absent/=0/bogus, or THIRDSUPPLY!=1: exact
identity, zero reads beyond env, no new ctx fields,
THIRDSUPPLY-alone behavior byte-exact.
Live only when ALL hold: trade-committed
(ctx.shapeCommit.shape==='trade', latched by the
existing verbs) or bonds>=3; not over/won/lost/
exiled/joined, no pendingCounter; scholar hp>=60%,
kcal>=800, hydration>=30; hunt spacing >=2d; and
either (i) unlockedWave==4 with living wave-4
veterans <2 (waveCombatReadiness(5).veterans), or
(ii) unlockedWave==5 with distinct wave-5 faced
(deedState wavesFaced) <2. Hunt (wave5reach-proven
honest verbs, re-implemented in-region): travel to
up to 2 revealed thicket/ruin/forest/grove targets
(travelTargets+tileAt, player-visible), engage a
visible monster of wave>=4 (uw4) / wave>=5 (uw5) by
walking up on the detail grid (pathStep, <=12 steps),
walk home if no fight started. While live,
ctx._w5Commit=true (existing competent fight read:
wave-4+ start-of-fight walk-away overridden at
hp>=50%; mid-fight 35% eject unchanged); cleared on
any pace-on daily where not live. Hunts/legs/
engagements counted + logged (ctx.thirdPaceLog:
day, uw, veterans, faced5, legs, engaged). No new
player voice (log fields only; no [needs-eyes]).
Caps/spacing/targets of courtWarm, SHAPECOMMIT
modes, ask throttle: unchanged.

## Substrate + legs (one shared baseline)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1,
SHAPECOMMIT=commit, THIRDSUPPLY=1 BOTH legs
(supply held; pacing is the only difference).
RESTRAINTRELEASE absent.
- control: THIRDPACE absent.
- pace: THIRDPACE=1.
Policy competent, horizon 150d death-aware (matches
thirdsupply; sit lands ~d90-114, unlocks to d93).

## Seeds (fresh band; 289101-116 collided, re-picked)

289101-289116 was verified clean at thirdsupply
freeze but Loop A sim-bundlesheet-a has since spent
289101-289108 (its prereg, whole-token hit on
re-verify) — NEW collision, so this arm does NOT
use it. Fresh band 291101-291116. Verified at
freeze in this tree, whole-token
git grep -lwE '29110[1-9]|29111[0-6]' over
evidence/**/*prereg*.md + docs/*.md (zero hits,
exit 1), over scripts/*.js + scripts/**/*.js (zero
hits), and grep over hidden_files
convergence-tracker.md + sim-findings.md (zero
hits; no separate forbidden/contaminated list file
exists in hidden_files). Pilot 291101-291108
(8 paired x 2 legs); extension 291109-291116 ONLY
if pilot GO (all terms), control extended once and
shared. Proof-only seed 291999 (outside band).
Concurrent-lane use after freeze, if found at
evidence time, disclosed not re-banded.

## Joint primary + mechanism + guardrails (§14 binds)

Sized from thirdsupply pilot: supply national 8/8
(ceiling — pacing cannot add national on top of
supply; it must PRESERVE the conversion), supply
wave5-unlocked 3/8, wave5-faced (deed w5>=1) 2/8
vs no-supply control faced 4/8. Joint primary,
pilot GO requires BOTH: national >=5/8 AND
>=control; wave5-faced >=3/8 AND >=control+1.
Pooled n=16 GO: national >=10 AND >=control;
wave5-faced >=6 AND >=control+2. (The example
national>=control+1 form is rejected as dishonest
here: control already carries THIRDSUPPLY, so +1
national would judge pacing on a conversion it does
not perform, against an 8/8 ceiling.)
Mechanism (reported; question answered even on
NO-GO): pace hunts/legs/engaged per seed, veterans
+ rd5 short at end, uw4/uw5 unlock days, deed w
vector, w4 faced/killers living+all, detour steps,
court arrived/attempts, bonds/seasoned3,
charterReadyDays, restraint declines, gift kcal.
Expectation (not a bar): hunts fire on trade-
committed seeds, veterans/wave5-faced up, national
held.
Guardrails vs control, pilot: wins and sat each
>=control-1; full >=control-1; wave5-unlocked
>=control-1; lost <=control+1; people deaths
<=control+5; median gameDays conditional on
not-won not worse by >7d (vacuous only if 0 not-won
BOTH legs; reported). Pooled: wins/sat/full/
wave5-unlocked >=control-2, lost <=control+2,
people <=control+10, median same.
Wall every leg: national/table sat/full/wins/
wave4/wave5-unlocked/wave5-faced/median (raw +
not-won)/lost/people, labeled shaped-substrate
organic-policy (competent + opt-ins, unshaped
seeds).
Pilot extension: GATE+SENSE+GUARDRAILS+joint
primary all pass. Any term failing = NO-GO
killed-at-pilot; extension unspent. No re-score;
metric review in evidence; no flip unless pooled
GO (flip is coordinator/Steve, not in-arm). Do NOT
re-run THIRDSUPPLY alone on this band as a verdict.

## GATE

Flags exact per leg (THIRDSUPPLY=1 both,
THIRDPACE absent control / =1 pace, SHAPECOMMIT=
commit both); instrumentErrors 0; residual 0; caps
(arrived <=12, attempts <=24, gift <=800/trip,
total <=4800); restraint log all known=true,
bonds<3, term or shape-commit-trade; shape log
commit-mode only; detour audit clean both legs
(steps sum to ctx counter); pace audit: control
carries no thirdPace fields/log/_w5Commit; pace log
entries only trade-committed-or-bonds>=3 days with
uw 4/5, spacing >=2d, legs<=2; zero decision on an
unperceived fire. Off identity: THIRDPACE absent
vs =0 deep-identical full seed run (supply on);
THIRDPACE=1 with THIRDSUPPLY absent inert (staged).

## SENSE

Inherited thirdsupply sense audits (proposals,
courtWarm, restraint, shape, voice) both legs.
Verbatim sense-read of pacing: scholar who has
banked the charter road goes looking for the fourth
draft on purpose, fights it with the party, comes
home — reads as a person with a plan, or robotic
patrol? No line claiming unperceived knowledge.

## Panel + telemetry

Balanced panel §15: pace vs control on judged
seeds, compare attached (.md/.json + before/after
.json.gz); panel instrument, frozen bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-thirdpace-b.js, effect-first: staged
trade-committed uw4 veterans<2 fixture — THIRDPACE=1
issues a hunt (legs counted, log entry, _w5Commit
set, visible wave-4 monster engaged or travel legs
walked); absent/=0/bogus exact old (no fields, no
travel); THIRDPACE=1 without THIRDSUPPLY inert;
not-trade-committed / veterans>=2+uw5-faced>=2 /
unhealthy scholar: no hunt; _w5Commit cleared when
not live; absent vs =0 deep identity full seed run
(supply on); existing test-thirdsupply-b.js green.
Analyzer scripts/analyze-thirdpace-b.js --selftest
with broken controls. Driver/panel builder cloned
from thirdsupply under own names; theirs unedited.
