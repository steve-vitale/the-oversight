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

## Proposal

Let food put by draw people. A Haven known to have stores becomes one of the reasons someone sets out to join it, and the card counts those stores. Then filling the stores brings people, a feast or a gift costs some of that, and more people eat the surplus, so food starts to limit Haven. It is a modelled cause with no roll. It belongs in the reasons for joining that w10 is reworking. Not built or measured.
