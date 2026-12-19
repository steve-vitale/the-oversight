# sim-longdeadline-b — prereg (FROZEN before any sims)

Arm sim-longdeadline-b, Loop B run
fleshout-loop-b-20261219T0530Z, winnability-chain
blank2 from delaythird 0430Z. Canon: docs/CANON.md
read — no hierarchy/charter canon doc exists;
hierarchy.js header + courtship wraps are canon (per
shapecommit/thirdfire/delaythird evidence). Read:
sim-delaythird-b.md + its prereg, MEASUREMENT
§§9-12,14-15. Loop A (tributeroster/feastverb) and
sibling medadmin untouched. Territory:
scripts/policies/competent.js SHAPECOMMIT dispatch
ONLY (policy-only, minimal localized edit — feastverb
edits competent.js feast region in parallel) + own
scripts/evidence/test files. Zero src/js; never
table.js/villager-objectives.js. No flip in-arm
regardless of result; every flag stays opt-in.
Shaped substrate — no organic claim.

## Why (delaythird, judged)

SHAPECOMMIT=delayed (14d deadline then lead): pilot
GO national 4->5, pooled NO-GO 7=7 (bar >=10/+2),
guardrails pass pooled. Mechanism: 8/16 delay
windows, only 1/8 third-known (waited 12d), 7/8
deadline-lead; deadline-lead traded roads one-for-one
(+283102 lead realm, -283115 charter amputated);
seasoned3 3->1, charterReadyDays 26->3. Kill:
CONCEPT-DEAD for the 14d clock as frozen; immediate
fallback already CONCEPT-DEAD (thirdfire). Named
successors: third-fire supply proper, OR a
longer-deadline variant preregged against the
measured third-bond clock. This arm tests ONLY the
clock: same delay semantics, longer deadline.

## Deadline choice: 35d (arithmetic, frozen)

Control third-bond lags after the second bond
(delaythird pooled, 6 seeds with 3 bonds): 12, 15,
23, 36, 56, 76d — median 29.5d. Third-known+warm
precedes the bond itself (candidate warms, then
proposal/throttle/bond), so known-lags sit below
bond-lags; the one delayed-third-known fired at
waited 12d for a bond the same day. A 35d deadline
covers bond-lags 12/15/23 outright and the 36d case
at known-stage — ~4/6 of completing roads — vs 14d
covering 1/6. 45d would add only the 56d tail at
known-stage maybe, at real cost: delay triggers ran
d19-53 (median ~20); +45 lands deadline d64-98,
at/past sat (~d90-99) for late triggers — a deadline
that never fires before sat/loss is a wasted arm,
and a lead fallback at d64+ faces the spent pool
(guarded post-bond maxLead 1/1/2) with no time to
form a realm. 35d lands deadline d54-88 across the
observed trigger range: fires before sat on every
observed trigger, leaves ~25-35d for a lead fallback
to form links, and a third bond landing by
trigger+35 (~d55 median trigger) still seasons 30d
before a ~d90 seat. Honest risk, stated before sims:
during the longer window the policy is uncommitted
AB — no shape-commit-trade restraint protecting the
pool (delaythird restraint declines 36->24 already),
so lead raises may spend fires the charter road
needed; and warming supply may still bind (reachNow
was 2, zero candidates, on all 8 delaythird windows)
— if no third candidate ever becomes known+warm by
35d either, the clock was never the binding term and
supply is the successor. Either answer closes the
clock question.

## Frozen semantics (delay, from perceived state only)

New opt-in value SHAPECOMMIT=delayed35. absent/=0/
other and existing commit/urgency/early/guarded/
earlyguarded/delayed values are EXACT identity with
today (deep-identity + matrix proof, below; delayed
keeps its 14d deadline and reason strings byte-exact).
Requires ASKATWARM+LEADRESTRAINT else fully inert.

Identical to delayed except: deadlineDay = trigger
day + 35 (SHAPEDELAY35_DEADLINE_DAYS=35); reasons
'delayed35-third-known' / 'delayed35-deadline-lead'.
Reach-now perceived-only (known via knowsVillage/
playerKnowerId, unlinked, opinion>=10, not decline-
cooled); unknown fires contribute nothing, never
named. Trigger bonds>=2: reachNow>=3 latches trade
immediately (waitedDays 0); reachNow<3 logs one
delay-start {day,mode,type,bonds,leadLinks,reachNow,
candidateIds,deadlineDay}, no latch, uncommitted AB
courting continues (courtWarm/tradePeer scout/warm,
AB lead restraint terms, no suppression, no
shape-commit-trade restraint). Later instants, in
order: reachNow>=3 => trade 'delayed35-third-known'
waitedDays=day-trigger; else day>=deadlineDay =>
LEAD 'delayed35-deadline-lead' waitedDays>=35.
Third-known checked before deadline same-day.
leadLinks>=2 && bonds<2 before trigger latches lead
('leadLinks>=2', reachNow+candidateIds logged).
Latched once; <=1 delay-start + <=1 commit/seed.
Committed behavior identical to commit/delayed:
trade restrains ANY known fire's pending lead raise
while bonds<3 ('shape-commit-trade'); lead stops
courtWarm/tradePeer (suppression counted+logged)
and lifts restraint.

Distinguishability: delayed35 vs control differ on
every seed where bonds hits 2 with reachNow<3.
Seeds reachNow>=3 at trigger or leadLinks-lead first
are decision-identical to control by design — effect
bounded to delay-window seeds, hence pilot bar +1.

## Substrate + legs (one shared baseline, identical seeds)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1 (AB, same
shaping as delaythird; no deviation).
RESTRAINTRELEASE absent (same justification).
Policy competent, horizon 150d death-aware (runDays
stops on win/loss; bonds d11-53 + delay 35d + 30d
seasoning + national beat; never fixed 200d).

- control: SHAPECOMMIT=commit.
- delayed35: SHAPECOMMIT=delayed35.

## Seeds (fresh band, whole-token verified)

287101-287116. Coordinator verified whole-token
clean in evidence/docs/scripts at 06:15Z; re-verified
at freeze in this tree: git grep -lwE
'28710[1-9]|28711[0-6]' over evidence/**/*prereg*.md,
docs/*.md, scripts/*.js, scripts/**/*.js — zero hits
(exit 1). Concurrent-lane use after freeze, if found
at evidence time, disclosed not re-banded (delaythird
precedent). Pilot 287101-287108 (8 paired x 2 legs);
extension 287109-287116 ONLY if pilot GO (all
terms), control extended once and shared. Proof-only
seed 287999 (outside band, identity probe, not
judged).

## Primary + guardrails (frozen, §14 binds)

Primary: national itself (seeds reaching
nationalLive). Pilot GO: national >= control+1 AND
>=5/8 (same sizing as delaythird: decision-identical
off delay-window seeds caps possible gain; +2/8
pre-judges band luck; >=5/8 floor blocks weak-band
+1). Pooled n=16 GO: national >=10 AND >=control+2.
Guardrails vs control, pilot: wins and sat each
>=control-1; full >=control-1; wave5 >=control-1;
lost <=control+1; people deaths <=control+5; median
gameDays conditional on not-won not worse than
control by >7d (vacuous only if 0 not-won in BOTH
legs; a leg with 0 not-won against >=1 passes;
reported explicitly). Pooled guardrails:
wins/sat/full/wave5 >=control-2, lost <=control+2,
people <=control+10, median term same. Raw median
reported, not judged.
Wall reported every leg: national/table sat/full/
wins/wave4/wave5/median (raw + not-won)/lost/people.
Mechanism (reported, clock question answered even on
NO-GO): delay windows count/trigger day/reachNow/
candidateIds, third-known rate, deadline-lead rate,
waitedDays list, commit shape/day/reason per seed,
third-bond day + lag-from-trigger distribution both
legs, seedsSeasoned3/2, maxSeasoned/maxBonds/maxLead
lists, bondsFormed, seedsBond3, charterReadyDays,
charteredDays, proposals, restraint declines by
reason, suppressions, courtWarm arrived/attempts,
gift kcal, reach list, window activity (arrived
trips + proposals inside delay windows).
Pilot extension: GATE + SENSE + GUARDRAILS + primary
all pass. Any term failing is NO-GO killed-at-pilot;
extension seeds stay unspent. No re-score; metric
review in evidence.

## GATE

Flags exact per leg; instrumentErrors 0; residual 0;
caps per leg (arrived <=12, attempts <=24, gift
<=800/trip, total <=4800); restraint log all
known=true, bonds<3, term present (leadLinks>=2 or
courted or warm or reason 'shape-commit-trade');
shape log audit: <=1 delay-start + <=1 commit/seed;
control entries mode=commit, commit thresholds, no
delay-start; delayed35 entries mode=delayed35;
delay-start only bonds>=2, reachNow<3,
deadlineDay=day+35; delayed35 trade ONLY reason
'delayed35-third-known' reachNow>=3; deadline-lead
ONLY shape lead, reachNow<3, waitedDays>=35, commit
day >= delay-start day+35; third-known after
delay-start waitedDays = commit day - delay-start
day; immediate third-known waitedDays 0; leadLinks-
lead as commit; every delayed35 commit carries
numeric reachNow + candidateIds, reachNow == bonds +
candidateIds.length; suppress entries only lead
shape; zero decision on an unperceived fire. Off
identity: absent vs =0 deep-identical full seed run
AB on; commit/early/guarded/earlyguarded/urgency/
delayed decision matrix unchanged (proof script).

## SENSE

Proposals only known+opinion>=10, throttle >=7d;
askAtWarm only courted; courtWarm known+unlinked+
opinion in [-10,10), arrived spacing >=2d,
trustAtStudy>=10 when studied (audits from
delaythird); verbatim sense-read of delay-window
behavior — scholar keeps courting/asking during the
35d wait, no line claiming unperceived knowledge,
waiting reads as scouting not robotic stalling. No
new player-facing voice (log, not a line; no
[needs-eyes]).

## Panel + telemetry

Balanced panel §15: delayed35 vs control on judged
seeds, compare attached (.md/.json + before/after
.json.gz); panel instrument, bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-longdeadline-b.js: staged fixtures at
average encounter state: delayed35 reachNow<3 at
bonds=2 does NOT latch at +14 (delayed would have
lead-latched; delayed35 still waiting, delay-start
deadline +35, court/ask NOT suppressed, AB restraint
terms apply, no shape-commit-trade restraint);
commits trade when third warms inside window incl.
after day+14 (waitedDays counted, restrains cold
known fire); commits lead at +35 deadline when third
never warms (waitedDays>=35, restraint lifted,
court/ask suppressed); third warming ON deadline day
wins; immediate trade reachNow>=3 at trigger
(waitedDays 0, no delay-start); unknown/cold/linked/
declined never count or named; absent/=0/commit/
early/guarded/earlyguarded/urgency/delayed matrix
exact identity (delayed still 14d + its reasons);
inert without substrate; absent vs =0 deep identity
full seed run (AB on). Analyzer
scripts/analyze-longdeadline-b.js --selftest with
broken controls (trade reach<3, deadline-lead before
deadline / reach>=3, delay-start reach>=3, arithmetic
breach, restraint on unknown, cap breach, guardrail
breach, off-vs-off NO-GO). Driver/panel builder
cloned from delaythird under own names; theirs
unedited.
