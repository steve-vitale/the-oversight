# Initial stamp — PREREG (arm sim-initstamp-a, FROZEN)

Run fleshout-20261212T0215Z Loop A, axis scale-onramp.
Base 89578a809. Predecessor sim-holdersucc-a (pooled 16):
NO-GO, zero succession events; all 20 no-fit runway days
were PRE-FIRST-STAMP lag (195112 never stamped in 23d
runway; stamp path requires plan-holder HavenTick).
Metric-review next arm, verbatim intent: stamp a
Haven-sensed armed villager whenever deed unmet + uw5 +
no fit holder, no predecessor needed — subsumes the
succession shape, same perception channel. Sibling
sim-vettrick-a touches win-plan.js in its own tree; this
arm's hunks stay in the holder-stamping region.
Canon read: docs/CANON.md, docs/TABLE.md (seat/deed),
docs/MONSTER-WAVES.md (wave 5 Producers),
docs/MEASUREMENT.md §§9-15,
evidence/2026-12-11/sim-holdersucc-a.md + prereg,
sim-unlocksit-a.md. No canon doc covers initial holder
stamping; none invented.

## Root cause (from holdersucc, before any corpus)

w5seek stamping is opportunistic per plan-holder
HavenTick (wanderer/explorer at Haven only); nobody is
responsible for "a fit holder exists". Lag 1-9d on 5/7
wave-5-unlocked seeds, never-stamp on 195112. HOLDERSUCC
cannot act pre-first-stamp (no predecessor by design).

## Lever (env-gated INITSTAMP, =0/unset exact old)

initstampOn = W5SEEK=1 AND INITSTAMP=1 (measurement);
default-ON flip (on unless INITSTAMP=0, still under
W5SEEK) only on pooled GO. Tick piggybacks
winPlanBondsTick head, after holderSuccTick (agency
calls it every tick). Conditions, all required:
unlockedWave>=5; deed unmet (tableSeat detail.w5 faced
<2; faced unknown = no stamp); NO living fit w5seek
holder exists. Fit = w5seek plan needWave 5 + alive +
health>=70 (launchability bar) + not sick (away/on-
expedition fit holders count — doing the job). No seat
gate and no predecessor requirement: the three
conditions above are the whole trigger, matching the
primary incidence definition below. Candidate:
Haven-sensed villager (atHaven filter, the HOLDERSUCC/
findCompanion perception precedent — roster iterated
but only sensed-at-Haven people eligible), alive, not
scholar, health>=70, not sick/away/engaged/on-
expedition, npcMaxDist>=1, armed (geared), existing
plan not table-stage. Ranking deterministic, no RNG:
existing plan holder first, then armored, then health
desc, then vid (HOLDERSUCC ranking). Stamp mirrors
w5seekTick fields (needWave 5, w5seek, heard target via
w5seekHeardTarget, node null, party [], holdSinceDay
-1, stage party/gear by gear) + plan.initStamp {day,
faced}; creates plan if none. Voice: one say() line
naming the person taking up the errand, truthful faced
count, no seat-offer claim; deterministic rotation, no
RNG. Stats initStamps/initVoices. Does NOT write
holderSuccMemory and does not change HOLDERSUCC,
deed bars, win prices, or readiness. No eligible
candidate = no stamp, no voice (honest; retried next
tick).

## Measurement

Paired identical seeds, fresh band 198101-198116
(whole-token check before prereg: single
`git grep -w -I -E '198101|...|198116'` over evidence
scripts docs = exit 1, 0 hits). Substrate exactly
holdersucc: competent, DOORCHOICE=1 DOORPERSON=1,
DOORTIE unset, DOORVOICE/DOORREACT unset default ON,
WAITFULL/CAPFIRST unset OFF, pinned talk/partystart/
tierstrike/counter/court (COMPETENT_TALK/PARTYSTART/
TIERSTRIKE/COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=
host), W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0 both legs; only delta
INITSTAMP 0 vs 1. 120d death-aware win-truncated
(unlock ~d45-93, sit ~d90-108 per unlocksit/holdersucc;
contains full runway). Driver/analyzer cloned from
holdersucc lineage (scripts/initstamp-{driver,analyze}-
20261211.js) + initStamp stats; outputs initstamp-*.
Pilot 8 paired (198101-198108) first. Extension rule
(frozen): extend to pooled 16 if (a) pilot mechanism
fires (armed initStamps>=1) and pilot guardrails hold,
or (b) pilot control no-fit runway = 0 (incidence
absent — pooled adjudicates incidence), or (c) pilot
primary passes but a guardrail breaches (pooled
adjudicates the breach). Stop at pilot only on decisive
NO-GO: stamps>=1 AND primary fails AND guardrail
breach. Pilot instrument invalid => fix, rerun pilot
same seeds, same rule. Judged pooled 16 when extended.
§15 panel: balance-panel competent, pilot 8 seeds,
120d, substrate env, before INITSTAMP=0 after =1,
intervention declared; attach compare md/json + panel
gz; never commit cases/. Telemetry-check vs scale-wall
baseline attempted on armed per-seed glob; recorder
refusal known; baseline NOT rolled on refusal.

## Definitions (frozen)

Fit holder: daily holder alive, health>=70, not sick.
No-fit runway days: daily rows uw>=5, faced<2 (daily
seat detail w5), zero fit holders, day <= sit/end.
(No seat condition — this arm can act on every such
day; holdersucc's lesser-seat restriction is dropped
because the trigger drops it.) Incidence seed: control
no-fit runway >=1 day. Init stamp: stats.initStamps
(armed only).

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- GATE: corpus complete both legs, instrument errors 0.
- MECHANISM fixture (proof test): stamp fires with no
  predecessor (no holder, no memory), voiced naming the
  person + truthful count; INITSTAMP=0/unset exact old
  (no stamp, no voice); fit holder exists => no stamp;
  deed met (faced>=2) / uw<5 => no stamp; unarmed or
  unfit (health<70/sick) candidates not stamped, no
  eligible => no stamp/voice; second tick no double
  stamp; unfit existing holder + fit candidate => stamp
  (succession shape subsumed).
- PRIMARY field: pooled no-fit runway days armed <
  control AND armed initStamps>=1 pooled AND control
  stamps 0. If control pooled no-fit runway = 0: field
  verdict INSUFFICIENT-DATA (not concept-dead, not GO);
  env stays opt-in.
- GUARDRAILS pooled: wins, national, full-ever, faced
  pooled, deed-met-at-sit armed >= control each; lost
  armed <= control; starvation deaths armed <= control;
  median gameDays armed >= control.
- VOICE: armed initVoices == initStamps == captured
  init lines; control 0; sampled lines name the real
  stamped person, truthful faced count, no verbatim
  robotic repeat beyond template rotation.
- GO = GATE + MECHANISM + PRIMARY + GUARDRAILS + VOICE
  on pooled 16. GO flips INITSTAMP default ON (under
  W5SEEK); else stays opt-in, code+evidence land as
  measured.
- Wall every report: national/table/full/wins/wave5-
  unlocked/faced/deed-met/median/lost/deaths/starvation
  both legs. Sense-test + village assessment + metric
  review + convergence line mandatory. Findings lines
  for coordinator.
