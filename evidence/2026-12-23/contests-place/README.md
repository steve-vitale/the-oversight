# Contests played wholly in the place screen (ledger C2, 2026-12-23)

Contests, television shows and the ratings summons now use the form fights use.
No new form was needed, so there is no mock-up.

## What was wrong

- A contest's phases were a card on the dawn screen. It printed the phase's own
  words a second time as "commentary".
- The outcome was never shown. The day resumed the moment the last choice was
  pressed.
- A contest arena opens at Haven, and the place screen refused every fight at
  Haven, so the Pit, the Gauntlet and the Siege went to the old grid.
- A beast that ran, faded or was calmed in an arena ended the contest as your
  own flight ("You run") and a loss: 5 of 13 traced Gauntlets. The villagers'
  arena already counts that beast as beaten.

## What changed

- `src/js/playloop-contest.js` draws the live phase: scene, name, the result of
  the last choice, the words, the choices, the meter as a sign. The ending
  stays up until "Go on"; after an arena the verdict is read first.
- An arena fight is the fight screen, under the contest's name, with "Gate 2 of
  3" as a sign (`fightChoices.js`, `playloop-fight.js`).
- A beast that leaves counts as beaten (`contests.js` `_contestArenaAfter`).

## Proof

`scripts/contest-place-browser.js`: real touch at 390x736 and 390x844, prepared
scenes (new run, day 20, System arrived, the contest opened by the game's own
`contestInterruption`; the scene "dawn" sets only the countdown and touches
Sleep). One contest of each category, a watched contest, a show with you, a
show with a villager, the summons, a grab out of a tent, a grab at dawn.

Result: 710 checks passed, 0 failed (16 scenes at both heights). A selection of
the screenshots is beside this file.

Each scene checks: one phone screen, every choice on it, no classic screen,
Continue in the middle returns the same phase and numbers, and the same choices
from the same seed give the same numbers as the classic screen step by step
(not compared for the tent and dawn scenes, or inside the arena fight).
The Pit's Continue is taken before the first blow, because one blow can end it.

`scripts/godpath/test-contest-place.js`: 24 passed. All 44 contests (played
twice each, from Haven and from a tent, and watched) and 30 shows: 193 runs,
537 phases. An arena fight pressed as choices ends blow for blow like the
engine's own verbs on seeds 7 and 42. Controls: a fight at Haven that is not a
contest still stays off the place screen; your own flight still loses.

Mutants killed: `arena-at-haven-in-place`, `arena-beast-left-is-not-your-flight`.

## Limits

- The countdown row (who, in how many days) is only on the classic status card.
  The play loop hears the date in the System's own line.
- The System's own banners ("LIVE", "You WINS") still cross the screen for a
  second or two. The one that covered a choice moved to the top.
- Emulated phones only, no real device.

## Again on lead/next (978d5ecbee)

Merged with the evening fire and w11's fixes: 708 passed, 2 failed, both from one
thing. At 390x736 the Gauntlet's third gate drew one pixel past the screen,
because the fight screen allowed itself one pixel before moving a choice behind
"More choices". It now allows none; the pit and the Gauntlet at 736 then passed
48 of 48. The other 14 scenes at 736, and all 16 at 844, passed on the merge as it
was and were not run again after the one-line fix.

## Only the contest's own lines (lead's review, same day)

The riddle phase and the Gauntlet's ending read out things that had nothing to
do with the contest (a village meal, a stick fetched, a plant identified), and
keepsake cards, System banners and the System's gift chooser could cover an
ending. Now those wait and are read or opened after "Go on", with nothing lost.
A plant taught as the contest's prize (KNOWLEDGE DUMP) is read in the ending with
the win (changed on the lead's word after the run below). The keepsake a contest warmed
("the cameras kept finding it") is one of its prizes and stays.

The beast that leaves the Pit wins it and gives no carcass, trophy or kill;
a killed one still does (`test-contest-place.js`, routed, calmed and won).

- `contest-place-browser.js`: 710 passed, 0 failed, all 16 scenes at both heights.
- `test-contest-place.js`: 41 passed. Four new mutants killed.
- Ordinary fights: `fight-label-browser.js` now also plays 25 monsters (the first
  five of each wave) up to 12 turns each at both heights: 230 to 270 turns drawn a
  run, none past the screen, no choice cut. Three runs, 44 of 44 each. Earlier runs
  of the new section failed now and then: the bearer fell during a screenshot and
  woke at Haven, where fights are the grid's. The probe now starts each fight on
  the road.
- If the page is reloaded on the ending itself, the waiting lines are in the log only.
