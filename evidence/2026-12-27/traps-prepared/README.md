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
