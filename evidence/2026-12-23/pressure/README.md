# Why choosing about food does not help Haven (w5, 2026-12-24)

Seeds 83001-83016, play-loop bot, 90 days, varied landings, paired by seed. Intervals are 95%. Nothing in the game was changed. `summary.json.gz` holds every run. Seeds 83101-83164 are unused, kept for confirming.

**Answer: food decisions net to about nothing, because people feed themselves and food put by buys almost nothing. That deciding nothing is *better* is not shown.**

## One kind of decision at a time (resident-days a run; the bot as itself 1,042)

| Switched off | Change | Seeds up / down |
|---|---|---|
| Meals given | -42 +- 75 | 3 / 8 |
| Feasts | -35 +- 105 | 4 / 8 |
| Food given outside | -84 +- 164 | 9 / 7 |
| Stores, relief, put-by, aid, counter, garden keeper, mouths, promises | +84 +- 230 | 11 / 5 |
| Asks to fish, cook, forage, hunt | +189 +- 321 | 11 / 5 |
| All of them (the no-food arm, new line) | +144 +- 305 | 11 / 5 |
| Nothing off, but nobody ever hungry (`fed`) | +160 +- 351 | 11 / 5 |

Every interval includes zero. The earlier +264 [-90, +617] was the arm's old line, which still answered begs and tributes. If there is a gap, it comes with the asks, not with meals or feasts.

## Are the choices weak? Yes

Food in is about 2.12 million kcal a run. Decisions spend about 58,000 of it (2.7%): links' grain 23,000, feasts 18,000, the League buy-out 7,000, begs and aid 4,000, the rest small. Feasts also take 213 ticks.

What an ask brings home against the same person's own day, while the pantry is not full:

| Asked to | kcal a day against their own day | People | Days a run |
|---|---|---|---|
| Fish | +1,441 +- 788 | 29 | 100 |
| Forage | -255 +- 372 | 65 | 136 |
| Cook | -1,332 +- 556 | 31 | 78 |

Together that is close to zero. An asked forager is paid by an old roll (300 to 600 kcal a part, `resolveOneAssignment`); one on their own trip is paid by the ground, season, skill and body (`foodTripCatch`). About 57 asks a run are turned to wood, water or stone because the pantry is full.

## Is doing nothing covered? Yes

- People's own foraging and hunting bring 66% of the food as itself and 84% in the arm. Food in per resident-day is the same (2,018 and 1,981 kcal).
- As itself the pantry is over four fresh days on 56% of days, and under one on 4%. Starvation kills 0.1 a run of 3.9 deaths. A Haven that is never hungry does no clearly better.
- The "20% hungry" in earlier notes is the meter read before the evening meal. After eating, 1% or fewer are at 80 for people on their own work. People asked to forage are at 8% and to hunt at 52% (few days).
- The bedtime drain w9 found needs Deep Reserves. No run as itself held it, two arm runs did. It explains almost none of the gap.

## Does the bot choose badly? A little, and it is where the gap shows

People ask to join mostly on days 21 to 60. The bot takes them only when the pantry shows five days or more. It accepted 1.7 a run and refused 9.6; the arm accepted 3.3 and refused 11.5. Across all 96 pairs, each extra person accepted goes with 86 more resident-days (r 0.64), so 1.6 more people is about the whole gap. This is a correlation. Every refusal was under the bot's own line of five days.

## A fault found on the way

The card says "Another mouth the pantry can't feed" on 317 of 326 days when Haven held 10 to 20 nights of food (167 of them with no hard season ahead). `foodSupports` weighs only what people brought home lately, and with a full pantry they ease off, so fuller stores make the answer worse.

A prototype outside the repo that counts the stores (enough to carry the shortfall for the existing 20 days) changed nothing by itself: -48 +- 91 resident-days, +0.4 +- 0.5 people accepted. The words are wrong, but they are not the cause: few people ask while stores are deep.

## What this base hides (the lead, w9 and w12, 2026-12-24)

This was measured where food is quietly given away: hunts bring home impossible meat (w12, about 600,000 kcal a run), about a sixth of the food that comes in rots (w12), and Hoarder's Interest pays 6,000 to 7,000 kcal a day where it is held. With honest hunting, Havens lost went from 10 to 26 in 128 runs (w12). So "being always fed does no clearly better" holds for this base only. Rot was not measured here.

## Proposal: repeat one comparison on the honest-food package

Change nothing about food decisions now. When w12's package settles, run the bot as itself, `nofood`, asks off (`PL_FOODOFF=fish,cook,ask`) and `fed`, on fresh seeds 83101-83164, 90 days, paired.

- First, `fed` against as itself. If always being fed gives clearly more resident-days or fewer lost Havens, food limits Haven there and the rest can be judged. If not, food still does not limit Haven, and the decisions cannot be blamed for it.
- If `fed` helps and as itself still does not beat `nofood` (the interval on resident-days includes zero or lies below it, and no fewer Havens are lost), food decisions still do not matter there. Asks are the first to mend.
- The spread here is about +-300 resident-days on 16 pairs, so about +-150 on 64. A smaller effect would read as unclear, not as none.

To follow the link with newcomers, tag each request to join with: the day, the reason they came, the village, stores in kcal and nights, the days shown on the pantry, what the card said about food and whether a hard season was ahead, the answer, the day they arrived, and how many days they stayed.

## Asked foraging, paid as their own trip (agent/w5-asked-forage, 2026-12-24)

Screen on 81201-81216, 90 days, the bot as itself, same seeds before (3b40062d91) and after (the game code of a522a18c0d). Whole numbers are in `asked-forage.json.gz`.

**What was wrong.** Someone asked to forage, or running the foraging, drew 300-600 kcal a part, worked the night, and stripped two to four patches each part. Most then also walked out on a full trip of their own the same day, and a lead was paid while away.

**What it is now.** The same pay function as their own trip (`foodTripHaul`): the ground, what they know of it, the season, their body. No draw. Morning work and the trip after it are one day and wear one patch.

**Does it match?** By how many people were asked that day, kcal a part:

| Asked that day | Asked, walked out | Asked, morning part | Own trips |
|---|---|---|---|
| 1-2 | 1,503 | 1,401 | 1,441 |
| 3-5 | 1,393 | 1,548 | 1,060 |
| 6 or more | 506 | 607 | 668 |

Asking many people at once wears the ground out, for them and for everyone else. 21% of asked trips then land on bare ground.

**Effect on the run**, change per run with a 95% interval:

| | Before | After | Change |
|---|---|---|---|
| Resident-days | 883 | 948 | +65 +- 162 |
| Residents a day | 11.9 | 11.7 | -0.2 +- 1.1 |
| Resident deaths | 3.4 | 3.5 | +0.1 +- 1.1 |
| Food in per resident-day | 3,004 | 3,157 | +153 +- 564 |
| Havens lost to famine | 3 of 16 | 1 of 16 | too few to say |

Nothing here is clearly different. No 64-seed run was made: the base is about to change. This base still has the oversized hunts described above (one person brought 126,744 kcal in a day).

## Why an asked cook costs about 1,300 kcal

A cook day brings in what any day at home brings (+137 +- 190 kcal against the same person's own days at home). Against their own days out it is -1,874 +- 890. So the cost is the food trip they did not make, not a loss in the cooking.

The measure also leaves out what a cook saves. On days the pantry was not full, the racks put by about 2,050 kcal a cook day from food within two days of spoiling. That is the most it can be worth, since some of it would have been eaten in time. The racks took nothing on 44% of those days.

It is not a plain fault, so nothing was changed. The work is one part of the day, at the turn into night, but the ask keeps them home all day.

## One day of work for one day asked (fishing, wood, stone, deadfall)

**What was wrong.** An asked fisher took a full day's catch every part (114 of 845 fishing days took it four times), and usually walked a full gathering trip after it (583 days, 8,132 kcal each). People asked for wood, stone or deadfall did one part of it and then foraged for the day.

**What it is now.** What is asked is what they do. A day asked to fish is one day's catch over the three daylight parts, at the water. Wood, stone and deadfall take the three daylight parts at Haven, with no trip after.

**What each asked person brought in food a day**, same 16 seeds (81201-81216), pooled over all runs, so no interval:

| Asked to | Foraging fix only | With this | |
|---|---|---|---|
| Fish | 6,214 | 2,449 | their own fishing trips: 5,074 on 29 days, too few to compare |
| Wood | 3,665 | 484 | |
| Deadfall | 1,967 | 877 | |

The food still shown for wood and deadfall was traced afterwards (81201 and 81207). It was a second trip, by two roads: people doing the asked work were called off as company for a forager, and some walked out on an errand they had picked before the ask. Both are closed in c73673c308. What is left is a trip they made earlier the same day, before they were asked, and one meat haul.

`test-dutyfish-b` fails the same 5 of 15 checks on 3b40062d91 and on c73673c308, so this work did not cause it.

**Effect on the run**, change per run with a 95% interval:

| | Before | After both | Change | Against the foraging fix only |
|---|---|---|---|---|
| Resident-days | 883 | 970 | +87 +- 215 | +22 +- 149 |
| Deaths per 1,000 resident-days | 3.5 | 4.2 | +0.7 +- 2.1 | +0.1 +- 1.5 |
| Food in per resident-day | 3,004 | 2,573 | -431 +- 612 | -584 +- 404 |
| From fishing duty | 237 | 74 | about -160 | about -170 |
| Days of plenty | 34 | 22 | -12 +- 14 | -17 +- 8 |
| Havens lost to famine | 3 of 16 | 0 of 16 | too few to say | 1 to 0 |
| Runs won | 6 of 16 | 7 of 16 | too few to say | 9 to 7 |

Less food comes in and there are fewer days of plenty. No harm to people shows, but 16 seeds cannot rule out a moderate one. Most of the drop in food (-503 of -584) is the Hoarder's interest, which grows with the size of the stores, not the asks themselves. No 64-seed run was made.

## The 64 (seeds 81101-81164, 90 days, 3b40062d91 against c73673c308)

The after arm is c73673c308, not the cc46dd02b5 the lead had accepted: tracing the leftover food above found a real second trip, and it was fixed before the runs began. Changes are per run with a bootstrap 95% interval. Whole numbers are in `asked-64.json.gz`.

| | Capable | Change | Play loop | Change |
|---|---|---|---|---|
| Nights under 60% of full need | 0.49% to 1.74% | +1.25 [+0.34, +2.31] | 2.93% to 1.89% | -1.05 [-3.09, +0.98] |
| Nights under 95% of full need | 17.8% to 20.0% | +2.2 [+0.6, +4.2] | 16.7% to 16.3% | -0.5 [-2.7, +1.6] |
| Rationed nights | 0 | | 1.73% to 0.77% | -0.96 [-2.13, +0.10] |
| Havens lost, all to famine | 2 to 5 | +0.05 [-0.02, +0.12] | 7 to 3 | -0.06 [-0.16, +0.02] |
| Resident-days | 868 to 823 | -45 [-101, +4] | 1,026 to 1,049 | +23 [-93, +136] |
| Food in per resident-day | 2,329 to 2,260 | -69 [-182, +54] | 2,734 to 2,607 | -127 [-325, +92] |
| Days of plenty | 21.0 to 15.3 | -5.7 [-10.8, -0.9] | 26.2 to 21.4 | -4.7 [-9.3, +0.1] |
| Deaths a run | 1.55 to 1.06 | -0.48 [-0.84, -0.14] | 3.94 to 3.69 | -0.25 [-1.14, +0.58] |
| Runs won | 3 to 3 | | 32 to 27 | -0.08 [-0.22, +0.06] |

The capable bot's people go clearly hungrier, from the first 15 days on (7 seeds worse, none better). The play loop shows no clear change.

**The price, and the decision.** For the capable bot, nights under 60% of full need rose 1.25 points [+0.34, +2.31], and Havens lost went from 2 to 5. The lead agent keeps the honest day: the lost food was one day's work paid twice, and Steve wants food to be one of the biggest limits. It is an agent decision that Steve can reverse (docs/OPEN-QUESTIONS.md).

**A fault in the probe, mended.** The engine clears its half-ration mark before the probe read it, so rationed nights were first judged against half the need. The 19 play-loop runs that voted for rationing were run again with the probe fixed; every other number in them came out identical. Against the halved need the play loop reads 1.50% to 1.37% and 15.5% to 15.9%. Capable never voted for rations.

## Is 3,000 or 6,600 kcal the honest fishing day?

The lower one. Capable, first 30 days, the first seeds of the split, kcal per asked day:

| | Before | After |
|---|---|---|
| One day's catch | 2,323 | about 2,320 (three parts of it) |
| The same day's catch taken again later that day | 415 | 0 |
| A full gathering walk on top | 4,425 | 0 |
| All food that person brought that day | 7,163 | 3,016 to 3,228 |

The after figure is a little over the catch because on some days the ask came late, or the water was empty and they gathered. The old day paid two days' work and a little more. The water, the pay, the hours and the skill are the same as on a person's own fishing trip, so nothing real was dropped and nothing was raised.

## The harm by part

Capable, the same seeds, the first 30 days, all 64 seeds, each step against the one before it:

| Step | Nights under 60% | Food in per resident-day | Havens lost by day 30 |
|---|---|---|---|
| Before | 0.09% | 2,412 | 0 |
| Asked foraging (ffd942fe4c) | +0.13 [0.00, +0.40] | -16 [-49, +11] | 1 |
| Asked fishing (cce43e8693) | +0.71 [+0.05, +1.43] | -96 [-166, -31] | 3 |
| Wood, stone, deadfall (188ae1dbb9) | +0.30 [-0.23, +0.89] | -69 [-122, -12] | 5 |
| No second trip (c73673c308) | +0.26 [-0.47, +1.01] | +12 [-43, +67] | 5 |
| All of it | +1.41 [+0.58, +2.35] | -168 [-255, -88] | 5 |

Asked foraging is clean here, but this bot seldom asks for it. Fishing does about half the harm. Every step takes away food that was paid twice.

## Does knowing what an ask brings win the food back? No

The ask now says what such a day has been bringing home beside a day of the person's own (`ask-food-736.png`), and the capable bot chooses from those figures. Development seeds 81201-81216, 90 days:

| | Before | Honest day, old crew | Honest day, bot reads the ask | Read against old crew |
|---|---|---|---|---|
| Nights under 60%, days 1-15 | 0.23% | 0.79% | 0.95% | +0.16 [-0.87, +1.35] |
| Nights under 60% | 1.13% | 1.92% | 3.08% | +1.16 [-1.27, +3.96] |
| Nights under 95% | 21.5% | 19.6% | 20.9% | +1.2 [-3.2, +6.6] |
| Havens lost | 1 | 2 | 1 | |
| Resident-days | 800 | 817 | 850 | +33 [-21, +91] |
| Food in per resident-day | 2,324 | 2,267 | 2,257 | -9 [-135, +118] |

There is little to win back: an asked fishing day brings about 2,510 kcal and a day of their own about 2,640. The old crew on the new game plays exactly as c73673c308 does (seed 81201), so the bot change and the game change stand apart. The bot that reads the ask is off by default (COMPETENT_ASK_READ=1 turns it on): no gain, and it would change the bot every measurement uses.

## Is anyone else paid twice?

People were held to one kind of work each in an audit run (81201), and unasked people were watched in ordinary runs (81203, 30 days, both bots).

- **Asked** to forage, fish, hunt, fetch water, cut wood, gather stone or deadfall, scout or cook: one day's work, nothing paid while out, no walk on top.
- **Unasked:** never more than one food landing a day in 746 person-days.
- **Whoever runs a kind of work** (a task lead) is paid every part of the day and night, even while out on a trip. Held to it, a hunting lead took up to four hunts a day, about 35,800 kcal. In ordinary runs it is rare: about 2% of capable's food over 6 runs, 1.5% of the play loop's over 6, and no hunting lead turned up. Fixed in this set (test-lead-day.js): one day of it a day, and nothing at Haven while out.

## The whole set, registered before it is run (2026-12-24)

- **Before:** lead/next at bca410ea59. **After:** the frozen set, 1562c37354: honest asked foraging, one day for one day asked, the lead's day, and the ask that says what it brings. The bot that reads the ask is off.
- **Runs:** seeds 89321-89384, not used by w5 before, 90 days, landing varied, both bots, the same seeds in both arms. 256 runs.
- **Measures:** Havens lost, resident-days, wins, nights under 60% and 95% of full need, share of rationed nights. Paired differences with bootstrap 95% intervals.
- **Rule (the lead's):** it merges unless a bot shows clear harm in lost Havens or resident-days, which means an interval that lies wholly on the worse side of zero.
- Nothing is read until all 256 runs are in. For each Haven lost, one line on what a player could have done with the food that was there. A loss with no way out is reported, not tuned away.

## What that set showed, and what was wrong (2026-12-25)

All 256 runs, seeds 89321-89384. **The set did not merge.**

| Mean a run | Capable, before to after | Play loop, before to after |
|---|---|---|
| Havens lost, of 64 | 2 to 11 | 9 to 3 |
| Resident-days | 864 to 807 | 909 to 1,030 |
| Nights under 60% of full need | 1.13% to 4.02% | 4.18% to 2.36% |
| Runs won | | 24 to 32 |

The ask card was at fault. It set a day of asked work beside a day of the person's own without counting which work had brought the food, so the bot, and any player who believed the card, was sent to the poorer day. 39f2331cce counts a day by the work that brought the food; both bots now read the card before they ask (28768f1366, 58712ab90c).

**The mended card on 64 seeds already used** (81101-81164, capable, mended against the old game): Havens lost +0.02 [-0.03, +0.06], resident-days -7.5 [-44.5, +23.8], nights under 60% +0.16 points [-0.08, +0.41], nights under 95% -0.89 [-2.05, +0.28]. No harm shown. Those seeds had been looked at, so this is a reason to run a fresh set, not a result.

## The set taken apart: no part shown to be the harm

Capable, seeds 81101-81132, 90 days. Every arm here still carried the faulty card, so this says nothing about the mended one.

| Arm | Havens lost | Resident-days | Nights under 60% | Nights under 95% |
|---|---|---|---|---|
| The old game | 1 | 880.8 | 0.30% | 17.2% |
| Everything | 2 | 851.0 | 2.76% | 20.3% |
| Without the asked wood, stone and deadfall day | 1 | 853.8 | 1.52% | 19.2% |
| Without "no second trip" | 5 | 810.1 | 0.95% | 18.2% |
| Without the lead's day | 2 | 807.1 | 3.29% | 22.1% |

Leaving a part out against everything: without the wood day, resident-days +2.9 [-35.5, +42.8], nights under 60% -1.24 [-2.84, +0.09]. Without "no second trip", resident-days -40.9 [-124.9, +25.0], nights under 60% -1.81 [-4.08, +0.05]. Without the lead's day, resident-days -43.8 [-103.4, -2.4], nights under 95% +1.80 [+0.19, +3.43]. No part was shown to be the harm, and taking the lead's day out made things worse. Every arm had more nights under 60% than the old game. The mended set is judged whole.

## The mended set, registered before it is run (2026-12-25)

- **Before:** f6a0b46cdd, with only the two bot files from the after arm (scripts/policies/competent.js and playloop.js). On the old game these bots play as the old ones do, byte for byte: 4 of 4 runs (both bots, seeds 81101 and 81104).
- **After:** 2643800182, the mended set joined with f6a0b46cdd. The commit that adds these terms changes nothing but this file.
- **Runs:** seeds 89608-89671, 90 days, landing varied, both bots, the same seeds in both arms. 256 runs. No use of these seeds was found in the main line, the 80 newest branches or the workers' scratch folders.
- **Rule (the lead's):** clear harm for either bot stops it. Clear harm is a 95% range wholly on the worse side of zero in shared-window resident-days or in lost Havens. The shared window is `pairWindow` in scripts/goals-eval.js: the days both runs of a pair lived or were won in, with a fallen Haven counting nobody after its fall. Ranges are bootstrapped over the pairs, 4,000 draws.
- **Warning, not a stop:** a bot's nights under 60% of full need, when the range is wholly above zero or the rise is 1.0 point or more. That figure is reported beside the rule whatever the result, because every arm of the split had more such nights than the old game.
- Nothing is read until all 256 runs are in. If it fails, the set is split again with the mended card.
- **Order of the checks:** the runs began at 01:55 on 2026-12-25, about 20 minutes before the 390x844 screen run on 2643800182 ended (02:15). Both screen runs came out clean, 276 passed and 0 failed at 390x736 and the same at 390x844. The code did not change and nothing had been read, so the lead let the runs stand.

## The mended set failed (2026-12-25)

All 256 runs, seeds 89608-89671, 64 pairs a bot, none missing. **The set does not merge.** Capable shows clear harm on both stop measures. The play loop's better numbers do not cancel that.

| Mean a run, before to after | Capable | Play loop |
|---|---|---|
| **Stop:** resident-days, shared window | 887.0 to 835.6, **-51.4 [-102.0, -4.2]** | 924.4 to 983.7, +59.3 [-9.5, +133.8] |
| **Stop:** Havens lost, of 64 | 1 to 6, **+0.08 [+0.02, +0.16]** | 5 to 3, -0.03 [-0.11, +0.05] |
| Nights under 60% of full need | 1.08% to 1.58%, +0.50 [-0.33, +1.33] | 2.95% to 1.75%, -1.20 [-3.18, +0.69] |
| Nights under 95% | 18.92% to 19.26%, +0.35 [-1.35, +1.97] | 15.99% to 14.06%, -1.93 [-4.27, +0.08] |
| Rationed nights | none | 1.60% to 1.02%, -0.58 [-2.00, +0.67] |
| Resident-days, whole run | 887.2 to 837.1, -50.1 [-100.6, -3.8] | 1,022.5 to 1,046.3, +23.8 [-83.1, +127.6] |
| Food in a resident-day | 2,353 to 2,304, -49 [-172, +65] | 2,523 to 2,615, +92 [-102, +295] |
| Days of plenty | 24.8 to 20.3, -4.5 [-9.6, +0.5] | 36.4 to 34.8, -1.6 [-7.0, +3.8] |
| Deaths | 1.19 to 1.14, -0.05 [-0.42, +0.34] | 3.41 to 3.03, -0.38 [-0.94, +0.17] |
| Runs won, of 64 | 2 to 1, -0.02 [-0.08, +0.03] | 34 to 39, +0.08 [-0.06, +0.22] |

Neither bot trips the warning on nights under 60%. Every Haven lost, in both arms, was lost to empty stores. These seeds are now for diagnosis only.

### The five losses, traced

Each lost run was replayed day by day beside its own before run (the replays match the recorded runs). No capable seed was lost before and kept after, so 89668, lost in both arms, stands in for it. 89665 and 89609 had the largest falls in resident-days with no Haven lost.

| Seed | First difference | What it led to | Starts in |
|---|---|---|---|
| 89634, day 9 | Day 2: one fisher asked, not two. From day 3 an asked fisher is paid one day's work. In the old game two fishers were paid for fishing on top of a full trip of their own. | By day 8 the old run had 27,200 kcal of that extra pay, and the after run was 24,800 behind. | One day's work for one day asked |
| 89660, day 25 | Day 2: other people asked | From day 14 two or three of nine people were kept on asked hunts that brought next to nothing. The old run's one fisher was again paid on top, 117,600 kcal by day 26. | The ask card's hunting figure, then one day's work |
| 89618, day 19 | Day 2: one fisher asked, not two | Food in was ahead of the old run to day 9. Up to three people stood on asked hunts: 18 days of it, nothing brought. | The ask card's hunting figure |
| 89611, day 11 | Day 2: a forager asked, not a second fisher | Food in was level to day 9. On day 10 four people walked out for two dead mice the bearer had killed. | Nothing in the set. That errand is in both arms (below). |
| 89616, day 80 | Day 3: a different crew asked | On day 17 the bearer called a moot, voted guilty, and two people were exiled. A stranger's beam killed a third on day 20. Seven people were left and food in never recovered. | Nothing in the set. As many people left alive in both arms: about 27 before, 28 after, over 64 runs. |
| 89668, both arms | Day 2 | A run of relatives arrived, one a night, and emptied the stores in both arms. | Not the set |
| 89665, not lost | Day 2 | A moot exiled two people on day 11. Also 12 asked hunt days that brought almost nothing. | Partly the hunting figure |
| 89609, not lost | Day 2 | The old run's fisher was paid about 10,800 kcal a day on top. In the after run 13 asked hunt days brought 81 kcal each, and two people died on day 37. | One day's work, and the hunting figure |

**They do not share one cause.** Two start at the hunting figure, one at the end of double pay, and two at nothing found in this set. Across all 64 seeds, how much paid-on-top food the old run had does not predict how far the after run fell (correlation +0.10).

### The fault found: the card's hunting figure is false

In the eight after runs traced, for days asked start to finish:

| Asked to | Days | The card said | Brought, mean | Brought nothing |
|---|---|---|---|---|
| Forage | 343 | 4,200 | 4,313 | 6% |
| Fish | 24 | 4,250 | 2,140 | 8% |
| **Hunt** | **70** | **12,993** | **40** | **90%** |

These runs were chosen because they went badly, so 40 is not the usual pay. Over all 64 capable after runs an asked hunt brought 4,824 kcal each time one was worked, but one run holds 43% of that and 12 of the 38 runs with asked hunts got nothing.

- A hunt people choose and a hunt you ask for are two different pieces of code. On their own they take the richest game they can handle on nearby ground. Asked, they stalk the commonest game over days. Asked foraging and fishing were made the same as people's own; hunting was not.
- The card puts both kinds of hunt under one figure, so a big kill somebody made on day 1 is offered as what asking brings.
- A day an asked hunter did not get out is left out of the figure, while a person's own idle days count in theirs. Evenings with the bearer away are not learned from, so the figure stays high while nothing comes in.

This is a fault in the game: a player who believed the card would do the same. **Bot finding, kept apart:** capable leaves people on a hunt that has brought nothing for days while the stores run down. A careful player would call them off. That does not change the result.

### What a player could have done

- **89634:** leave the best foragers to their own day. Asked for water, the best one stayed on water, stone and wood from day 6 and brought no food.
- **89660 and 89618:** call the hunters off. Foragers were bringing 3,000 to 7,200 kcal a trip in 89660 and 1,000 to 6,800 in 89618.
- **89611:** hard to save. It was winter with no fish, everyone was hungry in both arms, and the old run had under a night of food by day 12. Releasing the cook asked on day 3 would have freed one more forager.
- **89616:** few ways out late. Seven people brought in about half of what ten had. The stores still held 57,800 kcal on day 52.
- **Play loop, 89618 and 89647:** not traced.

### Correction, and two leads to follow later

An earlier version of this file said that two people in 89616 died on hauling errands. That was wrong: I had inferred it from two people being picked to haul on the day the count fell. A second replay that logged each loss by name shows the exile above. One of the two had been picked to haul; the other was fetching water. **No hauling errand cost a life there**, so there is no question of what they knew of the danger. The same replay shows that 89665 also lost its two people to an exile.

- **Four people for two mice (89611, day 10, both arms' code).** The bearer had killed a pack of Hummice. Four people set out for two of the bodies at dawn, three of them for the same one. Each body held 150 kcal of flesh nobody knew to be food, so it came home as "Unknown flesh", worth 0 kcal until someone tests it, and the bearer was away. The third to arrive found it cut already. Their own guess of what it would bring was 73 to 87 kcal. A full forage trip was bringing roughly 1,500 to 4,500 that week. The errand is weighed for its strangeness and not for what it brings, so a hungry Haven spends a third of its hands on mice. Not fixed here.
- **Moots that exile two at once** cost capable two of its eight worst runs. Capable votes guilty and Haven loses a sixth of its hands. It happens equally in both arms. Not looked into further.
