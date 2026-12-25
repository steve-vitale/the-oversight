# People leave warned ground and don't walk back onto it

The lead's order, w14, 2026-12-25. Only the movement part of `villagerDecide`
(`src/js/engine/combat.js`) changes, and what the danger squares carry
(`tbDangerCells`, `src/js/game.js`).

## What was wrong

Helpers who understood a blow and stood where it would land did leave, and then
closed again onto the same squares in the same turn. And they never looked
further than one square for a way out.

## What they do now

- They leave by the shortest way they can walk before the blow lands, and don't
  close back onto it. They throw from clear ground, strike from a clear square
  that reaches, or wait at the edge.
- Who stays: somebody rallied, somebody told to stand fast, somebody on the way to
  a badly hurt friend (under 40%), and somebody whose blow surely ends the foe,
  counted from the least the blow can do.
- With no way out in time, they do as before.
- They still act only on blows our people have learned.

Who uses it: our villagers and allies on the grid. Rival people (`tbHostileTurn`)
and monsters and what helps them (`tbMonsterTurn`) don't use `villagerDecide`, so
nothing changes for them.

## The same staged fights, before and after

Everyone kept at full health, 24 rounds, every blow learned, seed 7. Turns begun
on warned ground, by where they ended.

| Foe | Before: left / went back in / no way out within one step | After: left / stayed |
|---|---|---|
| The Herald | 9 / 68 / 4 | 46 / 2 |
| Callback | 0 / 75 / 0 | 31 / 0 |
| Belltoad | 3 / 5 / 14 | 7 / 1 |
| Sanjun | 0 / 0 / 18 | 20 / 7 |
| Murkcap | 0 / 2 / 11 | 11 / 1 |

Fewer turns begin on warned ground afterwards, because fewer people stand there.

Everyone who still ended a turn there after the change was looked at (11 turns).
Sanjun's seven had no way out: one turn left, 25 to 49 squares marked, and the
nearest clear square one step further than they could walk. The Herald's two were one
person, walled in by the others and then one step short. Belltoad's and Murkcap's one
each had a blow that surely ended the foe. None was missed by the rule.

## Terms, fixed before any of the runs below

**Party fights at real health.** `party.js` here: one fight a process, the bearer
played by the fight-choice bot, five of Haven's people beside it (a mustered dozen
for the Herald), every blow of the foe's known, ended by the game. Seeds
716001-716032, both arms, fifteen foes. Eleven mark ground at least sometimes:
herald, murkcap, belltoad, sanjun, living_wire, landlord, paparazzo, statickite,
focus_group, chorus_line, callback. Four mark none: lockpick_raccoon, nightcourt,
spool, gavel; these should barely move. Reported for each foe, and pooled for the
two groups: helpers down, helper health lost, bearer deaths, rounds and share won,
with 95% intervals from resampling seeds. If a foe called marking never marks
ground in these fights, that is said and it moves to the other group in a second
reading beside the first.

**A campaign 16.** `playloop`, seeds 716101-716116, 120 days, two arms, 32 runs.
Before is ae55464812; after is that with this branch's two source files. Both have
the bot fixes fa550b0591 and fa9085a1cd. Harm guards: resident-days over each
pair's shared window not wholly below zero at 95%, and lost Havens not clearly up
(one-sided exact test on the pairs that differ, p under 0.05). Sixteen pairs can
only show a large harm. Also reported: helper and bearer deaths, wins.

This makes party fights safer. By how much is reported plainly for Steve, and no
difficulty is added back to cancel it.

These runs assume the blows are known. In play, people don't leave a blow nobody
has learned, so the effect in whole runs should be smaller.
