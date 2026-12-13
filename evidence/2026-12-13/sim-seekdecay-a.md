# Conversion-cost cap (weight decay) — EVIDENCE (arm sim-seekdecay-a)

Run fleshout-20261213T0015Z Loop A, axis scale-onramp.
Base dfb0c37fb, prereg 42af1abd3 frozen before corpus,
lever+instruments 40d45db8d [needs-eyes], corpus
caa945034. Band
255101-255116 whole-token verified free in evidence/
scripts/docs *.md+*.js and seed-use grep; disclosure:
255106 appears as a fastRotTotal value in
evidence/2026-10-21 perseed json (not a seed), sibling
capdamp holds 256xxx. Paired identical seeds,
competent, 150d death-aware, control = stack ON
(SEEKCONTACT+VETASK+SIGNWEIGHT=1) cap OFF (SEEKDECAY
absent), treatment = stack + SEEKDECAY=1 (sole delta),
equiv SEEKDECAY=0 on 255101-102 exact control
(whole-file equal modulo leg/flags). Pilot 8 both legs
gate PASSED (all bars, pilotKill false) so extension
to pooled 16 run per frozen rule. Summaries
seekdecay-pilot-summary.json +
seekdecay-pooled-summary.json; perseed-seekdecay-a/
(34 files). Proof scripts/test-sim-seekdecay-a.js 8/8
pre+post corpus; signweight 8/8, signflip 8/8,
seekcontact 10/10 still green. Lever stays opt-in
SEEKDECAY=1 layered on the stack; flip re-price is
the successor. competent.js/villager-objectives.js/
table.js untouched; src = win-plan.js +
villager-agency.js only. Telemetry vs scale-wall
baseline attempted verbatim — REFUSED:
"telemetry-check: refusing recorder-corpus input: all
34 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs. Recorder
corpora are compared with sweep-compare tables, never
against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." exit 2; baseline
NOT rolled.

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0 both, residual 0 both, n=16=16,
flags exact, control all seekDecay* stats 0, equiv
=0 exact on 2 seeds.
MECHANISM pass: treatment launches 11 (>= 3),
directed 11 (>= 2, blind 0, directed+blind=launches),
contacts 14 (>= 1), seekDecayStamps 12 (>= 1),
signWeightPicks 26 (>= 1).
PRIMARY pass: contacts 14 <= control 49; wins 16 >=
16-1, national 16 >= 16-1, fullEver 3 >= 3-1, wave5
10 >= 10-1 — wall identical pooled, contacts cut
71% (5.44 -> 1.27 per directed launch).
GUARDRAILS pass: lost 0 <= 0+1, sat 16 >= 16-1,
median gameDays 93 >= 91-5, people 92 <=
ceil(86x1.10)=95.
CONVERSION-COST pass (verbatim signflip term): NO
seed where treatment village lost AND control same
seed not lost AND treatment contacts >= 4 — lost 0
both legs pooled. Nearest shape: 255114 treatment
contacts 5 but village won (below).
GO = cap earns its place on the stack. Honest shape:
the cap does exactly the mechanical thing (one
weighted meeting per walk, then 379 legs and 74 picks
of sign weight withheld) and the wall did not move
pooled — but people deaths did not improve either
(92 vs 86, starvation 6 vs 2), so this GO prices the
cap against the uncapped stack, not the flip against
shipped defaults. That re-price is still owed.

## Pilot (255101-108) then pooled (255101-116)

Pilot: control national 8 sat 8 full 1 wins 8 wave4 8
wave5 4 faced 3 median 92 lost 0 people 35 launches 4
directed 4 contacts 23 gateW4 49 (trick 8 avoid 12
other 6), legBoosts 171 picks 38 trickKnown 35;
treatment national 8 sat 8 full 2 wins 8 wave5 5
faced 4 median 93 people 38 launches 5 directed 5
contacts 5 gateW4 16 (trick 8 avoid 2 other 1),
legBoosts 43 picks 7, decay stamps 5 voices 5
legsSkipped 207 picksSkipped 27 unstamped 0. Pilot
GO on every bar, pilotKill false, extension run.
Pooled wall, control: national 16/16, sat 16 (full 3,
lesser 13), wins 16/16, wave4 16/16, wave5-unlocked
10/16, wave5-faced 8/16, median 91, lost 0,
starvation 2, people 86 (5.38/run), monster deaths
1299. Classes A-unlocked 10, B1-readiness-held 6,
residual 0. Va: asks 13 voices 13 launches 9 blocks
44 contacts 49 standdowns 2 gateW4 113 (trick 29
avoid 25 other 10). Seek: signs 269 directed 9 blind
0 voices 9. SignWeight: legBoosts 389 picks 86
signSpecies 46 trickKnown 70 voices 27. SeekDecay
all 0.
Pooled wall, treatment: national 16/16, sat 16 (full
3, lesser 13), wins 16/16, wave4 16/16, wave5 10/16,
faced 9/16, median 93, lost 0, starvation 6, people
92 (5.75/run), monster deaths 1357. Classes A 10, B1
6, residual 0. Va: asks 14 voices 14 launches 11
blocks 35 contacts 14 standdowns 3 gateW4 60 (trick
36 avoid 7 other 3). Seek: signs 261 directed 11
blind 0 voices 11. SignWeight: legBoosts 142 picks
26 signSpecies 23 trickKnown 10 voices 16.
SeekDecay: stamps 12 voices 11 legsSkipped 379
picksSkipped 74 unstamped 2.
Reported-not-judged: vets2ever 10 vs 9 (deed-met),
maxLivingVetsSum 31 vs 29, livingAtSitSum 15 vs 17,
killersAllSum 37 vs 39, defer5Days 479 vs 466.
People causes treatment: monster 27, the wild 19,
wound-that-wouldn't-close 7, starvation 6, thirst 6,
ambush 4, tail. Control: monster 25, the wild 17,
wound 5, thirst 4, ambush 4, tail.

## What actually happened, seed by seed

Eight seeds identical legs (no directed launch;
255104/106/107/108/109/110/113/115). Eight diverged,
all directed:
255101: contacts 9 -> 1, unlock d82 vs 84, sit lesser
d96 vs 91, people 9 vs 8. One meeting, errand done,
54 decayed legs.
255102: contacts 4 -> 1, B1 both, people 6=6, sit
d93 vs 91. Cap fired, readiness still held (1 living
vet both) — conversion capped, second veteran still
not banked here.
255103: contacts 1 -> 2 across 2 launches (relaunch
after cooldown, as designed), unlock gained (d86 vs
never), wave5 gained, people 6 vs 2. The relaunch
path converts where one walk did not.
255105: contacts 9 -> 1, full seat gained (sit d90
vs lesser d113), people 2 vs 4, maxLivingVets 4 vs
3. Cleanest cap win.
255111: contacts 1=1, picks 12 -> 3, sit d100 vs 93,
people 2=2, B1 both. Weight withheld, nothing lost
or gained but time.
255112: contacts 2 -> 1, unlock d64 both, people
4=4, maxLivingVets 2 vs 1.
255114: the caution. Contacts 3 -> 5 across 2
launches, stamps 3, unstamped 2 (contacts with no
expedition stamp to decay — ordinary meetings after
the walk, counted honestly), full seat and wave5
unlock LOST (sit lesser d100 vs full d90), people 5
vs 11. Cap bounded the weighted meetings; it does
not bound every meeting, and the reroll cost the
unlock while sparing people.
255116: contacts 20 -> 2, unlock d85 vs 88, people
18 vs 9. Heaviest uncapped conversion on the band
cut to one meeting per walk — and the village still
bled more elsewhere. Contacts are not the only
death channel; see metric review.

## Sense test (people, not counts)

Decay voice captured on every stamped launch (11
voices, say cap 2000 — signflip capture gap closed),
once per launch, truthful at contact: Aki d77 255101,
"One meeting on this sign is the errand. Whatever
happens here, we don't court it again this walk.";
same line Quinn d67 + Hazel d79 255103 (two launches,
two speakers — repetition across walks reads as a
standing rule of the hunt, not a glitch), Diana d76
255105, Ming d72+d82 255116 (same speaker, two
walks). Directed/weight voices truthful on sign and
trick as before; known weaknesses repeat unfixed:
self-source third person (Karen d65 255103, "where
Karen said it would be", spoken by Karen) and weight
voice once per member (3 near-identical lines per
launch in control). No voice claimed a trick the
village did not know in captured lines.

## Village assessment

Ordinary villages on this band thrive under the
stack either way: 16/16 national, 16/16 wins, 0 lost
both legs — this band cannot price the village-lost
tail directly, only the contact exposure that fed it
in 248109/251103. Who thrived: 255105/255113 full
seats, 255103 unlock gained under cap. Who died:
~5.5 people per village, monsters and the wild first;
255116 treatment lost 18 people despite capped
contacts, 255109 lost 13 untouched by the stack.
The blank this arm filled: repeat sign-ground
meetings on one walk are now capped at the first
SEEK contact, voiced, with relaunch as the honest
second try — and conversion/wall held pooled. Blanks
exposed: unstamped contacts escape the cap (255114),
people deaths/starvation did not improve, launch
supply still gates everything (8/16 seeds never
launch directed), B1 readiness-held 6/16 both legs.

## §15 balanced panel

Panel as preregged (competent, pilot 8 seeds
255101-108, 150d, SEEKDECAY declared intervention,
stack env + opt-in pins both legs, before leg first;
first panel attempt lost to a VM restart that wiped
/tmp, both legs rerun clean): seekdecay-panel-
before/after.json.gz + seekdecay-panel-compare.md
attached. Decision review_required (screen, 8
paired): win/entry/sitting/national/community-loss
delta 0 no_material_signal; player deaths/run +0.375
and village deaths/run +0.75 regression_watch —
consistent with the pooled people-deaths rise above.
Panel is instrument, not judge (§15): it neither
overturns the frozen GO nor softens the people cost
the flip arm must price.

## Metric review (§14)

Primary (contacts <= control + wall non-regression)
was met decisively on contacts (14 vs 49) and
exactly on wall (identical pooled). But contacts are
an exposure proxy, not village value: people deaths
rose 86 -> 92 and starvation 2 -> 6 while contacts
fell 71%, driven by reroll seeds (255116 people
18 vs 9, 255103 6 vs 2) — capping meetings does not
cap dying. The heavy-contact-lost verbatim term
never came close (lost 0 both legs; nearest 255114
contacts 5, won) — on a band this strong it cannot
discriminate; the flip re-price successor must judge
people/lost/wall vs shipped defaults on a fresh band
and keep the verbatim term, because 248109/251103
show the tail lives on rougher bands. Contacts per
directed launch 1.27 > 1 is honest accounting, not
cap failure: unstamped ordinary contacts (2) and a
second stamped contact on one walk (255114) are
outside the weighted-meeting mechanism. Convergence
state: converging (conversion-cost blank capped where
trios launch; axis scale-onramp not converged — B1
6/16, wave5 10=10, full 3=3 pooled, flip unpriced).

## Next blanks (findings for coordinator)

- Flip re-price FIRST: stack+SEEKDECAY vs shipped
  defaults, fresh band, wall+people primary,
  heavy-contact-lost bar verbatim (signflip successor
  now unblocked).
- Unstamped contacts: 255114 contacts 5 with
  unstamped 2 — census gate contacts with no live
  expedition stamp; decide if cap should stamp the
  plan when the walk has ended.
- People/starvation under cap: 92 vs 86, starvation
  6 vs 2 pooled; flip arm must price, not wave at.
- Launch supply: 11 directed / 16 villages treatment,
  8 seeds never launch (repeat, win-plan ask seat).
- Weight voice polish: self-source "where I said",
  once per launch not per member (repeat).
