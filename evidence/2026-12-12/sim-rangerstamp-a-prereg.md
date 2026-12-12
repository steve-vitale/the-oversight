# Ranger-preferring INITSTAMP ranking — PREREG (arm sim-rangerstamp-a, FROZEN)

Run fleshout-20261212T0615Z Loop A, axis scale-onramp.
Base d6878cec0. Canon read: docs/CANON.md (no canon doc
covers holder-stamp ranking — none invented),
evidence/2026-12-12/sim-sweepgate-a.md (finding),
sim-firstflip-a.md (deaths definitions),
evidence/2026-12-11/sim-firstcontact-a.md, code below.

## Finding + code verification (before corpus)

Sweepgate (band 207101-207116, pooled 16): gate-never-
asked 50 pre-deed days (33% of 153); INITSTAMP stamped
forager-profile holders 9/28 holders-ever; 207110/111
faced 0 with fit holder whole window. Verified in code,
not summary: agencyTick (villager-agency.js:415) skips
anyone whose npcRangeProfile is not wanderer/explorer
before winPlanHavenTick (:467), except a same-day
vbrain party_launch commit (PROFILEGATE bypass).
Profiles are cached in agency.profiles on first compute
(:325) and never switch — a stamped forager stays a
forager; ranking at stamp time is therefore sufficient
in principle, no agency bypass in this arm (named
successor if ranking fails). initStampTick
(win-plan.js:989) already calls npcMaxDist per candidate,
which computes+caches the profile, so reading profile
in ranking freezes nothing new. Current sort: hasPlan,
armored, health desc, vid. Stamp voice claims "I'm going
out to meet one" — untruthful in effect for a forager
holder (sense flag).

## Build (frozen shape)

Opt-in RANGERSTAMP=1 only; unset/=0 exact old behavior
(sort keys, voice lines, no RNG change). Armed: ranger
profile (wanderer/explorer via npcRangeProfile) is the
FIRST sort key, ahead of hasPlan/armored/health/vid
(remaining keys unchanged); fallback is automatic —
when no ranger candidate passes existing eligibility,
the old ranking picks among the rest, so holder
existence cannot regress by construction. Armed stamp
voice: ranger holder keeps existing lines; non-ranger
fallback holder gets truthful lines that claim carrying
the errand / walking out with a party, never solo
ranging. Ranking-only; no agencyTick change, no
FIRSTCONTACT gate change (sibling sim-fragilesweep-a
owns that hunk).

## Design (frozen)

Fresh band 211101-211116 (whole-token rg over evidence/
*.md, scripts/*.js, lever-claims at prereg time: no hits
except this run's claim; 208/209/210 bands avoided).
Paired legs identical seeds: control RANGERSTAMP=0 vs
armed RANGERSTAMP=1, FIRSTCONTACT substrate exactly as
sweepgate: W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1
DEEDPARTY=0 SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP unset
(default ON), FIRSTCONTACT=1 both legs, competent
policy, 120d death-aware win-truncated (unlock/sit
windows inside; median sit ~day 90-95 in predecessors,
120d covers late unlock d85-88 + window).
Driver: rangerstamp-driver-20261212.js (sweepgate driver
clone, LEG env control/armed, RANGERSTAMP per leg,
record-only gate ledger + candidate census unchanged).
Analyzer: rangerstamp-analyze-20261212.js reusing the
sweepgate gate-ledger classifier verbatim (residual
must be 0) + paired verdict. Pilot 8 seeds
(211101-211108) both legs first; extend pooled 16 only
if pilot does not kill (below). Proof:
scripts/test-sim-rangerstamp-a.js green pre+post corpus.

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n.
MECHANISM: armed initStamps >= 1 and ranger-profile
share of stamped holders (daily census w5seek holders
ever, by profile) armed >= control; if no stamp ever
differs in profile mix, mechanism is unproven.
PRIMARY: gate-never-asked pre-deed days armed <= 60%
of control (>=40% down; control >= 10 required, else
INSUFFICIENT-DATA on primary, never GO) AND faced
pooled armed >= control AND deed-met-at-sit armed >=
control AND deed-met-ever armed >= control.
GUARDRAILS: wins/national/full-ever not down >1;
lost not up >1; wave5-unlocked not down >1; median
gameDays not down >3d; no-fit-holder days armed <=
control (holder existence must not regress).
DEATHS (both definitions, firstflip lesson): village
deaths/run armed <= control + 1.0 AND total deaths
armed <= control * 1.10. Person deaths reported.
VOICE: stamp lines captured == initStamps both legs;
armed non-ranger stamp lines never claim solo ranging
(sense-read every stamp line).
GO = all above. Any miss = NO-GO, no re-scoring.
GO does not flip default (opt-in stays; coordinator/
confirm decision, [needs-eyes]).

Pilot kill (judged at pilot, no extension): gate fail,
OR armed never-asked > control never-asked, OR faced
down >= 2, OR deaths breach either definition, OR
wins/national down >1. Otherwise extend pooled 16
even if pilot primary is not yet met (small-n).

## Reporting

Wall numbers both legs: national/table(sat)/full-ever/
wins/wave5-unlocked+faced/deed-met/median/lost/deaths
both definitions + person + starvation. Bucket census
both legs (pre-deed split). §15 balanced panel
before/after attached. Telemetry vs scale-wall baseline
attempted; recorder refusal exit 2 known, report, never
roll baseline. Village assessment + sense-read stamp/
sweep voices. Metric review section. Convergence state.
