# Default-ON flip for the w5seek stack — PREREG (arm sim-stackflip-a, FROZEN)

Run fleshout-20261212T1215Z Loop A, axis scale-onramp.
Base 0c82b48b1. Canon read: docs/CANON.md (no canon doc
covers stack enablement — none invented), docs/
MEASUREMENT.md §§9-12,14-15, evidence/2026-12-12/
sim-stackenable-a.md + prereg (predecessor GO pooled 16,
band 223101-116: composite 0->3 deed-only, full 0=0,
people deaths 94->99 +5 inside bar; GO earns flip arm
only, bare-process.env guard class first) and
sim-askvoice-a.md (ASKVOICE GO pooled 16, identity exact,
truth 10/10, block voice 6=residual 6; opt-in stays).
Loop B live on conversation.js/competent.js — untouched.

## Lever (exactly this, nothing else)

Fix the bare-process.env guard class AND flip defaults ON
(opt-out =0; browser-safe: no `process` at all must read
ON, catch reads ON) for exactly: W5SEEK, MEETSUPPLY,
SIGNSCHOLAR, FIRSTCONTACT, HOLDERBYPASS, DEEDPARTY,
ASKVOICE. INITSTAMP already default-ON under W5SEEK,
kept. SIGNLAUNCH, COMPWIDE, HOLDERSUCC, RANGERSTAMP,
FRAGILESWEEP, WINDOWRESTRAINT stay opt-in =1, with typeof
guards where bare (SIGNLAUNCH/COMPWIDE in win-plan.js;
SIGNSCHOLAR bare site flips). Gate sites: win-plan.js
helpers w5seekOn, deedpartyOn, askvoiceOn, meetsupplyOn,
signscholarOn, signlaunchOn, compwideOn, firstcontactOn
(+ holdersuccOn/rangerstampOn/fragilesweepOn/
windowrestraintOn already guarded, unchanged) AND
villager-agency.js inline checks (HOLDERBYPASS ~448,
MEETSUPPLY ~778). Every src/js site for these flags
grepped and converted; stale "opt-in" comments at
converted sites updated. Consequence documented in code:
historical drivers that delete these env vars now run
stack-ON unless they pin =0 (talkflip precedent).
Verdict consequence: GO => flip stays landed. NO-GO =>
default flips reverted before final commit (typeof guards
+ prereg/instruments/evidence kept), stack stays opt-in.

## Design (frozen)

Fresh band 231101-231116, re-verified by this arm:
whole-token grep over evidence/**/*.md (no hits) +
scripts/**/*.js (no hits), tracked filenames (no
whole-token hits; substring false positives only:
12311, seed2311, panel-case hashes), live claims Loop B
229/230 + sibling wave5gate 232 (no hits); only this
run's own claim names the band. Paired identical seeds,
competent policy, 120d death-aware win-truncated (median
sit ~90-95 predecessors; covers late wave-5 unlock +
deed window), encounter gear as harness stages it.
Harness substrate identical both legs (stackenable driver
family: COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host,
DOORCHOICE/DOORPERSON=1, SITVERB/DOORVOICE/DOORREACT
default-ON unset). SOLE delta is the flipped defaults:
- Control (stack explicitly OFF): W5SEEK=0 MEETSUPPLY=0
  SIGNSCHOLAR=0 FIRSTCONTACT=0 HOLDERBYPASS=0 DEEDPARTY=0
  ASKVOICE=0 SIGNLAUNCH=0 COMPWIDE=0 HOLDERSUCC=0
  RANGERSTAMP=0 FRAGILESWEEP=0 WINDOWRESTRAINT=0,
  INITSTAMP unset (inert under W5SEEK=0).
- Treatment (new defaults): W5SEEK, MEETSUPPLY,
  SIGNSCHOLAR, FIRSTCONTACT, HOLDERBYPASS, DEEDPARTY,
  ASKVOICE, INITSTAMP all UNSET (read ON by default);
  SIGNLAUNCH=0 COMPWIDE=0 HOLDERSUCC=0 RANGERSTAMP=0
  FRAGILESWEEP=0 WINDOWRESTRAINT=0 pinned both legs, so
  only the flipped defaults differ.
Driver: stackflip-driver-20261212.js (stackenable clone
+ askvoice say-capture faced5/block phrases; leg-config
assertions, treatment flags recorded as unset/null).
Analyzer: stackflip-analyze-20261212.js (stackenable
classifier + askvoice ASK_RE/BLOCK_RE; bars below).
Pilot 8 (231101-231108) both legs first; extend pooled
16 ONLY if pilot gate passes. Proof scripts/test-sim-
stackflip-a.js green pre+post corpus: unset env fires
stack staged, =0 silences it, browser-form (no process
global) reads ON, analyzer bars. Existing askvoice +
companionsupply/deedparty proofs re-run; test pinning
fixed only where the flip legitimately changes fixture.

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

Copied from stackenable bars verbatim, adapted leg names
(control vs treatment; treatment = new defaults unset).
GATE: errors 0 both legs, classifier residual 0 both
legs, equal n, recorded flags exact per leg (treatment
flipped flags recorded unset/null, pinned set =0).
MECHANISM: treatment initStamps > 0 AND (sweeps +
deedpartyLaunches + holderBypassTicks) > 0; control
initStamps = sweeps = deedpartyLaunches =
holderBypassTicks = askLines = stampLines = blockLines
= 0 (stack silence is the control identity; any control
activity is INVALID, not a delta).
PRIMARY (composite, flip must buy benefit, not just do
no harm): (full-ever + deed-met-at-sit) treatment >=
control + 2 AND full-ever treatment >= control AND
deed-met-at-sit treatment >= control - 1. Faced capped-2/
seed + pooled faced + deed-met-ever reported only.
GUARDRAILS: wins treatment >= control - 1; national >=
control - 1; wave5-unlocked >= control - 1; wave4-
unlocked >= control - 1; lost treatment <= control;
median gameDays treatment >= control - 3; starvation
treatment <= control + 2.
PEOPLE DEATHS (lives definition, organicstack-b):
people = kind person+villager. Treatment people total
<= control total + max(5, 10% of control) AND treatment
people/run <= control/run + 0.5. Monster deaths
reported as activity only, never in any guardrail;
total/village deaths reported, not judged.
VOICE: sweep voices == sweeps, stamp lines ==
initStamps, ask lines == deedpartyVoices, block lines
== deedpartyBlockVoices, both legs; sense-read sample
transcripts both legs, all stack voices truthful (ask
lines under ASKVOICE default name faced count honestly).
GO = all above. Any miss = NO-GO, no re-scoring, binding
term named, flips reverted (above).

Pilot gate (judged at pilot 8; fail = killed-at-pilot,
no extension, flips reverted): gate fail, OR mechanism
fail, OR composite treatment <= control - 2, OR full-ever
down >= 2, OR deed-met-at-sit down >= 2, OR wins/national
down > 1, OR lost treatment >= control + 2, OR
people-deaths breach (either definition), OR starvation
treatment > control + 2. Otherwise extend pooled 16 even
if pilot primary not yet met (small-n; stackenable pilot
composite was +1, pooled decided it).

## Reporting

Wall numbers both legs: national/table(sat)/full-ever/
wins/wave4+wave5-unlocked/faced capped+pooled/deed-met/
median/lost/starvation, people vs monster deaths +
death-cause shares (people causes separately). Bucket
census both legs. §15 balanced panel before/after
attached (flipped stack flags declared intervention).
Telemetry vs scale-wall baseline attempted; recorder
refusal known, report honestly, never roll baseline.
Village assessment + sense-read (villagers act like
people?). Plain organic-vs-shaped statement: deed-only
gain does not equal convergence; full-ever and wave5-
unlock named. Metric review section (§14). Convergence
state named. Findings lines for coordinator.
