# sim-charterready-b — prereg (frozen before analysis)

Arm sim-charterready-b, Loop B run
fleshout-loop-b-20261218T2230Z, axis winnability-chain
blank (2): charter-ready / third seasoned bond conversion
census. Census/analyzer only: ZERO src/js, new files named
*charterready-b* only. Sibling sim-opinionrejudge-b owns
hierarchy.js/competent.js/opinionwarm scripts; Loop A owns
win-plan.js. Canon read: docs/CANON.md (no hierarchy/
charter canon doc exists — hierarchy.js header + courtship
wraps are the canon), evidence/2026-12-18/
sim-opinionwarm-b.md + prereg, evidence/2026-12-12/
sim-chartercourt-b.md, docs/MEASUREMENT.md §§9-12,14-15.
Root-cause first, no new system (§14b substrate first).

## Question / prior numbers (opinionwarm pooled n=16)

Early proposals 0->4, bonds formed 6->5, seasoned
bond-days 58->215, charter-ready days 0->0, eligible days
7->2, seeds maxBonds>=3 1->0 (control->treatment). Why
does seasoned-bond supply never convert to charter-ready
/ a third seasoned bond?

## Definitions, exactly from code

- Corpus `charterReady` (daily trade.charterReady) =
  `ladderCapstoneReady('trade_charter').ready`
  (driver tradeSnap): ready iff >=1 active trade link with
  `chartered=true` AND scaleRank national/global
  (src/js/ladder.js:501,514-520; reason no-sealed-charter /
  scale-short / ready). It is NOT "3 seasoned bonds".
- `chartered=true` is set only when the national charter
  beat is signed/bargained (src/js/hierarchy.js:3395,3409),
  and that beat's trade polity needs >=3 SEASONED trade
  links (`_tradePolity`, src/js/hierarchy.js:2569).
- Seasoned (`_linkSeasoned`, src/js/hierarchy.js:243):
  active, age >=30d, trust >=40 (trade links form at
  trust 30, so tending required).
- Eligible (daily trade.eligible) = policy
  `tradePeerEligible` (scripts/policies/competent.js:989):
  not over/exiled/joined, no pendingCounter, bonds<3,
  capstone undelivered, and (regional+ OR CHARTERCOURT
  early with leadLinks>=2); peer must be known
  (knowsVillage), opinion>=10, no active link of any kind,
  outside 28d decline cooldown. Proposal itself
  (`_proposePeer`, hierarchy.js) additionally judges:
  score>=55 link, 35-54 counter, <35 decline (-5 opinion).
  Policy throttle >=7d between proposals.

So conversion needs, in order: a 2nd and 3rd known
unlinked opinion>=10 peer while bonds<3 -> proposals ->
links -> each seasoned (30d + trust40) simultaneously ->
trade polity at the national beat -> sign -> chartered ->
charter-ready at national+. Any break is a blocker class.

## Corpus (no new seeds)

Primary: evidence/2026-12-18/perseed-opinionwarm-b/
opinionwarm-b-{control,treatment}-s269201..269216.json
(32 seed-legs; flags TRADEPEER=1 CHARTERCOURT=1
COURTWARM=1 both legs, OPINIONWARM absent/=1 — shaped
substrate, labelled as such; horizon 150d death-aware
per that prereg).
Secondary, same daily.trade fields (bondList, seasoned,
chartered, eligible, charterReady/charter, leadLinks,
rank) + ctx.tradePeerLog: evidence/2026-12-12/
perseed-chartercourt-b/ (250101-250108 x2; TRADEPEER=1,
CHARTERCOURT absent/=1; NO daily.trade.villages field —
candidate-level subcauses unobserved there) and
perseed-courtwarm-b/ (254101-254108 x2; TRADEPEER=
CHARTERCOURT=COURTWARM=1 both legs; villages present).
Secondary corpora are classified with the same tree where
fields allow and reported separately; they never enter
the actionable denominator. If a required field is absent
from the PRIMARY corpus, stop and report
substrate-missing instead of running sims. No new seeds
in this arm regardless (§14: no measurement arm on a
proven constraint without a new lever; this is a census
of existing evidence).

## Frozen taxonomy (residual-0, deepest blocker)

Every seed-leg gets exactly one primary class = the
furthest conversion stage reached, judged in this order.
`other` requires a named reason; an unnamed/other
residual >0 fails the census (analyzer asserts).

1. `ready` — charterReadyDays>0.
2. `three-seasoned-unsealed` — maxSeasoned>=3, never
   ready. Subcause: chartered=0 always (beat never staged/
   signed: national timing, polity shape, absorption) vs
   chartered>0 but scale-short.
3. `three-bonds-unseasoned` — maxBonds>=3, maxSeasoned<3.
   Subcause per unseasoned bond at end: age<30 (formed too
   late vs horizon/sit), trust<40 at age>=30 (tending),
   bond lost/broken before seasoning.
4. `proposal-declined` — maxBonds<3 and the last proposal
   toward the next bond declined or counter-walked with
   no later bond formed.
5. `eligible-no-proposal` — maxBonds<3, >=1 eligible day
   (eligible non-empty) after the last bond formation (or
   ever if 0 bonds) with no proposal on/after the first
   such day. Subcause from fields: throttle window,
   pendingCounter, capstone delivered, game over/sat
   before next ask, unexplained (named).
6. `candidate-opinion-short` — maxBonds<3, no eligible
   day after last bond, but a known unlinked village
   existed on a gate-open day (leadLinks>=2 or regional+)
   after last bond, its opinion always <10. Record max
   such opinion + whether it was ever courted
   (courtWarmLog target) + its later fate (lead-absorbed
   day / still unlinked at end).
7. `no-candidate` — none of the above. Subcause:
   `absorbed` (gate opened, but every known village was
   already linked on every gate-open day after last bond),
   `gate-never-open` (leadLinks<2 and pre-regional all
   run), `lost-early` (village lost before gate could
   open), `candidate-unobserved` (secondary corpus
   without villages field only).
8. `other-<named>` — anything else, named in the row.

Also recorded per seed-leg (not classes): bonds formed,
maxBonds, maxSeasoned, seasoned bond-days, eligible days,
proposals by outcome, first leadLinks>=2 day, regional /
national first days, sit/win/lost day, per-bond timeline
(other, formed day, seasoned first day or never, trust at
seasoning/end, opinion of that village at seasoning from
villages field, link state at end), per-village fate
(first known, first opinion>=10, linked day + kind
trade/lead/other, courted trips), candidate pool size
over time (known unlinked count on gate-open days).

## Bars (binding, §14)

- GATE: 32/32 primary files, seed/leg filename==in-file,
  instrumentErrors 0, flags exact as above, residual 0
  (every seed-leg classified, no unnamed other),
  analyzer recounts charterReadyDays / seasonedDays /
  eligibleDays / bonds from daily rows and matches the
  opinionwarm pooled totals quoted above (58->215,
  0->0, 7->2, bonds 6->5) or the mismatch is reported
  as a finding, not silently re-scored.
- ACTIONABLE (the verdict bar): a blocker class (2-7)
  is actionable iff it holds >=5 opinionwarm TREATMENT
  seed-legs, OR >=40% of treatment seed-legs with
  maxSeasoned>=2 (vacuous-false if that denominator is
  0). Actionable verdict additionally requires a ranked
  perception-clean lever sketch (villager/scholar acts
  only on perceived villages/opinion; no roster-fed
  shortcut, no new system) with a prereg sketch for the
  next arm. Otherwise verdict = parked (diffuse
  blockers) or substrate-missing (fields absent).
- SENSE: proposal/bond/charter-voice lines quoted
  verbatim from says[] and judged (people courting /
  absorbing neighbours vs counters); any voice line that
  claims a charter road the census shows impossible is
  flagged.
- Wall quoted from corpus per leg (national / table sat /
  full / wins / wave5 faced-or-unlocked / median gameDays
  / lost / people deaths), shaped-substrate flags named
  (TRADEPEER/CHARTERCOURT/COURTWARM/OPINIONWARM); no
  organic-play claim from this substrate. No panel (§15
  is for before/after lever comparisons; this arm changes
  no code and runs no sims — stated, not skipped silently).

## Instruments

scripts/analyze-charterready-b.js (--selftest with
synthetic broken controls: unclassified row must trip
residual, charterReady recount must catch a doctored
daily row, each taxonomy class exercised) writing
evidence/2026-12-18/charterready-b-analysis.json;
scripts/test-charterready-b.js proof (taxonomy order,
actionable-bar arithmetic, corpus gate on real files).
Evidence evidence/2026-12-18/sim-charterready-b.md:
verdict, taxonomy table both legs (+secondary), wall,
village assessment, metric review, ranked next lever +
prereg sketch, findings list for coordinator backlog.
Convergence: converging | converged | parked |
killed-at-pilot (census: actionable=converging).
