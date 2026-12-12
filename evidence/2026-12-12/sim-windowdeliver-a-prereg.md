# Deliver-in-window retest (SOLESHORT) — PREREG (arm sim-windowdeliver-a)

Run fleshout-20261212T1515Z Loop A, axis scale-onramp,
arm 1. Base 3bd956edc. Frozen BEFORE any corpus sims.
Canon read: docs/CANON.md, docs/TABLE.md (full/lesser
seat pricing), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-fulldeed-a{,-prereg}.md
(successor 1), evidence/2026-12-11/sim-soleshort-a
{,-prereg}.md. No canon doc covers ladder-capstone
delivery timing specifically (TABLE.md covers the table
generally, capstone delivery not at all) — ground truth
is src/js/table.js + progression.js + ladder.js and the
two predecessor evidence files. POLICY-ONLY: zero src/js
change. conversation.js (Loop B) and src/js/win-plan.js
(sibling sim-dawnask-a) untouched.

## Question

SOLESHORT=1 (scripts/policies/competent.js soleShortVerb:
deliver first deliverable capstone during the floor-wait
only when seat lesser, preview not ready, ladder peak
>= 3, deed terms waves/contests/crises/stageOk/foodDeeds
all met, scale free) was NO-GO at pilot 2026-12-11 on
mechanism frequency (full 1v0, deliveries 1 < bar 2)
BEFORE the stack defaults shipped. Fulldeed census
2026-12-12 under shipped defaults: deed-met 9/16, full
3/16, 6 deed-met-but-lesser ALL capstone-undelivered,
payable window missed 2 (expected +2 full). Question:
under shipped defaults, does SOLESHORT=1 paired convert
deed-met villages to full without cost?

## Gate audit vs fulldeed successor spec (documented gap)

Successor spec: deliver when deedGateReady().ok +
ladder peak >= 3 + capstone payable-ready during the
floor-wait. SOLESHORT as landed is WIDER on one term
and equal-or-narrower elsewhere: scale is FREE (deed
terms waves/contests/crises/stageOk/foodDeeds met,
scale recorded strict-sole vs capstone+scale), so it
also delivers in the capstone+scale sub-window the
successor spec excludes; it additionally requires seat
lesser + preview not ready (the floor-wait itself) and
payable >= 2 for tribute. Tested AS-IS, not silently
widened or narrowed; deliveries are split strict-sole
(scale met = successor-spec case) vs scale-remaining
in the analyzer so the successor-spec subset is priced
separately. No new env gate.

## Substrate / seeds / horizon (frozen)

Paired identical seeds, competent only. Both legs
shipped stack defaults exactly as fulldeed/stackflip
treatment driver: flipped stack flags UNSET (= ON:
W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/
HOLDERBYPASS/DEEDPARTY/ASKVOICE, INITSTAMP unset),
harness substrate talk/partystart/tierstrike/counter/
court-host/doorchoice/doorperson on, sitverb/doorvoice/
doorreact default ON, other opt-ins pinned =0
(SIGNLAUNCH/COMPWIDE/HOLDERSUCC/RANGERSTAMP/
FRAGILESWEEP/WINDOWRESTRAINT/WAITFULL/CAPFIRST/RETEND/
RETEND2/FLEESTAY/VETPAIR). SOLE variable: control
SOLESHORT=0, treatment SOLESHORT=1. Driver cloned from
fulldeed-driver-20261212.js (daily gate-distance
census retained both legs, pure reads) + delivery
before-snapshot (priceSnapshot at every
ladderDeliverCapstone call) so in-window delivery is
auditable from the snapshot, not census days.
Fresh band 239101-239116, verified whole-token by this
worker before corpus: grep -rw each seed over
evidence/*/sim-*-prereg.md = zero hits all 16; range
forms 23910x/23911x/239101-239116/239101-116 zero hits;
live lever-claims assign 239101-239116 to this arm
(sibling sim-dawnask-a 240101-240116, Loop B
238101-238116). No collision, no shift.
Pilot 239101-239108 paired (16 runs); confirm extends
239109-239116 paired (pooled 16/leg) ONLY if pilot
gate passes. Horizon 120d death-aware win-truncated
(reachability question, §10 150-200 guide capped by
measured sits d90-98 on fulldeed/soleshort bands and
win truncation; dead/won villages stop; never fixed
200d). Matches fulldeed horizon for comparability.

## Bars (binding, §14 — miss = NO-GO, never re-scored)

GATE (both phases): corpus complete both legs,
instrument errors 0, flags exact (flipped unset,
opt-ins =0, SOLESHORT sole difference), stack mechanism
fires (initStamps+sweeps+launches > 0 each leg).
PILOT GATE (extension): in-window deliveries treatment
>= 1 AND full-ever treatment >= control AND no
catastrophic wall drop (sat, wins, national each
>= control - 1). Fail = killed-at-pilot, no confirm
spend, classify per §14a.
PRIMARY (pooled 16): full-ever treatment >= control + 2.
MECHANISM (pooled): in-window deliveries treatment
>= 2 (before-snapshot: seat lesser, preview not ready,
peak >= 3, waves/contests/crises/stageOk/foodDeeds
true, tribute payable >= 2, delivery day < sit day),
with >= 1 converting seed: treatment full AND control
twin sat lesser with capstone undelivered at sit.
GUARDRAILS (pooled, binding): national treatment
>= control - 1; wins >= control - 1; sat >= control - 1;
people deaths treatment <= ceil(1.10 x control);
median gameDays treatment >= control - 5; lost
treatment <= control + 1; wave5-unlocked >= control - 1.
VOICE: every treatment in-window delivery voiced by the
game's own delivery lines; silent/lying = guardrail
fail. Sense-test delivery + audit voice (truthful
lesser/full naming).
GO = GATE + PRIMARY + MECHANISM + all GUARDRAILS.
GO authorizes flipping SOLESHORT default ON in
scripts/policies/competent.js only (=0 exact old,
proof updated, [needs-eyes] — changes sit outcome).
NO-GO = opt-in stays, no flip, classify §14a
(concept-dead / metric-broken / substrate-missing).

## Panel / telemetry / proof

§15 balanced panel scripts/balance-panel.js before
(SOLESHORT=0) / after (=1), competent, pooled seeds if
extended else pilot seeds, 120d, substrate env,
SOLESHORT declared intervention flag; compare .md
attached to evidence. Panel has no full-vs-lesser
metric — instrument only, bars judge (§15).
Telemetry-check vs scale-wall baseline attempted
(body step 10); recorder-corpus refusal is the known
pattern — record verbatim, baseline NOT rolled.
Proof scripts/test-sim-windowdeliver-a.js pre-corpus:
SOLESHORT off/unset identity (zero reads/writes,
throwing fake Game), on delivers only in window
(strict-sole + scale-remaining), refuses outside (any
deed term unmet / peak < 3 / preview ready / seat not
lesser / payable < 2 / already delivered / table done
/ over), honest refusal stands one attempt, real-game
delivery pays 2 veterans and voices truthfully,
real-game =0 leaves capstone undelivered. Proof must
fail on a broken gate (broken controls) and pass on
the real verb — observable effect, not no-throw.
Evidence evidence/2026-12-12/sim-windowdeliver-a.md:
verdict vs bars, wall numbers both legs
(national/table-sat/full/full-ever/wins/wave5/deed-met/
median/lost/people deaths+causes), village assessment,
sense-test, metric review (§14), findings lines,
convergence state (converging | converged | parked |
killed-at-pilot).
