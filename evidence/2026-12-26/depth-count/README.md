# How far gifts and skills grow in a long run (w6, 2026-12-26)

A count, not a comparison of two builds. It changes nothing and no threshold
moves on it. It is for finding why so few gifts reach their second and third
depth, and what to do about it.

## Terms, committed before any run

- **One build:** ed2d1634dd (lead/next). **Seeds 89201-89216**, capable and
  playloop, 120 days, varied landing: 32 runs. None of these seeds has been run.
- **Read after all 32 are in.** A run that crashes is run once more on its seed;
  if it crashes again it is dropped and named.
- **Day 80 and day 120 come from the same runs.** Every record keeps the day it
  got deeper, so day 80 is a cut through the same record. Playloop often wins
  near day 90 and its run ends there, so the number of runs still going at day
  80, 100 and 120 is given beside every count.
- **For each gift, the bearer and villagers apart:** how many held it, how many
  reached the second and third depth, how each lesson was earned (used in a
  fight, its own work, feeding), and the day it deepened.
- **Chances beside uses:** fights on the board and away while holding it, times
  it was one of the choices, times its work was done. A gift with no lesson and
  no chance is a different fault from one with chances and no lesson.
- **Skills the same way,** by day, bearer and villagers apart.

Six lessons take a gift to the second depth and twelve more to the third. Each
holding that has not reached the next depth goes in the first of these that fits:

1. **Holder died, or left Haven.** Counted apart from each other.
2. **Rarely used:** held 20 days or more with less than one lesson in ten days.
   Split into no chance to use it, and chances but no lesson.
3. **Held too short:** at the rate it was learning it would have got there within
   30 more days; or it was held under 20 days.
4. **The threshold is far:** it learns at least once in ten days, and would still
   need more than 30 more days.

A skill or gift with no road at all is named as that, from the code, and left
out of the four.

- **Too rare to size:** a gift held fewer than 8 times is listed and not judged.
- **What this cannot show:** what players would do. The bots press what they
  press; a gift they never reach for may be one a person would love.
- Ideas for Trophy Room, Nowhere Man and the gifts with no lesson come with the
  results, as ideas. The lead decides, and nothing is retuned here.

The counters are proved to leave a run unchanged for both bots before the first
run, on a seed outside the range.

## What it showed

All 32 runs finished, no counter errors. Still going at day 80: capable 15 of
16, playloop 16. Day 100: 13 and 10. Day 120: 11 and 5. Every gift is in
`by-gift.txt`; the raw records are in `runs.json.gz`.

Three things were settled in the reading, not in the terms:

- Ten evolved names (such as Sun Garden) were met by the counter as if they were
  held apart from the gift they grew out of. Those 256 rows are left out.
- "Left" splits into swapped for another gift, left Haven, and became the bearer.
- The bearer can buy a depth outright with spare food ("Feed it"). The counter
  saw the depth and no lesson, so depths without enough lessons are counted as
  bought.
- "How far off" is worked out from practice points, because some uses count double.

| | held | second depth by day 80 / by the end | third by day 80 / by the end |
|---|---|---|---|
| bearer | 280 | 132 / 149 | 93 / 109 |
| villagers | 2,686 | 454 / 621 | 233 / 347 |

**The bearer is fine.** 27 gifts came already deep. Of the 122 that got to the
second depth while held, 33 were bought with food, and of the 109 at the third,
50 were.

**Villagers: 36 gifts never gave anybody a single lesson.** They are 707 of the
2,686 holdings. The commonest: Iron Stomach 105, Purify 61, Bird Whisperer 51,
Pyrokinesis 50 (used 1,060 times), Night Eyes 47, Feast Engine 46, Echo Location
36, Loud Chewer 30. Another eleven hardly ever do: Beast Calm (141 held, 6
practice points in all), Translator, Trophy Room, Battlefield Grace, Lifeline,
Extra Stomach, Nowhere Man, Deep Reserves, Last Rites, Water Breathing, Aegis
Link.

**Among the 56 gifts that can teach,** 1,979 holdings, 621 got to the second
depth and 347 to the third. Why the other 1,358 stopped at the first:

| cause | holdings |
|---|---|
| had chances, never a lesson | 431 |
| a lesson now and then, under one in ten days | 216 |
| held too short | 208 |
| never a chance | 191 |
| swapped for another gift | 117 |
| the holder left Haven | 106 |
| the holder died | 66 |
| became the bearer | 23 |
| the threshold is far | 0 |

From the second to the third, over all gifts: held too short 124, too rare 71,
the threshold is far 27, swapped 24, died 14, left 7, became the bearer 7.

**Food does not deepen a villager's gift.** Haven feeds villagers too, but what
it buys them is a step in a trade. The note beside that code says villagers hold
gifts without depths, which stopped being true when they were given them.

## What I would do (the lead decides; nothing is changed here)

1. **Leave the thresholds.** At most 27 holdings in 2,686 were held back by one.
2. **Give the silent gifts a road,** commonest first. That is the largest cause:
   707 holdings with no road seen, and 431 with chances that taught nothing.
   agent/w6-empty-gifts already does some of them (Night Eyes, Loud Chewer,
   Harvest Table, Beard Moss and others), so the count of silent gifts falls when
   it lands.
3. **Ask whether a villager's food may deepen a gift,** as the bearer's does. It
   costs real food, 1,500 and 3,000 kcal, and needs no new press. Steve: "when in
   doubt we treat them the same way". It would raise villager power, so it needs
   its own paired runs.

## Ideas for the gifts that do not learn (agent ideas, none built)

- **Trophy Room** (57 held by villagers, marked 135 times, 14 points): marking is
  the use, but the lesson should come from the hunt. Bringing down the kind you
  marked teaches it. Deeper: a second kind stays marked beside the first.
- **Nowhere Man** (28 held, 3 points): a turn moved through and come out of
  untouched is the lesson. Deeper: being hit costs half of what was built up, not
  all of it.
- **Iron Stomach:** a bad meal it kept somebody well through. That happened 49
  times here and taught nothing.
- **Purify:** a bad meal it cleared (16 times here, no lesson), and the cistern
  work already agreed.
- **Pyrokinesis:** it already makes Haven's wood burn longer (1,060 times here, by 24
  of its 50 holders) and teaches nothing. That saving is the lesson.
- **Bird Whisperer:** a beast seen first because the birds said so.
- **Beast Calm:** an animal that let them by on the road, so no fight was had.
- **Translator:** a talk with strangers it carried.
- **Lifeline and Battlefield Grace:** the rescue, and the free action. Three
  heals of one friend in a fight almost never happens (2 points from 57 holders);
  healing somebody who is under a third of their health could count as well.
- **Echo Location, Feast Engine:** ground found, and a blow struck at full
  health.

The bots press what they press, so a gift that shows no use here may still be
one a person would use.

## Skills

| | held | second depth by day 80 / by the end | third by day 80 / by the end |
|---|---|---|---|
| bearer | 1,181 | 584 / 757 | 134 / 234 |
| villagers | 6,514 | 979 / 1,148 | 200 / 298 |

Skills do better than gifts for the bearer, and most of the last step is again
food: 122 of the 234 at the third depth were fed and 112 practised. The counter
does not record how a villager's skill grew, nor their chances to use it, so the
causes above are for gifts only.
