# Pressure D: food that needs the player (w9, 2026-12-18)

docs/PRESSURE-PROPOSAL.md part D, approved by Steve 2026-12-18 (his calls:
docs/godpath/STEVE-ANSWERS.md, "Steve's calls on the proposal"). Branch
agent/w9-pressure-d from garden-revamp-goals 0a3cb6524.

## What changed

**The lean season is known through people.** Haven's people put food by for
a hard season still ahead only when someone at Haven knows it is coming:
- the bearer told them, with a new evening ask, "The season turns", which
  offers "Put food by" or "Not yet". The bearer reads the land's turn at dawn;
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
| tracks.json feed | putByAskAgainDays 3 ("Not yet" quiets the ask for 3 days) |
| policies/playloop.js | answers Put food by. `PL_NOFOODCALLS=1` is the neglectful player: no food asks (fish, cook, deadfalls), "dismiss" on the empty-bins relief instead of rations, no bigger bins, "Not yet" on the put-by. Water and everything else stay. |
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
  331, 14 days out), nothing put by, nobody told;
- the bearer at Haven in the evening;
- saved, reloaded, and entered by Continue.

After that, only taps.

| | 390x736 | 390x844 |
|---|---|---|
| stages | 3 | 3 |
| page errors | 0 | 0 |
| touches trusted | all | all |
| page scroll | none | none |
| the card | y 270-559, buttons 56/56/44 px | y 289-579 |
| after "Put food by" | putByCall day 331 until 345; Haven knows (told); put-by open; ask gone; the line says it | same |
| Continue after reload | the word kept | same |

- The card reads: "The season turns. The land turns lean in 14 days, and
  little is put by. Haven's people do not know it is coming." The choices
  are "Put food by" (cooks smoke and dry what comes in) and "Not yet" (ask
  again in a few days), with the card's own "Not now" underneath.
- The screenshots were inspected:
  - the card sits on one screen, under the Haven header;
  - after the press, the place line reads "You tell the hall the land turns
    lean in 14 days. The cooks start putting food by, smoked and dried,
    against the hungry weeks."
- The loaded bytes of havenLife.js, foodStore.js, tracks.json and
  playloop-haven.js match the committed files (normalized sha256 in the
  receipts).

This is browser emulation. It does not clear a physical iOS or Android
device, and it does not clear the installed-update or offline gate.

## Files

`summary.json.gz` holds:
- one row per panel run (panel, tree, arm, seed, landing, last day, loss
  cause, lean days, deaths);
- the forage-day logs;
- the phone recipe source and both receipts (network hashes for the files
  that changed).

There is no raw output; raw files are in `D:/owtmp/w9/pd*`.
