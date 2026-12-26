# A damaged save costs one save, not the run (w16, 2026-12-25)

Base 28b16cb0dd. The lead's order, after the audit of what the October revert
lost (`evidence/2026-12-25/oct-7-overwrite`).

## What a player met before

Measured on the base: a real run saved at day 12, its stored bytes spoiled, then
a fresh process.

| The saved bytes | The title listed | Continue | Kept |
|---|---|---|---|
| untouched | the run, day 12 | opens day 12 | - |
| corrupt | nothing | nothing to press | set aside, only a debug panel shows it |
| cut in half | nothing | nothing to press | set aside, only a debug panel shows it |
| empty | nothing | nothing to press | nothing |

The run was gone and no word was said. A notice existed, but it was asked for
before the list was read (reading the list is what finds the damage), and the
title drew no list at all when no run was left to list.

Rotated copies were built on 7 October (03cc375881) and dropped the same day by
cda7946083, whose message is "Version bump" and which was made from an old copy
of the code. No message or note gives a reason. Later comments call them
"retired"; nobody decided that.

The shipped version, 1a83c54f23, has the same gap: its `src/js/engine/state.js`
is the same file.

## What changed

One earlier copy per run: the last committed save, kept when the next one
replaces it. The rules are in `docs/TIME-SETTLEMENT.md`, "The save before this
one". The title says the last save was damaged, whether it was set aside, and
which day the player is back to; when nothing can be opened it says that.

## Size

Real runs with the telemetry a phone keeps, in characters. The copy is as large
as the save.

| Run | day 30 | day 60 | day 90 | day 120 |
|---|---|---|---|---|
| capable 726501 | 1.01M | 1.29M | 1.68M | |
| capable 726502 | 1.04M | 1.30M | 1.64M | 1.93M |
| capable 726503 | 0.96M | 1.28M | 1.63M | 1.88M |
| playloop 726501 | 0.92M | 1.26M | 1.53M | |
| playloop 726502 | 0.98M | 1.31M | 1.65M | |

So the save and its copy take about 2M characters on day 30, 3.3M on day 90 and
3.8M on day 120. The village is about 65% of a save. Chrome allows a site about
5.2M characters, so on Android the copy fits until the save passes 2.6M, by
these runs' growth near day 190. Safari is believed to allow about half as much,
which would leave room for the copy only until about day 60. That was not
measured: no WebKit browser is installed here. When there is no room the save is
written and the copy is given up, so an iPhone's late run may still have none.

## A save that fails

Before, with the store full, the game said nothing for 31 seconds, showed one
message for 2.4 seconds, and after a reload offered day 12 without a word. Now
the line above the game appears after the first press and stays.

One save of a day-120 run (1.93M characters), four in a row, in milliseconds:

| Browser slowed | reading the stored save four times | reading it once |
|---|---|---|
| not at all | 127 to 170 | 93 to 100 |
| 4 times | 604 to 806 | 169 to 431 |
| 6 times | 832 to 1347 | 360 to 697 |

The machine was busy, so these are rough. The save after a press waits twenty
times what the last one cost.

## A fight closed and continued

The enemy's turns were already sound: closed at every timer step of the enemy
phase in 13 kinds of fight, no turn was lost or taken twice and no blow
differed. The fight itself was not. The save named which of its fields to keep,
and the rest came back fresh. On the code before: a titan you ran from after
Continue was gone from the world, Ember Heart saved you twice in one fight, a
duel to the yield lost its terms, and asking whether you stand in the
Moderator's ground threw an error.

Everything the fight holds is kept now, except a short list. Size, on the
day-120 run with a prepared titan fight of 40 people after 16 rounds: 1,966,277
characters before, 1,967,962 after.

A fight saved by the older game opens and goes on. Rally, the war cry, the Iron
Warden's step in, Scar Tissue, Ember Heart and the keepsake actions are taken
as used in it. A titan in it still leaves the world if you run, and a duel in it
has no terms: that was never written down.

`test-continue-enemy-turn.js`; the `left-on-enemy-turn-*` scenes close a real
page on an enemy's turn, by its own leaving save, and press Continue by touch.

## Proof

- `scripts/godpath/test-earlier-save.js` (quick): corrupt, cut and empty saves; a
  spoiled copy too; a full store; an ended run; a new run; a new run and a full store beside a damaged one,
  whose copy is all that is left of it. A fresh process each
  time.
- `save-damaged` and `save-lost` in `scripts/screen-truth/earlier-save.js`: the
  title and Continue by touch at 390x844 and 390x736.
- Twenty-three mutants, `earlier-save-*`.
- `scripts/godpath/test-unsaved-note.js` (quick), ten mutants `unsaved-*`, and the
  scenes `unsaved-*` and `saved-between-turns` in `scripts/screen-truth/unsaved.js`.
- `screen-truth-check.js --unsaved --height 736`: every scene with the line
  standing on top.

Not checked: a real phone, and a run past day 124.

## The copy in the larger store

The copy now goes to IndexedDB, after the save is written; the save has not
moved. The rules are in `docs/TIME-SETTLEMENT.md`, "The save before this one".

- `test-far-copy.js`, a fresh process for each reload: the store works, is
  missing, refuses, is full, or never answers; the app is closed before the copy
  finishes, the first time and later; the run ends before, during and after; a
  new run begins beside a damaged one.
- In Chromium (`far-copy`, `far-copy-refused`): the page was reloaded in the same
  moment as two saves, at ten different days. Each time the save and a whole copy
  were there. After the run's end the store held nothing.

Not checked: an iPhone. Whether Safari keeps this store as long as the save, and
how much it allows, needs a real one.
