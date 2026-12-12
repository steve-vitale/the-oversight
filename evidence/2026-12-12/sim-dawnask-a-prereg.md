# Dawn-ask pair launch — PREREG (arm sim-dawnask-a, FROZEN)

Run fleshout-20261212T1515Z Loop A, axis scale-onramp.
Base 3bd956edc (fulldeed evidence head). Canon read:
docs/CANON.md, docs/PERCEPTION.md, docs/MEASUREMENT.md
§§9-15, evidence/2026-12-12/sim-vetpair-a.md + prereg,
sim-fulldeed-a.md. No canon doc covers a second-veteran
dawn ask by name; shape is vetpair evidence's named
successor, built from deedparty/signlaunch dawn-ask
family in src/js/win-plan.js. Loop B live on
conversation.js, sibling sim-windowdeliver-a on
scripts/policies/competent.js — both untouched. Touch
ONLY src/js/win-plan.js + scripts/evidence.

## Why (vetpair kill, substrate-missing)

Vetpair NO-GO killed-at-pilot (237101-108): plans 4,
voices 7, launches 0, contacts 0, outcomes identical
(national 5/8 sat 8/8 full 2/8 wins 8/8 wave5 6/8
median 93 people 46). Plans stamped only in
zero-veteran windows; the one-veteran seed never
stamped (candidate-holder + sensed-veteran co-presence
under trust>=15 + ranger-profile partner bars is rare);
the stamp never caused a departure (brain owns dawn,
winPlanDepart re-decide never runs — deedparty pilot
proved this seat); voice repeated weekly (pair
flip-flop re-keyed the stamp). Successor must CAUSE
the departure from the Haven tick, voice once per
PAIR, stand down voiced if the window closes
unlaunched, and widen candidate supply honestly
(perception-gated only, never roster-fed).

## Lever (exactly this, nothing else)

Opt-in VETASK=1 in src/js/win-plan.js ONLY
(browser-safe typeof guard, default OFF). =0/unset/
other: exact old behavior, zero reads/writes/RNG/voice
beyond the env read (identity proven in proof test).
VETPAIR stays as-is, absent in both legs; VETASK
supersedes its voice path only in the sense that both
never run together in this arm (interaction if both
armed is out of scope, documented, not measured).

Gate (all read, never written): vetseekBinding live
(standingDeferral(5).deferred AND waveUnlockReady(5)
short includes 'veterans') AND living veterans 0 or 1.
Heard wave-4 target via vetseekHeardTarget channels
only (know.fought/villageSlain/wavesFaced/lastSeen;
never worldMonsters, never Suburb). No heard target =
no ask (honest substrate limit).

Initiators (either, both Haven-sensed co-presence):
A) candidate holder at Haven: not scholar, plan not
   w5seek/table, stage gear/party, NOT a wave-4+ killer.
B) the living veteran at Haven (vets==1 only): plan
   any stage except w5seek; asks a Haven-sensed
   candidate. This is the one-veteran supply fix: the
   pair forms when EITHER is the Haven-tick holder,
   not only when the candidate holds a plan.
Partner/candidate pool: deedpartyCandidates widened
pool (Haven-sensed, alive, not scholar/away/engaged/
on-expedition, trust>=10, profile waived — the
deedparty ask-straight-out bars). Vets==1: partner IS
the sensed living veteran (unsensed veteran = no ask,
no roster magic). Vets==0: best widened partner.
Candidate (path B) must be non-killer, no w5seek/table
plan. Up to 3 ranked tries through companionLaunchable
+ armed for partner/candidate; candidate armed too.

One active pair per village (v.vetaskPair). Ask voice
once per PAIR ever (pair-keyed dedup map, unordered
pair; flip-flop cannot re-key). Voice names candidate
+ partner + true count (0 or 1 of 2) + ask/launch
intent. If launch is blocked today (no trio third,
pantry <3d, cooldown, launchability), the voiced pair
stays active and retries on later Haven ticks WITHOUT
re-voicing. Standdown: when the window closes
unlaunched (binding ends, candidate blooded by other
means, either member dead) the pair stands down
VOICED once (speaker = living candidate else partner;
both dead = counted, silent) and the active pair
clears. A launched pair that returns while binding
persists may launch again (cooldown-gated) without
re-voicing.

Launch (the departure the stamp never caused): trio —
candidate + named partner + third from
extraCompanionScan (Haven-sensed, trust>=15; gate
extended to vetask-stamped plans, vetseek idiom),
third launchable + armed; no third = no launch today
(fight-gate SEEK on wave 4 needs party>=3 all-armed/
armored; a pair launch would only avoid — counted
block, not a fake launch). Shared ranging target +
duration in deedpartyDawnAsk shape, startExpedition
for all three, observable exped records verified
before counting. Plans stamped vetask + needWave 4 +
target + party on all members (fight-gate seek +
co-tasked party counting extended to vetask stamps).
7-day village launch cooldown (signlaunch idiom),
pantry-days >=3 when measurable, one try per
initiator per day. Departure beat via existing
winPlanDepartLaunchBeat.
Stats: vetaskAsks/Voices/Launches/Trios/Blocks/
Contacts/Standdowns in winPlanStats. Contacts =
fight-gate SEEK on wave 4 for vetask-stamped plan.

## Design (frozen)

Fresh band 240101-240116 verified by this arm:
whole-token git grep over evidence/*/sim-*-prereg.md
for each of 240101..240116 = zero hits, range forms
240101/240116/24010/24011 = zero hits; live claims:
ours 240, sibling windowdeliver 239, Loop B 238 — no
collision. Paired identical seeds, competent, 150d
death-aware win-truncated horizon (reachability
lever §10: sit ~90-97 and deferral windows run past
it; 120d vetpair horizon could truncate a late
unlock's runway; never fixed 200). Shipped stack
defaults ON both legs (unset): W5SEEK DEEDPARTY
MEETSUPPLY SIGNSCHOLAR FIRSTCONTACT HOLDERBYPASS
ASKVOICE INITSTAMP. Other opt-ins pinned =0 both
legs: SIGNLAUNCH COMPWIDE HOLDERSUCC RANGERSTAMP
FRAGILESWEEP WINDOWRESTRAINT VETSEEK VETTRICK
VETREENGAGE SOLESHORT (sibling lever pinned off).
Harness substrate = vetpair/fulldeed driver family
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER=1,
COURT_ANSWER=1 COURT_SHAPE=host, DOORCHOICE/
DOORPERSON=1, SITVERB/DOORVOICE/DOORREACT default-ON
unset). SOLE delta: VETASK absent (control) vs
VETASK=1 (treatment); VETPAIR absent both legs,
recorded in flags. Driver dawnask-driver-20261212.js
(vetpair clone), analyzer dawnask-analyze-20261212.js.
Pilot 8 (240101-108) both legs first; extend pooled
16 ONLY if pilot gate passes. Proof
scripts/test-sim-dawnask-a.js green pre+post corpus:
off identity/silence, browser-form OFF, sensed pair
launches (observable exped), unsensed/roster-only
veteran does NOT launch, pair-voice dedup under
flip-flop, standdown voiced on window close,
zero- and one-veteran windows, veteran-initiated
path. Fixtures staged geared candidate+veteran+third
(encounter gear, not fresh solo).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n, recorded flags exact per leg, control
all vetask stats 0 (any control activity = INVALID).
MECHANISM: treatment vetaskLaunches > 0 AND
vetaskVoices <= vetaskLaunches + vetaskStanddowns
(no repeat-voice rota) AND pair-voice repeats = 0
(says audit: no unordered pair voiced twice).
PRIMARY (one): wave5-unlocked treatment >=
control + 2. (Living-veterans-at-sit sum, vets2ever,
killers-all, contacts reported, not judged.)
GUARDRAILS: national treatment >= control - 1; wins
>= control - 1; sat >= control - 1; median gameDays
>= control - 5; lost <= control + 1.
PEOPLE DEATHS: treatment people total <= control
total + 10% (rounded up), per §14c roster rule.
GO = all above. Any miss = NO-GO, no re-scoring,
binding term + §14a kill class named. Lever stays
opt-in either way (flip = later arm).

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR vetaskLaunches < 2 treatment pilot, OR
catastrophic: national or wins down >= 2, lost up
>= 2, people total up > 25%, median down > 10.
Otherwise extend pooled 16 even if pilot primary
unmet (small-n).

## Reporting

Wall numbers both legs: national/sat/full/wins/
wave4+wave5-unlocked+faced/median/people deaths +
causes, terminal classes, deferral days, vetask
stats. §15 balanced panel before/after attached
(competent, judged n seeds, 150d, VETASK declared
intervention; panel env = driver substrate; if
pilot-killed, panel on pilot seeds with deviation
named, vetpair idiom). Telemetry vs scale-wall
baseline attempted; recorder-corpus refusal recorded
verbatim, baseline NOT rolled. Village assessment
(who thrived/died/why), sense-test quotes (ask/
launch/standdown reads like people, departure
observable), metric review (§14), convergence state,
findings lines.
