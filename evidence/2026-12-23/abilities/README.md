# Do abilities decide a run? (w6, 2026-12-23)

## Written down before any holdout run

**What is measured.** Snapshot `c9794200a3`: `agent/w6-abilities-next` at
`3da6b3d71e` with `agent/w8-hunger` `5038096106` laid on it. Old code is
`lead/next` `978d5ecbee` with the same w8 change. Both are frozen copies.
Holdout seeds 80101-80164, varied landing, 90 days, the cautious bot
(`capable`) and `playloop`. Nothing is changed after the first holdout run.

**Two separate questions.**
1. Does the branch merge? Old code against new, both with abilities.
2. Is the ability goal met? New code with abilities against the same code
   with them stripped.

**What decides each.** Resident-days lost under the approved correction: a pair
is cut at the day either run wins, and a fallen Haven counts zero people after
its fall. The goal's old figure is shown beside it every time. The pass mark is
the goal's own and is not moved: a tenth of resident-days, or three more
communities lost, for every bot. Bots are never pooled.

**Supporting, reported whichever way they go, per bot, with intervals:**
communities lost, wins, days of food in store late in the run (day 61 on), and
resident-days up to the earlier run's end.

**Also counted:** pairs where the stripped Haven falls to famine before day 30
and the normal one does not (and the reverse); last refusals of death held and
fired while resting; plots against the bearer; exiles.

Nothing is tuned on what the 16 screening pairs (80001-80016) showed.

## Added after the first holdout runs started, before any was looked at

The lead asked how many pairs turn on Bloodhound alone (it sends its holders
hunting; seed 80002). A pair *turns* when the stripped side falls and the
normal one does not, or loses a quarter of its resident-days or more under the
approved correction. Each such pair is run a third time with abilities as
normal but Bloodhound's card blank. It turns on Bloodhound alone when that run
loses at least half of what the stripped run lost. The result with every pair
in is the one that decides; the result without the Bloodhound pairs is shown
beside it.
Both sides predate the contests, Network and night-word merges and w8's coming
short-rations change; the lead confirms on the assembled set.

## The stripped holdouts were stopped before any had run

w12 found that on a food trip an animal the data marks deadly (African Buffalo,
Lion, Amur Tiger) needs no weapon, company or method, wounds nobody and has no
carry limit. That is what made Bloodhound worth so much in 80002. A fix is being
built and changes what abilities are worth, so the lead stopped the goal
question on this code. The queue was stopped during the first arm (old code,
normal play): six files had been written, none was opened, all were deleted and
the arm restarted with a counter for deadly trip hunts. No stripped holdout ran.
Seeds 80101-80164 are spent for the goal question. The rule above carries over
unchanged to the fixed game, on fresh seeds the lead gives.

Old against new, both with abilities, goes on here: it decides the merge. Its
report says how much of any difference is food from deadly trip hunts.

## Old against new: the lead's merge rule, set before the 64 were seen

The branch merges unless one bot shows clear harm in communities lost or in
resident-days under the approved correction: a 95% interval that leaves out
zero on the bad side. A mixed or unproven result does not block it. Watch
items: playloop's famine losses (1 -> 4 on the 16) and plots against the bearer
(16 -> 32). Every one of these runs carries the deadly-hunt counter.

Fixed-game seeds, not to be run before the hunting fix is in the base:
80201-80264 normal against stripped; pairings on against off, 80301-80316 to
screen, then 80401-80464.

## Two mistakes found before the new side was run

**The resting rule read the wrong moment.** The first form asked at dawn whether
the bearer was starving. A night burns about 1,900 kcal, so a body that ate well
all day also wakes near empty. Bedtime was measured on three replays:

| run (cautious) | nights fed to 90% of need or more | nights under 60% | dawns judged starving | of those, fed the night before |
|---|---|---|---|---|
| 80013 | 87 | 1 | 70 | 69 |
| 80015 | 48 | 36 | 42 | 27 |
| 80007 | 78 | 10 | 28 | 27 |

An earlier note of mine said the bearer in 80013 lived a month near starvation.
That was wrong, from the same dawn reading: they slept fed.

The rule now asks at bedtime, before the night's burn, whether the day's food
came to under 60% of the need. That is the line Haven's people already go hungry
by (`wentHungry`, agent/w5-gift 053f20b311), and it is asked of villagers and the
bearer alike. "Eat first" stays at 500 kcal: it asks whether there is fuel in the
belly for a power pressed now, not how the day went.

**The new-side holdouts on the old rule were thrown away unopened.** When they
were stopped, four had finished (cautious bot, 80101-80104). Nobody read them, and
they were deleted. The old side does not contain the rule and stands. The merge
rule and the two watch items are unchanged. Plots are also counted by distinct
person and grievance, because one unresolved grievance can re-form every few days
(an older fault, passed on).

The same three runs on the corrected rule (nights rested; "fed" is 90% of need or
more by bedtime). Dawns judged starving stand for nights rested on the old rule.

| run | old rule: rested, of those fed | new rule: rested, of those fed | nights short by the rule |
|---|---|---|---|
| 80013 | 70, 69 | 0, 0 | 1 (day 5, nothing held yet that costs) |
| 80007 | 28, 27 | 0, 0 | 1 (day 6, the same) |
| 80015 | 42, 27 | 28, 0 | 28 |

New side measured: snapshot dd5f969512 (agent/w6-abilities-next c6271ac153 with
w8's hunger work 5038096106), full quick 638 passed and the three known stale
proofs failed. Old side: lead/next 978d5ecbee with the same hunger work. From old
playloop seed 80105 or so on, the observer also records who led a plot; it changes
nothing in play.

## Owed by whichever branch merges second (this one or agent/w12-honest-hunt)

w12's 9ba1103a54 reads a villager's gifts through this branch's `magicTarget` when
it is there. Its test-honest-hunt prints a note where the reader is absent. The
second branch to merge turns that note into a real test: a villager holding
bloodhound in npcAbilities gives `huntGiftOf` x1.3, and the trip's haul counts it
once. The conflict will be in foodStore.js where the trip resolves: the haul keeps
`magicWork`'s multiplier, and the magic stays out of `takeGameNear`'s find
(`huntGiftOf(vid, {magic: false})`).

## Carried forward

- w15 is changing what Stare Down and Calm do to alien strangers, in
  abilityActions.js and the villager version in game.js: it will turn on who the
  stranger is and how hurt they are, not a coin. Whichever branch merges second
  keeps that rule and re-runs its test.
- For the next proposal, not built: Stare Down against monsters and animals is
  still a roll (50%, up to 95%). It goes beside the other ability rolls that
  should come from causes.

## Old against new on 80101-80164: nothing blocks the merge

64 pairs a bot, 90 days, both sides with abilities. Minus means the new side has
more people. This does not answer the goal question.

| | cautious | playloop |
|---|---|---|
| resident-days lost, w9's rule | -0.9% [-5.9, 2.7] | -3.1% [-14.5, 7.7] |
| resident-days lost, the goal's figure | -0.9% [-6.2, 2.7] | 3.0% [-10.2, 14.3] |
| resident-days lost, to the earlier end | -0.4% [-2.8, 2.0] | -1.1% [-9.2, 7.5] |
| communities lost (all to famine) | 3 -> 2, diff -1 [-4, 2] | 12 -> 7, diff -5 [-12, 2] |
| wins | 0 -> 1 | 19 -> 33, diff 14 [3, 23] |
| alive at the end | 789 -> 820 | 793 -> 939 |
| days of food in store, days 61-75 | 7.2 -> 9.9 | 8.6 -> 9.6 |
| plots on the bearer, raw | 61 -> 60 | 92 -> 133, diff 41 [-17, 109] |
| distinct person and grievance | 21 -> 17 | 29 -> 42, diff 13 [-3, 26] |
| distinct people | 20 -> 17 | 24 -> 36, diff 12 [-1, 25] |
| plots on anyone | 168 -> 172 | 261 -> 268 |
| exiles | 18 -> 10 | 28 -> 18 |
| deadly animals' share of trip food | 15% -> 18% | 16% -> 22% |

- Famine: the rise on the 16 screening seeds did not repeat.
- Plots: one or two people re-plot every six days or so in the worst runs, because
  plotters never learn that an invitation was refused or lapsed (w15's fix). Why
  more people pick the bearer in playloop is open.
- Deadly hunts carry part of the gain. In the 39 playloop pairs without any on
  either side: 1.1% [-13.2, 14.9], lost 10 -> 7, wins 9 -> 15. A guide only: a run
  that lasts longer hunts more.
- Playloop bearers on the furnace path (two or more of cold_blooded, feast_engine,
  extra_stomach, stoke, deep_reserves): 16 runs old, 9 new. w9 found the bot empties
  Haven's pantry for them at bedtime, so that may explain some of the drop in famine.
- Two copies of the old playloop runner ran at once for a while. Every file parses
  whole, and the 17 seeds rerun (9 playloop, 8 cautious) match exactly.

## The refusals of death: not shown working in real games

The 64 pairs show no clear harm. They do not show the refusals of death (Second
Wind, Molt, Ember Heart, Lifeline) working in play. All 64 new playloop runs were
replayed with every lethal moment logged, and all match the measured results:

- 32 killing blows on villagers were checked. One of those people held a refusal of
  their own, Ember Heart (80136, day 115), and the answer was no by rule: outside a
  tactical or field fight the code never offers Ember Heart.
- The bearer faced 27 and held none.
- Three people killed by an alien beam held one and were never asked: 80113 day 107
  (Ember Heart), 80126 day 96 (Molt), 80146 day 51 (Ember Heart). The old side has
  the same fault. w15 has a fix (agent/w15-rivals 954300b4f8), not read here.
- 190 people died in all; those four are the only ones who held one.

So the unit tests are the only proof here that the refusals work on the new side.
On the old side one fired in 9 of 64 playloop runs. In those nine, 13 of 54 lethal
moments fell on a holder; in their new twins 0 of 3 did. The nine were picked
because one fired, so part of that drop is selection.

Fewer villagers hold them. Playloop runs in which one did, of 64: Second Wind
30 -> 21, Molt 27 -> 16, Ember Heart 28 -> 25, Lifeline 42 -> 47.

Villagers' resting days, new side: 298 of 60,518 villager-days in playloop and 9 of
10,323 in 12 cautious runs. The count in the 64 results themselves reads zero; it
looked in the wrong place, and these come from the replays.

## What the merge of lead/next (d376e88c87) changes about the measured game

The 64 pairs were run before it. Both sides of every pair had w8's hunger work
(agent/w8-hunger 5038096106), so it is in none of the differences; lead/next did not
hold it at this merge. New here and not measured with this branch: raw meat draws hunters at night,
a clean escape puts real distance between you, Haven's people share ammunition,
allied blades mend in camp, and a titan already at 0 falls even as the bearer dies.

## For later proposals, not built

- Ember Heart says "Once per fight, when a blow would kill you and you have 600 kcal
  banked". A villager killed by monsters where the code resolves it outside a fight
  is refused it, though a holder would call that a fight.
- Someone who has nearly died, or lives where people keep dying, should weigh a
  refusal of death by that experience. Today they weigh it like anyone else.
- Calm has no target left in a fight once strangers are excluded (w15).
- A bleed that finishes someone (statusEffects.js, about line 592) kills without
  asking. To be fixed on w15's shared route once both branches are in.

## What villagers do when offered a refusal of death

27 playloop seeds with every offer recorded on both sides (from 80113-80144, less
those replayed before offers were logged). Level-ups 2,603 old, 2,655 new.

| | offered, old -> new | taken, old -> new |
|---|---|---|
| Second Wind | 51 -> 51 | 20 (39%) -> 13 (25%) |
| Molt | 50 -> 43 | 12 (24%) -> 8 (19%) |
| Ember Heart | 35 -> 28 | 20 (57%) -> 17 (61%) |
| Lifeline | 40 -> 38 | 31 (78%) -> 32 (84%) |

They are offered about as often. Only Second Wind is clearly taken less, and 51
offers a side is too few to be sure. What people took instead is spread thin: on the
new side for Second Wind, Pack Hunt 3, Green Thumb 3, then ones and twos. Almost
everyone was in good health when offered (0 to 2 of any row were under 60), so this
says nothing about how someone hurt would weigh it.

Per-run summary of the 256 measured runs: old-new-64.json.gz.
