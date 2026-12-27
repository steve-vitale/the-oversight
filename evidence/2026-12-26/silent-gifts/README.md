# Lessons for gifts that already work: terms of the 16 (w6, 2026-12-26)

Written and committed before any run. The change: tending Haven's hearth, or
your own fire, teaches Pyrokinesis, and its heat grows with depth; Purify learns
from a meal it cleared that would have made somebody sick. Why: see
evidence/2026-12-26/depth-count. Iron Stomach already had that rule, and it was
kept as strict as it was.

- **Arms, same seeds:** `sg0` = 6debf56cae (lead/next) and `sg1` = the commit
  that adds this file. **Seeds 89701-89716,** capable and playloop, 120 days (the
  third depth needs 18 nights), varied landing: 64 runs. None has been run and
  no evidence note claims them.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 cannot clear a small harm; it is a screen.
- **Did it reach play:** villagers and bearers holding each of the three gifts,
  lessons by source, how many reach the second and third depth and when.
  Fewer than 8 holders with a chance is "too rare to size". I expect that of
  Purify and Iron Stomach, because Haven seldom eats bad food.
- **What it is worth:** logs burned at the hearth a day, days cut for wood, cold
  nights. If the saving is large it is reported for the broken-builds list, not
  trimmed.
- **Also:** food per resident-day, deaths, wins.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

## Added before the first run, at the lead's request

Because the hearth's saving now grows with depth, everything it could move is a
row of its own:

- logs burned at the hearth and logs cut, a day;
- person-days spent cutting wood, and the food those people ate on those days;
- nights the hearth went out, nights the cold hurt people, deaths from cold (the
  game caps that hurt at 1 health, so cold alone should kill nobody; it weakens);
- food eaten per resident-day, nights with short stores, meals under 95%.

The arms use the same bot files. `sg1` is 5f7e2fc2af; this note changes no code.
Before it is reported, the branch is joined with the then lead/next and quick
runs there.

## Amended before the first run: played to day 125 and past it

The lead asked for this on 2026-12-26. A run that stops early cannot tell a lost
win from a late one, and the bots sit at the Table on day 125 whatever the price.
So every run is played for **130 played days, not 120**. The calendar runs ahead
of played days, never behind, so each run that is still going reaches day 125
with time to finish. Nothing had been run when this was written. Arms, seeds,
bots and the stop rule are unchanged.

Rows added, both arms:

- the calendar day of each win, so late ones are seen as late;
- for each run with no win: whether the seat was there, how many doors stood
  open, and how far the best one was from the price the bots wait for;
- food packed, carried over, thrown away, and eaten at home out of a pack, from
  scripts/pack-hook.js (agent/w6-pack-counter). Neither arm holds
  the pack change, so eating a pack at home reads null, not zero.

The bots read that price before a player could see it (docs/EVALUATION.md, The
Table seat). Wins are a watched number here, not a verdict.

The two roots, `sg0` = 6debf56cae and `sg1` = 5f7e2fc2af (both named above before
any run), were compared with their commits, 661 game, bot and probe files: none
differs. The bots, the probe and the harness are the same in both. Written after
the runs started and before any result was read.

## Three runs were seen early (2026-12-26)

These terms say the result is read once, after the last run. That was not kept
for three runs, all seed 89701. While checking that the new counter wrote its
files, w6 printed how each stood with the Table: `sg0` capable, sat or ended on
day 125, no win; `sg0` playloop, won on day 110; `sg1` capable, sat or ended on
day 125, no win. No other row of theirs was seen.

One thing was changed afterwards because of it: the reader's row for runs with
no win now marks a run that is over as "sat-or-ended", where it would have said
that no seat was there. It is a label. No arm, seed, bot, length, number, stop
rule or game code was changed.

## Result (2026-12-27)

64 of 64 runs, no crashes, no counter errors, read once apart from the early look
above. **It passes the stop rule:** no Haven was lost in either arm, and neither
bot's resident-days are wholly on the bad side. A 16 is a screen, not a clearance.

Base, change, and the change minus the base with its 95% interval, 16 pairs each:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % | +0.16 [-0.90, 1.31] | +2.36 [-0.70, 5.96] |
| lost Havens | 0, 0 | 0, 0 |
| won | 9, 9 | 15, 15 |
| deaths a run | 1.31, 1.38: +0.06 [0.00, 0.19] | 4.38, 4.13: -0.25 [-0.75, 0.19] |
| food per resident-day, kcal | 2066, 2059: -7 [-27, 7] | 2601, 2571: -30 [-78, 15] |
| nights with short stores, % | -0.56 [-2.12, 0.57] | -0.31 [-0.90, 0.10] |
| meals under 95%, % | +0.08 [-0.50, 0.83] | +0.12 [-0.97, 1.05] |
| hearth logs a day | 1.86, 1.77: -0.09 [-0.19, -0.00] | 2.50, 2.39: -0.11 [-0.34, 0.06] |
| logs cut a day | 13.83, 14.34: +0.51 [-0.40, 1.71] | 7.59, 8.87: +1.29 [-0.56, 3.23] |
| person-days cutting, per 100 days | +2.4 [-1.6, 7.6] | +3.4 [-5.1, 10.6] |
| food of those cutting, kcal a day | +48 [-41, 158] | +64 [-119, 214] |
| nights the hearth went out, % | +0.27 [-5.18, 5.09] | -3.00 [-10.18, 6.10] |
| nights the cold hurt people, a run | 0.63, 1.38: +0.75 [0.00, 2.25] | 0.19, 3.50: +3.31 [0.00, 9.81] |
| deaths from cold | 0, 0 | 0, 0 |
| villager gifts at the 2nd depth by day 80 | +0.88 [0.31, 1.56] | +1.25 [0.31, 2.31] |
| villager gifts at the 3rd depth by day 80 | +0.25 [0.06, 0.44] | +0.75 [0.19, 1.44] |
| villagers' share of damage to beasts, % | -0.17 [-4.02, 3.90] | +0.49 [-5.97, 6.48] |

**Did it reach play?**

- **Pyrokinesis, yes.** Villagers holding it, both bots together: 54 on the base,
  none of whom ever got past the first depth; 63 on the change, of whom 25
  reached the second (median day 56 capable, 38 playloop) and 16 the third (73,
  48). Lessons: 1,118 from tending the fire, 228 from gathering, 54 from hunting.
- **Purify, no.** 67 villagers held it on the change and not one got a lesson.
  The rule is built and tested, and in 32 runs it did nothing (see the next
  section; an earlier version of this line said Haven never ate a meal Purify
  could have cleared, which was more than had been checked).
- **Iron Stomach, no,** as expected: 112 villagers in each arm, no lessons in
  either.

**What it is worth.** Small. In the 19 pairs where a villager deepened it the
hearth burned 7 to 8% less (1.91 to 1.76 logs a day, 2.37 to 2.21); in the other
pairs the two arms were the same. That split was made after the fact. No saving
in cutting shows. It does not belong on the broken-builds list.

**The cold nights** come from one seed, 89709, in both bots: 10 to 22 for
capable, 3 to 54 for playloop. The playloop runs were played again night by
night and matched. In the changed arm a beast stood close enough to shut the
woodlot from day 66 to the end on day 151 without a break. The fuel ran out
on day 72, and the hearth was out on 68 of the 80 nights from then on, every one
of them with the woodlot shut. On the base the sieges came and went, and the run was won
on day 109. The fire gift was at its third depth on 77 of those 86 siege nights,
making what wood there was last longer. So the cause is the siege. Whether this change made that
siege likelier cannot be told from one seed. Capable's runs were not traced.

**Long sieges, a fact for the lead:** nobody can cut for as long as the woodlot
is shut, and cold cannot kill, so a Haven can sit without a fire for 68 nights.

**Late wins:** of the winning runs, capable's 3 and 2 came on day 125, when the
bot sits whatever the price, and playloop's 2 and 3 after it. Stopping early
would have missed them.

## Why Purify has nothing to clear (2026-12-27, asked for by the lead; no new runs)

**Risky food almost never reaches a plate, and one risky meal is not enough.**

From the saved outputs: a villager with Purify or Iron Stomach who eats a raw or
suspect meal is recorded. In the changed arm that is 4 meals for Purify over
4,417 days of villagers holding it, and 33 for Iron Stomach (someone with both
is written under Iron Stomach). All are in seeds 89704, 89709 and 89715. None of
them became a lesson. Poisoned and spoiled meals are not in that record.

From the code (read, not run; the same in lead/next 354e41e76f):

1. **Food is stored as safe.** `stockPantry`, which takes in what villagers
   forage, hunt, fish and grow, marks each piece safe with no danger on it,
   unless a returned meal brings its own.
2. **Every supper at Haven counts as cooked.** `pantryDraw` treats anything that
   needs cooking as cooked, whether or not anyone cooked. It does not ask whether
   the hearth is lit. What is left: suspect food that no cooking mends, poison,
   strange beasts' flesh, and packs, which are drawn uncooked.
3. **A lesson needs several bad meals.** A person's gut starts half full, a
   suspect meal adds 0.2, and Purify halves it. The first such meal could not
   have made them sick without the gift, so nothing was cleared. It takes the
   fourth suspect meal, the third of raw food that must be cooked, or the second
   of raw meat, by the same holder and close enough together.
4. **Rot is left out on purpose:** the gift does not soften spoiled food.

So the trigger can be met, and the tests meet it, but not in ordinary play: a
**reach gap**. The cook does not throw risky food away; it hardly ever arrives.
Which foods made up the few risky meals is not saved.
