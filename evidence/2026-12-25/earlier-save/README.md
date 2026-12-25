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

## Proof

- `scripts/godpath/test-earlier-save.js` (quick): corrupt, cut and empty saves; a
  spoiled copy too; a full store; an ended run; a new run; a new run and a full store beside a damaged one,
  whose copy is all that is left of it. A fresh process each
  time.
- `save-damaged` and `save-lost` in `scripts/screen-truth/earlier-save.js`: the
  title and Continue by touch at 390x844 and 390x736.
- Twenty-three mutants, `earlier-save-*`.

Not checked: a real phone, and a run past day 124.
