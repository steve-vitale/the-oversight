# Combined FIRSTCONTACT+FRAGILESWEEP enablement — PREREG (arm sim-sweepcombo-a, FROZEN)

Run fleshout-20261212T0715Z Loop A, axis scale-onramp.
Base 098d6a7c0. Frozen before any judged sims.
Canon: docs/CANON.md read; no canon doc covers
first-contact sweep cadence or sweep restraint pricing
(predecessor preregs said same) — none invented.
docs/MEASUREMENT.md §§9-12,14-15 govern.
This arm is enablement measurement only: NO src change,
no default flip in this arm whatever the result.

## Question and predecessors

Does the combo (FIRSTCONTACT=1 + FRAGILESWEEP=1) vs
no sweep (FIRSTCONTACT=0) keep the contact gain within
the deaths price?
- sim-firstcontact-a (203101-116 pooled): GO opt-in —
  faced 11->17, deed-met-at-sit 2->4, wins 14->15,
  full 1->2, deaths +39 watch.
- sim-firstflip-a (206101-108 pilot): primary repeated
  (faced 10->13, deed 2->3) but village deaths
  +2.625/run breached +1.0 bar — NO-GO killed-at-pilot.
- sim-fragilesweep-a (212101-116 pooled): restraint vs
  unrestrained — withheld 10d/1 seed, village deaths/run
  -0.375 (bar -0.5, NO-GO magnitude), faced 29=29,
  deed 7=7 retained. Restraint prices no-gain sweeps
  where it binds; enablement price of combo unproven.

## Corpus (frozen)

Fresh band 216101-216116 (coordinator whole-token
checked preregs/claims/tracker/findings: no hits).
Paired identical seeds: control FIRSTCONTACT=0
FRAGILESWEEP=0 vs armed FIRSTCONTACT=1 FRAGILESWEEP=1.
Substrate: W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1
DEEDPARTY=0 SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP
default ON, competent policy, 120d death-aware
win-truncated (predecessor sit/lost typically d85-106;
120 covers unlock->sit window, dead villages stop).
Driver/analyzer cloned from fragilesweep/firstflip
lineage to sweepcombo names; driver refuses overwrite.
Pilot 8 (216101-108) both legs first; extension rule
below decides pooled 16 vs killed-at-pilot.

## Bars (§14 binding; judged at pooled 16 if extended,
## else at pilot 8 with primary read at pilot scale)

GATE: errors 0 both legs (gate residual 0), paired n
equal.
MECHANISM: sweeps > 0 armed, 0 control; withheld
counted both legs (armed withheld may be 0 — counted
and reported, not required >0: this arm judges combo
enablement, fragility binding frequency was the
fragilesweep question; withheld=0 armed is reported
as restraint-never-bound, it does not alone NO-GO).
PRIMARY (pooled 16): faced pooled armed >= control + 3
AND deed-met-at-sit armed >= control.
DEATHS GUARDRAIL, BOTH definitions (either breach =
NO-GO even if primary passes):
 (a) village deaths/run (panel definition, = driver
     deaths[] length per run, cross-checked on panel)
     armed <= control + 1.0;
 (b) total deaths pooled armed <= control * 1.03.
GUARDRAILS: wins, national, full-ever, wave5-unlock
each armed >= control - 1 (not down >1); lost armed
<= control (not up); starvation armed <= control + 2.
Person deaths and median gameDays reported for sense.
VOICE: sweep voices = sweeps both legs (control 0),
withheld voices captured == fragileSweepVoices armed,
0 control; sense-read truthful (names holder +
companion + direction, truthful faced count, claims
no sign/location; withheld lines name true pantry
days, claim no sign).
INSUFFICIENT-DATA: control zero fit-holder-no-contact
seed-days AND zero uw5 deed-unmet seeds.
PILOT KILL/EXTENSION (explicit): pilot judged first.
KILL at pilot (no extension, judged at pilot 8) if
pilot village deaths/run armed > control + 2.0
(deaths breach >+2/run) OR pilot faced pooled armed
<= control. Else extend to pooled 16 and judge there.
Note pilot kill bar (+2.0) is looser than pooled bar
(+1.0): pilot only screens out a clear repeat of the
firstflip breach shape; pooled bar binds the verdict.
GO = all bars pass at judged n. GO means: recommend
flipping BOTH FIRSTCONTACT and FRAGILESWEEP default-ON
in a successor arm — do NOT flip in this arm; the flip
needs its own default-equivalence proof (=0 exact-old,
default path = armed path). NO-GO = both stay opt-in.
Miss on any bar at judged n = NO-GO, no re-scoring;
metric review section required either way; kill
classified per §14a.
§15 balanced panel attached (scripts/balance-panel.js,
competent, judged-n seeds, 120d, before=combo flags
off, after=both on, --intervention-flags
FIRSTCONTACT,FRAGILESWEEP) as instrument, not judge.
Telemetry vs scale-wall baseline attempted; refusal
noted honestly, baseline NOT rolled on refusal.
Proof scripts/test-sim-sweepcombo-a.js green pre+post:
combo flags off = control path (exact-old: no sweeps,
no withheld, no voices), combo on sweeps/withholds
per predecessor fixtures, voice truthful. Predecessor
proofs test-sim-firstcontact-a.js /
test-sim-fragilesweep-a.js re-run as regression.
