# Sweep-gate census — PREREG (arm sim-sweepgate-a, FROZEN)

Run fleshout-20261212T0515Z Loop A, axis scale-onramp.
Base d0636fe03. Instrument-only; NO src change (sibling
sim-firstflip-a may flip FIRSTCONTACT default in
win-plan.js — this arm must not touch it). Residuals from
sim-firstcontact-a (GO pooled 16, opt-in): seed 203105
13 ranging days, sweep gate never opened, zero blocks
(uninstrumented why); seed 203102 wave5-unlocked, zero
fit-holder days. This arm prices both shapes on a fresh
band. Canon read: docs/CANON.md (no canon doc covers
sweep-gate cadence or holder stamping — none invented;
docs/MONSTER-WAVES.md is the wave-5 Producer canon via
predecessor), evidence/2026-12-11/sim-firstcontact-a.md
+ its prereg, src/js/win-plan.js gate code (below).

## Gate terms enumerated from code (before corpus)

firstContactDawnAsk (win-plan.js:1694), called only from
winPlanHavenTick (win-plan.js:2832), itself called only
from agencyTick (villager-agency.js:467) after upstream
gates: alive, not engaged, not on expedition, profile
wanderer/explorer (or party_launch commit), node at
Haven, not night, no indoor objective, no
expedition_launch danger trigger. Ask terms in code
order, pre-try-stamp (silent return, NO block counted):
(1) FIRSTCONTACT+W5SEEK on, plan w5seek, needWave 5;
(2) stage party|hunt; (3) holder not scholar, alive;
(4) firstContactTryDay != today; (5) faced5 < 2;
(6) unlockedWave >= 5; (7) cooldown: village
firstContactLastDay >= 5d ago or unset; (8) NO fresh
usable sign (meetAimSign: meetSigns non-Haven tile,
age <= 14d); (9) holder not away / not engaged / not on
expedition. Then firstContactTryDay = today stamps, and
post-try terms each bump firstContactBlocks: (10)
pantryDays >= 3 when measurable; (11) holder
companionLaunchable (gear-up, then armed-or-armored,
not sick, npcMaxDist >= 1, health >= 70 or heal
available) AND armed; (12) companion: first of top-3
deedpartyCandidates non-widened (trust >= 15,
wanderer/explorer, Haven-sensed, alive, not
away/engaged/expedition) who is launchable + armed
(else also firstContactNoCompanion); (13) holder
npcMaxDist >= 1; (14) sweep target != Haven tile;
(15) holder expedition actually starts; (16) companion
expedition actually starts. Success bumps
firstContactSweeps + voice, sets firstContactLastDay.
203105 shape (zero blocks, zero sweeps) therefore means
the ask never passed term (9) on any ranging day, or
winPlanHavenTick was never reached for the holder —
this census distinguishes those driver-side.

Fit holder (holderFit, win-plan.js:814): w5seek plan
needWave 5, alive, not sick, health >= 70 (away /
on-expedition fit holders count). INITSTAMP
(initStampTick, default ON under W5SEEK, piggybacks
winPlanBondsTick) stamps a holder when faced5 < 2,
uw >= 5, no living fit holder, and a candidate passes:
not scholar, holderFit, not away, at Haven, not
engaged, not on expedition, npcMaxDist >= 1, armed,
plan stage != table. 203102 shape = no candidate ever
passed, or the tick/seat-detail precondition never held.

## Design (frozen)

Fresh band 207101-207116 (no hits in Dec evidence md /
scripts grep at prereg time; coordinator-assigned),
single leg FIRSTCONTACT=1, exact firstcontact substrate
(W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP unset = default
ON, competent policy), 120d death-aware win-truncated.
Pilot 8 (207101-207108) validity check, then extend to
pooled 16 regardless of shape (census, no kill bar);
pilot stops extension ONLY if instrument invalid
(residual > 0 on pilot, errors, or classifier crash) —
fix instrument, re-run pilot seeds fresh-output, note it.
Driver: copy of firstcontact-driver-20261211.js ->
sweepgate-driver-20261212.js + record-only wraps
(winPlanHavenTick pre/post gate ledger, winPlanBondsTick
holder-set delta) + daily candidate census. No RNG in
wraps; no mutating Game calls driver-side (never
villagerGearUp / companionLaunchable — replicas read
items/health/sick/range/trust/profile only; gear-up
difference documented as replica limit). Analyzer:
sweepgate-analyze-20261212.js (pure classifier over
perseed JSON). Proof: scripts/test-sim-sweepgate-a.js.

## Classifier (frozen before corpus)

Window per seed: unlockDay (first day unlockedWave >= 5
in daily census or wave-5 unlock beat) through endDay
= min(first successful sit day, final game day)
inclusive. Never-unlocked seeds: empty window, reported
in wall numbers only. Every window seed-day exactly one
bucket, priority order:
1. deed-met — faced5 >= 2 entering the day (previous
   daily census; unlock day: that day's census).
   Transition day (deed met during day) classifies by
   gate behavior below; deedMetDay reported separately.
2. fit-holder+no-fresh-sign+sweep-fired — firstContact
   Sweeps delta > 0 that day (any holder; tag
   fired-without-fit-holder if no fit holder observed).
3. no-fit-holder — no fit holder in any intraday wrap
   or daily census that day. Sub-bucket by closest
   INITSTAMP candidate (most candidate gates passed in
   daily census; tie-break: armed, then health, then
   vid): first failed gate maps to no-stamp-candidate-
   alive (no alive non-scholar candidate) / candidate-
   unfit-hp-sick / candidate-absent-Haven (away /
   expedition / node elsewhere) / other-named:<gate>
   (engaged, range<1, unarmed, table-stage,
   eligible-but-not-stamped).
4. fit-holder+fresh-sign — fresh usable sign (non-Haven,
   age <= 14) at any holder HavenTick that day or in
   daily census, no sweep/block (directed path; tag
   tick-reached or not).
5. fit-holder+no-fresh-sign+sweep-blocked — holder
   HavenTick reached, ask evaluated, stopped at a named
   term, no sweep. Sub-bucket = first stopping term in
   code order at the first stopping tick: stage,
   cooldown, holder-busy (away/engaged/expedition at
   ask), food (pantry<3), wound (holder launchable
   replica fail: unarmed/sick/hp/range named),
   companion (no non-widened launchable+armed in top 3),
   other-named:<term> (tryday, geometry, start-failed,
   replica-mismatch). Post-try terms identified from
   tryDay stamp + blocks delta (ground truth) with term
   replica-evaluated at that tick.
6. fit-holder+no-fresh-sign+gate-never-asked — fit
   holder exists but winPlanHavenTick never called for
   any fit holder that day. Sub-why from daily census
   holder state: on-expedition / away-absent / engaged /
   profile / indoor-objective / danger-trigger /
   other-named:upstream.
7. residual — anything else (missing census day,
   unclassifiable). Must be reported; target 0.
Secondary tags (not buckets): holder expedition days,
directed launches, faced5, sign age, stage mix.

GO = residual 0 AND every bucket named AND no
other-named/replica-mismatch sub-bucket > 50% of
classified days (instrument validity). NO-GO = residual
> 0 or an unnamed bucket dominates. Census verdicts
(which term binds, zero-fit incidence) are reported
regardless; no lever lands from this arm. Successor
lever named smallest-first from the binding term.

Wall numbers every seed + pooled: national, full-ever,
wins, wave5-unlock, faced pooled, deed-met, median
gameDays, lost, deaths (+ starvation where available).
Panel N/A single-leg census (say so in evidence).
Telemetry attempted vs scale-wall baseline, reported
honestly (recorder-corpus refusal known). Sense-read:
sample holder / no-holder days, sweep + stamp voices
truthful (SENSE-TESTING LAW). Convergence state named.

Addendum (pre-corpus, classifier operationalization):
ticks stopping only on faced5>=2 (deed met mid-day) or
uw<5 (unlock mid-day, window start) classify
sweep-blocked other-named:deed-met-midday /
other-named:pre-unlock. No-fit-holder days where the
table-seat detail carries no w5 faced count (INITSTAMP
precondition absent) classify no-fit-holder
other-named:seat-detail-absent before candidate gates.
