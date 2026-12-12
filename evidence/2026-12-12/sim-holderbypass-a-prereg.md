# Agency profile-gate bypass for stamped w5seek holder — PREREG (arm sim-holderbypass-a, FROZEN)

Run fleshout-20261212T0715Z Loop A, axis scale-onramp.
Base 098d6a7c0. Canon read: docs/CANON.md (no canon doc
covers holder ask-reachability / agency profile gate —
none invented; docs/MONSTER-WAVES.md is wave-5 Producer
canon via predecessors), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-rangerstamp-a.md + prereg,
sim-sweepgate-a.md + prereg, sim-guardform-b.md (guard
form), code below. Loop B stackflip live: party-formal /
conversation / competent.js defaults untouched.

## Finding + code verification (before corpus)

Sweepgate pooled 16: gate-never-asked 50 pre-deed days;
INITSTAMP stamps forager holders agencyTick never
HavenTicks (28/50 days all holders non-ranger).
Rangerstamp pilot 8: ranking killed-at-pilot, legs
identical, never-asked 44 = 44, profile sub 16 — 6/7
stamps fallback forager because no ranger passes
eligibility at the stamp tick, then fit-holder lock-in
blocks re-stamp. Ranking cannot fix; bypass is the
proven-necessary shape (0615Z blank 1).
Verified in code: agencyTick (villager-agency.js:415)
skips non-wanderer/explorer before winPlanHavenTick
(:467), except same-day vbrain party_launch commit
(PROFILEGATE bypass, :417-432). winPlanHavenTick
(win-plan.js) runs deedparty/signlaunch/firstContact
dawn asks. firstContactDawnAsk gates unchanged
downstream: stage, scholar/alive, tryDay, faced5<2,
uw>=5, 5d cooldown, no fresh sign, not away/engaged/
expedition, pantry>=3, holder launchable+armed,
non-widened companion top-3, holder maxDist>=1,
target!=Haven, both expeditions start. Agency gates
before HavenTick also unchanged: dead, engaged,
expedition/away, node at Haven, night, indoor
objective, expedition_launch danger trigger.
Guard form (guardform-b): opt-in = class (b),
`typeof process !== 'undefined' && process.env &&
process.env.X === '1'`, browser OFF intended; layered
under W5SEEK parent like FIRSTCONTACT (win-plan.js
firstcontactOn). HOLDERBYPASS follows that form exactly;
no bare process.env read (latent ROLETRIM class avoided).

## Build (frozen shape)

Opt-in HOLDERBYPASS=1 under W5SEEK=1 only; unset/=0
exact old behavior (no new state, no RNG, no voice).
Armed: in agencyTick, a non-ranger whose own plan is
stamped w5seek needWave 5 (v.winPlan[rid], read only —
holder knows own errand, perception-grounded, no
roster scan) bypasses ONLY the profile skip, alongside
the existing PROFILEGATE party_launch bypass. Counter
winPlanStats.holderBypassTicks bumps per bypass pass.
All other gates unchanged (above). Narrow fallthrough:
a bypass-only holder (no party_launch commit) stops
after winPlanHavenTick — no vbrainExecuteDepart /
winPlanDepart re-decide, no wanderer-chance lottery
roll (forager must not gain solo ranging; only the
dawn ask evaluates). Party_launch holders keep exact
old fallthrough. No new voice: bypass itself is not
player-visible; a fired sweep is voiced by existing
firstContactVoice (holder+companion+direction, faced
count honest); a blocked ask is silent exactly as for
a ranger holder. Stamp voice unchanged (RANGERSTAMP=0
both legs; armed bypass makes the forager stamp line
truthful-in-effect — sense-read). [needs-eyes] src
change (villager-agency.js only).

## Design (frozen)

Fresh band 215101-215116 (coordinator whole-token
checked preregs/claims/tracker/findings: no hits;
recorded here per assignment). Paired legs identical
seeds: control HOLDERBYPASS=0 vs armed =1,
FIRSTCONTACT=1 both legs, substrate exactly as
rangerstamp: W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1
DEEDPARTY=0 SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP unset
(default ON), RANGERSTAMP=0 both legs, FRAGILESWEEP
unset both legs, competent policy, encounter gear as
harness stages it, 120d death-aware win-truncated
(median sit ~day 90-95 predecessors; covers late
unlock + window). Driver: holderbypass-driver-
20261212.js (rangerstamp driver clone, LEG env,
HOLDERBYPASS per leg, record-only gate ledger +
candidate census unchanged). Analyzer:
holderbypass-analyze-20261212.js reusing sweepgate
gate-ledger classifier verbatim (residual must be 0)
+ paired verdict. Pilot 8 (215101-215108) both legs
first; extend pooled 16 only if pilot rule met.
Proof: scripts/test-sim-holderbypass-a.js green
pre+post corpus (bypass on/off, non-holder unaffected,
other gates still block, voice truthful, guard form).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n.
MECHANISM: holderBypassTicks armed > 0 AND control
= 0 AND profile-sub never-asked days armed < control
(strictly down; vacuous pass at identity is failure,
rangerstamp lesson).
PRIMARY: gate-never-asked pre-deed days armed <= 60%
of control (>=40% down pooled; control >= 10 required,
else INSUFFICIENT-DATA on primary, never GO) AND faced
pooled armed >= control AND deed-met-at-sit armed >=
control AND deed-met-ever armed >= control.
GUARDRAILS: wins/national/full-ever not down >1;
lost not up (armed <= control); wave5-unlocked not
down >1; median gameDays not down >3d; no-fit-holder
days armed <= control.
DEATHS (both definitions): village deaths/run armed
<= control + 1.0 AND total deaths armed <= control
* 1.03. Person deaths + starvation reported.
VOICE: sweep voices == sweeps both legs; stamp lines
captured == initStamps both legs; sense-read every
sweep + stamp line, all truthful (no sign claimed on
blind sweep, faced count honest, holder named is the
walker).
GO = all above. Any miss = NO-GO, no re-scoring.
GO does not flip default (opt-in stays; coordinator/
confirm decision, [needs-eyes]).

Pilot kill (judged at pilot, no extension): gate fail,
OR mechanism fail (bypass 0 armed / >0 control /
profile-sub not down), OR armed never-asked > control,
OR faced down >= 2, OR deaths breach either definition,
OR wins/national down >1. Otherwise extend pooled 16
even if pilot primary not yet met (small-n).

## Reporting

Wall numbers both legs: national/table(sat)/full-ever/
wins/wave5-unlocked+faced/deed-met/median/lost/deaths
both definitions + person + starvation. Bucket census
both legs (pre-deed split, never-asked subs). §15
balanced panel before/after attached. Telemetry vs
scale-wall baseline attempted; recorder refusal known,
report honestly, never roll baseline on refusal.
Village assessment + sense-read voices. Organic-vs-
shaped plain statement. Metric review section
(placeholder: filled in evidence, §14). Convergence
state named.
