# Vetseek: perception-clean wave-4-seek party — PREREG (arm sim-vetseek-a, FROZEN)

Run fleshout-20261212T0015Z Loop A, axis scale-onramp,
base 578106ea5, branch sim-vetseek-a. Sibling
sim-holdersucc-a owns win-plan.js holder stamping; this
arm's win-plan.js hunks are minimal and named below.
Loop B owns bond-initiation.js + competent.js — untouched.
Predecessor: sim-unlocksit-a (pooled 16, band 191101-116):
never-unlock 7/11 deed-unmet-at-sit, ALL readiness5-defer
veterans short (raw standing 220-365 vs bar 200, gated
pinned 199 for 17-44d, wave-4+ kills 0-1, fight-gate
wave-4 seek 0/16 seeds); unlock day = second-living-
veteran day 7/8. Gate-party audit of that corpus (this
arm, pre-prereg): every wave-4 gate event party size 1-2,
never 3 — the existing SEEK branch demands a trio, all
armed+armored, trick known, so seek is structurally
unreachable on this substrate (trio formation is gated
behind VETREENGAGE=1, not in substrate; plan needWave=4
is set only by seed-from-fight). Villagers avoid wave-4
(outmatched) and kills are incidental.
Canon read: docs/CANON.md, docs/MONSTER-WAVES.md (wave 4
Mirror Draft standing>=100, HP 850-1500 dmg 35-95; wave 5
standing>=200 + wave-4 faced; readiness demand wave5
armored4/armed6/tricks3/veterans2 — veterans demand 2 is
Steve's bar, NOT tuned here), docs/MEASUREMENT.md
§§9-15, sim-unlocksit-a prereg+evidence. No canon doc
covers veteran-seeking; none invented — the lever extends
the w5seek idiom one draft down.

## Lever (env-gated VETSEEK=1; =0/unset exact old behavior)

When veterans are the binding term — standingDeferral(5)
deferred (capped standing >= t5 200, readiness short)
AND readiness5 short includes 'veterans' AND living
veterans < 2 — a plan-holder at Haven who is not
w5seek-stamped and not a table-stage veteran retargets
their plan at wave 4 (plan.vetseek, needWave=4, stage
party if armed+armored else gear; hunt kept) IF a wave-4
species is known through heard channels only: own agency
know.fought, villageSlain (fire knowledge), deed-ledger
wavesFaced, villageLastSeenDay (read if present, never
stamped by this lever). NEVER a worldMonsters scan
(perception law). The Suburb is never a vetseek target
(leave-counter, unkillable by fighting — fleerepair2
canon). No heard wave-4 species = no stamp, no seek.
Voice: once per veterans-count state (0, then 1) per
village, truthful counts, naming the shortfall and the
party intent. Stand-down: stamp clears when veterans
>= 2 or the deferral lifts.
Trio formation for vetseek-stamped needWave>=4 plans
only, reusing the VETREENGAGE machinery: second-companion
pick (brain dawn candidate + winPlanSecondCompanion),
launch (brain depart mirror + winPlanDepart launchParty
+ homebody fill), depart-fitness membership. All other
gates stand (trust>=15, Haven-sensed, launchability,
armed/ammo fitness, trick gate in winPlanFightGate,
outmatched avoid for <3 or ungeared). Fight gate: the
existing SEEK branch fires for the trio; vetseek seek
contacts counted (vetseekContacts). Encounter-gear law:
party of 3 armed+armored or no forced contact — never
solo, never un-geared.
Files: src/js/win-plan.js (vetseek tick/voice/heard-target
+ trio gate conditions + ontology rule line — minimal,
sibling holder-stamping hunks untouched),
src/js/villager-brain.js (trio pick/launch/fitness gate
conditions only). No standing/readiness/win-price change.

## Substrate (exact unlocksit directed baseline, both legs)

Competent policy, DOORCHOICE=1 DOORPERSON=1, DOORTIE unset,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host), W5SEEK=1, MEETSUPPLY=1,
SIGNSCHOLAR=1, DEEDPARTY=0, SIGNLAUNCH=0. Control leg
VETSEEK=0, armed leg VETSEEK=1 — the only difference.
120d cap, death-aware win-truncated (unlocksit horizon:
contains unlock ~d45-93, sit ~d90-101).

## Seeds

Pilot 194101-194108, confirm 194109-194116, paired
before/after identical seeds both legs. Whole-token
freshness verified before prereg: git grep -lwE
'19410[1-9]|19411[0-6]' over evidence/*/sim-*-prereg.md,
scripts/*.js, docs/*.md = 0 hits; live lever-claim names
this band for this arm (sibling 195101-116, Loop B
192101/193101 bands not used).
Extension rule (frozen): extend pilot 8 -> pooled 16 iff
pilot mechanism fires (armed wave-4 gate seek events > 0
and > control) AND pilot guardrails hold (wins/national
armed not down >1, lost armed not up >1) AND instrument
errors 0 both legs. If mechanism is 0 on pilot, kill at
pilot (no confirm spend on an invisible effect, §9).
Judged pooled 16 when extended; pilot-only verdict
otherwise, named as such.

## Definitions (frozen)

Binding day = daily row defer5.deferred and rd5.short
includes 'veterans'. Binding seed = >=1 binding day.
Vetseek stamp seed = armed daily plans carry vetseek
stamp on >=1 day (control must be 0 by construction).
Wave-4 seek event = gateEv wave=4 ret='seek'. Trio
launch = partyTrios stat / launched party size 3 in
depart records. Veterans>=2-ever = max daily rd5.veterans
>= 2. Wave5-unlocked = max daily unlockedWave >= 5 (beat
cross-check). Wall: national/full-ever/sat/wins,
wave4/wave5-unlocked, deed-met at sit (facedW5>=2),
median survival (gameDays), lost, death causes incl.
starvation share, villager combat deaths (§14c).

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- MECHANISM (pilot gate + pooled): armed wave-4 seek
  events > 0 on binding seeds and > control pooled;
  pooled armed seek total >= 4. Control seek is expected
  ~0 (unlocksit 0/16) but judged paired, not assumed.
- PRIMARY: pooled wave5-unlocked count armed >= control
  + 2 (of 16). Secondary (reported, not a substitute):
  veterans>=2-ever armed vs control, pin-199 days,
  unlock day distribution.
- GUARDRAILS (breach = NO-GO even if primary met):
  wins armed not down >1; national not down >1; lost
  not up >1; starvation deaths not up >2 pooled; median
  survival not down >5d; villager combat deaths reported
  (§14c co-primary read, investigate if up >25%).
- ENABLEMENT: pooled GO -> flip default ON (VETSEEK=0
  exact old, proof re-run); NO-GO/killed-at-pilot stays
  opt-in VETSEEK=1, no default change.
- §15 panel: balance-panel competent, judged seeds, 120d,
  substrate env both legs, VETSEEK 0 vs 1; compare .md
  attached. Panel is instrument, bars above are judge.
- Telemetry: telemetry-check vs scale-wall baseline on
  per-seed glob attempted; LOUD lines reported, baseline
  NOT rolled on refusal.
- Sense-test: vetseek voice lines truthful (counts match
  daily rd5), no verbatim robotic repetition beyond the
  once-per-state design; seek parties geared (gate party
  3, all armed+armored by gate construction — verify in
  transcripts/gate records); village assessment >=2 seeds;
  metric review + convergence line mandatory.

## Proof

scripts/test-sim-vetseek-a.js: perception-clean fixtures
(no heard wave-4 => no stamp; know.fought wave-4 =>
stamp; villageSlain-only => stamp; suburb-only heard =>
no stamp; standing-not-clearing => no stamp; veterans>=2
=> stand-down), env-off identity (VETSEEK=0/unset: no
stamp, no voice, no trio pick, gate unchanged), trio
pick only for vetseek-stamped plan, voice once-per-state
truthful counts, gate seek counted for vetseek trio and
outmatched avoid preserved for pair. No concurrent jest;
cache /tmp/jest-cache-sim-vetseek-a if jest used at all.
Driver scripts/vetseek-driver-20261211.js (unlocksit
clone, LEG=control|armed, refuses overwrite, out
evidence/2026-12-11/perseed-vetseek-a/); analyzer
scripts/vetseek-analyze-20261211.js.
