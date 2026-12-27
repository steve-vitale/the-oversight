# PREPARED: a bearer who really traps (w5, 2026-12-27)

The lead's order, to give Steve numbers for his call: is a wound at a trap,
certain until you learn the safe way, a lesson or a tax? The normal runs could
not say: in 64 of them no bot was hurt at a trap or took a fish off a net.

**This is a prepared scene, not normal play.** The tools are given.

- The playloop bot as it is, on the joined trap branches with lead/next 894eb2ff51, but
  whenever it stands somewhere in the field it is handed what is missing from
  one pit, two box traps and one gill net. It then sets them itself, by the
  place's own choice, on the ground it happens to be on, at the game's own cost
  in time (a pit 96 ticks, a box or net 16). Making them is free here, so
  materials and an hour or two of work each are left out.
- It keeps no more than three traps out, as it always does.
- What it knows of the safe way is held fixed for the whole run.

## Four ways, the same seeds

| | rolls (the same, with only the old snake and boar rolls put back) | causes (agent/w5-traps-join, 78a88a20be) |
|---|---|---|
| trap known to its first level | rolls1 | causes1 |
| the safe way known (third level) | rolls3 | causes3 |

So the two versions differ in nothing but what a live catch does to you.
The net is the new one in all four.

## Terms, committed before the first run

- Seeds 94401-94416 (registered by the lead, never run before), 125 days, varied
  landing: 64 runs. Not goal or confirm seeds. Nothing is tuned on them.
- Read once, when all 64 are in. A crash is reported, not dropped.
- **No verdict and no pass or fail.** Reported: how often a live catch hurt, how
  much health, poison and death it cost, the food on the bone, the fish off
  nets, the hours spent setting, and what Haven did beside it; each version, at
  each level, with 95% intervals on the paired differences.
- What to expect: with causes, nearly every animal that fights back hurts a
  bearer who does not know the safe way, and few hurt one who does. Rolls hurt
  only for the snake and the boar.
- It cannot say how often real players would trap, or learn.

## Known before the runs, from the code: the safe way is mostly not there to learn

- Pit: one book (trappers_handbook) teaches the third level, or it is known from
  an old job that knew pits.
- Fish weir and trotline: the fishers_ledger book; a fishing village's codex
  teaches the weir too. Fish basket: the basket_weavers_primer book.
- **Box trap: nothing in the game teaches it at any level, or gives one.** No book,
  village, person or find names it. So its wound cannot be met in play today,
  and could not be learned away if it were.
- Being hurt, or handling a live catch, teaches nothing, though the line says
  "Pin it first next time."

By sha1: t66.js 02b8e2f449, read-prep.js 8f1479ae04, run-prep.sh 2dd67d91a2,
trace6.js 9bb72cd20b, t62.js c4a86520b4.

## Result (all 64 runs in, no crash, no probe error, read once)

Means a run, 16 seeds each.

| | rolls1 | causes1 | rolls3 | causes3 |
|---|---|---|---|---|
| hours spent setting | 25.7 | 24.9 | 25.4 | 25.5 |
| pits dug / boxes set / nets staked | 4.8 / 3.1 / 2.3 | 4.6 / 3.3 / 2.3 | 4.7 / 3.4 / 2.3 | 4.7 / 3.5 / 2.3 |
| catches in pits and boxes | 18.6 | 18.9 | 19.2 | 20.3 |
| of them, animals that fight back | 9.9 | 10.2 | 9.5 | 10.1 |
| of them, hurt the bearer | 0 | 2.69 | 0 | 0.13 |
| health lost at traps | 0 | 38.3 | 0 | 1.5 |
| runs hurt at least once, of 16 | 0 | 7 | 0 | 2 |
| kcal on the bone | 189,222 | 180,428 | 189,666 | 197,028 |
| net hauls / fish / kcal | 13.8 / 33.0 / 18,494 | 13.9 / 33.6 / 18,319 | 14.1 / 34.0 / 18,672 | 14.1 / 34.0 / 18,672 |
| food into stores a day, kcal | 28,399 | 29,605 | 28,382 | 29,243 |
| deaths in Haven | 2.94 | 2.81 | 3.00 | 2.88 |
| resident-days, whole run | 1,052 | 1,082 | 1,055 | 1,083 |

No one was poisoned or killed at a trap, no Haven was lost and every run won, in all four ways.

Paired differences, 95% intervals:

| | rolls1 to causes1 | rolls3 to causes3 | causes1 to causes3 |
|---|---|---|---|
| health lost at traps | +38.3 [9.0, 76.6] | +1.5 [0, 3.7] | -36.8 [-73.5, -8.7] |
| resident-days | +0.6 [-11, +12.3] | -4.3 [-12.8, 0] | -5.6 [-15.1, +0.9] |
| deaths | -0.13 [-0.44, +0.13] | -0.13 [-0.38, 0] | +0.06 [-0.13, +0.25] |

(Resident-days here use the window the reader compares, not the whole run.)

- **It is not certain in practice.** The terms expected nearly every animal that
  fights back to hurt a bearer who does not know the way. About one in four did
  (43 of about 163): 31 of 58 red deer and 11 of 18 warthogs in pits, 1 of 7 bobcats in
  boxes, and none of 53 opossums, 19 white-tailed deer, 4 sika deer or 4 boars.
  A wound took 13 to 15 health.
- **It falls on a few runs.** Two temperate-Europe runs took 29 of the 43 wounds
  (18 and 11, one after another for weeks), because red deer live there.
- **Knowing the safe way nearly ends it:** 2 wounds in 16 runs.
- **No harm to Haven was seen**, but 16 seeds could miss a small one. (Food into stores
  a day came out higher with causes: +1,206 [44, 3,102] at the first level. We have no
  reason for that beyond runs taking different paths.)
- **The roll arms are quiet partly by luck of the catch.** No snake was caught in any
  way, and the few boars caught missed their roll. So this does not compare the snake's
  old roll with its new cause.
