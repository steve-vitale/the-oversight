# FIRSTCONTACT enablement confirm — PREREG (arm sim-firstflip-a, FROZEN)

Run fleshout-20261212T0515Z Loop A, axis scale-onramp.
Base 5433ff9b7. Predecessor sim-firstcontact-a (pooled 16,
band 203101-116, GO, FIRSTCONTACT opt-in stayed): faced
11->17, deed-met-at-sit 2->4, full 1->2, wins 14->15,
national 9=9, wave5-unlock 9=9, lost 2->1, median 90->92,
sweeps 10/0, deaths 1224->1263 (+39, +3.2%; panel pilot
village deaths +2/run regression_watch). Enablement
confirm owed: does the gain repeat on a fresh band
without the deaths price breaching guardrail?
Canon read: docs/CANON.md; sim-firstcontact-a.md + its
prereg (blind far sweep, no canon doc covers first-contact
ranging cadence — none invented). No new lever designed
here: this arm only confirms/flips the existing gate.

## Measurement

Paired identical seeds, fresh band 206101-206116
(whole-token `git grep -wE '20610[1-9]|20611[0-6]'` over
evidence/**/*.md scripts/*.js docs/*.md = 0 hits before
prereg). Same substrate as firstcontact arm: competent,
DOORCHOICE=1 DOORPERSON=1, DOORTIE unset, DOORVOICE/
DOORREACT unset default ON, WAITFULL/CAPFIRST unset OFF,
COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host, W5SEEK=1 MEETSUPPLY=1
SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0 HOLDERSUCC=0,
INITSTAMP unset default ON both legs; only delta
FIRSTCONTACT 0 vs 1. 120d death-aware win-truncated
(same horizon rationale as predecessor).
Driver/analyzer cloned from firstcontact lineage to dated
firstflip names (record-only wraps, daily census);
firstcontact proof scripts untouched.
Pilot 8 (206101-206108) both legs first. Extension to
pooled 16 iff pilot: errors 0 AND sweeps>=1 armed /
0 control AND facedPooled armed >= control AND no
guardrail/deaths breach below (pilot deaths judged by
same formulas at n=8). Else judged at pilot,
killed-at-pilot, no flip. Pooled 16 judged when extended.

## Bars (§14 binding, judged n)

GATE: errors 0 both legs, paired n equal.
MECHANISM: sweeps >0 armed, 0 control; voices == sweeps
armed, 0 control.
PRIMARY: facedPooled armed > control AND deedMetAtSit
armed >= control.
INSUFFICIENT-DATA: control zero fit-holder-no-contact
seed-days AND zero uw5 deed-unmet seeds.
GUARDRAILS (all): wins, national, fullEver each armed
>= control - 1; lost armed <= control + 1; wave5-unlock
armed >= control; median gameDays armed >= control - 3.
(Rationale for -1/+1/-3 vs predecessor strict bars: this
is a default-flip confirm, not a new-lever GO; one-seed
noise on a fresh band should not veto a repeating primary,
but deaths below stay strict because deaths are the named
watch. Frozen here, not adjustable after corpus.)
DEATHS GUARDRAIL, BOTH definitions (breach = NO-GO for
flip even if primary passes):
 (a) total deaths (driver deaths[] length, all kinds,
     pooled) armed <= control * 1.05;
 (b) village deaths (panel definition: balance-panel.js
     deathMetrics villageDeaths = sum of row.deaths values
     per run; verified numerically identical to driver
     total per seed on predecessor pilot) armed average
     per run <= control average + 1.0.
 Note (b) is the binding one at these magnitudes
 (pooled 16: +16 max vs +5% ~ +60); both reported.
VOICE: sweep lines captured == sweeps, read for sense
(SENSE-TESTING LAW): name holder+companion+direction,
truthful faced count, claim no sign/location.
GO = all pass at judged n incl. deaths. GO flips
FIRSTCONTACT default-ON in src/js/win-plan.js only
(!=='0' pattern, =0 exact old, still under W5SEEK),
proof scripts/test-sim-firstflip-a.js (default-on /
=0-old / voice), commit [needs-eyes]. NO-GO: no src
change, lever stays opt-in, kill classified (concept /
incidence / guardrail / deaths / voice).
§15 balanced panel attached (scripts/balance-panel.js,
competent, judged-n seeds, 120d, before=FIRSTCONTACT=0
after=1, --intervention-flags FIRSTCONTACT) as
instrument, not judge — except village-deaths definition
above, cross-checked against panel rows. Telemetry-check
vs scale-wall baseline attempted; refusal noted honestly,
baseline not rolled if refused.
