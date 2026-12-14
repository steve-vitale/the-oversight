# Seek-contact trio hunt — PREREG (arm sim-seekcontact-a, FROZEN)

Run fleshout-20261212T1915Z Loop A, axis scale-onramp.
Base cc240037e. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (trick learning), docs/PERCEPTION.md,
evidence/2026-12-12/sim-dawnask-a.md + prereg,
sim-vetpair-a.md, sim-wave5gate-a.md. No canon doc covers
a wave-4 sign hunt by name; shape is dawnask evidence's
named successor (launched-trio contact) built from the
MEETSUPPLY sign idiom in src/js/win-plan.js. Loop B live
claim: conversation.js/villager-objectives.js untouched.
Touch ONLY src/js/win-plan.js + scripts/evidence.

## Why (dawnask kill, mechanism-fires-but-no-contact)

Dawnask pooled 16 (240101-116): launches 10, voices 13,
standdowns 3, vetask contacts (fight-gate SEEK wave 4
under stamp) 1/10, wave5 9=9 NO-GO. Diagnosis added by
this arm from dawnask perseed stats: trickHolds 39
treatment vs 27 control (+12) — stamped trios DO meet
wave-4 beasts, but the gate withholds SEEK when the
village has not learned that species' trick, and launch
only required armed (gate partyOk also needs all
armored, else outmatched-avoid before SEEK). Launch
ranging was a random direction/distance: the trio never
walked sign. Successor: trio actively seeks perceived
wave-4 sign, preferring trick-known species, launched
only when gate-ready (armed+armored trio).

## Lever (exactly this, nothing else)

Opt-in SEEKCONTACT=1 layered on VETASK=1, src/js/
win-plan.js ONLY (browser-safe typeof guard, default
OFF). Both legs VETASK=1; sole delta SEEKCONTACT absent
(control = dawnask as shipped opt-in) vs =1 (treatment).
SEEKCONTACT without VETASK: inert. =0/unset/other: exact
dawnask behavior beyond the contact instrumentation
below (which is measurement under VETASK, both legs,
no behavior/RNG/voice change).

1. Wave-4 sign store v.seekSigns (cap 16): noted in
   winPlanNoteSighting from perceived live contacts only
   (met/evaded/gave-room), teller alive or living ally
   who was there, place = teller's npcNode; scholar
   contact via the pending tbEnd wrapper (place =
   scholar map node, only if same scholar survived).
   Never worldMonsters/spawn tables/unperceived coords.
   Suburb excluded (leave-counter). Stats seekSignsNoted.
2. Directed launch: fresh sign (age <=14d, not at Haven)
   preferred (a) target species + trick-known, (b) any
   trick-known wave-4 sign, (c) target species, (d)
   freshest any. Trio ranges to the sign node, duration
   20 parts (top of ordinary 8-20 range, firstcontact
   idiom: work the sign ground), plan.target retargeted
   to sign species, exped.seekSign stamped per member,
   directed voice naming source/species/direction/age
   (truthful from store), seekDirectedLaunches counted.
   No fresh sign: exact dawnask blind ranging, counted
   seekBlindLaunches (honest substrate limit, no voice
   claim of sign).
3. Gate-ready trio: under SEEKCONTACT all three members
   must be armed AND armored after gear-up or launch
   blocks that day (seekArmorBlocks; voiced pair retries
   silently, dawnask idiom). Encounter-gear law: a trio
   sent at a wave-4 beast carries encounter gear.
4. Contact instrumentation (both legs, VETASK): fight
   gate counts vetask-stamped wave-4 encounters split
   vetaskGateW4 = seek (vetaskContacts, existing) +
   vetaskGateTrick + vetaskGateAvoid + vetaskGateOther.

## Design (frozen)

Fresh band 243101-243116 verified by this arm:
whole-token git grep over evidence/*/*.md + scripts/*.js
+ docs/*.md for 24310[1-9]|24311[0-6] = zero hits;
evidence filenames zero; hidden_files claims/tracker/
findings zero except this run's own claim suggesting the
band; sibling sim-capvoice-a band 244101-116, no
collision. Paired identical seeds, competent, 150d
death-aware win-truncated horizon (dawnask median sit
d90 both legs, deferral windows past it; never fixed
200). Shipped stack defaults ON both legs (unset):
W5SEEK DEEDPARTY MEETSUPPLY SIGNSCHOLAR FIRSTCONTACT
HOLDERBYPASS ASKVOICE INITSTAMP. Other opt-ins pinned
=0 both legs: SIGNLAUNCH COMPWIDE HOLDERSUCC
RANGERSTAMP FRAGILESWEEP WINDOWRESTRAINT VETSEEK
VETTRICK VETREENGAGE SOLESHORT. Harness substrate =
dawnask driver family (COMPETENT_TALK/PARTYSTART/
TIERSTRIKE/COUNTER_ANSWER=1, COURT_ANSWER=1
COURT_SHAPE=host, DOORCHOICE/DOORPERSON=1, SITVERB/
DOORVOICE/DOORREACT default-ON unset). VETASK=1 both
legs, VETPAIR absent both. Driver
seekcontact-driver-20261212.js (dawnask clone), analyzer
seekcontact-analyze-20261212.js. Pilot 8 (243101-108)
both legs first; extend pooled 16 ONLY if pilot gate
passes. Proof scripts/test-sim-seekcontact-a.js green
pre+post corpus: off identity/silence, browser-form
OFF, sign noted only from perceived contact with living
teller, directed launch ranges to sign node (observable
exped), trick-known preference, unarmored trio blocks,
blind launch counted without sign claim, gate contact
split counts, analyzer bars. Fixtures staged geared+
armored candidate+veteran+third (encounter gear).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both,
equal n, recorded flags exact per leg, control all
seek* stats 0 (any control seek activity = INVALID).
MECHANISM: treatment launches > 0 AND seekDirected-
Launches >= 1 AND seekDirectedLaunches + seekBlind-
Launches == launches (every launch classified).
PRIMARY (one): CONTACT RATE — treatment vetaskContacts
(SEEK fights under stamp) >= ceil(treatment launches/2)
AND >= control vetaskContacts + 3. (Dawnask: 1/10;
metric review promoted contacts>=launches/2.)
GUARDRAILS: wave5 treatment >= control - 1; national
>= control - 1; full-ever >= control - 1; wins >=
control - 1; sat >= control - 1; median gameDays >=
control - 5; lost <= control + 1.
PEOPLE DEATHS: treatment people total <= ceil(control
total x 1.10), per §14c roster rule.
GO = all above. Any miss = NO-GO, no re-scoring,
binding term + §14a kill class named. Lever stays
opt-in either way (flip = later arm).

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR treatment launches < 2, OR catastrophic:
national or wins down >= 2, lost up >= 2, people total
up > 25%, median down > 10. Otherwise extend pooled
16 even if pilot primary unmet (small-n).

## Reporting

Wall numbers both legs: national/sat/full/wins/wave4+
wave5-unlocked+faced/median/people deaths + causes,
terminal classes, deferral days, vetask + seek stats,
gate contact split. §15 balanced panel before/after
attached (competent, pilot 8 seeds — dawnask pooled
panel timed out under sibling load; pilot-size panel
is that evidence's named successor shape — 150d,
SEEKCONTACT declared intervention, VETASK=1 substrate
env both legs; if panel cannot complete, deviation
named with attempt record, panel is instrument not
judge). Telemetry vs scale-wall baseline attempted
(body step 10); recorder-corpus refusal recorded
verbatim, baseline NOT rolled on LOUD without
explained-vs-bug verdict. Village assessment (who
thrived/died/why), sense-test quotes (directed voice
reads like people, truthful sign), metric review
(§14), convergence state, findings lines.
