# Companion supply for the evaluated ask — PREREG (arm sim-companionsupply-a, FROZEN)

Run fleshout-20261212T0815Z Loop A, axis scale-onramp.
Base 91f5c9098. Canon read: docs/CANON.md (no canon doc
covers companion supply for the w5seek ask — none
invented; docs/PARTY.md is party dynamics generally,
docs/MONSTER-WAVES.md wave-5 Producer canon via
predecessors), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-holderbypass-a.md + prereg and
sim-sweepcombo-a.md, code below. NO src/js change in
this arm — instruments/evidence only. Loop B live:
competent.js / conversation / party-formal untouched.

## Finding + code verification (before corpus)

Holderbypass pilot 8 (band 215101-108): bypass converted
profile never-asked 7 -> 3 into evaluated asks that
stopped at companion (bucket companion blocks 1 -> 4,
sweeps flat 4 = 4) — companion supply is the binding
post-ask term (0715Z blank 1). Metric review there:
faced-pooled punishes earlier full sit; successor uses
deed-met/full co-primary, faced capped at 2/seed.
Verified in code (src/js/win-plan.js): winPlanHavenTick
runs deedpartyDawnAsk BEFORE firstContactDawnAsk.
firstContact companion pool = deedpartyCandidates
filtered !widened (trust>=15 ranger, top-3 launchable+
armed) — companion block when none. DEEDPARTY=1
(deedpartyOn: W5SEEK + opt-in ==='1' guard form):
deedpartyDawnAsk fires only when findCompanion (old
gates) is null, then asks widened pool (trust>=10,
profile waived, Haven-sensed only, top-3 launchable+
armed), pair walks shared target, counters
deedpartyLaunches/Widened/Fallbacks, ask voice
deedpartyVoices (holder+companion named, <=1/day).
Note honestly: deedpartyDawnAsk has no uw>=5 / faced<2 /
fresh-sign / pantry / cooldown gates of its own — it can
launch earlier than a sweep would; that is the lever as
built, measured as-is. HOLDERBYPASS=1 both legs (the
evaluated ask is the substrate, not the delta).

## Design (frozen)

Assigned band 219101-219116 REJECTED on verification:
219101-219108 already used by journey-establishment
r353 (evidence md whole-token hits). Sibling arm
sim-windowrestraint-a claims 220101-220116 (run claim
file). Fresh band 221101-221116: whole-token check over
evidence/**/*.md (no hits), perseed filenames (none),
live claim files + convergence tracker (no hits).
Paired legs identical seeds: control HOLDERBYPASS=1
DEEDPARTY=0 vs armed HOLDERBYPASS=1 DEEDPARTY=1,
FIRSTCONTACT substrate exactly as holderbypass prereg:
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 SIGNLAUNCH=0
HOLDERSUCC=0 RANGERSTAMP=0 FIRSTCONTACT=1, INITSTAMP
unset (default ON), FRAGILESWEEP unset, competent
policy, encounter gear as harness stages it, 120d
death-aware win-truncated (median sit ~90-95 in
predecessors; covers late unlock + window). Driver:
companionsupply-driver-20261212.js (holderbypass driver
clone, DEEDPARTY per leg, HOLDERBYPASS=1 both legs,
record-only gate ledger unchanged). Analyzer:
companionsupply-analyze-20261212.js reusing holderbypass
gate-ledger classifier verbatim (residual must be 0) +
paired verdict below. Pilot 8 (221101-221108) both legs
first; extend pooled 16 only if pilot rule met. Proof:
scripts/test-sim-companionsupply-a.js green pre+post
corpus (widened ask fires armed / blocked control,
old-supply day never fires, voice truthful, guard form,
analyzer bars).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n.
MECHANISM: deedpartyLaunches armed > 0 AND control = 0
(vacuous identity is failure). deedpartyWidened,
deedpartyVoices, holderBypassTicks (both legs) reported.
PRIMARY (co-primary per holderbypass metric review):
companion-block days (bucket sweep-blocked/companion)
armed < control (strictly down; control >= 1 required,
else INSUFFICIENT-DATA on primary, never GO) AND
firstContactNoCompanion stat armed <= control AND
deed-met-at-sit armed >= control AND full-ever armed
>= control. Faced capped at 2/seed reported only, NOT
pooled-uncapped primary; faced pooled + deed-met-ever
reported.
GUARDRAILS: wins/national not down >1; lost not up
(armed <= control); wave5-unlocked not down >1; median
gameDays not down >3d; starvation armed <= control+2;
no-fit-holder days armed <= control.
DEATHS (both definitions): village deaths/run armed
<= control + 1.0 AND total deaths armed <= control
* 1.03. Person deaths + starvation reported.
VOICE: sweep voices == sweeps both legs; stamp lines
captured == initStamps both legs; deedparty ask lines
captured == deedpartyVoices both legs; sense-read every
sweep + stamp + ask line, all truthful (no sign claimed
on blind sweep, faced count honest, named walkers walk).
GO = all above. Any miss = NO-GO, no re-scoring. GO
does not flip any default (both flags opt-in stays;
coordinator/confirm decision).

Pilot kill (judged at pilot, no extension): gate fail,
OR mechanism fail (launches 0 armed / >0 control), OR
companion-block days armed > control, OR deed-met-at-sit
down >= 2, OR full-ever down >= 2, OR deaths breach
either definition, OR wins/national down >1. Otherwise
extend pooled 16 even if pilot primary not yet met
(small-n; companion pool was 4 days/8 seeds in
holderbypass armed leg, so pilot may under-size it).

## Reporting

Wall numbers both legs: national/table(sat)/full-ever/
wins/wave5-unlocked+faced(capped+pooled)/deed-met/
median/lost/deaths both definitions + person +
starvation. Bucket census both legs. §15 balanced panel
before/after attached (DEEDPARTY declared intervention
flag). Telemetry vs scale-wall baseline attempted;
recorder refusal known, report honestly, never roll
baseline on refusal. Village assessment + sense-read
voices (villagers act like people?). Organic-vs-shaped
plain statement. Metric review section (placeholder:
filled in evidence, §14). Convergence state named.
