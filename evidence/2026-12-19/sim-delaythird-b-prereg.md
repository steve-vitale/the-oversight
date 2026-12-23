# sim-delaythird-b — prereg (FROZEN before any sims)

Arm sim-delaythird-b, Loop B run
fleshout-loop-b-20261219T0430Z, winnability-chain
blank (2) from thirdfire 0330Z. Canon: docs/CANON.md
read — no hierarchy/charter canon doc exists;
hierarchy.js header + courtship wraps are canon (per
shapecommit/thirdfire evidence). Read:
sim-thirdfire-b.md + its prereg, MEASUREMENT
§§9-12,14-15. Loop A territory (vetpair/bundle) and
sibling sim-cabinet-b (medicine) untouched. Territory:
scripts/policies/competent.js SHAPECOMMIT section ONLY
(policy-only) + own scripts/evidence/test files. Zero
src/js. No flip in-arm regardless of result; every flag
stays opt-in. Shaped substrate — no organic claim.

## Why (thirdfire, judged)

Thirdfire guarded/earlyguarded NO-GO killed-at-pilot:
national 5->4 both vs commit control, people
guardrails breached, zero guarded trade-commits.
Immediate fallback is DEAD and is not re-run here.
The mechanism finding: at-commit known+warm is too
strict — control 282104 committed trade d28 with
reachNow=2 and no perceived candidate, then bonded
Thornfield d37 (9d later) and finished the charter
road (seasoned3, charterReadyDays 29, national).
Guarded amputated exactly that road. But commit's own
weakness stands from shapecommit: trade-committed
seeds went 0/5 national when the third fire never
arrived, while lead-committed seeds went national.
Thirdfire's metric review named this successor: a
delay guard — wait for third-known until a deadline
day, then lead. This arm builds exactly that, one
primary variant only.

## Frozen semantics (delay, from perceived state only)

New opt-in value SHAPECOMMIT=delayed. absent/=0/other
and existing commit/urgency/early/guarded/
earlyguarded values are EXACT identity with today
(deep-identity + matrix proof, below). Requires
ASKATWARM+LEADRESTRAINT else fully inert (same as
existing modes).

Reach-now (perceived only, no roster): identical
definition to thirdfire — reachNow = bonds +
|candidates|, candidates = known (knowsVillage via
playerKnowerId), unlinked, opinion >= 10, not in
decline cooldown (ctx memory or engine stamp <28d).
Unknown fires contribute nothing and are never named;
candidateIds are perceived warm fires only.

- Trigger = commit timing: first decision instant with
  bonds>=2. If reachNow>=3 at trigger: trade latches
  immediately (reason 'delayed-third-known',
  waitedDays 0).
- If reachNow<3 at trigger: NO latch. A single
  'delay-start' entry logs {day,mode,type,bonds,
  leadLinks,reachNow,candidateIds,deadlineDay} with
  deadlineDay = trigger day + 14
  (SHAPEDELAY_DEADLINE_DAYS=14). During the delay the
  policy is exactly the uncommitted AB behavior:
  courtWarm/tradePeer keep scouting/warming, lead
  restraint keeps its AB terms (courted/warm/lead-cap)
  — no new verb, no invented ability, no suppression.
  The scholar visibly keeps courting while undecided;
  that is the sense-read target.
- Each later decision instant during delay, in order:
  (1) reachNow>=3 (a third candidate became known+warm,
  or bonds reached 3) => trade latches, reason
  'delayed-third-known', waitedDays = day - trigger.
  (2) else day>=deadlineDay => LEAD latches, reason
  'delayed-deadline-lead', reachNow<3 logged,
  waitedDays = day - trigger (>=14; may exceed 14 only
  if no decision instant fell on the deadline day).
  Third-known is checked before deadline on the same
  day: a fire that warms on the deadline day counts.
- Else leadLinks>=2 && bonds<2 before any trigger
  latches lead (reason 'leadLinks>=2', as commit;
  entry carries reachNow + candidateIds for audit).
- Latched once; commit entry {day,mode,type:'commit',
  shape,bonds,leadLinks,reason,reachNow,candidateIds,
  waitedDays} (waitedDays on delayed-third-known /
  delayed-deadline-lead entries). At most one
  delay-start and one commit per seed.
- Committed behavior identical to commit/guarded:
  trade-committed restrains ANY known fire's pending
  lead raise while bonds<3 (reason
  'shape-commit-trade'); lead-committed stops
  courtWarm/tradePeer verbs (suppression counted +
  first per verb logged) and lifts restraint entirely.

Deadline 14d justification (frozen): the one finished
road's third fire bonded 9d after the commit instant
and was known+warm before that; 14d covers that
arrival with margin for court-trip spacing (>=2d) and
a decline-cooldown edge, while still leaving the
30d seasoning + national beat room before the seat
(~d90; trigger bonds d11-28 on thirdfire band, so
deadline lands ~d25-42). Longer waits pay restraint
for a pool reach=2 says may not exist and push any
lead fallback later into pool-spent territory.
Fallback = LEAD (one variant, frozen): trade fallback
at deadline would be near-identical to the commit
control (same shape, only restraint scope differed
during the window) and shapecommit trade-committed
seeds went 0/5 national; lead is the shape that
demonstrably forms national realms. Honest risk,
stated before sims: thirdfire's immediate post-bond
lead fallback formed no realm (maxLead 1/1/2,
national 0/3) — delay may not fix a spent pool. The
difference delay buys: seeds whose third fire is
merely late (282104 pattern) keep the charter road,
and during the window courting continues so lead
candidates may warm/link under AB restraint before
the fallback. If neither happens, pilot kills it.

Distinguishability: delayed vs control differ on every
seed where bonds hits 2 with reachNow<3 (control
trade-commits that day; delayed logs delay-start,
keeps courting, latches later trade or lead). Seeds
with reachNow>=3 at trigger or leadLinks-lead first
are decision-identical to control by design — the
effect is bounded to delay-window seeds, which is
why the pilot bar below is +1, not +2.

## Substrate + legs (one shared baseline, identical seeds)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1 (AB, same
shaping as thirdfire; no deviation). RESTRAINTRELEASE
absent (same justification as shapecommit/thirdfire).
Policy competent, horizon 150d death-aware (runDays
stops on win/loss; bonds d11-45 + delay 14d + 30d
seasoning + national beat; never fixed 200d).

- control: SHAPECOMMIT=commit.
- delayed: SHAPECOMMIT=delayed.

## Seeds (fresh band, whole-token verified)

283101-283116. Verified before this prereg, whole-token
(grep -rnwE '28310[1-9]|28311[0-6]'): all
evidence/**/*prereg*.md (2112 prereg files) — zero
hits (exit 1); docs/ + scripts/ (*.md, *.js) — zero
hits; hidden_files convergence-tracker.md +
sim-findings.md + lever-claims/ (forbidden/
contaminated lists live in tracker/findings) — zero
hits. Named = used; no shift needed. Pilot
283101-283108 (8 paired x 2 legs = 16 runs); extension
283109-283116 ONLY if pilot GO (all terms), control
extended once and shared. Proof-only seed 283999
(outside band, identity probe, not judged; also
whole-token zero hits in the same scopes).

## Primary + guardrails (frozen, §14 binds)

Primary: national itself (seeds reaching nationalLive).
Pilot GO: national >= control+1 AND >=5/8. Bar
justification, honestly: thirdfire warned +2-over-
commit pilot bars are near-ceiling on good bands
(commit read 5/8 there, so +2 needed 7/8; 3/8 on
shapecommit's band). Delayed is decision-identical
to control off delay-window seeds, so its maximum
possible pilot gain is the count of delay-window
seeds control loses — demanding +2 of 8 pre-judges
band luck, not mechanism. Paired identical seeds make
+1 a causal, visible-in-raw-numbers effect (§9 sniff
test), and the >=5/8 floor keeps a weak-band +1
(e.g. 2->3) from passing. Pooled n=16 GO: national
>=10 AND >=control+2 (the +2 demand moves to the
confirm, where ceiling pressure is lower).
Guardrails vs control, pilot: wins and sat each
>=control-1; full >=control-1; wave5 >=control-1;
lost <=control+1; people deaths <=control+5; median
gameDays conditional on not-won not worse than
control by >7d (vacuous only if 0 not-won in BOTH
legs; a leg with 0 not-won against a leg with >=1
passes the term; reported explicitly). Pooled
guardrails: wins/sat/full/wave5 >=control-2, lost
<=control+2, people <=control+10, median term same.
Raw median reported, not judged.
Wall reported every leg: national/table sat/full/
wins/wave4/wave5/median (raw + not-won)/lost/people.
Secondary (reported, not judged): delay-start count/
day/reachNow, commit shape/day/reason/waitedDays per
seed, deadline-lead count, delayed trade count,
seedsSeasoned3/2, maxSeasoned/maxBonds/maxLead lists,
bondsFormed, seedsBond3, third-bond day list,
charterReadyDays, charteredDays, proposals, restraint
declines by reason, suppressions, courtWarm arrived/
attempts, gift kcal, reach list.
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
shape log audit: at most one delay-start and one
commit per seed; control entries mode=commit with
commit thresholds and no delay-start; delayed entries
mode=delayed; delay-start only with bonds>=2 and
reachNow<3 and deadlineDay = day+14; delayed trade
ONLY reason 'delayed-third-known' with reachNow>=3;
deadline-lead ONLY shape lead, reachNow<3,
waitedDays>=14, commit day >= delay-start day+14;
delayed-third-known after a delay-start has
waitedDays = commit day - delay-start day; immediate
delayed-third-known (no delay-start) waitedDays 0;
leadLinks-lead as commit; every delayed commit entry
carries numeric reachNow + candidateIds with
reachNow == bonds + candidateIds.length; suppress
entries only lead shape; zero decision on an
unperceived fire. Off identity: absent vs =0
deep-identical on a full seed run with AB on, and
commit/early/guarded/earlyguarded/urgency decision
matrix unchanged (proof script).

## SENSE

Proposals only known+opinion>=10, throttle >=7d;
askAtWarm only courted; courtWarm targets known+
unlinked+opinion in [-10,10), arrived spacing >=2d,
trustAtStudy>=10 when studied (audits kept from
thirdfire); verbatim sense-read of delay-window
behavior from corpus — the scholar keeps courting/
asking during the wait (trips/proposals inside the
window counted), no line claiming unperceived
knowledge, waiting reads as a person scouting, not
robotic stalling. No new player-facing voice
(delay/commit is a log, not a line; no [needs-eyes]).

## Panel + telemetry

Balanced panel §15: delayed vs control on judged
seeds, compare attached (.md/.json + before/after
.json.gz); panel is instrument, bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-delaythird-b.js: staged fixtures at
average encounter state: delayed with reachNow<3 at
bonds=2 does NOT latch (delay-start logged, deadline
+14, court/ask NOT suppressed, AB restraint terms
still apply, no shape-commit-trade restraint);
commits trade when third warms inside window
(waitedDays counted, restrains cold known fire);
commits lead at deadline when third never warms
(waitedDays>=14, restraint lifted, court/ask
suppressed); third warming ON deadline day wins over
fallback; immediate trade when reachNow>=3 at trigger
(waitedDays 0, no delay-start); unknown/cold/linked/
declined fires never count or get named;
absent/=0/commit/early/guarded/earlyguarded/urgency
matrix exact identity; inert without substrate;
absent vs =0 deep identity on a full seed run (AB on).
Analyzer scripts/analyze-delaythird-b.js --selftest
with broken controls (delayed trade reach<3,
deadline-lead before deadline / reach>=3, delay-start
reach>=3, arithmetic breach, restraint on unknown,
cap breach, guardrail breach, off-vs-off NO-GO).
Driver/panel builder cloned from thirdfire under own
names; theirs unedited.
