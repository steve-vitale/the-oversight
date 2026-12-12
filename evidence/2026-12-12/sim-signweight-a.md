# Sign-ground encounter weight — EVIDENCE (arm sim-signweight-a)

Run fleshout-20261212T2215Z Loop A, axis scale-onramp.
Base 1aa13a552, prereg 4a181a538 frozen before corpus,
lever+instruments ef655414b [needs-eyes], pilot corpus
08b6b20d3, pooled corpus 2d956cb34. Fresh band
248101-248116 whole-token verified, paired identical
seeds, competent, 150d death-aware, shipped stack
defaults ON both legs (unset), other opt-ins pinned
=0 both legs, VETASK=1 + SEEKCONTACT=1 BOTH legs
(seekcontact substrate), sole delta SIGNWEIGHT absent
(control) vs =1 (treatment), VETPAIR absent both.
Pilot 8 (248101-108) both legs + equiv SIGNWEIGHT=0
on 248101-102 (exact control, whole-file equal modulo
leg/flags); pilot gate PASSED (launches 3 >= 2, no
catastrophic clause), extension to pooled 16 run.
Summaries signweight-pilot-summary.json +
signweight-pooled-summary.json; perseed-signweight-a/
(34 files). Proof scripts/test-sim-signweight-a.js
8/8 pre-corpus and post-corpus; seekcontact proof
10/10 and dawnask proof 10/10 still green. Telemetry
vs scale-wall baseline attempted — REFUSED verbatim:
"telemetry-check: refusing recorder-corpus input: all
34 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs." exit 2;
baseline NOT rolled. villager-objectives.js/
conversation.js/table.js/win-plan.js untouched;
villager-agency.js only src change. Lever stays
opt-in SIGNWEIGHT=1 layered on SEEKCONTACT+VETASK
(flip = later arm, and see the 248109 cost below).

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0 both legs, classifier residual 0
both, n=16=16, flags exact per leg, control all
signWeight* stats 0, equiv =0 exact on 2 seeds.
MECHANISM pass: treatment launches 6, directed 5,
blind 1 (directed+blind=launches), legBoosts 217,
picks 57 (all 57 sign species; trickKnown 32),
voices 15.
PRIMARY pass by a wide margin: contact rate —
treatment vetaskContacts 18 vs bar ceil(6/2)=3 AND
control+3=3. Contact rate 3.0/launch vs control 0.
(Seekcontact pooled was 1 contact / 17 launches.)
GUARDRAILS pass, two exactly at the bound: wave5
12=12, national 13=13, full-ever 3=3, median
gameDays 90=90 pass; wins 15 >= control-1=15, sat
15 >= 15, lost 1 <= control+1=1 — all three bounds
are the same seed (248109, below). No slack.
PEOPLE pass: treatment 80 <= ceil(83*1.10)=92.
GO = all frozen bars met. Honest shape: conversion
is solved where a directed trio launches (5 directed
launches -> 18 SEEK contacts, gateW4 81 vs control
19), but directed launches are rare (5 in 16 seeds;
11 seeds never launched directed and the legs are
byte-identical there), wave5/national/full did not
move pooled, and one village that converted hardest
died. Contact was the binding blank; it is no
longer binding. Launch supply and conversion cost
are the next blanks.

## Pilot (248101-108) then pooled (248101-116)

Pilot: control national 7/8 sat 8 full 2 wins 8
wave4 8 wave5 7 median 90 lost 0 people 40 launches
3 directed 3 contacts 0 gateW4 12 (trick 8 avoid 3
other 1); treatment national 7 sat 8 full 3 wins 8
wave5 7 median 90 people 36 launches 3 directed 3
contacts 10 gateW4 35 (trick 8 avoid 13 other 4),
legBoosts 113 picks 30 signSpecies 30 trickKnown
24. Pilot GO on every bar, pilotKill false.
Pooled wall, control: national 13/16, sat 16/16
(full 3, lesser 13), wins 16/16, wave4 16/16,
wave5-unlocked 12/16, wave5-faced 10/16, median 90,
lost 0, starvation 0, people 83 (5.19/run), monster
deaths 1249. Classes A-unlocked 12, B1-readiness-
held 4, residual 0. Va: asks 9 voices 9 launches 6
blocks 17 contacts 0 standdowns 2 gateW4 19 (trick
14 avoid 4 other 1). Seek: signs 164 directed 5
blind 1 armorBlocks 0 voices 5.
Pooled wall, treatment: national 13/16, sat 15/16
(full 3, lesser 12), wins 15/16, wave4 16/16,
wave5-unlocked 12/16, wave5-faced 11/16, median
90, lost 1, starvation 1, people 80 (5.0/run),
monster deaths 1236. Classes A 12, B1 4, residual
0. Va: asks 8 voices 8 launches 6 blocks 27
contacts 18 standdowns 1 gateW4 81 (trick 41 avoid
18 other 4). Seek: signs 197 directed 5 blind 1
voices 5. SignWeight: legBoosts 217 picks 57
signSpecies 57 trickKnown 32 voices 15.
Reported-not-judged: vets2ever 11 vs 12,
maxLivingVetsSum 35=35, livingAtSitSum 22=22,
killersAllSum 45 vs 44, defer5Days 360 vs 402
(treatment 42 fewer veteran-deferred days).
People causes pooled treatment: the wild 20,
monster 20, wound-that-wouldn't-close 6, stranger
6, ambush 5, dehydration 4, alien 3, tail.

## What actually happened, seed by seed

Only four seeds diverged; the other twelve are
identical legs (no directed launch, or blind launch
248113 where weight correctly never fires).
248103: 2 directed launches, picks 17, contacts 4,
unlock d87 vs control d94, full gained, people 3
vs 1, sit d97 vs 102. The mechanism end to end.
248107: 1 directed, picks 13, contacts 6, unlock
d63 vs 64, maxLivingVets 5 vs 3, people 4 vs 10,
sit d96 vs 90 (full both). Conversion banked
veterans without a death tax.
248109: the cost. 1 directed launch d42, picks 12,
contacts 8, unlock d74 vs control d88 — then
attrition: people 17 vs 10 (Big Loud 2, the wild 5,
monster 6), roster dwindles to 4, pantry 0 from
d80, starvation death d82, village lost d83.
Control sat lesser d90 with 7 living. The trio
found the beast again and again; the village
behind them thinned past recovery. Whether the
weight caused the thinning or merely re-rolled a
fragile village cannot be separated on n=1 — but
guardrail slack is exactly this seed, so a flip
arm must price it, not wave at it.
248111: picks 15, trickKnown 0/15, gateTrick 24,
contacts 0 — no trick-known wave-4 species existed
to weight toward, so the sign-species fallback fed
the trio the same unknown beast repeatedly. Unlock
still earlier (d62 vs 82, ordinary play), people 2
vs 8, but full lost (lesser sit d90 vs full d98).
Trick supply, not encounter supply, binds here.
B1 seeds (248101/110/113/115) unchanged both legs:
no directed launch reached sign ground in any of
them. The ask/launch supply upstream is now the
scarce step — 5 directed launches in 16 villages.

## Sense test (people, not counts)

Weight voices read truthful and lived-in, trick
claimed only when known, and the trick state flips
honestly as the village learns mid-trip: Greta d61
248103, "Fresh sign — and the beast itself, where
Wanjiru said it would be. We don't know its trick
yet. Eyes open."; Addison d62, same ground, "We
know its trick. Three strong, on purpose." Second
launch voice names source/species/age/trick:
"Addison saw The Eater south of Haven, 8 days ago,
... the fire taught us its trick. We hunt the
sign, not the whole wild." (Wiebke d73). Weaknesses:
(1) self-source voice is third-person robotic —
Hannah d57 248107: "where Hannah said it would
be", spoken by Hannah (directed voice says "I
met"; weight voice should too — finding below, not
fixed mid-corpus). (2) All three trio members voice
the same line on consecutive parts (once per member
expedition = 3 near-identical lines per launch);
sensible as each sees it, repetitive as prose.
(3) Picks were sign species 57/57 — the kin branch
never fired in corpus (trick-known set was the sign
species or empty), so kin voice is proof-tested
only, unobserved in sims.

## Village assessment

Ordinary villages on this band mostly thrive:
control 16/16 win, 13/16 national, median sit d90.
Who died: ~5 people per village, the wild and
monsters first, then wounds/strangers/ambush —
slightly fewer under treatment pooled (80 vs 83),
but concentrated: 248109 lost 17 and the village.
The blank this arm filled: a directed trio on sign
ground now actually meets the beast it walked to
find, at a rate the gate can convert (18 contacts
from 5 directed launches vs seekcontact's 1 from
17). The blanks it exposed: directed launches are
rare (ask supply), trick-known supply can be zero
(248111), and repeated sign-ground meetings can
outpace the village behind the trio (248109).

## §15 balanced panel

Panel run as preregged (competent, pilot 8 seeds
248101-108, 150d, SIGNWEIGHT declared intervention,
VETASK=1 + SEEKCONTACT=1 substrate env both legs,
--par 4, before leg first): signweight-panel-
before.json.gz + signweight-panel-after.json.gz +
signweight-panel-compare.md attached. Decision
review_required (screen only, 8 paired cases): win/
entry/sitting/national deltas 0, village deaths/run
-1.125 no_material_signal, player deaths/run delta
0. Panel is the instrument, not the judge (§15):
consistent with the frozen verdict, neither
overturns nor softens the 248109 guardrail cost
(panel band is pilot seeds, where no village was
lost).

## Metric review (§14)

Primary (contacts >= launches/2 and control+3) was
the right judge for the seekcontact blank and it
moved decisively (18 vs bar 3). But contact rate
per launch now overstates village value: contacts
can exceed launches 3x while wave5/national/full
stay flat pooled, because launches are rare and
one conversion seed died. Successor prereg should
judge the flip on wall numbers (wave5/full/wins/
lost) with contacts as mechanism, and add a launch-
supply term (directed launches per village) — the
scarce step moved upstream. Guardrails at exactly
-1/+1 on wins/sat/lost are a warning, not comfort:
do not flip on this band alone. Convergence state:
converging (contact blank closed where trios
launch; axis scale-onramp not converged — wave5
12=12, national 13=13, full 3=3 pooled).

## Next blanks (findings)

- Launch supply: 5 directed launches / 16 villages;
  B1 seeds never launched directed. Ask eligibility/
  armor gate/ask frequency is the next scarce step
  (win-plan.js, dawnask/seekcontact seat).
- Conversion cost cap: 248109 village lost after 8
  contacts; consider weight decay after first SEEK
  contact per launch, or trio stand-down once the
  second kill is banked (villager-agency/win-plan).
- Trick supply: 248111 picks 15 trickKnown 0;
  census trick-known wave-4 species by binding
  window; sign fallback repeats unknown beast.
- Weight voice polish: self-source "where I said",
  once per launch not per member (villager-agency).
- Flip arm: SIGNWEIGHT default-on needs fresh band,
  wall-number primary, lost/wins guardrail with
  slack, layered on SEEKCONTACT+VETASK flips.
