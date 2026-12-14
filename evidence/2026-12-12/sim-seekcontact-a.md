# Seek-contact trio hunt — EVIDENCE (arm sim-seekcontact-a)

Run fleshout-20261212T1915Z Loop A, axis scale-onramp.
Base cc240037e, prereg f7e6ed43a frozen before corpus,
lever+instruments e1d46de79 [needs-eyes], driver
assertion fix 96acd063d (partial pilot discarded
pre-analysis, corpus rerun whole). Fresh band
243101-243116, paired identical seeds, competent, 150d
death-aware, shipped stack defaults ON both legs
(unset), other opt-ins pinned =0 both legs, VETASK=1
BOTH legs (dawnask substrate), sole delta SEEKCONTACT
absent (control) vs =1 (treatment), VETPAIR absent
both. Pilot 8 (243101-108) both legs; pilot gate
PASSED (launches 3 >= 2, no catastrophic clause), so
prereg extension to pooled 16 was required and run.
Summaries seekcontact-pilot-summary.json +
seekcontact-pooled-summary.json; perseed-seekcontact-a/
(32 files). Proof scripts/test-sim-seekcontact-a.js
10/10 pre-corpus and post-corpus; dawnask proof 10/10
still green. Telemetry vs scale-wall baseline
attempted — REFUSED verbatim: "telemetry-check:
refusing recorder-corpus input: all 32 --current rows
carry top-level anchorCommit, so they are sweep
recorder rows, not runs." exit 2; baseline NOT rolled.
conversation.js/villager-objectives.js untouched;
win-plan.js only src change. Lever stays opt-in
SEEKCONTACT=1 layered on VETASK=1 (GO not met).

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO

GATE pass: errors 0 both legs, classifier residual 0
both, n=16=16, flags exact per leg, control all seek
stats 0.
MECHANISM pass: treatment launches 17, directed 17,
blind 0 (every launch walked fresh perceived sign),
signs noted 279, voices 17, armorBlocks 0 (launched
trios were already armored — the armor gate never bit).
PRIMARY FAIL (binding term): contact rate — treatment
vetaskContacts 1 vs bar ceil(17/2)=9 AND control+3=3.
Contact rate 0.059 vs control 0. No re-scoring.
GUARDRAILS fail: wave5 treatment 13 < control-1=14;
full-ever 5 < control-1=6. National 15=15, wins 16=16,
sat 16=16, median gameDays 91=91, lost 0=0 pass.
PEOPLE pass: treatment 70 <= ceil(78*1.10)=86.
Kill class (§14a): MECHANISM-FIRES-BUT-NO-SEEK-
CONVERSION — directed sign-walking raises raw wave-4
gate encounters per launch (gateW4/launches 4.12
treatment vs 2.93 control; gateW4 70 vs 41) but the
encountered species is drawn from the uniform wave
pool, not the sign: trick-holds 43 and outmatched
avoids 18 eat 61 of 70 treatment gate encounters, SEEK
fires once. Sign preference for trick-known species
cannot convert when sign ground does not weight the
encounter pick toward the sign species (that weighting
lives in villager-agency.js expeditionMonster, the
MEETSUPPLY seat — outside this arm's win-plan-only
scope). Not concept-dead (contact itself rose), not
substrate-missing (sign was always fresh: blind 0/17).

## Pilot (243101-108) then pooled (243101-116)

Pilot: control national 7/8 sat 8 full 5 wins 8 wave4
8 wave5 8 median 91 lost 0 people 46 launches 4
contacts 0 gateW4 11 (trick 9 avoid 1 other 1);
treatment national 7 sat 8 full 4 wins 8 wave5 6
median 91 people 45 launches 3 directed 3 contacts 0
gateW4 13 (trick 8 avoid 2 other 3) signs 127.
Pilot primary unmet, guardrails unmet (wave5 -2), but
pilotKill false — extension mandatory per prereg, done.
Pooled wall, control: national 15/16, sat 16/16,
full-ever 7/16, wins 16/16, wave4 16/16, wave5
15/16, median 91, lost 0, starvation 1, people 78
(4.88/run), monster deaths 1418. Classes A-unlocked
15, B1-readiness-held 1, residual 0. Va: asks 16
voices 16 launches 14 blocks 25 contacts 0 standdowns
2 gateW4 41 (trick 29 avoid 10 other 2).
Pooled wall, treatment: national 15/16, sat 16/16,
full-ever 5/16, wins 16/16, wave4 16/16, wave5
13/16, median 91, lost 0, starvation 1, people 70
(4.38/run), monster deaths 1446. Classes A 13, B1 3,
residual 0. Va: asks 22 voices 20 launches 17 blocks
37 contacts 1 standdowns 6 gateW4 70 (trick 43 avoid
18 other 8). Seek: signs 279 directed 17 blind 0
armorBlocks 0 voices 17.
Reported-not-judged: vets2ever 13 vs 15,
maxLivingVetsSum 33 vs 39, livingAtSitSum 20 vs 23,
killersAllSum 39 vs 47, defer5Days 474 vs 413
(treatment spends 61 MORE days veteran-deferred).
People causes pooled treatment: monster 16, the wild
14, ambush 6, alien 4, wound-that-wouldn't-close 4,
arena 4, stranger 3, thirst 3, sickness 2, tail.

## What actually happened, seed by seed

Treatment loses two unlocks control had: 243102
(control unlock d94; treatment directed launch d59,
gate 5 trick2/avoid2/other1, B1 sit d91, standdown
voiced "the second kill is banked" at sit — banked
too late to unlock) and 243106 (control unlock d88;
treatment asks, launches 0, Casey dies, standdown
"one of us isn't coming back to walk it" d90, B1).
243113 is the mechanism at full stretch and still
inert: 5 directed launches, gateW4 13, trick-holds
11, contacts 0, unlock d99 both legs (control d63 —
treatment 36 days later), defer 61 vs 25. 243115:
4 directed, gate 15, avoid 9, unlock d94 vs control
d81. The one SEEK contact: 243110 (1 directed launch,
gate 6, unlock d79 both legs, sit earlier treatment
d90 vs 95). Elsewhere directed launches ride outcomes
ordinary play produced (243112 full gained, unlock
d79 vs 82; 243114 unlock d89 vs 96). The pattern is
dawnask's 243113 shape at scale: the ask+sign walk
moves geared people into wave-4 country for 20-part
trips, they meet beasts whose tricks the village has
not learned, the gate withholds, ordinary awareness
decides — and the ordinary late unlock sometimes
never comes because the candidate pool spent its
window walking sign.

## Sense test (people, not counts)

Directed voices read truthful and lived-in: Divya,
"I met The Strike west of Haven, 10 days ago. No more
ranging blind after a fourth-draft kill. We go where
one was seen." (243102 d59). Sign aging is coherent
across launches: Casey d77 "I met The Big Beast
northeast of Haven, 5 days ago"; Teresa d84 "Casey met
The Big Beast northeast of Haven, 12 days ago"
(243113) — same sign, honest age, different speaker.
Trick claimed once, only when known: Ingrid d92
243113, "Adaeze met The Big Beast northeast of Haven,
5 days ago. That is fourth-draft country and the fire
taught us its trick. We hunt the sign, not the whole
wild." Weakness: 16 of 17 directed voices are the
trick-unknown form — fresh trick-known sign was almost
never in the store, which is itself the finding (the
preference had nothing to prefer). Ask/standdown
voices unchanged from dawnask, no pair rota observed.

## Village assessment

Ordinary villages on this band thrive: 16/16 win both
legs, 15/16 national, median sit d91, nobody lost.
Who died: ~4-5 people per village, mostly monsters
and the wild, then ambush — fewer under treatment
(70 vs 78), so the sign walks are not a death tax.
The blank this arm filled: a launched trio now walks
perceived sign instead of a random direction, every
time (17/17 directed, sign store never empty), and
raw wave-4 contact per launch rose ~40%. The blank
it exposed: contact is not conversion. The fight
gate's trick rule + uniform encounter pool mean sign
species knowledge is worthless at the meeting unless
sign ground weights the pick (MEETSUPPLY's Producer
weighting is the precedent) or the trio's purpose
changes the trick rule for the beast they walked to
find. Until one of those exists, more sign-walking
will not move wave5 — it slightly delays it.

## §15 balanced panel

Panel run as preregged (competent, pilot 8 seeds
243101-108, 150d, SEEKCONTACT declared intervention,
VETASK=1 substrate env both legs, --par 4, before leg
first): seekcontact-panel-before.json.gz +
seekcontact-panel-after.json.gz +
seekcontact-panel-compare.md attached. Decision
review_required (screen only, 8 paired cases): win/
entry/sitting/national deltas 0, village deaths/run
-0.75 no_material_signal, player deaths/run +0.125
regression_watch. Panel is the instrument, not the
judge (§15): it neither overturns nor softens the
frozen primary miss.

## Metric review (§14)

Primary (contact rate >= launches/2 and control+3)
was the right judge and it bit cleanly: mechanism all
green, conversion flat. The gate split (new this arm)
proved the diagnostic: gateW4/launches rose while
SEEK stayed at dawnask's 1 — successor prereg should
judge SEEK conversion only after an encounter-weight
or trick-rule change exists to convert with; judging
another ranging-only variant on contacts would
re-prove this kill. defer5Days (+61) and wave5 (-2)
moved against treatment; do not re-score on gateW4
(contact rose) — that is the metric-review note, not
a GO. Convergence state: converging (contact blank
narrowed to trick/encounter-weight); axis
scale-onramp not converged — wave5 13/16 treatment
vs 15/16 control, full 5/16 vs 7/16.

## Next blanks (findings)

- Sign-ground encounter weight for wave-4 (villager-
  agency expeditionMonster, MEETSUPPLY idiom): directed
  trio on fresh sign ground meets sign species / wave-4
  at weighted rate. Needs scope beyond win-plan.js.
- Trick-rule successor: trio that walked sign of a
  species observes/learns faster, or SEEK allowed on
  the sign species with eyes open (Steve-call: trick
  gate is a safety rule, not just friction).
- Fresh trick-known sign supply: 279 signs noted, yet
  directed voices trick-known 1/17 — trick learning
  lags sign supply; census which species' tricks
  villages know by binding window.
- Avoids 18 despite armored launches: gate party
  includes sensed unarmored allies / co-tasked loss;
  instrument avoid reason split per member gear.
- B1-conversion losses (243102/243106): ask+sign walk
  can cost the ordinary unlock; guardrail in successor.

## Adoption note (fleshout-20261212T2115Z, stale-lock recovery of 1915Z)

Adoption worker verified the completed 1915Z arm as-is
(no redesign, no sim rerun): tree clean pre-rebase,
evidence numbers spot-checked exact against
seekcontact-pooled-summary.json (contacts 1 vs bar 9,
directed 17/17, gateW4 70 vs 41, wave5 13 vs 15,
people 70 vs 78, panel review_required) and 32
perseed files present. Rebased cleanly (no conflict,
no stop-at-pick) from base cc240037e onto current
master 643cf12e6 (tradepeer/journey r361-r362 landed
meanwhile; no win-plan.js overlap). Hash map after
rebase: prereg f7e6ed43a -> 77bb1cc76, lever e1d46de79
-> 3e50ed764, driver fix 96acd063d -> 63c5adb0a,
evidence 06130a8cb -> eb1688862; this note is the
adoption commit on top. Proof re-run on rebased code:
scripts/test-sim-seekcontact-a.js 10/10 green,
scripts/test-sim-dawnask-a.js 10/10 green. Verdict
unchanged: NO-GO pooled 16, lever stays opt-in.
Master is ancestor of HEAD; ff-ready for coordinator
merge (not merged/pushed/bumped by adoption worker).
