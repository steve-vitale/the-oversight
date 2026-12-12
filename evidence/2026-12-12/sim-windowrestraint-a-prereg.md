# Window-aware FRAGILESWEEP restraint — PREREG (arm sim-windowrestraint-a, FROZEN)

Run fleshout-20261212T0815Z Loop A, axis scale-onramp.
Base 91f5c9098. Frozen before any judged sims.
Canon: docs/CANON.md read; no canon doc covers
first-contact sweep cadence or sweep restraint pricing
(predecessor preregs said same) — none invented.
docs/MEASUREMENT.md §§9-12,14-15 govern.

## Question and predecessors

0715Z blank 2. sim-sweepcombo-a (216101-108 pilot,
NO-GO killed-at-pilot): seed 216107 armed withheld
10 thin-pantry days through the contact window
(unlock d74, withheld voices d76/d82, late sweeps
d83+d89 faced none, deed+full lost, sat lesser d90)
while control ranged unaided, faced 2, deed met,
full seat d92. Restraint prices pantry, not
calendar. sim-fragilesweep-a (212101-116 pooled):
restraint withheld 10d/1 seed, deaths/run -0.375
(bar -0.5 NO-GO magnitude), faced/deed retained.
Question: does a window-aware override — restraint
yields after it has already held the sweep while
the deed window closes — keep restraint's deaths
price without withholding through the window?

## Lever (src/js/win-plan.js ONLY, [needs-eyes])

WINDOWRESTRAINT=1, opt-in layered on FRAGILESWEEP=1
(hence FIRSTCONTACT=1 + W5SEEK=1): gate
fragilesweepOn() && process.env.WINDOWRESTRAINT
=== '1'; unset/=0 exact old behavior (no new state
written, no stats, no voice). Classified (b)
opt-in in scripts/test-guardform-b.js.
Window term (perceivable, holder-lived): the
holder's own prior withheld asks in this
deed-unmet window, plan.windowHeldDays, written
only when WINDOWRESTRAINT=1 (incremented on each
FRAGILESWEEP withhold; reset when an ask finds
pantry >= 7 or a sweep launches). Override fires
when ALL hold: deed unmet (faced5 < 2, existing
ask gate), no fresh sign (existing), pantry
3 <= pd < 7 (fragile but above the existing pd<3
hard floor — override NEVER bypasses pd<3),
windowHeldDays >= 2 (restraint already held two
days; third ask, calendar wins). Then withholding
is skipped and the sweep proceeds through the
unchanged companion/armed/maxDist gates; a
companion block leaves the streak intact so the
next ask retries. On an override LAUNCH only:
stats windowOverrideSweeps + windowOverrideVoices
increment and the override voice replaces the
ordinary sweep voice, naming holder, companion,
direction, true held-day count, true pantry days,
truthful faced phrase, window closing; claims no
sign. No override when deed met, pantry >= 7
(ordinary sweep), pantry < 3 (withhold), or
streak < 2 (withhold).

## Corpus (frozen)

Fresh band 220101-220116, whole-token verified
unused before prereg: git grep -w over
evidence/**/*.md and evidence/**/*.txt +
scripts/*.js (journey preregs included) no hits;
lever-claims/tracker/findings grep hits only this
run's own claim naming the band; no perseed files
for the band. Paired identical seeds: control
FIRSTCONTACT=1 FRAGILESWEEP=1 WINDOWRESTRAINT=0
vs armed FIRSTCONTACT=1 FRAGILESWEEP=1
WINDOWRESTRAINT=1. Substrate as sweepcombo prereg:
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP default ON,
competent policy, 120d death-aware win-truncated
(predecessor sit/lost typically d85-106; 120
covers unlock->sit window, dead villages stop).
Driver/analyzer/proof cloned from sweepcombo
lineage to windowrestraint names; driver refuses
overwrite. Pilot 8 (220101-108) both legs first;
extension rule below decides pooled 16 vs
killed-at-pilot. Faced is capped at 2/seed
(facedCapped2 = sum min(facedEver,2)); uncapped
pooled faced is reported for sense only, never
primary (216106 lesson: faces beyond deed noise).

## Bars (§14 binding; judged at pooled 16 if
## extended, else at pilot 8)

GATE: errors 0 both legs, paired n equal.
MECHANISM: window-override sweeps > 0 armed and
= 0 control, AND withheld days armed < control
(strictly down).
PRIMARY: deed-met-at-sit armed >= control AND
full-ever armed >= control AND at least one of
(deed-met-at-sit armed > control) OR (full-ever
armed > control) OR (withheld armed <= control
- 2 AND facedCapped2 armed >= control).
DEATHS, BOTH definitions (either breach = NO-GO
even if primary passes — restraint's whole point
is the deaths price):
 (a) village deaths/run armed <= control + 1.0;
 (b) total deaths pooled armed <= control * 1.03.
GUARDRAILS: wins, national, wave5-unlock each
armed >= control - 1; lost armed <= control;
starvation armed <= control + 2; median gameDays
armed <= control + 7. Person deaths reported.
VOICE: override voices = override sweeps armed,
0 control; override lines captured = override
voices; sweep lines = sweeps both legs (override
line is the sweep voice on override launches, so
firstContactVoices = sweeps - override sweeps);
withheld lines captured = withheld voices both
legs; sense-read truthful (override line names
true held count + true pantry days + window
closing, claims no sign; withheld lines name
true pantry days, claim no sign).
INSUFFICIENT-DATA: control withheld = 0 AND zero
uw5 deed-unmet seeds (restraint never binds and
no window exists — substrate absent).
PILOT KILL/EXTENSION (explicit): pilot judged
first. KILL at pilot (no extension, judged at
pilot 8) if pilot override sweeps = 0 (mechanism
invisible) OR pilot village deaths/run armed >
control + 2.0 OR pilot facedCapped2 armed <
control - 2. Else extend to pooled 16, judge
there. Pilot deaths bar (+2.0) looser than pooled
(+1.0): pilot screens clear price blowouts only.
GO = all bars pass at judged n. GO means: window
override earns a successor enablement/default
discussion for the FIRSTCONTACT+FRAGILESWEEP+
WINDOWRESTRAINT stack — do NOT flip any default
in this arm. NO-GO = WINDOWRESTRAINT stays opt-in
(or is documented dead per §14a class). Miss on
any bar at judged n = NO-GO, no re-scoring;
metric review required either way; kill
classified per §14a.
§15 balanced panel attached (scripts/
balance-panel.js, competent, judged-n seeds,
120d, before=WINDOWRESTRAINT=0 after==1 on the
same FIRSTCONTACT+FRAGILESWEEP substrate,
--intervention-flags WINDOWRESTRAINT) as
instrument, not judge.
Telemetry vs scale-wall baseline attempted;
refusal noted honestly, baseline NOT rolled.
Proof scripts/test-sim-windowrestraint-a.js green
pre+post corpus: gate exact-old when off/unset
(no streak state), override fires only in window
(streak>=2, 3<=pd<7, deed unmet), no override
deed-met / pantry-fine / pd<3 / streak<2, voice
truthful; guardform classification updated;
predecessor proofs test-sim-fragilesweep-a.js /
test-sim-sweepcombo-a.js re-run as regression.
