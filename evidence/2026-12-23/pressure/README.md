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

The food still shown for wood and deadfall was not traced; the ask can change or end within a day.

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
