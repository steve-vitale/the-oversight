# Sign-ground encounter weight — PREREG (arm sim-signweight-a, FROZEN)

Run fleshout-20261212T2215Z Loop A, axis scale-onramp.
Base 1aa13a552. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (wave 4 Mirror Draft, trick
learning), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-seekcontact-a.md + prereg,
sim-dawnask-a.md. No canon doc covers a wave-4 sign
hunt by name; shape is seekcontact evidence's named
next blank 1 (sign-ground encounter weight,
MEETSUPPLY idiom). Loop B / sibling scope untouched:
villager-objectives.js, conversation.js, table.js,
win-plan.js NOT edited. Touch ONLY
src/js/villager-agency.js + scripts/evidence.

## Why (seekcontact kill, mechanism-fires-but-no-seek-conversion)

Seekcontact pooled 16 (243101-116): directed launches
17/17 walked fresh perceived sign, gateW4 70 (4.12/
launch vs control 2.93), but vetaskContacts 1 vs bar
ceil(17/2)=9; trick-holds 43 + outmatched avoids 18
ate 61/70 gate encounters. Diagnosis: encountered
species is drawn uniform from the whole unlocked pool,
not weighted to the sign ground the trio walked to;
and the fight gate's SEEK opens only on a species
whose trick the village knows (16/17 directed voices
were trick-unknown form — sign preference had almost
nothing to prefer). Walking sign ground does not
convert to encounters with a beast they can engage.

## Lever (exactly this, nothing else)

Opt-in SIGNWEIGHT=1 layered on SEEKCONTACT=1 +
VETASK=1 (all three required), src/js/villager-
agency.js ONLY, browser-safe typeof process guard,
default OFF. Control = SEEKCONTACT=1 + VETASK=1,
SIGNWEIGHT absent; treatment adds SIGNWEIGHT=1 (sole
delta). SIGNWEIGHT=0/unset/other, or without
SEEKCONTACT/VETASK, or in browser (no process):
exact control — no extra RNG draw, no stat, no voice.
No monster stat, deed, or win-price change.

Eligibility (perception-clean): the walker's own
expedition record carries ex.seekSign (stamped at
directed launch from a perceived sign: species, node,
sign day, source) AND walker stands within Chebyshev
1 of the sign node (MEETSUPPLY idiom) AND sign age
<= 21 days (fresh <=14 at launch per seekcontact law
+ up to a 20-part trip working the ground; older
sign is cold and weights nothing). No roster scan, no
worldMonsters/spawn-table read: only the stamp the
trio was sent with, the node they stand on, and the
village's own trick knowledge (villageKnowsTrick,
the same knowledge the fight gate reads).

1. Encounter chance (expeditionLeg roll): eligible
   leg mChance += 0.25, capped 0.55 (base
   0.10 + dist*0.035). They are hunting sign where a
   beast was seen; the ground is likelier to produce
   a meeting. Stat signWeightLegBoosts.
2. Species weight (expeditionMonster pick, after
   MEETSUPPLY, only if it did not already pick;
   VETTRICK/uniform unchanged otherwise): eligible
   meeting, with p=0.60 (MEETSUPPLY/VETTRICK idiom
   p=0.50, raised because seekcontact showed the
   uniform pool drowning the sign), pick from the
   wave-4 species in the unlocked pool whose trick
   the village knows, sign species weighted 3x vs 1x
   for other trick-known wave-4 species (the beast
   they walked to find is likeliest; fourth-draft
   country also holds its kin). If NO trick-known
   wave-4 species is in the pool, pick the sign
   species itself if present (they find what they
   hunted; the gate trick-holds honestly and the
   observation teaches). If sign species absent from
   pool and none trick-known: uniform old pick.
   Stats signWeightPicks, signWeightSignSpecies
   (pick == sign species), signWeightTrickKnown.
3. Voice (sense, truthful): first weighted pick per
   member expedition only, via say: fresh sign and
   the beast itself where the source said, trick
   claimed only when villageKnowsTrick(pick); if
   pick is not the sign species, line says kin of
   the sign, not the sign beast. Stat
   signWeightVoices. No voice on unweighted picks.

## Design (frozen)

Fresh band 248101-248116 verified by this arm:
whole-token git grep over evidence/**/*.md +
docs/*.md + scripts/*.js for 24810[1-9]|24811[0-6]
= zero hits; hidden_files lever-claims/tracker/
findings zero except this run's own claim suggesting
the band; sibling sim-capspend-a band 249101-116, no
collision. Paired identical seeds, competent, 150d
death-aware win-truncated horizon (seekcontact
median sit d91 both legs; never fixed 200). Shipped
stack defaults ON both legs (unset): W5SEEK
DEEDPARTY MEETSUPPLY SIGNSCHOLAR FIRSTCONTACT
HOLDERBYPASS ASKVOICE INITSTAMP. Other opt-ins
pinned =0 both legs: SIGNLAUNCH COMPWIDE HOLDERSUCC
RANGERSTAMP FRAGILESWEEP WINDOWRESTRAINT VETSEEK
VETTRICK VETREENGAGE SOLESHORT. Harness substrate =
seekcontact driver family (COMPETENT_TALK/PARTYSTART/
TIERSTRIKE/COUNTER_ANSWER=1, COURT_ANSWER=1
COURT_SHAPE=host, DOORCHOICE/DOORPERSON=1, SITVERB/
DOORVOICE/DOORREACT default-ON unset). VETASK=1 +
SEEKCONTACT=1 BOTH legs, VETPAIR absent both, sole
delta SIGNWEIGHT absent (control) vs =1 (treatment).
Driver signweight-driver-20261212.js (seekcontact
clone), analyzer signweight-analyze-20261212.js.
Pilot 8 (248101-108) both legs first; extend pooled
16 ONLY if pilot gate passes. Equiv check:
SIGNWEIGHT=0 on pilot seeds must reproduce control
exactly (stats + wall) — run on first 2 pilot seeds
minimum, all 8 if cheap. Proof
scripts/test-sim-signweight-a.js green pre+post
corpus: off/=0/browser identity (no draw/stat/voice),
layering (no SEEKCONTACT or no VETASK = inert),
eligible weighted pick observable (species + stats +
truthful voice), sign-species 3x / trick-known set,
no-trick-known fallback to sign species, stale sign
(>21d) and off-ground (>1 node) weight nothing,
leg chance boost observable, analyzer bars.
Fixtures staged geared+armored trio on sign ground
(encounter gear/party a wave-4 trio carries).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0
both, equal n, recorded flags exact per leg,
control all signWeight* stats 0 (any control weight
activity = INVALID), equiv SIGNWEIGHT=0 exact.
MECHANISM: treatment launches > 0 AND directed >= 1
AND directed + blind == launches AND
signWeightPicks >= 1 (weight actually fired).
PRIMARY (one): CONTACT RATE — treatment
vetaskContacts >= ceil(treatment launches/2) AND
>= control vetaskContacts + 3. (Seekcontact: 1/17
vs bar 9; same bar, now with a conversion lever.)
GUARDRAILS: wave5 treatment >= control - 1;
national >= control - 1; full-ever >= control - 1;
wins >= control - 1; sat >= control - 1; median
gameDays >= control - 5; lost <= control + 1.
PEOPLE DEATHS: treatment people total <=
ceil(control total x 1.10), per §14c roster rule.
GO = all above. Any miss = NO-GO, no re-scoring,
binding term + §14a kill class named. Lever stays
opt-in either way (flip = later arm).

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR treatment launches < 2, OR
catastrophic: national or wins down >= 2, lost up
>= 2, people total up > 25%, median down > 10.
Otherwise extend pooled 16 even if pilot primary
unmet (small-n).

## Reporting

Wall numbers both legs: national/sat/full-ever
(+lesser where classifier gives it)/wins/wave4+
wave5-unlocked+faced/median/people deaths + causes,
terminal classes, deferral days, vetask + seek +
signWeight stats, gate contact split. §15 balanced
panel before/after attached (competent, pilot 8
seeds 248101-108, 150d, SIGNWEIGHT declared
intervention, VETASK=1 + SEEKCONTACT=1 substrate
env both legs, before leg first; if panel cannot
complete, deviation named with attempt record, panel
is instrument not judge). Telemetry vs scale-wall
baseline attempted (body step 10); recorder-corpus
refusal recorded verbatim, baseline NOT rolled on
LOUD without explained-vs-bug verdict. Village
assessment (who thrived/died/why), sense-test quotes
(weight voice + directed voice read like people,
truthful sign/trick), metric review (§14),
convergence state, findings lines.
