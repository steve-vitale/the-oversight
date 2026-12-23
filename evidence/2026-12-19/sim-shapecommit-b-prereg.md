# sim-shapecommit-b — prereg (FROZEN before any sims)

Arm sim-shapecommit-b, Loop B run
fleshout-loop-b-20261219T0230Z, axis winnability-chain
blank (1) from 0130Z: shape fragmentation. Canon:
docs/CANON.md read — no hierarchy/charter canon doc
exists; hierarchy.js header + courtship wraps are canon
(per sim-restraintrelease-b). Read:
sim-restraintrelease-b.md + its prereg,
sim-askwarm-b.md, MEASUREMENT §§9-12,14-15. Loop A
territory win-plan.js/table.js untouched; mixed-shape
polity rule is a Steve-call (canon) and is NOT built
here. Territory: scripts/policies/competent.js ONLY
(policy-only) + own scripts/evidence/test files. No
flip in-arm regardless of result; every flag stays
opt-in. Shaped substrate — no organic claim.

## Why (restraintrelease, judged)

ASKATWARM+LEADRESTRAINT substrate (AB) converts pool
preservation (seedsSeasoned2 0->4, bonds 15-18,
charterReadyDays 39) but national 7->2 in every release
variant: finite 3-7 fire pool split lead/trade, mixed
2+2 seasoned = no polity, trade national needs 3
seasoned bonds (reached 2/8), third bonds land d50-87
too late to season (30d) before seat ~d86-94. Release
barely fires (1/1/4). Seasoned2 no longer binds;
national itself is the primary now. The no-canon-change
route is policy-side shape commitment: pick ONE shape
early enough that its third link can season, and stop
feeding the other shape from the same finite pool.

## Substrate + legs (one shared baseline, identical seeds)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1 (the AB
substrate). RESTRAINTRELEASE is NOT added: bonds2 was
the only release that fired materially (4 events) and
national still read 2/8; release also works directly
against trade-commit protection (it un-protects the
pool the commit is trying to finish), so it would
confound the commit mechanism. Policy competent,
horizon 150d death-aware (runDays stops on win/loss;
bonds d11-45 + 30d seasoning + national beat; never
fixed 200d).

- control: SHAPECOMMIT absent (AB substrate baseline;
  expected fragmented national ~2/8 by restraintrelease
  AB-shape reading).
- commit: SHAPECOMMIT=commit.
- urgency: SHAPECOMMIT=urgency.
- early: SHAPECOMMIT=early.

SHAPECOMMIT absent/=0/other must be exact identity with
the AB substrate (proof script, deep identity on a full
seed run + decision matrix). SHAPECOMMIT without
LEADRESTRAINT is inert for restraint terms (court/ask
suppression under lead-commit still applies only when
the full substrate flags are on — frozen: the lever
requires ASKATWARM+LEADRESTRAINT, else fully inert).

## Variants (frozen shapes, distinguishable by design)

Commit state is evaluated at each court/ask/restraint
decision from Haven's own links only (bonds = trade
peer links, leadLinks = Haven-primary active links —
both perceived own-state, never roster-fed), latched
once, logged once to ctx.shapeCommitLog
{day,mode,type:'commit',shape,bonds,leadLinks,reason}.

- commit (commit-to-first-shape-at-2): uncommitted
  until one shape reaches 2. bonds>=2 => trade shape
  (checked first: two bonds is the harder, rarer state);
  else leadLinks>=2 && bonds<2 => lead shape.
  Trade-committed: leadRestraintDecision restrains ANY
  known fire's pending lead raise while bonds<3
  (reason 'shape-commit-trade'), not only
  courted/warm/lead-cap fires — the remaining pool is
  held for the third bond. Court/ask continue at
  substrate caps. Lead-committed: courtWarmVerb and
  tradePeerVerb stop (return 0, suppression counted +
  first suppression per verb logged), and restraint
  lifts entirely (leadRestraintDecision returns null)
  so the lead polity can form past 2; existing 0-1
  bonds simply stay. Rationale for lifting restraint
  on lead-commit: preserving the pool for a trade shape
  the policy has abandoned is exactly the askwarm
  failure (restraint starving the lead realm).
- urgency (third-bond urgency, no commit): only while
  bonds==2 exactly. Court caps raised arrived 12->18,
  attempts 24->36; court spacing 2d->1d; courtWarm
  opinion floor -10->-20 (known fires only — a colder
  known fire is still a perceived fire; ask opinion
  floor stays 10 because hierarchy.js peer_binding_
  needs_courtship refuses below 10 before judgment, so
  lowering the ask floor would only burn throttle);
  trade-ask throttle 7d->2d. Every court trip /
  proposal made while bonds==2 under urgency is logged
  to ctx.shapeCommitLog {day,mode,type:'urgency-court'
  |'urgency-ask',bonds:2,...}. No restraint change, no
  suppression: this variant tests whether finishing
  speed alone beats fragmentation, without commitment.
- early (early commit): first bond before leadLinks>=2
  commits trade (bonds>=1 && leadLinks<2, reason
  'early-bond'); leadLinks>=2 && bonds<2 commits lead
  (so 1 bond + 2 lead first observed together commits
  lead — the lead shape is already formed). Trade/lead
  committed behavior identical to commit variant; only
  the trigger differs (bond 1 vs bond 2), so the pool
  is protected from ~d11-20 instead of after bond 2,
  at the price of committing on weaker evidence.

Distinguishability: commit vs early differ in commit
day/shape on any seed where bond 1 lands before
leadLinks>=2 but bond 2 lands after a lead absorption
(commit-log day/shape is the audit); urgency has no
commit state at all and only changes caps/spacing/
throttle at bonds==2. No target-vs-expiry style
decision-equivalent pair is re-run.

## Seeds (fresh band, whole-token verified)

279101-279116. Search scope (local_seed_band_
freshness): git grep whole-token \b2791(0[1-9]|1[0-6])\b
over ALL evidence/**/*.md — zero hits; git ls-files
evidence filenames — zero hits; broader \b279[0-9]{3}\b
over evidence md — zero hits, so no range notation
covers the band either; re-checked grep -r over
evidence --include='sim-*-prereg.md' --include=
'*screen*.md' and all evidence *.md for \b279[0-9]{3}\b
— zero hits. A named band is used even without a
corpus; none named this one. Numeric substrings inside
JSON corpora are not seed use. Pilot 279101-279108
(8 paired x 4 legs = 32 runs); extension 279109-279116
ONLY for a variant earning it (below), control extended
once and shared. Proof-only seed 279999 (outside band,
identity probe, not judged).

## Primary + guardrails (per variant, frozen, §14 binds)

Primary: national itself (seeds reaching nationalLive).
Pilot GO: national >=5 AND >=control+3 (fragmented AB
baseline read 2/8; lead-shape control era read 6-7/8;
5/8 = one shape restored on most seeds, +3 vs paired
control guards band luck). Pooled n=16 GO: national
>=9 AND >=control+5.
Guardrails each variant vs control, pilot and pooled:
wins/sat/full/wave5 >=control-1; lost <=control+1;
people deaths <=max(ceil(control*1.10), control+5);
median gameDays conditional on not-won >=control-10
(restraintrelease metric review: raw median punishes
winning earlier, 100->93 with wins 7->8; conditional
median keeps the survival signal without the win
penalty; if either leg has <2 not-won seeds the term
is vacuous-pass and reported as such). Raw median
reported, not judged.
Wall reported every leg: national/table sat/full/wins/
wave4/wave5/median (raw + not-won)/lost/people.
Secondary (reported, not judged): seedsSeasoned3,
seedsSeasoned2, maxSeasoned/maxBonds lists, bondsFormed,
seedsBond3, third-bond day list, charterReadyDays,
charteredDays, seasonedDays, proposals, askAtWarm
proposals, restraint declines by reason, commit
shape/day per seed, suppressions, urgency events,
courtWarm arrived/attempts/fires, gift kcal,
eligibleDays.
Pilot extension per variant: GATE + SENSE + GUARDRAILS
+ primary all pass. A variant failing any term is
killed-at-pilot; its extension seeds stay unspent.
Pooled GO per variant: GATE+SENSE+GUARDRAILS+pooled
primary. No re-score; metric review in evidence.

## GATE

Flags exact per leg; instrumentErrors 0; residual 0;
caps per leg (arrived <=12, attempts <=24, gift
<=800/trip, total <=4800 — urgency leg arrived <=18,
attempts <=36, gift total <=7200, its frozen caps);
restraint log all known=true, bonds<3, term present
(leadLinks>=2 or courted or warm or reason
'shape-commit-trade'); shape-commit log audit: commit
entries match mode thresholds (commit: trade bonds>=2
or lead leadLinks>=2&&bonds<2; early: trade
bonds>=1&&leadLinks<2 or lead leadLinks>=2&&bonds<2),
at most one commit per seed, urgency entries only
urgency leg with bonds==2, control shape log empty;
zero restraint/commit decision on an unperceived fire
(commit reads own links only). Off identity:
SHAPECOMMIT absent vs =0 deep-identical on a full seed
run with AB on (proof script); AB decision matrix
unchanged when off.

## SENSE

Proposals only known+opinion>=10 (throttle >=7d, urgency
>=2d only while bonds==2); askAtWarm only courted;
courtWarm targets known+unlinked+opinion<10 (floor -10,
urgency -20 only while bonds==2), arrived spacing >=2d
(urgency >=1d), trustAtStudy>=10 when studied (audits
kept from restraintrelease); verbatim sense-read of
bond/charter/restraint/commit lines from corpus —
truthful, no line claiming unperceived knowledge,
villagers act like people. No new player-facing voice
(decline line is existing engine voice; commit is a
log, not a line; no [needs-eyes]).

## Panel + telemetry

Balanced panel §15: best variant vs control on judged
seeds (best = national margin vs control, tie-break
seedsSeasoned3 margin, then commit>early>urgency),
compare attached; panel is instrument, bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-shapecommit-b.js: staged fixtures with
known fires + real bond/lead state (not fresh solo):
each variant fires observably (commit latch + log,
trade-commit restrains a cold uncourted known fire old
AB allows, lead-commit suppresses court/ask + lifts
restraint, early commits at bond1 where commit does
not, urgency caps/spacing/throttle/floor only at
bonds==2), unknown fire never restrained, absent/=0
AB decision matrix exact, inert without substrate,
absent vs =0 deep identity on a full seed run (AB on).
Analyzer scripts/analyze-shapecommit-b.js --selftest
with broken controls (opinion<10 proposal, restraint on
unknown fire, commit-threshold breach, urgency entry
bonds!=2, cap breach, guardrail breach, off-vs-off
NO-GO).
