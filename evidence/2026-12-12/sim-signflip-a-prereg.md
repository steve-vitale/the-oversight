# Sign-stack flip evaluation — PREREG (arm sim-signflip-a, FROZEN)

Run fleshout-20261212T2315Z Loop A, axis scale-onramp.
Base aef9b71d9. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (wave 4 Mirror Draft, wave 5
Producers, readiness veterans bar), docs/MEASUREMENT.md
§§9-12,14-15, evidence/2026-12-12/sim-signweight-a.md
+ prereg, sim-seekcontact-a.md. No canon doc covers a
wave-4 sign hunt by name; shape is signweight
evidence's named flip arm. Sibling scope untouched:
villager-objectives.js, conversation.js, table.js,
win-plan.js, competent.js NOT edited. No src change
planned this arm: the stack already exists opt-in;
this arm judges flipping it, it does not flip it.
No contingency cap arm: if conversion cost breaches,
verdict is NO-GO and the cap (weight decay / stand-
down after banked kill) is a named successor, not a
mid-run fix. No monster stat, deed, win-price, or
gate change.

## Why (signweight GO, guardrails at bound)

Signweight pooled 16 (248101-116): treatment
SEEKCONTACT+VETASK+SIGNWEIGHT vs SEEKCONTACT+VETASK
converted (contacts 18 vs bar 3, directed 5/6
launches, picks 57 trickKnown 32) but wins 15>=15,
sat 15>=15, lost 1<=1 — all three bounds the same
seed 248109 (8 contacts, village lost d83, control
sat lesser). Wave5/national/full flat 12/13/3.
Question this arm answers: is the whole stack safe
to flip to shipped default, judged against shipped
defaults (not against its own substrate) on a fresh
band, wall numbers primary, conversion cost priced?

## Legs (sole delta = the stack)

Control = shipped defaults: SEEKCONTACT, VETASK,
SIGNWEIGHT all ABSENT. Treatment = SEEKCONTACT=1 +
VETASK=1 + SIGNWEIGHT=1 (the flip candidate).
Equiv leg = all three =0 (identity check vs control).
Both legs: shipped stack defaults ON unset (W5SEEK
DEEDPARTY MEETSUPPLY SIGNSCHOLAR FIRSTCONTACT
HOLDERBYPASS ASKVOICE INITSTAMP; CAPVOICE/
CAPVOICETRUTH unset shipped ON per capspend prereg).
Other opt-ins pinned =0 both legs exactly as
signweight prereg: SIGNLAUNCH COMPWIDE HOLDERSUCC
RANGERSTAMP FRAGILESWEEP WINDOWRESTRAINT VETSEEK
VETTRICK VETREENGAGE SOLESHORT; plus post-signweight
opt-ins pinned =0 so shipped-default means shipped:
CAPSPEND FRAGILEFLOOR CHARTERCOURT TRADEPEER.
VETPAIR absent both. Harness substrate = signweight
driver family (COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER=1, COURT_ANSWER=1 COURT_SHAPE=host,
DOORCHOICE/DOORPERSON=1, SITVERB/DOORVOICE/DOORREACT
default-ON unset). Driver signflip-driver-20261212.js
(signweight clone, legs re-pointed), analyzer
signflip-analyze-20261212.js.

## Design (frozen)

Fresh band 251101-251116 verified by this arm before
prereg: whole-token git grep over evidence/**/*.md +
docs/*.md + scripts/*.js for 25110[1-9]|25111[0-6] =
zero hits; hidden_files lever-claims/tracker/findings
zero except this run's own claim suggesting the band
(sibling Loop B 253xxx/254xxx, capreserve 252xxx).
Paired identical seeds, competent, 150d death-aware
win-truncated horizon (signweight median sit d90
both legs; reachability question; never fixed 200).
Pilot 8 (251101-108) both legs first + equiv =0 on
251101-102 (must reproduce control exactly, whole-
file modulo leg/flags). Extend pooled 16 ONLY if
pilot gate passes. Proof scripts/test-sim-signflip-a.js
green pre+post corpus: all-absent identity (no va/
seek/signWeight stats, no voices), =0 identity,
partial stacks inert for SIGNWEIGHT (needs all
three), treatment fires only under full stack
(directed launch + weighted pick + truthful voice on
staged geared+armored trio on sign ground — encounter
gear/party a wave-4 trio carries), analyzer bars on
synthetic rows incl. heavy-contact-lost pattern.

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0
both, equal n, recorded flags exact per leg,
control all va/seek/signWeight stats 0 (any control
stack activity = INVALID), equiv =0 exact.
MECHANISM: treatment launches >= 3 AND directed >= 2
AND directed + blind == launches AND contacts >=
ceil(launches/2) AND contacts >= control + 3 AND
signWeightPicks >= 1. (Conversion must repeat vs
shipped, not just vs substrate; launches < 3 pooled
= supply too thin to flip on = NO-GO, named as such.)
PRIMARY (wall numbers, pooled): wins treatment >=
control - 1 AND national >= control - 1 AND
fullEver >= control - 1 AND wave5 >= control - 1.
(Flip confirm, not new-lever GO: one-seed noise does
not veto, but the wall may not regress beyond that.)
GUARDRAILS (slack stated exact): lost <= control + 1;
sat >= control - 1; median gameDays >= control - 5;
people deaths treatment <= ceil(control x 1.10)
(§14c roster rule).
CONVERSION-COST (judged): NO seed where treatment
village lost AND control same seed not lost AND
treatment contacts >= 4 (the 248109 pattern). One
such seed = NO-GO for flip even if pooled guardrails
pass — that is the exact failure this arm prices.
Reported-not-judged: contacts per directed launch,
people deaths on contact seeds (contacts >= 1) both
legs same seeds, gateW4 split, defer5Days,
vets2ever, maxLivingVetsSum, starvation, wave4,
wave5-faced, lesser, terminal classes.
GO-for-flip = all above. Any miss = NO-GO, no
re-scoring, binding term + §14a kill class named.
GO does NOT flip here: report GO-for-flip with
numbers; flip is coordinator/Steve-visible call
(default-on in win-plan.js + villager-agency.js,
=0 exact old, [needs-eyes]).

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR catastrophic: wins or national down
>= 2, lost up >= 2, people total up > 25%, median
down > 10, OR heavy-contact-lost pattern in pilot.
Otherwise extend pooled 16 even if pilot primary/
mechanism unmet (launch supply is rare: signweight
5 directed / 16 villages).

## Reporting

Wall numbers both legs: national/sat/full-ever
(+lesser where classifier gives it)/wins/wave4+
wave5-unlocked+faced/median/people deaths + causes,
terminal classes, deferral days, va + seek +
signWeight stats, gate contact split, conversion-
cost table per contact seed. §15 balanced panel
before/after attached (competent, pilot 8 seeds
251101-108, 150d, SEEKCONTACT+VETASK+SIGNWEIGHT
declared interventions, substrate env both legs,
before leg first; if panel cannot complete,
deviation named with attempt record, panel is
instrument not judge). Telemetry vs scale-wall
baseline attempted verbatim (metrics national,table,
wins,exiled); recorder-corpus refusal recorded
verbatim, baseline NOT rolled. Village assessment
(who thrived/died/why), sense-test quotes (directed
+ weight voices read like people, truthful sign/
trick), metric review (§14), convergence state,
findings for coordinator (tracker/sim-findings NOT
edited by worker).
