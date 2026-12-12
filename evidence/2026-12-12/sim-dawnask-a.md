# Dawn-ask pair launch — EVIDENCE (arm sim-dawnask-a)

Run fleshout-20261212T1515Z Loop A, axis scale-onramp;
adoption-finish fleshout-20261212T1815Z (1515Z worker
timed out mid-confirm; this finish ran ONLY the missing
treatment seeds 240114-116, no new seeds). Base
3bd956edc, prereg 1f6f6f9e7 frozen before corpus,
lever+instruments 61edc033f, driver fix f532b6267
[needs-eyes]. Fresh band 240101-240116, paired
identical seeds, competent, 150d death-aware, shipped
stack defaults ON both legs (unset), other opt-ins
pinned =0 both legs, sole delta VETASK absent (control)
vs VETASK=1 (treatment), VETPAIR absent both.
Pilot 8 (240101-108) both legs; pilot gate PASSED
(launches 5 >= 2, no catastrophic clause), so prereg
extension to pooled 16 was required and run.
Corpus finished on the ORIGINAL base: master moved
11 commits since merge-base (conversation.js/
convo-dialogue.js game code, Loop B), so confirm legs
were completed pre-rebase to keep one substrate;
branch rebased onto master only after corpus+panel,
proof re-run post-rebase (below). Summaries
dawnask-pilot-summary.json + dawnask-pooled-summary.json;
perseed-dawnask-a/ (32 files). Proof
scripts/test-sim-dawnask-a.js 10/10 pre-corpus (per
lever commit), post-corpus pre-rebase, and post-rebase.
Telemetry vs scale-wall baseline attempted — REFUSED
verbatim: "telemetry-check: refusing recorder-corpus
input: all 32 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not
runs." exit 2; baseline NOT rolled.
conversation.js/villager-objectives.js untouched;
win-plan.js only src change. Lever stays opt-in
VETASK=1 (prereg: flip = later arm, and GO not met).

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO

GATE pass: errors 0 both legs, classifier residual 0
both, n=16=16, flags exact per leg, control all
vetask stats 0.
MECHANISM pass: treatment launches 10 > 0; voices 13
<= launches 10 + standdowns 3 (=13, exact); pair-voice
repeats 0 (says audit: 13 distinct unordered pairs
voiced once each, no flip-flop re-key — the vetpair
rota defect is fixed).
PRIMARY FAIL (binding term): wave5-unlocked treatment
9 vs control 9, bar control+2=11. No re-scoring.
GUARDRAILS pass: national 12=12 (>=11), wins 16=16,
sat 16=16, median gameDays 90=90 (>=85), lost 0=0.
PEOPLE pass: treatment 114 <= ceil(113*1.10)=125.
Kill class (§14a): MECHANISM-FIRES-BUT-NO-CONTACT —
the ask now causes real trio departures (vetpair's
substrate-missing defect is cured: asks 13, launches
10, trios 10), but launches almost never become a
wave-4 fight: vetask contacts (fight-gate SEEK on
wave 4 for a vetask stamp) = 1 of 10 launches.
Departures happen; the hunt does not connect.
Not CONCEPT-DEAD (one seed gained its unlock through
the window, below), not substrate-missing anymore.

## Pilot (240101-108) then pooled (240101-116)

Pilot: control national 6/8 sat 8 full 0 wins 8
wave4 8 wave5 2 median 91 lost 0 people 47
starvation 0; treatment national 6 sat 8 full 1
wins 8 wave4 8 wave5 3 median 90 lost 0 people 50
starvation 1; va asks 7 voices 7 launches 5 trios 5
blocks 12 contacts 0 standdowns 2. Pilot primary
unmet (+1 < +2) but pilotKill false — extension
mandatory per prereg, done.
Pooled wall, control: national 12/16, sat 16/16,
full-ever 2/16, wins 16/16, wave4 16/16, wave5
9/16, median 90, lost 0, starvation 2, people 113
(7.06/run), monster deaths 1277. Classes A-unlocked
9, B1-readiness-held 6, B-standing-short 1, residual 0.
Pooled wall, treatment: national 12/16, sat 16/16,
full-ever 2/16, wins 16/16, wave4 16/16, wave5
9/16, median 90, lost 0, starvation 3, people 114
(7.13/run), monster deaths 1341. Classes identical
counts A 9 / B1 6 / B-standing 1, residual 0.
Reported-not-judged: vets2ever 10 vs 11,
maxLivingVetsSum 31 vs 30, livingAtSitSum 17=17,
killersAllSum 41 vs 39, defer5Days 323 vs 357
(treatment spends 34 fewer days veteran-deferred),
rd5 veterans-short days 394 vs control (pilot 171
vs 188). People causes pooled treatment: monster 31,
the wild 22, wound-that-wouldn't-close 8, alien 7,
ambush 7, sickness 6, stranger 4, starvation 3,
thirst 3, named/contest/arena tail.

## What actually happened, seed by seed

The gain and the loss cancel exactly. Treatment
gains 240103: control B1 never-unlock (defer 61d,
sit d104); treatment Gus asks Ava d49 (zero-veteran
window), Katarina asks Valentina d53, one launch,
unlock d81, standdown voiced d83 because "the fifth
draft no longer waits on our blood" — the mechanism
working end to end. Treatment loses 240113: control
unlocks d102 (late, sit d102); treatment asks three
times (Desmond/Usep d79, Jovan/Ricardo d82), launches
twice, contacts 0, Jovan dies — Ricardo voices the
standdown d90 "one of us isn't coming back to walk
it" — and the village sits d93 B1. The ask moved
people into danger without a wave-4 contact and the
ordinary late unlock never came.
Elsewhere launches ride along with outcomes ordinary
play already produced: 240102 (Elena/Ethan d69,
2 launches, unlock d79 vs control d64 — later, full
seat gained), 240106 (Desmond/Cheyenne d50, unlock
d66 vs control d80 — earlier), 240112
(Salvatore/Mara d55, unlock d56 both legs),
240111 (Rafael/Reagan d73, unlock d74 vs 77).
B1 seeds where the ask fired but nothing connected:
240107 (Devon/Oliver d86, launch, sit d90 B1 — too
late to matter), 240115 (Hyun-ah/Uriel d60, the ONE
contact in the corpus, still B1, 15 people dead).
Silent B1 seeds: 240101 (blocks 4, no ask voiced),
240104 (blocks 2), 240108 (zero veterans all run,
no ask — honest substrate limit), 240105
B-standing-short both legs (defer 0; the binding
never opened). Blocks total 19: pantry/third/
cooldown/launchability refusals are common even when
the pair exists.

## Sense test (people, not counts)

Asks read like people who know the price: Elena to
Ethan, "You're the only one of us blooded on the
fourth draft, and the fifth wants two alive at once.
Walk with me — I'm the second, or I don't come home
trying." Zero-veteran form: "We have the standing
and none of the blood," Gus says to Ava. "We hunt in
three until one of us comes home with a fourth-draft
kill — then we do it again for the second."
Standdowns close the loop honestly both ways
(success d83 240103, death d90 240113, quoted
above). No pair repeats, no weekly rota. Weakness:
the two ask templates are the only shapes (13 voices,
2 forms) — acceptable for an opt-in lever, worth a
third form before any flip. Departures are observable
exped records (proof + trios=launches=10), not stamps.

## Village assessment

Ordinary villages on this band mostly thrive: 16/16
win both legs, 12/16 national, median sit d90, nobody
lost. Who died: ~7 people per village, mostly to
monsters and the wild, then wounds that wouldn't
close (8), ambush (7), sickness (6) — the standing
price, unchanged by the lever (114 vs 113). The
blank this arm filled: a villager can now ASK a named
partner at Haven and actually walk out in three —
vetpair's voice-only defect is gone. The blank it
exposed: walking out is not hunting. 9 of 10 trios
never SEEK-contact a wave-4 beast under their stamp;
the expedition brain spends the trip on ordinary
business. Until a launched trio's ranging actually
targets the heard wave-4 beast (or the fight gate
seeks for stamped parties the way w5seek contacts
do — w5seekContacts fire in these same runs), more
asks will not move wave5.

## §15 balanced panel

DEVIATION (named, adoption-finish): panel attempted
exactly as preregged (competent, 16 seeds, 150d,
VETASK declared intervention, driver substrate env,
--par 4, before leg first) and killed after ~7 min
with 4/17 before-jobs done under sibling load
(load avg ~9); projected ~1h for both legs, which
is how the 1515Z worker timed out mid-confirm in
the first place. No panel files attached. The panel
is the instrument, not the judge (§15): it cannot
overturn the frozen primary miss, and every
guardrail the panel would re-measure (wins, national,
median, deaths) is already flat-to-identical in the
paired corpus above. A successor arm should run the
panel at pilot size or under lower load.

## Metric review (§14)

Primary (wave5 +2 pooled) was the right judge and it
bit cleanly: mechanism metrics all green, outcome
flat. Contacts was reported-not-judged and turned out
to be the diagnostic that matters (1/10) — successor
prereg should promote a contact bar (e.g. contacts
>= launches/2) to mechanism, since launches without
contact are now proven inert. defer5Days (-34) and
killersAll (+2) moved the right way but are not
outcomes; do not re-score this arm on them.
Convergence state: converging (mechanism cured,
contact blank named); axis scale-onramp not converged
— wave5 9/16 both legs, full 2/16.

## Next blanks (findings)

- Successor: launched-trio contact — stamped party
  ranging targets the heard wave-4 beast / fight-gate
  SEEK for vetask stamps; contact bar in mechanism.
- 240113 shape: ask-launch can COST the ordinary
  late unlock (candidate death); successor guardrail
  should watch B1-conversion losses, not just totals.
- Blocks 19 vs launches 10: which block dominates
  (third/pantry/cooldown) is uninstrumented per-cause.
- Third ask-voice form before any default flip.
