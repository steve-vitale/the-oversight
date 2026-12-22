# Pressure D: food that needs the player (w9, 2026-12-18)

docs/PRESSURE-PROPOSAL.md part D, approved by Steve 2026-12-18 (his calls:
docs/godpath/STEVE-ANSWERS.md, "Steve's calls on the proposal"). Branch
agent/w9-pressure-d from garden-revamp-goals 0a3cb6524.

## What changed

**The lean season is known through people.** Haven's people put food by for
a hard season still ahead only when someone at Haven knows it is coming:
- the bearer told them, with a new evening ask, "The season turns", which
  offers "Put food by" or "Hands to other work", asked once a season (see
  "No busy work" below). The bearer reads the land's turn at dawn;
- or Haven has already lived a lean season on this land.

Once the season is here, everyone sees it. Before this, the cooks read the
calendar themselves: hardSeasonAhead() was omniscient, and Haven's winter
put-by ran without the player. The code comment had already named the cause
("anyone who has lived a year here knows winter comes"); now the code follows
it.

| Where | What |
|---|---|
| foodStore.js | havenKnowsLean, winterPutByOpen (a season still ahead counts only once known), winterPutByShort, putByAskDue, answerPutBy |
| havenLife.js | ASKS 'putby', the evening card |
| tracks.json feed | (first commit: putByAskAgainDays 3; removed by the no-busy-work commit, where the no holds for the season) |
| policies/playloop.js | answers Put food by. `PL_NOFOODCALLS=1` is the neglectful player: no food asks (fish, cook, deadfalls), "dismiss" on the empty-bins relief instead of rations, no bigger bins, the no on the put-by. Water and everything else stay. |
| policies/capable.js | tells the hall when its winter cooks go on |
| goals-probe.js | new arm `nofoodcalls`; new fields `famineLost` and `putBy {told, later, called}` |

There are no rolls and no flat levers. The change is who knows the season is
coming and who says so.

**Tests and proof.**
- `scripts/test-putby-known.js` has 16 claims, is on the quick list, and
  passes on seeds 9401, 7 and 42. One claim is a failing control: the old
  rule, the calendar alone, would have opened the put-by.
- Six mutants were killed: putby-known-always, putby-open-ignores-knowing,
  putby-answer-tells-nobody, putby-lean-lived-forgotten, putby-never-asked and
  putby-later-never-quiets.
- `test-winter-putby.js` was changed on purpose. Its scene 1 now carries the
  bearer's word, and a new claim holds that the put-by stays closed when
  nobody was told.
- Mutant winter-putby-never was moved to its new line and is still killed.

## The paired panel: the player's food decisions and famine losses

Setup:
- playloop, 100 days, varied landing, goals-probe arm none;
- seeds 76001-76016 and 77001-77032, none of them goal or confirm seeds;
- `attentive` is the default bot and `neglect` is `PL_NOFOODCALLS=1`;
- a famine loss is `runEnd` 'village-lost:scattered', which goals-probe now
  reports as `famineLost`.

Results on the tip, over 48 seeds:

| arm | Havens lost | of them to famine | mean last day | villager starvation deaths |
|---|---|---|---|---|
| attentive | 14 | 14 | 125.1 | 5 |
| neglect | 24 | 24 | 114.5 | 9 |

Paired by seed, the neglect arm lost to famine where the attentive arm did not
on 12 seeds; the reverse happened on 2. A two-sided sign test gives p ≈ 0.013. Every
loss in both arms was a famine.

**How much of the gap is this change?** Most of it was already there:

| panel | base neglect (0a3cb6524 + the policy switch) | tip neglect | tip attentive |
|---|---|---|---|
| 76001-76016 | 6 | 5 | 3 (base also 3) |
| 77001-77032 | 17 | 19 (paired 3 to 1) | 11 (base not run) |

- On 76001-76016 the attentive arm lost the same 3 Havens before and after;
  13 of 16 runs match exactly, and the other 3 drift by 8-26 days with the
  same outcome. The attentive bot answers "Put food by" on the first evening
  the ask shows, which is at or just after the day the old omniscient rule
  opened the put-by.
- The tip's neglect arm loses about the same as the base's.
- So the change makes the put-by the player's call without measurably widening
  the gap. The gap itself comes from the existing decisions: fish and cook
  asks, rations, and bins.

**Where Havens fall.** Famine losses are spread across lands and are not
concentrated in long lean seasons. Of the 38 famine losses on the tip (both
arms, 96 runs):
- 14 had no lean days in the run;
- 11 had 1-34 lean days;
- 13 had 35 or more.

The 58 runs that held split 30, 15 and 13. By landing, the losses were
eu_temperate 10 of 18, sa_amazon 7 of 16, africa_sahel_savanna 7 of 16,
na_eastern_woodlands 6 of 12, south_asia 6 of 22 and east_asia 2 of 12. So
the put-by, which only matters ahead of a lean season, is a small part of
what starves Haven. Most of the attentive/neglect gap comes from the daily
food calls: who fishes and cooks, rations when the bins run low, and bigger
bins. Today rationing is offered only by the empty-bins relief, so even an
attentive player cannot ration earlier. That is a design question, not tuned
here.

Fields for w5's goal F line:
- per run: `famineLost` (bool), `communityLost`, `runEnd`, `putBy.told`,
  `putBy.later`, `putBy.called`;
- the arm `nofoodcalls` (playloop only).

The line is: on matched seeds, nofoodcalls loses more Havens to famine than
none.

## Skilled food days, measured (part 1 of D, not changed here)

dfood.js (scratch) logged the player's food days on playloop seeds
76001-76003, 60 days each:

| seed | forage days | kcal into the pack per forage day | hunt days | kills (kcal) |
|---|---|---|---|---|
| 76001 | 30 | 3,271 | 5 | black bear 30,000; wild turkey 3,000; chipmunk 150 |
| 76002 | 40 | 4,747 | 4 | gray fox 1,500; box turtle 600; chipmunk 150 |
| 76003 | 39 | 1,830 | 4 | white-tailed deer 20,000; crow 350; crayfish 150; rat snake 500 |

- **A forage day.** "Work the ground" now brings 2-5k kcal into the pack. That
  is about one villager's day (workFood 1,300 a part), not "days of food".
- **What stops it.** On 76001 the stays stopped because:
  - the pack was full, 19 times out of 36;
  - the safe green was worked, 14 times.

  On 76002 the pack was full 25 times out of 31.

  The pack is the limit, not the ground.
- **A hunt day.** Big game is rare: 2 large kills (bear, deer) in 13 hunt days. The kill
  itself is still huntAnimal's chance roll (base by difficulty, plus weapon,
  tracker, a hunter background and night knowledge).

A rich skilled day needs causes that this round did not build. The spec went
to the coordinator in the report:
- a carcass or a cache carried home by Haven's hands;
- the stay going on into a cache when the pack is full;
- the hunt's kill from the stalk, the method and the codex instead of a roll;
- food-powered abilities (w10's lane).

## The put-by card on a phone

The recipe is `putby-pass.js` (in summary.json.gz as `phone.recipeSource`). It
is built on w10's S14 work-pass recipe and runs headless Chromium at 390 wide,
with touch, a coarse pointer, trusted CDP taps at each control's centre, and
checks that the page does not scroll and the frame stays inside the viewport.

**Prepared scene (labelled).**
- a new village;
- the calendar on the first day a hard season is at least 3 days ahead (day
  329-331, 14 days out), nothing put by, nobody told;
- the bearer at Haven in the evening;
- saved, reloaded, and entered by Continue.

After that, only taps.

| | 390x736 | 390x844 |
|---|---|---|
| stages | 3 | 3 |
| page errors | 0 | 0 |
| touches trusted | all | all |
| page scroll | none | none |
| the card | y 270-576, buttons 73/56/44 px | y 289-596 |
| after "Put food by" | putByCall day 329 until 343; Haven knows (told); put-by open; ask gone; the line says it | same |
| Continue after reload | the word kept | same |

- The card reads: "The season turns. The land turns lean in 14 days, and
  little is put by. Haven's people do not know it is coming." The choices
  are "Put food by" (cooks dry food; fewer hands to wood, water, stone) and
  "Hands to other work" (nothing put by before the lean weeks), with the
  card's own "Not now" underneath. (Re-run on 23c70e905 after the
  no-busy-work change; the first pass on 95cc3bb3e read "Not yet".)
- The screenshots were inspected:
  - the card sits on one screen, under the Haven header;
  - after the press, the place line reads "You tell the hall the land turns
    lean in 14 days. The cooks start putting food by, smoked and dried,
    against the hungry weeks."
- The loaded bytes of all 15 src/js and src/data files the page loaded
  match the committed files at 23c70e905 (normalized sha256 in the
  receipts).

This is browser emulation. It does not clear a physical iOS or Android
device, and it does not clear the installed-update or offline gate.

## No busy work (Steve 2026-12-18: "Make sure there's no busy work")

Each player action this branch adds or changes, with presses per day on
the bots and the share of presses that changed an outcome. This uses the
tree 23c70e905 and panels on non-goal seeds:
- playloop, 100 days, varied landing, 77001-77032, in two arms: "tell"
  (the default) and "no" (`PL_PUTBY_NO=1`, every put-by answered "Hands to
  other work", nothing else changed);
- capable, 100 days, 77001-77016.

### The season's put-by (havenLife ASKS 'putby')

Before, "Not yet" re-asked every 3 days, and the card did not say what
putting by costs. Now:
- The no holds until the season arrives, so the card shows at most once
  before each lean season.
- It never shows on land Haven has lived a lean season on, or once the hall
  has been told.
- Both costs are on the card. Putting by keeps food hands on food, fewer
  to wood, water and stone; the no puts nothing by before the lean weeks.
  The test proves the throttle contrast.

| bot | runs | days | put-by presses | per day | runs with one | other Haven asks per day |
|---|---|---|---|---|---|---|
| playloop, tell | 32 | 4,051 | 12 (all Put food by) | 0.003 | 12 (one each) | 1.25 |
| playloop, no | 32 | 4,043 | 12 (all no) | 0.003 | 12 (one each) | 1.26 |
| capable | 16 | 1,525 | 3 | 0.002 | 3 | (capable answers no other asks) |

Did a press change an outcome? Compare each tell press with the same seed
answered no (12 presses):

| outcome | presses where it changed |
|---|---|
| food put by on the first lean day | 10 of 12. The other 2 runs never reached a lean day. It was higher on 9 of the 10, up to 4.5 times (median about 1.5) |
| famine loss | 2 of 12, one each way: 77003 held where the no lost; 77016 was lost where the no held |
| starvation deaths | 77003: 0 against 1; 77020: 0 against 2; 77024: 3 against 0 |

Across the arms: famine losses 11 against 11, starvation deaths 7 against
7, hungry resident-days 7,939 against 7,592.

So the press always changes what Haven does: food goes onto the racks and
hands come off wood and water. But it is not a free win. On these seeds,
putting by and keeping hands free came out even. That is the mark of a
decision rather than a chore: neither answer is always right. The bots
always answer one way, so a player reading the land and the stores should
do better than either arm.

### A light for the garden (gardenCultivation.js gardenGlazeOffer; game.js gardenChoices)

w13's audit (evidence/2026-12-18/busy-work-audit) found two problems:
- one press per day of work;
- the card shown on 109 of 624 evenings with no garden magic at Haven.

Now:
- The card shows only under the keeper's own rule: someone at Haven works
  garden magic.
- One press gives the player's day, and the keeper (or the resident who
  would take the garden up) finishes it on their own garden days. The
  choice names them.
- While they are on it, there is nothing to press.
- With nobody to finish it, the choice is disabled and says why.
- A begun light holds its own wood and glazing. Without that, on seed 42
  the hearth burned the wood and the keeper could not finish.

The bots never build a light: 0 presses, as in the audit. So there is no
per-day rate to give. By code it is at most one press per light, and that
press always changes the build: the light's work, and its makings set
aside.

**Phone pass.** The recipe is `glaze-pass.js` (`phone.glazeRecipeSource`),
with receipts in `phone.glazeReceipts`.

Prepared scene (labelled):
- a new village on the first warm day;
- three tended dandelion beds, one with weeds, so the garden card comes up
  by itself as on the audit's evenings;
- a light's wood and rawhide in Haven's stores;
- green_thumb on the bearer;
- a resident keeping the garden;
- the bearer in the hall at dawn;
- saved, reloaded, and entered by Continue.

After that, only taps:
1. the dawn plan's "Stay and tend Haven";
2. earlier asks set aside with "Not now";
3. the knack sheet answered;
4. "Step outside to garden";
5. "More in the garden";
6. "Build a light over bed 1 · a day's work".

The light's line read "You start it; [the keeper] finishes it (1 more
day)".

| | 390x736 | 390x844 |
|---|---|---|
| stages | 3 | 3 |
| page errors | 0 | 0 |
| page scroll | none | none |
| the light's button | y 471-523, 52 px | y 490-542, 52 px |
| after the one press | the keeper finished it the same day: 1 light; the next bed's light is offered disabled with its wood and glazing reason; no enabled press | same |
| Continue after reload | 1 light; no enabled press | same |

- The screenshots were inspected:
  - the garden card fits one screen;
  - the light sits in the opened "More in the garden" list (a management
    list, allowed to scroll).
- On both heights the keeper's own garden turn finished the light during
  the player's day, which is the design working.
- The loaded bytes match 23c70e905.
- The pilots failed in these ways before the passing run:
  - the scene opened on the dawn plan, then on a Haven screen with no
    Garden action;
  - an unanswered knack sheet covered the controls;
  - the recipe expected the light half-built, but the keeper had already
    finished it that same day.

  The last failed trace for each height is kept as
  `phone.glazeFailedPilots` (844: no Garden action; 736: the light already
  standing). The recipe now taps through the dawn plan and the sheet, and
  accepts a light the keeper finished.

## Goals

`node scripts/goals-eval.js --par 3` ran on 443e7b181 (src 95cc3bb3e: the put-by gate, the ask with "Not yet") with confirmation. There is no confirmed slip.

| screen miss | 64 confirmation seeds | verdict |
|---|---|---|
| food-limits (capable) | met (53.6% of resamples) | not confirmed |
| food-solution-power (playloop) | missed, as in the confirmation baseline | not confirmed |
| skills-make-or-break (playloop) | met (100% of resamples) | not confirmed |

The no-busy-work commits change only:
- the declined path and the card text of the put-by;
- the player's glaze choice;
- the moment a light's makings are set aside.

No goal bot ever declines the put-by or builds a light by the card. A begun light now holds its makings: the keeper builds lights in the goal runs too, so this is the one change that reaches them. It spends the same total, earlier, and quick covers it. See the report for whether a fresh eval is wanted.

## After merging the lead tip 26df60ce5b (tree 1431145230)

**The nofood arm.** w5's goals probe has a policy-played arm, `nofood`, for goal food-decisions-matter. The play loop now plays it (`honorsArms ['nofood']`, read from `ctx.arm`); it is the same neglectful player as `PL_NOFOODCALLS`. Mutant playloop-nofood-arm-unplayed is killed. The goal reads unknown until w5 sets its band.

**Famine endings on non-goal seeds 77001-77032.** playloop, 100 days, varied landing, the arm as itself (none) against nofood:

| arm | Havens lost to famine | famine-loss days (median) | starvation deaths | resident-days | mean last day |
|---|---|---|---|---|---|
| as itself | 12 | 28-106 (about 90) | 7 | 39,865 | 111.8 |
| nofood | 12 | 33-97 (about 70) | 18 | 34,974 | 104.7 |

- Paired by seed: famine lost only without food calls on 4 seeds, and only with them on 4.
- Before the merge, the same seeds gave 19 against 11 (pd2, panel above).
- On the merged tip the count of famine losses no longer separates the arms. A neglected Haven still falls about 20 days sooner, starves 2.6 times as many people and lives 12% fewer resident-days.

**Why the count closed: w12's triage card.** Both arms answer w12's triage card on the empty-bins relief, 168 times as itself against 106 in nofood. The nofood arm does not withhold that answer, and it is a food decision: who eats. So on the merged tip the nofood arm is not fully without food decisions. Whether triage belongs to part D's nofood player is for w5 and w12 to settle; this branch has not changed it.

The phone passes were re-run on 1431145230.
- The light: the bearer has seen the keeper cast. The card reads "Under it [the keeper]'s garden magic grows in the cold. You start it; they finish it (1 more day)". After the one press the keeper finished it that same day, and no enabled press remains.
- The put-by card: unchanged.
- Both passes: 0 page errors, and every loaded src file matches HEAD.

After the merge, the light goes by the garden magic the player knows (the lead's gardenMagicKnown), so the card never offers a light while saying nothing grows under it. The keeper builds by what is true.

goals-eval on 1431145230, 16 goals with confirmation: no confirmed slip. Three screen misses were not confirmed: food-limits (capable) and skills-make-or-break (playloop) were met on the confirmation seeds, and food-solution-power (playloop) was missed as in its confirmation baseline. food-decisions-matter reads unknown: the band is unset. playloop shows lostMore 1 on the goal seeds.

`summary.json.gz` now also holds `mergedTip` (the rows above), and the re-run phone receipts and recipes.

## Files

`summary.json.gz` holds:
- one row per panel run (panel, tree, arm, seed, landing, last day, loss
  cause, lean days, deaths);
- the forage-day logs;
- the phone recipe sources and receipts for both cards (network hashes
  for every src file loaded);
- busyWork: the put-by panel rows (playloop tell/no, capable) with each
  run's ask tally and the food put by on the first lean day.

There is no raw output; raw files are in `D:/owtmp/w9/pd*`.
