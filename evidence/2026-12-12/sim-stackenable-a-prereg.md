# Organic enablement decision for the w5seek stack — PREREG (arm sim-stackenable-a, FROZEN)

Run fleshout-20261212T1015Z Loop A, axis scale-onramp.
Base 90f91fc01. Canon read: docs/CANON.md (no canon doc
covers stack enablement — none invented), docs/
MEASUREMENT.md §§9-12,14-15, evidence/2026-12-12/
sim-companionsupply-a.md + prereg (predecessor GO:
HOLDERBYPASS+DEEDPARTY pairing pooled 16, band
221101-116: companion blocks 6->2, deed 7=7, full 2=2,
deaths +0.75/run village-definition inside bar) and
sim-organicstack-b.md (metric review: people deaths =
lives definition; monster deaths = activity, never a
deaths guardrail). NO src/js change in this arm,
whatever the verdict — instruments/evidence only. Loop B
live: conversation.js / competent.js untouched.

## Question + code verification (before corpus)

The whole stack (W5SEEK, MEETSUPPLY, SIGNSCHOLAR,
FIRSTCONTACT, HOLDERBYPASS, DEEDPARTY) is opt-in
env-gated, so players never get it. Does arming it help
ORDINARY villages vs shipped defaults? Verified in code
(src/js/win-plan.js, villager-agency.js): every stack
flag is opt-in `=== '1'` (W5SEEK w5seekOn; MEETSUPPLY/
FIRSTCONTACT/DEEDPARTY/HOLDERSUCC layered on w5seekOn;
FRAGILESWEEP on FIRSTCONTACT; WINDOWRESTRAINT on
FRAGILESWEEP; HOLDERBYPASS requires W5SEEK=1 &&
HOLDERBYPASS=1). INITSTAMP is default-ON only UNDER
W5SEEK (`w5seekOn() && INITSTAMP !== '0'`), so it is
inert in the control leg — stated and asserted by
mechanism counters (control initStamps must be 0).
SIGNSCHOLAR/SIGNLAUNCH read bare `process.env` (no
typeof guard) inside meetsupplyOn-gated helpers — noted
for the flip arm; not fixed here (no src/js this arm).

## Design (frozen)

Fresh band 223101-223116: whole-token check over
evidence/**/*.md + docs/**/*.md + scripts/**/*.js (no
hits), tracked filenames (none), Loop B live claim
226/227 (no hits); only this run's own claim names the
band. Paired identical seeds, competent policy, 120d
death-aware win-truncated (median sit ~90-95 in
predecessors; covers late wave-5 unlock + deed window),
encounter gear as harness stages it. Harness substrate
identical both legs (companionsupply driver family:
COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host, DOORCHOICE/DOORPERSON
=1, SITVERB/DOORVOICE/DOORREACT default-ON unset);
sole delta is the stack flags:
- Control (shipped defaults re stack): W5SEEK=0
  MEETSUPPLY=0 SIGNSCHOLAR=0 SIGNLAUNCH=0 HOLDERSUCC=0
  RANGERSTAMP=0 FIRSTCONTACT=0 HOLDERBYPASS=0
  DEEDPARTY=0 FRAGILESWEEP=0 WINDOWRESTRAINT=0,
  INITSTAMP unset (inert, above).
- Armed (exactly companionsupply armed substrate):
  W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 SIGNLAUNCH=0
  HOLDERSUCC=0 RANGERSTAMP=0 FIRSTCONTACT=1
  HOLDERBYPASS=1 DEEDPARTY=1 FRAGILESWEEP=0
  WINDOWRESTRAINT=0, INITSTAMP unset (default ON).
Driver: stackenable-driver-20261212.js (companionsupply
clone; leg-config assertions + recorded flags; gate
ledger record-only wraps unchanged). Analyzer:
stackenable-analyze-20261212.js (companionsupply
classifier verbatim incl. ask-regex + missing-census
repairs; verdict below; people/monster deaths split,
death-cause shares, wave-4 unlock). Pilot 8
(223101-223108) both legs first; extend pooled 16 ONLY
if pilot gate passes. Proof scripts/test-sim-
stackenable-a.js green pre+post corpus (leg-config,
control stack silence vs armed activity staged,
analyzer bars incl. people-deaths guardrail).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n, recorded flags exact per leg.
MECHANISM: armed initStamps > 0 AND (sweeps +
deedpartyLaunches + holderBypassTicks) > 0; control
initStamps = sweeps = deedpartyLaunches =
holderBypassTicks = askLines = stampLines = 0 (stack
silence is the control identity; any control activity
is INVALID, not a delta).
PRIMARY (composite, enablement must buy benefit, not
just do no harm): (full-ever + deed-met-at-sit) armed
>= control + 2 AND full-ever armed >= control AND
deed-met-at-sit armed >= control - 1. Faced capped-2/
seed + pooled faced + deed-met-ever reported only.
GUARDRAILS: wins armed >= control - 1; national >=
control - 1; wave5-unlocked >= control - 1; wave4-
unlocked >= control - 1; lost armed <= control; median
gameDays armed >= control - 3; starvation armed <=
control + 2.
PEOPLE DEATHS (lives definition, organicstack-b):
people = kind person+villager. Armed people total <=
control total + max(5, 10% of control) AND armed
people/run <= control/run + 0.5. Monster deaths
reported as activity only, never in any guardrail;
total/village deaths reported, not judged.
VOICE: sweep voices == sweeps, stamp lines ==
initStamps, ask lines == deedpartyVoices, both legs;
sense-read sample transcripts both legs, all stack
voices truthful.
GO = all above. Any miss = NO-GO, no re-scoring, and
the binding term named. GO earns a flip arm only (which
must first fix the bare-process.env guard class in
win-plan.js SIGNSCHOLAR/SIGNLAUNCH/COMPWIDE before
flipping parents); NO default flip in this arm. NO-GO
keeps the stack opt-in.

Pilot gate (judged at pilot 8; fail = killed-at-pilot,
no extension): gate fail, OR mechanism fail, OR
composite armed <= control - 2, OR full-ever down >= 2,
OR deed-met-at-sit down >= 2, OR wins/national down
> 1, OR lost armed >= control + 2, OR people-deaths
breach (either definition), OR starvation armed >
control + 2. Otherwise extend pooled 16 even if pilot
primary not yet met (small-n; full-ever base rate
~2/16 armed in predecessor, pilot cannot size +2).

## Reporting

Wall numbers both legs: national/table(sat)/full-ever/
wins/wave4+wave5-unlocked/faced capped+pooled/deed-met/
median/lost/starvation, people vs monster deaths +
death-cause shares (people causes separately). Bucket
census both legs (control buckets read as the unasked
window). §15 balanced panel before/after attached
(stack flags declared intervention flags). Telemetry vs
scale-wall baseline attempted; recorder refusal known,
report honestly, never roll baseline. Village
assessment + sense-read (villagers act like people?).
Organic-vs-shaped plain statement. Metric review
section in evidence (§14). Convergence state named.
