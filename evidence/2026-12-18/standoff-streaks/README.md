# Standoff streaks: the play loop's bearer pinned away beside a monster

w13 found that in about 1-3 runs per panel, the playloop bearer stays away for
4-6 days in a monster standoff. The bearer starves or dies of thirst with an
empty pack and 70-120k kcal in the pantry at home. These notes cover the
cause, the bot fixes and what the game still leaves open.

## What the presses were

A preload hook (D:/owtmp/w6/so/hook.js) wraps the standoff and walk presses,
plus the probe D:/owtmp/w6/so/so.js. It re-ran w13's seed 35007 on w13's own
tree (31dc9a301) and my seeds 34001-34016. Every streak was a titan-class
monster cutting the bearer off at a place's edge: the Herald, a Network limb
or the finale crew. A titan's fight is refused without a muster
(titans.js no_solo_titans).

- **Bot: it pressed a move the screen did not draw.** When the edge read
  "Close enough to cut you off", the bot pressed Back off even when the screen
  did not draw it. Seed 34004, days 132-138: a Herald was 3 paces off and only
  Into cover and Close in were drawn. Back off did nothing. The walk home then
  asked to leave, was "cut off", and the fight was refused. This repeated four
  times a day until the bearer died of dehydration. Seed 34002 had a Network
  limb with only Into cover drawn; the bearer starved.
- **Bot: the pack was straining.** Seed 35007 on w13's tree, days 89-94: the
  bearer carried 27.25 of 28 kg, about 16 kg of it sticks, branches and bark
  strips. The bot never stashed them. That dropped their speed to 1, so a
  speed-3 Herald reached the edge at 3 paces (standoff.js reachOf). With a
  light pack, the same edge reads "Slip out at the edge".
- **Game: a titan that cuts you off is a dead end** (for w7; repro below).
  Turning to go is "cut off" and starts no fight, and striking is refused.
  When the titan is coming at you, Back off is drawn but the titan follows.
  Sometimes no move is drawn at all, for example a Herald watching at 2
  paces. Nothing ends the standoff except the titan's own drift.

## Changes (scripts/policies/playloop.js)

- 49601c1ed, `slipOut`: cut off at the edge, stopped on the walk out, or with
  no edge open, the bot presses only a drawn move. The order is into cover,
  lie low, back off. It reads the way out again after each move, at most 3
  tries. If nothing is drawn and the pack chip reads past 3/4, `shedLoad`
  drops the pack's materials, heaviest first. It uses the pack sheet's Drop
  and never drops food, gear or bonded things. A caught leave that starts no
  fight is counted as `plCaughtNoFight`.
- 191125a2c, `stashHome`: at home with the pack chip past half, the pack's
  materials go into the hall's stash with the pack sheet's Stash, heaviest
  first, until the chip reads under half.
- Tests are in scripts/test-playloop-sense.js (3b, 3c). Six mutants were
  added, all killed: slip-undrawn-back, slip-unread, shed-unread,
  shed-anything, stash-light-pack, stash-anything.

## Before and after

Seeds 34001-34016 are not goal seeds. Runs are 150 days with
SIM_LANDING=fixed, one harness per process.

| | before (8c5af4d22) | after (191125a2c) |
|---|---|---|
| runs with a 3+ day standoff streak | 4 | 2 |
| streak days | 24 | 24 |
| bearer deaths in streaks | 4 | 1 |
| bearer deaths, all | 17 | 16 |
| villages lost | 8 | 8 |

- Before, the streaks were: 34002 Network limb (into cover drawn), and 34004,
  34008 and 34011 Herald.
- After, both remaining streaks are the game's dead end: 34008 has a Herald
  coming at you, with Back off followed. 34011 has an 18-day pin, first a
  Herald watching at 2 paces with no move drawn, then the finale crew with
  only Close in drawn.
- Counters after the fix:
  - `plSlip` 451 (cover 236, back 215);
  - `plShed` 8 (12 rows dropped);
  - `plSlipNone` 126;
  - `plCaughtNoFight` 99.
- I did not run the stash commit's own ablation.

## Repro for w7

D:/owtmp/w6/so/repro/titan-pin.js, run as `ROOT=<tree> node titan-pin.js`. It
uses seed 35007 and place (4,5), with the Herald at anchor (3,1) and the
bearer at the west edge (0,2).

- **A. The Herald coming at you, muster not ready.** Back off walks 3 steps
  and the Herald follows to 1-2 paces. Turning to go gives "the sky is already
  there, cutting you off", with no fight. Striking gives the muster refusal
  line, with no fight.
- **B. The Herald watching at 3 paces, pack 19.2/20 kg (speed 1).** The way
  out reads caught and only Close in is drawn. After the Drop of the
  materials (14.7 kg, speed 3), it reads "Slip out at the edge" and the leave
  goes through.
