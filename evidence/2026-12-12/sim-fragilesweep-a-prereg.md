# Fragility-priced FIRSTCONTACT restraint — PREREG (arm sim-fragilesweep-a)

Run fleshout-20261212T0615Z Loop A, axis scale-onramp.
Frozen before corpus. Canon: docs/CANON.md skimmed; no
canon doc covers sweep restraint pricing — design below
is from firstflip/sweepgate/firstcontact evidence, not
invented canon. FIRSTCONTACT default NOT flipped in this
arm regardless of result (enablement confirm is successor).

## Finding priced

firstflip (206101-108 pilot): primary repeated (faced
10->13, deed 2->3) but village deaths +2.625/run breached
+1.0 bar; seed 206104 sweep d57 bought contact/deed at
person deaths 7->17, starvation 0->4 (cluster d78-79,
incl. sweep companion), still sat lesser. Existing gate
pantry>=3 did not prevent it. 206107 sweep on already-
converting seed lost full-ever, no contact gain. Kill
class = deaths price, not concept.

## Lever (frozen definition)

FRAGILESWEEP=1 layered on FIRSTCONTACT=1; unset/=0 =
EXACT old FIRSTCONTACT behavior (no new state writes,
no voice, no counters).
ONE primary fragility definition: village fragile iff
pantryDaysEstimate() < 7 at the dawn ask. Justification:
a sweep sends 2 villagers away 20 day-parts (~5 days)
who forage nothing meanwhile; the old 3-day gate is
shorter than the trip itself, so a village can legally
sweep on a pantry that runs dry before the pair returns
— 206104's post-sweep starvation cluster is that shape.
7 days = trip length + 2-day buffer. pantryDaysEstimate
is village-local state the holder can see (the pantry),
perception-law clean; no roster/death-ledger magic.
Restraint = withhold today's sweep only; ask re-runs
daily, so sweep is delayed until margin recovers, not
denied. Withheld days counted (fragileSweepWithheld);
holder voices the restraint truthfully naming pantry
days, at most once per 5 days per holder
(fragileSweepVoices). pantryDays null (no estimate fn)
fails open to old behavior, documented.

## Corpus (frozen)

Fresh band 212101-212116 (whole-token git-grep across
evidence/scripts/docs: only kcal values 212110/212114 in
old perseed JSON, no seed use; 208=journey r349,
209=roletrim, 210=journey r350, 211=sibling rangerstamp).
Paired identical seeds: control FIRSTCONTACT=1
FRAGILESWEEP=0 (unrestrained) vs armed FIRSTCONTACT=1
FRAGILESWEEP=1. Substrate as firstflip/sweepgate:
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP default ON,
competent policy, 120d death-aware win-truncated
(horizon: sit/lost typically d85-106 on predecessor
bands; 120 covers unlock->sit window, dead villages
stop). Pilot 8 (212101-108) both legs first; pooled 16
only if pilot extension rule met. Driver/analyzer cloned
from firstflip, renamed fragilesweep; refuses overwrite.
This arm prices restraint vs UNRESTRAINED sweep; the
FIRSTCONTACT=0 deaths bar (+1.0/run) from firstflip is
diagnostic context, NOT re-judged here (no third leg).

## GO bars (frozen, §14 binding; judged at pooled 16 if
## extended, else at pilot 8)

GATE: errors 0 both legs, n equal.
MECHANISM: armed fragileSweepWithheld > 0 AND control
withheld = 0 AND armed voices >= 1 (restraint fires and
is voiced). If withheld = 0 the definition never binds
on this band = NO-GO (invisible lever), not a pass.
PRIMARY (price cut, contact retained), armed vs control:
- village deaths/run armed <= control - 0.5
- faced pooled armed >= control - 1
- deed-met-at-sit armed >= control - 1
GUARDRAILS: wins armed >= control - 1; national >=
control - 1; full-ever >= control - 1; wave5-unlock >=
control; lost <= control + 1; total deaths armed <=
control (not up); starvation armed <= control (not up);
person deaths armed <= control + 2 (reported, loose);
median gameDays >= control - 3.
VOICE: sweep voices = sweeps both legs; withheld voices
captured in says == fragileSweepVoices (armed), 0 control;
sense-read truthful (names pantry days, claims no sign).
EXTENSION (pilot -> pooled): gate + mechanism + faced
>= control - 1 + deed >= control - 1 + village deaths/run
<= control (no pilot price increase) + guardrails.
Miss on any bar at judged n = NO-GO, no re-scoring;
metric review section required either way.
§15 balanced panel compare attached; telemetry vs
scale-wall baseline attempted (recorder-refusal exit 2
known; never roll baseline).
Proof scripts/test-sim-fragilesweep-a.js green pre+post:
gate exact-old off, restraint fires fragile, sweep
proceeds not-fragile, voice truthful.
