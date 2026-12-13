# Conversion-cost cap (weight decay) — PREREG (arm sim-seekdecay-a, FROZEN)

Run fleshout-20261213T0015Z Loop A, axis scale-onramp,
blank 1 of 2315Z. Base dfb0c37fb. Canon read:
docs/CANON.md, docs/MONSTER-WAVES.md (wave 4 Mirror
Draft, wave 5 Producers, readiness veterans bar:
2 living wave-4+ killers for wave 5),
docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-signflip-a.md + prereg,
sim-signweight-a.md. No canon doc covers a wave-4
sign hunt or a conversion-cost cap by name; shape is
the signflip/signweight evidence's named successor
("weight decay after first SEEK contact per launch,
or trio stand-down once the second kill is banked").
Territory: src/js/win-plan.js + src/js/villager-agency.js
only. competent.js, villager-objectives.js, table.js
NOT touched (Loop B / sibling arm live). No monster
stat, deed, win-price, or gate change. Stack stays
opt-in; this arm does NOT re-price the flip vs shipped
defaults (staged spend; flip re-price is the successor
if the cap earns GO).

## Why (signweight GO, signflip NO-GO killed-at-pilot)

Signweight pooled 16: directed trios convert (18
contacts / 5 directed launches) but 248109 (8
contacts) lost the village, control sat. Signflip
pilot 8 vs shipped defaults reproduced it: 251103
treatment contacts 5, village lost, control won;
launches only 2/8. Conversion is real; its tail is
repeat meetings on one walk outpacing the village
behind the trio. Question: does capping the sign
weight after the first SEEK contact of a launch keep
the conversion and cut the tail, judged against the
uncapped stack on identical seeds?

## Mechanism chosen (ONE, clean)

SEEKDECAY=1, layered on SEEKCONTACT=1 + VETASK=1 +
SIGNWEIGHT=1 (all four required; =0/unset/other or
browser = exact old stack, no draw/stat/stamp/voice).
On the first vetask SEEK contact of a directed
launch (fight gate, win-plan.js), the trio's
expeditions are stamped seekDecayContacts>=1 and the
contacting member voices once per launch ("One
meeting on this sign is the errand. Whatever happens
here, we don't court it again this walk."). From then
on that launch, villager-agency.js applies NO sign
leg boost (+0.25) and NO weighted sign-ground pick
(p=0.60) — weight decays to zero after first contact;
ordinary encounter chances/picks proceed untouched,
the trio finishes its walk and the 7-day relaunch
cooldown can send another. Perception-clean: stamp
reads only the trio's own perceived contact and their
own expedition stamps; no roster, no spawn tables.
Stand-down-after-second-kill NOT built (one mechanism;
decay is the earlier, simpler cap and needs no
kill-ledger read the trio could not perceive).
Instrumentation (treatment only): seekDecayStamps,
seekDecayVoices, seekDecayLegsSkipped,
seekDecayPicksSkipped, seekDecayUnstampedContacts.

## Legs (sole delta = the cap)

Control = stack ON, cap OFF: VETASK=1 + SEEKCONTACT=1
+ SIGNWEIGHT=1, SEEKDECAY absent. Treatment = same +
SEEKDECAY=1. Equiv = same stack + SEEKDECAY=0
(identity check vs control, whole-file modulo
leg/flags). Both legs: shipped stack defaults ON
unset (W5SEEK DEEDPARTY MEETSUPPLY SIGNSCHOLAR
FIRSTCONTACT HOLDERBYPASS ASKVOICE INITSTAMP;
CAPVOICE/CAPVOICETRUTH unset shipped ON). Other
opt-ins pinned =0 both legs exactly as signflip
prereg: SIGNLAUNCH COMPWIDE HOLDERSUCC RANGERSTAMP
FRAGILESWEEP WINDOWRESTRAINT VETSEEK VETTRICK
VETREENGAGE SOLESHORT CAPSPEND FRAGILEFLOOR
CHARTERCOURT TRADEPEER. VETPAIR absent both. Harness
substrate = signflip driver family (COMPETENT_TALK/
PARTYSTART/TIERSTRIKE/COUNTER_ANSWER=1, COURT_ANSWER=1
COURT_SHAPE=host, DOORCHOICE/DOORPERSON=1, SITVERB/
DOORVOICE/DOORREACT default-ON unset), competent
policy. Driver seekdecay-driver-20261213.js (signflip
clone, legs re-pointed, say cap raised 800->2000 and
decay voice added to capture regex per signflip
finding), analyzer seekdecay-analyze-20261213.js.

## Design (frozen)

Band 255101-255116 (coordinator-suggested). Verified
before prereg: whole-token git grep over evidence/
scripts/docs *.md+*.js = zero hits for 255101-255116;
seed-use grep ("seed": 2551xx) over evidence/scripts
= zero; lever-claims zero except this run's own claim
suggesting the band (Loop B 253xxx/254xxx, sibling
capdamp 256xxx). Disclosure: token 255106 appears
twice as a fastRotTotal VALUE in
evidence/2026-10-21/perseed-dawnstaff-b/*.json — not
a seed use; band kept (256xxx is the sibling arm's).
Paired identical seeds, competent, 150d death-aware
win-truncated horizon (signflip/signweight median sit
d90; reachability question; never fixed 200). Pilot 8
(255101-108) both legs first + equiv =0 on 255101-102
(must reproduce control exactly). Extend pooled 16
(255109-116) ONLY if pilot gate passes (below).
Proof scripts/test-sim-seekdecay-a.js green pre+post
corpus: cap-off/=0/layering/browser exact old stack
(no stamp/stat/voice, exact draws), decay stamps trio
+ voices once, decayed legs/picks draw nothing extra
and weight nothing, pre-contact weight unchanged,
analyzer bars on synthetic rows incl. heavy-contact-
lost pattern. Fixtures: geared+armored trio on sign
ground (encounter gear/party a wave-4 trio carries).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0
both, equal n, recorded flags exact per leg, control
all seekDecay* stats 0 (any control cap activity =
INVALID), equiv =0 exact.
MECHANISM: treatment launches >= 3 AND directed >= 2
AND directed + blind == launches AND contacts >= 1
AND seekDecayStamps >= 1 AND signWeightPicks >= 1.
(Cap must actually fire on a converting trio;
launches < 3 pooled = supply too thin to judge the
cap = NO-GO, named as such.)
PRIMARY (cap keeps conversion, cuts tail): treatment
contacts <= control contacts AND wins treatment >=
control - 1 AND national >= control - 1 AND fullEver
>= control - 1 AND wave5 >= control - 1.
GUARDRAILS (slack stated exact): lost <= control + 1;
sat >= control - 1; median gameDays >= control - 5;
people deaths treatment <= ceil(control x 1.10)
(§14c roster rule; people deaths, never monster
deaths as lives).
CONVERSION-COST (judged, carried VERBATIM from
signflip prereg): NO seed where treatment village
lost AND control same seed not lost AND treatment
contacts >= 4 (the 248109 pattern). One such seed =
NO-GO even if pooled guardrails pass — that is the
exact failure this arm prices.
Reported-not-judged: contacts per directed launch
both legs, decay stamps/voices/legs+picks skipped/
unstamped contacts, people deaths on contact seeds,
gateW4 split, defer5Days, vets2ever, maxLivingVetsSum,
starvation, wave4, wave5-faced, lesser, terminal
classes, deed-met (vets2ever / wave5-unlocked).
GO = all above (cap earns its place on the stack;
flip re-price is the successor, not this arm). Any
miss = NO-GO, no re-scoring, binding term + §14a kill
class named.

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR catastrophic: wins or national down
>= 2, lost up >= 2, people total up > 25%, median
down > 10, OR heavy-contact-lost pattern in pilot
(conversion-cost term above, verbatim). Otherwise
extend pooled 16 even if pilot primary/mechanism
unmet (launch supply is rare: signflip 2 directed /
8 villages).

## Reporting

Wall numbers both legs every leg: national/sat/full-
ever (+lesser)/wins/wave4+wave5-unlocked+faced/
median survival/lost/people deaths + causes (not
monster deaths as lives)/launches/contacts/directed/
deed-met, terminal classes, deferral days, va + seek
+ signWeight + seekDecay stats, gate contact split,
conversion-cost table per contact seed. §15 balanced
panel before/after attached (competent, pilot 8 seeds
255101-108, 150d, SEEKDECAY declared intervention,
stack env both legs, before leg first; if panel
cannot complete, deviation named with attempt record,
panel is instrument not judge). Telemetry vs scale-
wall baseline attempted verbatim (metrics national,
table,wins,exiled); recorder-corpus refusal recorded
verbatim, baseline NOT rolled. Village assessment
(who thrived/died/why), sense-test quotes (directed +
weight + decay voices read like people, truthful sign/
trick), metric review (§14), convergence state,
findings for coordinator (tracker/sim-findings NOT
edited by worker).
