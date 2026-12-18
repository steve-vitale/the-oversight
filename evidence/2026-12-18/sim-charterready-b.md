# sim-charterready-b — evidence (charter-ready conversion census)

Arm sim-charterready-b, Loop B run
fleshout-loop-b-20261218T2230Z, axis winnability-chain
blank (2). Frozen prereg:
evidence/2026-12-18/sim-charterready-b-prereg.md
(391041e61, before analysis); analyzer+proof+analysis
fef55cac1. Census only: zero src/js, no new seeds, no
sims. Canon: docs/CANON.md — no hierarchy/charter canon
doc exists; hierarchy.js header + courtship wraps are the
canon. docs/MEASUREMENT.md §§9-12,14-15 read. No panel
(§15 is before/after lever comparison; this arm changes
no code — stated in prereg).
Correction to prereg: courtwarm-b flags are COURTWARM
absent control / =1 treatment (not both legs); analyzer
spec corrected to the corpus, taxonomy unchanged.

## Verdict: ACTIONABLE — candidate-opinion-short 13/16

The frozen actionable bar is met by one class:
`candidate-opinion-short` holds 13 of 16 opinionwarm
treatment seed-legs (>=5 clause; the >=40%-of-
maxSeasoned>=2 clause is vacuous — that denominator is
0, no treatment seed ever held 2 seasoned bonds).
Convergence state: **converging** (census sense: the
blocker is named, counted, and lever-shaped).

Root cause in one paragraph: seasoned-bond supply never
converts because there is never a second or third bond
to season. The candidate pool is ~4 initial fires;
the lead road absorbs them as subordinates (61 lead
links treatment, upper-median link day d16) while
courtship warms one fire at a time. Warming works —
7 treatment fires reached opinion>=10 known+unlinked —
but every one warmed BEFORE the ask gate opened
(leadLinks>=2, d14-19), and 5 of 7 were lead-absorbed
2-5 days after warming, before the gate let the policy
ask. The 4 early bonds that did form all seasoned
exactly 30 days later (trust 53-100 at seasoning);
seasoning, trust-tending, declines (0), eligible-but-
unasked days (0 after last bond), and the sealing beat
never bind in treatment — those stages are simply never
reached. After a first bond, the remaining initial fires
are all lead-linked within 2 days (269209: bond d14,
last fire lead d16; 269215: bond d23, last fire lead
d25), so sequential courtship of a second fire has no
pool left. Splinter fires arrive late and cold
(best post-bond candidate opinion treatment:
[4,2,4,9,0,5,0,-,0,7,7,2,0,0,-,-], never >=10).

## Definitions (from code, prereg-frozen)

`charterReady` = `ladderCapstoneReady('trade_charter')`
ready: >=1 chartered trade link AND national/global
(src/js/ladder.js:501,514-520). Chartered is set only
at the national charter beat sign/bargain
(src/js/hierarchy.js:3395,3409), whose trade polity
needs >=3 seasoned trade links (_tradePolity,
hierarchy.js:2569); seasoned = age>=30d + trust>=40
(_linkSeasoned, hierarchy.js:243). Eligible =
tradePeerEligible (scripts/policies/competent.js:989):
known, opinion>=10, unlinked, bonds<3, regional+ or
CHARTERCOURT leadLinks>=2.

## Gate

32/32 primary files, seed/leg filename==in-file,
instrumentErrors 0, flags exact (TRADEPEER=1
CHARTERCOURT=1 COURTWARM=1 both legs, OPINIONWARM
absent/=1), residual 0 in all 64 seed-legs across three
corpora, zero ready/seasoned/bonds recount mismatches
inside daily rows. Recount vs opinionwarm pooled totals
exact on raw rows: seasonedDays 58->215, charterReady
0->0, eligible 7->2, bonds 6->5. Deduped census days
give seasonedDays 55->211; the difference is exactly
16 duplicate census rows per leg (1/seed) that the
opinionwarm analyzer counted twice — a corpus wart,
reported, not re-scored. Analyzer --selftest 10/10
(incl. broken controls: unclassified row trips
residual, doctored charterReady caught); proof
scripts/test-charterready-b.js 8/8.

## Taxonomy (deepest blocker, residual-0)

Primary opinionwarm-b, n=16/leg, shaped substrate
TRADEPEER/CHARTERCOURT/COURTWARM both legs,
OPINIONWARM treatment only:

| class | control | treatment |
|---|---|---|
| ready | 0 | 0 |
| three-seasoned-unsealed | 0 | 0 |
| three-bonds-unseasoned | 1 (age<30) | 0 |
| proposal-declined | 0 | 0 |
| eligible-no-proposal | 0 | 0 |
| candidate-opinion-short | 13 (all best-candidate lead-absorbed) | 13 (11 lead-absorbed, 2 still-unlinked) |
| no-candidate/absorbed | 2 | 3 |
| other | 0 | 0 |

Secondary, same tree, reported separately:
chartercourt-b (250101-108, TRADEPEER=1, CHARTERCOURT
absent/=1, no villages field): no-candidate/
candidate-unobserved 8/8 both legs, bonds 1=1,
eligible days 1=1, charter-ready 0. courtwarm-b
(254101-108, TRADEPEER/CHARTERCOURT=1, COURTWARM
absent/=1): candidate-opinion-short 6/8 control,
8/8 treatment; no-candidate/absorbed 2/0; bonds 1=1.
The shape is the same in every corpus: conversion dies
at candidate supply, never downstream.

## Mechanism detail (treatment)

Warm fires (opinion>=10, known, unlinked, daily census):
269202 Stonebridge warm d10, lead-absorbed d13, gate
(lead2) d14; 269212 Emberhold d10 -> lead d13, gate
d19; 269211 Stonebridge d11 -> lead d16, gate d16;
269214 Ashford d11 -> lead d14, gate d17; 269208
Ashford d15 -> lead d17, gate d17 (a second fire,
Thornfield, then bonded d20); 269207 Ashford d11 ->
trade d17 (gate d16, just in time); 269209 Emberhold
d11 -> trade d14 (gate d14). Two more early bonds
(269215 Ashford d23, census max known-unlinked opinion
9) formed on intraday opinion 11 the daily census
missed — census lag, noted in metric review.
Per-bond timeline treatment: 269209 Emberhold formed
d14 seasoned d44 (trust 53, opinion 17 at seasoning);
269207 Ashford d17->d47 (100, 15); 269208 Thornfield
d20->d50 (100, 13); 269215 Ashford d23->d53 (72, 17);
269216 The Hungry Road II d83, unseasoned at sit d92
(trust 68). All present at end, none chartered.
Control bonds are the late road: 269201 three bonds
d36/d46/d63 (splinter + two initial fires at regional,
opinion 16-18), first two seasoned d66/d76, third
would season ~d93 after the d90 sit — the only
three-bonds seed in 64, killed by sit timing, not
trust (100). 269211 two splinter bonds d80/d87,
unseasoned, trust 25-26.
Courtship caps bind second-fire supply too: treatment
arrived-trip cap (6) hit on 5/16 seeds, attempt cap
(12) on 5/16; targets per seed 1-4 fires but arrived
trips concentrate on the first fire (4 visits to warm).
Distinct villages ever seen treatment: 3-6 per seed
(mostly the 4 initial + 0-2 splinters).

## Wall (quoted from corpus, shaped substrate)

Opinionwarm pooled n=16, control -> treatment:
national 12->13, table sat 14->16, full 2->2, wins
14->16, wave4 16->16, wave5 unlocked 8->10 (faced
4->9), median gameDays 93->92, lost 2->0, people
deaths 103->97. Chartercourt n=8 both legs identical:
national 8, sat 8, full 0, wins 8, wave5 unlocked/
faced 4/4, median 93, lost 0, people 47. Courtwarm
n=8 control->treatment: national 7->6, sat 7->7, full
2->1, wins 7->7, wave5 4->2 (faced 4->2), median 93,
lost 1->1, people 53->55. No organic-play claim:
every leg carries TRADEPEER/CHARTERCOURT (and mostly
COURTWARM) opt-ins; ordinary villages reaching
national/winning is not measured by this census.

## Sense-read (verbatim)

Bond lines read as people bringing a bargain home:
"📜 Dante brings it home: a CHARTER with Emberhold —
pooled trade routes, tariff income, and the clause in
plain ink: no mutual defense. The relationship starts
at trust 30." (269209 d14); same template Jacob/Ashford
d17, Nora/Thornfield d20, Desmond/Ashford d23,
Rahul/The Hungry Road II d83 — honest, named, stamped.
The charter-road voice (CHARTERVOICE) fired 0 times in
treatment and once in control (269211 d80: "Zoltan:
\"We keep saying the table wants a deed. The charter
road is a deed: one of three trade bonds held, and The
Red Table II is known to us and warm enough to ask…\"")
— it requires regional+ with a warm unlinked peer, a
state treatment never reaches because absorption
finishes first. So in the very runs where a villager
could name the road early (warm fire, d10-15), nobody
does; the road is named only on the late splinter road.
No decline lines exist to quote (0 declines); proposals
were 11/11 link across primary legs — the judge never
binds at opinion>=10 in this corpus.

## Village assessment

Treatment villages are strong lead-shaped realms that
sit and win (16/16 sat, 0 lost) with exactly one early
trade friend seasoning quietly beside three subordinate
fires. Who thrived: the linkers — lead absorption by
~d14-16 builds the realm that wins lesser seats.
What's missing is not warmth, trust, or time: it is a
second and third fire left unabsorbed long enough to
court. The charter road and the lead road compete for
the same four fires, and the lead road is faster
(one proposal vs four courtship visits) and gated
earlier. Blank documented, not filled (census arm):
ask-gate timing vs absorption, and lead-restraint /
sequential courtship as the pool lever.

## Metric review

The taxonomy held; residual 0 without forcing. Two
instrument notes for the next run: (1) daily census
lags intraday opinion — 269215/269208 proposals at
opinion 11 show census max 9, so warm-fire counts from
census are a floor; audit warm state from proposal/
trip logs too. (2) Duplicate census rows (1/seed-leg)
inflate raw seasoned-days by 3-4 per leg; dedupe by
day in future analyzers and say so in the prereg.
Charter-ready days as a headline metric is near-useless
until bond count moves: it is four stages downstream
of the binding constraint. Next arm's primary should
be bond-count/seasoned-count, charter-ready secondary.

## Ranked next levers (perception-clean, no new system)

1. **Ask-at-warm (gate timing).** When a known unlinked
   fire the scholar has courted reaches opinion>=10,
   let the trade ask fire then — drop/waive the
   leadLinks>=2 floor for that fire (policy-side;
   sibling owns competent.js). Census arithmetic: 5
   warm fires were lead-absorbed pre-gate; asking at
   warm day converts up to 4-5 more first bonds
   (bonds 5 -> ~9-10/16). Alone it still yields one
   bond per seed — necessary, not sufficient.
2. **Lead-restraint + sequential courtship (pool).**
   While the charter road is pursued (bonds<3), restrain
   lead proposals to fires not being courted / cap lead
   links at 2, and after each bond retarget courtship
   to the next known unlinked fire with caps raised for
   3 fires (arrived 6->12, attempts 12->24, spacing
   kept). This is the only lever that creates a second
   and third bond from the initial pool. Risk: lead
   realm delayed — guardrail national/wins/sat.
3. **Charter-road voice early.** Name the road when a
   courted fire warms (pre-regional), so the player
   sees the choice the policy is making. Voice-only,
   [needs-eyes]; does not move sim numbers alone.

Prereg sketch for lever 1+2 combined arm (next run,
fresh band, pilot 8 paired, TRADEPEER/CHARTERCOURT/
COURTWARM/OPINIONWARM=1 both legs pending sibling
rejudge, sole delta ask-at-warm + restraint/sequential
overlay): primary = seeds with maxSeasoned>=2 (pilot
GO >=3 and >=control+3) with maxBonds>=3 and
charterReadyDays secondary; guardrails national/wins/
sat/full/wave5 >=control-1, lost <=control+1, median
>=control-5, people <=max(+10%,+5); sense = proposals
only known+opinion>=10, lead-restraint never blocks a
fire the scholar hasn't perceived, lines quoted.
Horizon 150d death-aware (bonds d~15-45 + 30d seasoning
+ national beat).

## Findings for coordinator (sim-findings)

- [open] 2026-12-18 — charter — conversion dies at
  candidate supply, not seasoning/sealing: treatment
  candidate-opinion-short 13/16, no-candidate/absorbed
  3/16, declines/eligible-no-proposal/three-seasoned
  all 0; every early bond seasoned in exactly 30d
  (sim-charterready-b).
- [open] 2026-12-18 — chartercourt — ask gate
  leadLinks>=2 opens after absorption: 7/7 warm fires
  warmed pre-gate (d10-15), 5/7 lead-absorbed 2-5d
  after warming before the gate opened; ask-at-warm is
  the ranked lever (sim-charterready-b).
- [open] 2026-12-18 — charter — pool competition:
  ~4 initial fires, lead absorbs ~3 by d14-16, trade
  gets <=1; after first bond remaining fires lead-link
  within 2d, so no second-fire courtship pool without
  lead-restraint (sim-charterready-b).
- [open] 2026-12-18 — chartervoice — road voice fired
  0x treatment / 1x control: regional+ warm-unlinked
  state never occurs once absorption finishes; voice
  is silent exactly when the early choice exists
  (sim-charterready-b) [needs-eyes].
- [open] 2026-12-18 — census instrument — duplicate
  daily census row 1/seed-leg inflates raw seasoned-
  days (58/215 raw vs 55/211 deduped); daily census
  also lags intraday opinion (proposals at 11, census
  max 9 on 269208/269215) (sim-charterready-b).
