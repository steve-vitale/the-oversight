# sim-thirdfire-b — prereg (FROZEN before any sims)

Arm sim-thirdfire-b, Loop B run
fleshout-loop-b-20261219T0330Z, axis winnability-chain
blank (1) from shapecommit 0230Z. Canon: docs/CANON.md
read — no hierarchy/charter canon doc exists;
hierarchy.js header + courtship wraps are canon (per
shapecommit evidence). Read: sim-shapecommit-b.md + its
prereg, MEASUREMENT §§9-12,14-15. Loop A territory
win-plan/table/ask-sweep untouched. Territory:
scripts/policies/competent.js SHAPECOMMIT section ONLY
(policy-only) + own scripts/evidence/test files. Zero
src/js. No flip in-arm regardless of result; every flag
stays opt-in. Shaped substrate — no organic claim.
Heartbeat at start: registry lock held >120s, heartbeat
skipped per brief (noted, not blocked on).

## Why (shapecommit, judged)

Shapecommit all NO-GO killed-at-pilot: commit/early
national 1->3 (bar >=5/+3), urgency 1=1. Inside commit:
lead-committed seeds national 3/3 (maxLead 3/5/6, one
full seat), trade-committed 0/5 national, seasoned3 0,
third bonds d79/d80 or never, charterReadyDays 0.
Warm-known reach exactly 2 fires on 6/8 seeds — the two
that bond d11-19 — and the third candidate mostly never
becomes known+warm before the seat ~d90. Commitment
protects a third fire that never arrives; restraint
declines (20 shape-commit-trade) guard an empty pool
while the lead realm that demonstrably goes national
starves. Early protection finished exactly one road
(279102 third bond d25, seasoned3, charterReadyDays 29).
Next blank (1): commit only when a third candidate is
already known+warm, else fall back to lead-commit.
This arm builds that guarded variant. It does not build
third-fire supply (discovery/warming reach) — that is
the other half of blank (1) and stays open.

## Frozen semantics (guard, from perceived state only)

New opt-in values SHAPECOMMIT=guarded and
SHAPECOMMIT=earlyguarded. absent/=0/other and existing
commit/urgency/early values are EXACT identity with
today (deep-identity proof, below). Requires
ASKATWARM+LEADRESTRAINT else fully inert (same as
existing modes).

Reach-now (perceived only, no roster): at the commit
decision instant,
  reachNow = bonds + |candidates|
where candidates = other villages (not haven) that are
ALL of: known to the player (knowsVillage via
playerKnowerId — the same perception gate tradePeer/
courtWarm/restraint use), unlinked (linkWith null),
opinion >= 10 (TRADEPEER_OPINION_MIN, the existing warm
definition; analyzer reach counts known+unlinked+
opinion>=10 distinct fires), and not in decline
cooldown (ctx.tradePeerDeclined memory <28d or engine
courtshipDeclined stamp <28d — own perceived memory,
mirroring tradePeerEligible). Bonded fires count via
bonds (they were warm-known reach that converted);
lead-linked fires count for neither (linked). No
unperceived fire is read for identity: unknown fires
contribute nothing and are never named in any log;
candidateIds in the log are perceived warm fires only.

- guarded (commit timing + guard): trigger order as
  commit. bonds>=2 => guard check: reachNow>=3 latches
  trade (reason 'guarded-third-known'); reachNow<3
  latches LEAD immediately (reason
  'guarded-no-third', fallback logged with reachNow +
  candidateIds). Else leadLinks>=2 && bonds<2 latches
  lead (reason 'leadLinks>=2', as commit).
- earlyguarded (early timing + guard): trigger order
  as early. bonds>=1 && leadLinks<2 => guard check:
  reachNow>=3 latches trade (reason
  'earlyguarded-third-known'); reachNow<3 latches LEAD
  immediately (reason 'earlyguarded-no-third', fallback
  logged). Else leadLinks>=2 && bonds<2 latches lead.
  Note reachNow>=3 at bonds==1 needs TWO warm unlinked
  candidates already perceived — deliberately strict:
  early's one finished road (279102) protected a fire
  that warmed later; this variant refuses that bet and
  takes the lead realm instead. That refusal is the
  experiment, stated before sims.
- Latched once, logged once to ctx.shapeCommitLog
  {day,mode,type:'commit',shape,bonds,leadLinks,reason,
  reachNow,candidateIds} (reachNow/candidateIds present
  on every guarded/earlyguarded commit entry, trade or
  fallback or leadLinks-lead; absent on existing modes,
  preserving their exact log shape).
- Committed behavior identical to commit/early:
  trade-committed restrains ANY known fire's pending
  lead raise while bonds<3 (reason
  'shape-commit-trade'); lead-committed (including
  guard fallback) stops courtWarm/tradePeer verbs
  (suppression counted + first per verb logged) and
  lifts restraint entirely. No delay-until-third, no
  deadline: immediate fallback is frozen because
  shapecommit's lead seeds went national precisely by
  lifting restraint early (d15/28/41), and a waiting
  variant would keep paying restraint for a pool that
  reach=2 on 6/8 seeds says is not coming. A delay
  variant is a successor arm if this kills.

Distinguishability: guarded vs control differ on every
seed where bonds hits 2 with reachNow<3 (control
trade-commits, guarded lead-falls-back same day);
earlyguarded commits at bond 1 (lead fallback unless
two warm candidates already perceived) where guarded/
control are still uncommitted. Commit day/shape/reason/
reachNow is the audit. No decision-equivalent pair.

## Substrate + legs (one shared baseline, identical seeds)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 ASKATWARM=1 LEADRESTRAINT=1 (AB, same as
shapecommit; no deviation). RESTRAINTRELEASE absent
(same justification as shapecommit: it un-protects the
pool trade-commit finishes). Policy competent, horizon
150d death-aware (runDays stops on win/loss; bonds
d11-45 + 30d seasoning + national beat; never fixed
200d).

- control: SHAPECOMMIT=commit (the guardrail-passing
  predecessor variant is the baseline — NOT bare AB;
  the question is whether guarding commit beats commit).
- guarded: SHAPECOMMIT=guarded.
- earlyguarded: SHAPECOMMIT=earlyguarded.

## Seeds (fresh band, whole-token verified)

282101-282116. Verified before this prereg: git grep
-nwE '28210[1-9]|28211[0-6]' over '*.md',
evidence/**/*.md, docs/**/*.md, scripts/**/*.md — zero
hits (exit 1); same over scripts/*.js +
scripts/policies/*.js — zero hits; grep -rnw over
hidden_files convergence-tracker.md + sim-findings.md
— zero hits; lever-claims/ — only this run's own claim
file naming the band. No shift needed. Pilot
282101-282108 (8 paired x 3 legs = 24 runs); extension
282109-282116 ONLY for a variant passing pilot GO,
control extended once and shared. Proof-only seed
282999 (outside band, identity probe, not judged).

## Primary + guardrails (per variant, frozen, §14 binds)

Primary: national itself (seeds reaching nationalLive).
Pilot GO: national >= control+2 AND >=5/8. (Control is
commit, which read 3/8 national on the shapecommit
band; +2 guards band luck, 5/8 = guarded shape restored
on most seeds.) Pooled n=16 GO: national >=10 AND
>=control+4.
Guardrails each variant vs control, pilot: wins and
sat each >=control-1; full >=control-1; wave5
>=control-1; lost <=control+1; people deaths
<=control+5; median gameDays conditional on not-won
not worse than control by >7d (vacuous only if 0
not-won in BOTH legs; otherwise each leg's median over
its not-won seeds, a leg with 0 not-won against a leg
with >=1 passes the term — winning everything cannot
fail a survival median; reported explicitly). Pooled
guardrails: wins/sat/full/wave5 >=control-2, lost
<=control+2, people <=control+10, median term same.
Raw median reported, not judged.
Wall reported every leg: national/table sat/full/wins/
wave4/wave5/median (raw + not-won)/lost/people.
Secondary (reported, not judged): commit shape/day/
reason/reachNow per seed, fallback count, trade-commit
count under guard, seedsSeasoned3/2, maxSeasoned/
maxBonds/maxLead lists, bondsFormed, seedsBond3,
third-bond day list, charterReadyDays, charteredDays,
proposals, restraint declines by reason, suppressions,
courtWarm arrived/attempts, gift kcal, reach list.
Pilot extension per variant: GATE + SENSE + GUARDRAILS
+ primary all pass. A variant failing any term is
NO-GO killed-at-pilot; its extension seeds stay
unspent. No re-score; metric review in evidence.

## GATE

Flags exact per leg; instrumentErrors 0; residual 0;
caps per leg (arrived <=12, attempts <=24, gift
<=800/trip, total <=4800 — no urgency leg here);
restraint log all known=true, bonds<3, term present
(leadLinks>=2 or courted or warm or reason
'shape-commit-trade'); shape log audit: at most one
commit per seed; control entries mode=commit with
commit thresholds (trade bonds>=2, lead leadLinks>=2
&& bonds<2) and no reachNow field required; guarded
trade entries ONLY with reachNow>=3 and reason
'guarded-third-known', guarded fallback entries shape
lead reason 'guarded-no-third' with reachNow<3 logged,
guarded leadLinks-lead as commit; earlyguarded trade
ONLY reachNow>=3 reason 'earlyguarded-third-known' at
bonds>=1&&leadLinks<2, fallback shape lead reason
'earlyguarded-no-third' reachNow<3; suppress entries
only lead shape; every guarded/earlyguarded commit
entry carries numeric reachNow + candidateIds array
with reachNow == bonds + candidateIds.length; zero
commit/restraint decision on an unperceived fire
(candidateIds perceived warm only; restraint known
only). Off identity: absent vs =0 deep-identical on a
full seed run with AB on, and commit/early decision
matrix unchanged (proof script).

## SENSE

Proposals only known+opinion>=10, throttle >=7d;
askAtWarm only courted; courtWarm targets known+
unlinked+opinion in [-10,10), arrived spacing >=2d,
trustAtStudy>=10 when studied (audits kept from
shapecommit); verbatim sense-read of bond/charter/
restraint/commit lines from corpus — truthful, no line
claiming unperceived knowledge, villagers act like
people. No new player-facing voice (commit/fallback is
a log, not a line; no [needs-eyes]).

## Panel + telemetry

Balanced panel §15: best variant vs control on judged
seeds (best = national margin vs control, tie-break
seedsSeasoned3 margin, then guarded>earlyguarded),
compare attached (.md/.json + before/after .json.gz);
panel is instrument, bars judge. Telemetry-check vs
scale-wall baseline attempted; refusal/LOUD quoted
verbatim; baseline not rolled.

## Proof

scripts/test-thirdfire-b.js: staged fixtures at
average encounter state (known fires, real bond/lead
state, warm candidates — not fresh solo): guarded
blocks trade-commit when reachNow<3 and falls back to
lead behavior observably (restraint lifted on a warm
fire old commit restrains, court/ask suppressed,
fallback logged with reachNow); guarded permits
trade-commit when third known+warm (restrains cold
known fire, reason guarded-third-known); earlyguarded
same at bond1 (needs two warm candidates; one warm
candidate falls back); unknown/cold/linked/declined-
cooldown fires never count as candidates and are never
named; absent/=0/commit/early/urgency decision matrix
exact identity; inert without substrate; absent vs =0
deep identity on a full seed run (AB on). Analyzer
scripts/analyze-thirdfire-b.js --selftest with broken
controls (guard trade with reachNow<3, fallback with
reachNow>=3, reachNow arithmetic breach, restraint on
unknown, cap breach, guardrail breach, off-vs-off
NO-GO). Driver/panel builder cloned from shapecommit
under own names; theirs unedited.
