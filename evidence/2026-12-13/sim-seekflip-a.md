# Capped-stack flip re-price — EVIDENCE (arm sim-seekflip-a)

Run fleshout-20261213T0215Z Loop A, axis scale-onramp.
Adoption finish: original worker killed by VM/service
restart 03:18Z mid-pilot; this worker finished per the
FROZEN prereg (b578bf003, pre-rebase cf30ff4e1; base
a78f6cd12, rebased cleanly onto master 7d22341e2
journey r370 — zero src overlap, journey touched
evidence/scripts only; its band 255101-255108 is a
different substrate, this band 261101-261116
unaffected). Instruments 3030e8fde (pre-rebase
1fbbc547d), pilot corpus 3a9b481bb, pooled corpus
82c6d2e0d, flip bb0e894a9 [needs-eyes]. Adopted
partial corpus validated cell by cell (parse, flags
exact, instrumentErrors [], complete daily/says):
control 261101-103 + treatment 261101-102 all valid,
none overwritten, none truncated; only missing cells
filled with the same instrument. Paired identical
seeds, competent, 150d death-aware win-truncated,
control = shipped defaults (SEEKCONTACT/VETASK/
SIGNWEIGHT/SEEKDECAY all absent), treatment = all
four =1 (sole delta), equiv all =0 on 261101-102
exact control (whole-file equal modulo leg/flags).
Pilot 8 gate PASSED (all bars, pilotKill false) so
extension to pooled 16 run per frozen rule.
Summaries seekflip-pilot-summary.json +
seekflip-pooled-summary.json; perseed-seekflip-a/
(34 files). Proof scripts/test-sim-seekflip-a.js 8/8
pre-corpus, post-rebase, and post-flip (flip
semantics); dawnask 10/10, seekcontact 10/10,
signweight 8/8, signflip 8/8, seekdecay 8/8 updated
to flip semantics, all green. competent.js,
villager-objectives.js, table.js untouched; src =
win-plan.js + villager-agency.js only. Telemetry vs
scale-wall baseline attempted verbatim — REFUSED:
"telemetry-check: refusing recorder-corpus input:
all 34 --current rows carry top-level anchorCommit,
so they are sweep recorder rows, not runs. Recorder
corpora are compared with sweep-compare tables,
never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline
to reseed a baseline from these files." exit 2;
baseline NOT rolled.

## Verdict vs frozen bars (§14 binding, pooled 16): GO — FLIPPED

GATE pass: errors 0 both, residual 0 both, n=16=16,
flags exact, control all va/seek/signWeight/
seekDecay stats 0, equiv =0 exact on 2 seeds.
MECHANISM pass: treatment launches 10 (>= 3),
directed 8 (>= 2), directed+blind 8+2=10=launches,
contacts 10 (>= ceil(10/2)=5 and >= control 0+3),
signWeightPicks 35 (>= 1), seekDecayStamps 8 (>= 1).
Conversion and cap both repeat vs shipped defaults.
PRIMARY pass (wall+people): wins 15 >= 14-1,
national 15 >= 15-1, fullEver 3 >= 4-1, wave5
11 >= 10-1, people deaths 67 <= ceil(70x1.10)=77.
GUARDRAILS pass: lost 1 <= 2+1, sat 15 >= 14-1,
median gameDays 92 >= 90-5, people 67 <= 77.
CONVERSION-COST pass (verbatim signflip term): NO
seed where treatment village lost AND control same
seed not lost AND treatment contacts >= 4. The only
treatment-lost seed (261109) had contacts 0 and
control lost it too; heaviest treatment contact
seed is 261116 at contacts 3, village won. The
248109/251103 tail did not recur on this band with
the cap on.
GO on all bars earns the in-arm flip per the frozen
decision rule, and it landed: VETASK, SEEKCONTACT,
SIGNWEIGHT, SEEKDECAY are now shipped default ON
unless =0, layered as before (VETASK base,
SEEKCONTACT on VETASK, SIGNWEIGHT on
SEEKCONTACT+VETASK, SEEKDECAY on all three),
browser = default ON like W5SEEK/DEEDPARTY
(bb0e894a9 [needs-eyes]). Exact opt-out: any flag
=0 restores its old behavior; all four =0 is the old
shipped defaults. Post-flip seed identity exact:
driver control-absent on 261101-102 == treatment
corpus and equiv all-=0 == control corpus
(whole-file modulo leg/flags/anchor), plus the same
pair on diverged seed 261107 (reported-not-judged
extra). Honest shape: the stack now helps more
often than it hurts on a fresh band — wins, sat,
wave5, lost, and people all move the right way
pooled — but fullEver still slipped 4 -> 3 (inside
the frozen -1 slack, driven by 261115/261116 below),
so the flip is "safe to ship", not "free".

## Pilot (261101-108) then pooled (261101-116)

Pilot: control national 8 sat 7 (full 2, lesser 5)
wins 7 wave4 8 wave5 4 faced 4 median 95 lost 1
people 40; treatment national 8 sat 8 (full 3,
lesser 5) wins 8 wave5 6 faced 6 median 99 lost 0
people 40, launches 4 directed 4 contacts 4
(1.0/directed — the cap's signature), picks 27,
stamps 4. Pilot GO on every bar, extension run.
Pooled wall, control: national 15/16, sat 14
(full 4, lesser 10), wins 14/16, wave4 16/16,
wave5-unlocked 10/16, wave5-faced 10/16, median 90,
lost 2, starvation 1, people 70 (4.38/run), monster
deaths 1483. Classes A-unlocked 10, B1-readiness-
held 6, residual 0. Va/seek/signWeight/seekDecay
all 0.
Pooled wall, treatment: national 15/16, sat 15
(full 3, lesser 12), wins 15/16, wave4 16/16,
wave5 11/16, faced 10/16, median 92, lost 1,
starvation 1, people 67 (4.19/run), monster deaths
1522. Classes A 11, B1 5, residual 0. Va: asks 10
voices 9 launches 10 trios 10 blocks 44 contacts 10
standdowns 1 gateW4 72 (trick 41 avoid 18 other 3).
Seek: signs 277 directed 8 blind 2 voices 8.
SignWeight: legBoosts 117 picks 35 signSpecies 35
trickKnown 7 voices 15. SeekDecay: stamps 8 voices
7 legsSkipped 258 picksSkipped 49 unstamped 2.
Reported-not-judged: contacts/directed launch 1.25,
people deaths on contact seeds 20 treatment vs 26
control (same 5 seeds), vets2ever 11 vs 10
(deed-met), maxLivingVetsSum 33=33, killersAllSum
46=46, livingAtSitSum 24 vs 20, defer5Days 348 vs
343. People causes treatment: the wild 16, monster
12, a stranger 8, contest 4, thirst 4, ambush 4,
tail. Control: the wild 22, monster 14, a stranger
6, alien 5, contest 4, ambush 4, tail.

## What actually happened, seed by seed

Ten seeds identical legs (no launch; stack inert:
261101-105, 261109, 261110, 261112, 261113,
261114). Six diverged:
261106: directed launch, contacts 0, picks 15 —
unlock GAINED d94 (control never), wave5 gained,
sit lesser d104 vs 95, people 6 vs 3. Gate fights
on sign ground banked the second veteran without a
SEEK contact; time and people were the price.
261107: the rescue. Control village lost (B1, 1
vet, people 7, never sat). Treatment: 2 directed
launches, contacts 2 (one per walk, cap stamped
both), unlock d59, full seat d94, people 3. This is
the exact village the stack exists for.
261108: directed launch, contacts 2 across stamps
2, still B1 (1 vet), sit lesser d113 vs 98, people
3 vs 2. Conversion without a banked second veteran;
the walk cost time.
261111: 3 launches (1 directed, 2 blind), contacts
1, unlock d91 vs 90, sit d92 both, people 6 vs 8.
Near-neutral reroll, slightly kinder.
261115: 2 directed, contacts 2, unlock earlier
(d80 vs 85) but full seat LOST (lesser d113 vs full
d90), people 3 vs 1. Earlier blood, worse ending —
the reroll tax in its mild form.
261116: the caution. 1 directed, contacts 3,
stamps 1, unstamped 2 (ordinary meetings after the
walk, outside the cap — same hole as seekdecay
255114), wave5 unlock and full seat LOST (B1, 0
living vets at max vs control 2), sit lesser d90
both, people 5 vs 8. The cap bounded the weighted
meeting; it does not bound every meeting, and here
the village paid in veterans, not lives.

## Sense test (people, not counts)

Ask voices truthful to the veteran state in all
three shapes: Lena d72 261106 "You're the only one
of us blooded on the fourth draft, and the fifth
wants two alive at once. Walk with me — I'm the
second, or I don't come home trying."; Getachew d49
261107 "We have the standing and none of the blood
... We hunt in three until one of us comes home
with a fourth-draft kill — then we do it again for
the second."; Leo d97 261108 "Nobody living has
blooded a fourth-draft beast, and the fifth wants
two. Start it with me — geared, three strong..."
Standdown honest: Lena d95 261106 "That ask stands
down — the fifth draft no longer waits on our
blood." Decay voice once per stamped launch,
truthful at contact: Jonas d52 + Aki d57 261107,
Ruth d98 261108, Lucas d48 261116, "One meeting on
this sign is the errand. Whatever happens here, we
don't court it again this walk." Sign voices
truthful on trick known/unknown ("We know its
trick. Three strong, on purpose." vs "We don't know
its trick yet. Eyes open."). Known weaknesses repeat
unfixed: weight voice once per member (three
near-identical "Fresh sign" lines per launch) and
self-source third person (Adebowale d67 261106,
Marcus d86 261111, Lucas d71 261115: "where <self>
said it would be", spoken by that person). No voice
claimed a trick the village did not know in
captured lines. Villagers read as people with a
standing hunt rule, not a script firing — but the
triple-identical sign line is the robotic tell to
polish next.

## Village assessment

Ordinary villages on this band mostly thrive either
way (national 15/16 both legs); the stack's value
shows at the margin where readiness binds: it
rescued the one pilot village control lost
(261107, full seat), gained an unlock on 261106,
and pooled wins/sat/wave5/lost/people all improved
while fullEver slipped one. Who died: ~4.3 people
per village, the wild and monsters first,
starvation 1 both legs — the seekdecay people/
starvation rise did not repeat against shipped
defaults (67 vs 70, starvation 1=1). Reachability:
wave4 16/16, wave5 11/16 treatment, national
15/16, sat 15/16, full 3/16 — all reachable, B1
readiness-held still 5/16 treatment. The blank
this arm filled: the capped stack is now what
every village ships with, opt-out exact. Blanks
exposed: unstamped contacts escape the cap
(261116), full-seat reroll tax (261115/261116),
launch supply still gates everything (10/16 seeds
never launch), weight-voice polish.

## §15 balanced panel

Panel as preregged (competent, pilot 8 seeds
261101-108, 150d, SEEKCONTACT+VETASK+SIGNWEIGHT+
SEEKDECAY declared interventions, substrate env
both legs, before leg first; post-flip code, so
before = all four =0 reproducing old shipped
defaults exactly, after = all four absent = new
shipped default): seekflip-panel-before/after
.json.gz + seekflip-panel-compare.md attached.
Decision review_required (screen, 8 paired): table
win rate 0.875 -> 1 change_watch, entry/sitting/
national/community-loss no_material_signal (loss
0.125 -> 0), player deaths/run delta 0, village
deaths/run +4.375 regression_watch (per-100-days
-1.58 no_material_signal — longer surviving
villages accumulate more total deaths; people
deaths in the paired corpus were 40=40 pilot,
67 vs 70 pooled). Panel is instrument, not judge
(§15): it neither overturns the frozen GO nor
hides the village-deaths watch item.

## Metric review (§14)

Wall+people primary held up as the flip question:
it priced exactly what signflip failed (people,
median, lost, heavy-contact tail) and the cap
changed the answer — contacts/directed fell from
signflip's 2.5 to 1.25 pooled, people went from
+16% vs shipped to -4%, and the verbatim
heavy-contact-lost term never came close (max
contacts on a seed 3, won). Two honest limits.
First, fullEver 4 -> 3 sits exactly at the frozen
-1 slack: the primary cannot distinguish "flip
costs a full seat sometimes" from noise at n=16,
and 261115/261116 show the mechanism is real
(reroll + unstamped meetings), so a future arm
should price full-seat conversion on contact seeds
directly rather than widen slack. Second, 10/16
seeds never launch, so pooled wall deltas rest on
6 diverged villages; launch supply, not contact
conversion, is now the binding term. Convergence
state: converging (flip landed; axis scale-onramp
not converged — B1 5/16 treatment, wave5 11/16,
full 3/16 pooled, launch supply thin).

## Next blanks (findings for coordinator)

- Unstamped contacts: 261116 contacts 3 with
  unstamped 2 and unlock/full lost — census gate
  contacts with no live expedition stamp; decide if
  the cap should stamp the plan when the walk has
  ended (repeat from seekdecay, now with a priced
  cost on the shipped default).
- Launch supply: 10 launches / 16 villages, 10
  seeds never launch (repeat, win-plan ask seat) —
  now the binding term for the shipped stack.
- Full-seat reroll tax: 261115/261116 full lost on
  contact seeds while wins rose pooled; price
  full-seat conversion on contact seeds next arm.
- Weight voice polish: self-source "where I said",
  once per launch not per member (repeat).
- Post-flip watch: first ship cycle with the stack
  default ON [needs-eyes] — Steve playtest of ask/
  sign/decay voices in ordinary play.
