# Trading places in a fight: tried twice, rejected

**Verdict (agent decision, the lead's, 2026-12-24): trading places does not
merge.** On fresh seeds neither registered measure moved, the first panel's
gains did not repeat, and it clearly adds fights in which nobody acts. The code
is kept on agent/w14-trade-2 (74223fb074) and is not to be rebuilt from
scratch: read this first.

## First panel, 82401-82432 (done)

32 seeds, the capable bot on the road, 180 days, varied landing, two arms: the
walk-in shape without trading, and the same with trading (fede5719ea).

| | without | with |
|---|---|---|
| rounds the bearer was shut in | 907 of 3,711 (24%) | 1,101 of 3,503 (31%) |
| trades a fight, by the bearer | 0 | 0.4 |
| trades a fight, by villagers | 0 | 49 |
| blades lost a run, difference | | -8.2 [-13.3, -3.3] |
| bearer deaths a run, difference | | -0.78 [-1.28, -0.28] |
| fights that stalled to the 120-round guard | 2 | 7 (3 seeds) |
| rounds ending with two of ours on one square | 17 | 69 |

No other measure moved clearly. Trading did not do what it was built for: the
bearer was shut in more, not less. It was not merged.

## What was wrong

- The stall is older than trading. Hurt and idle friends kept to the bearer's
  shoulder, filled a corner round them, and everybody waited until the guard
  broke the fight up. Fixed on its own: agent/w14-make-way.
- Two on a square, without trading: an order to carry dragged the hurt person
  onto the carrier's own square. Fixed on its own: agent/w14-one-square-2.
- Two on a square, with trading: after a trade part way through a walk, the
  walker stepped back onto the square they had just given.
- 49 trades a fight: people going to stand by a friend moved others out of
  their places to do it, and two idle ones traded the same two squares back
  and forth.

Now villagers trade only over ground toward or away from an enemy, the two who
last traded with each other do not trade back, and the square given is taken.

## Second panel, 82433-82464 (registered before any run)

The seeds have not been used before. Three arms, all on lead/next 492ed13d6d:

- `base`: the walk-in shape, f9684ffa21.
- `plain`: base with make-way and the square fix, 4785f9e8d2.
- `trade`: plain with trading, 256e968831.

Main measures, trade against plain: blades lost a run, and bearer deaths a run.
Both are judged on the 95% interval of the paired difference. Nothing else
decides whether trading merges, except harm: Havens lost, or resident-days.

Main measure for the stall, plain against base: rounds in runs of three or
more in which nobody acts (no hit point changes on either side, and none of
ours strikes, throws, helps or uses an ability), over every fight in the
panel, not only titans.

Also reported: rounds ending with two bodies on a square, rounds the bearer is
shut in, trades a fight, wins.

### Result, 96 of 96 runs

Totals over 32 seeds. Differences are paired by seed, a run, with a 95% interval.

| | base | plain | trade | plain minus base | trade minus plain |
|---|---|---|---|---|---|
| **blades lost** (main) | 532 | 579 | 567 | 1.47 [-3.44, 6.88] | -0.38 [-4.69, 4.09] |
| **bearer deaths** (main) | 44 | 41 | 36 | -0.09 [-0.59, 0.38] | -0.16 [-0.66, 0.34] |
| **rounds in runs of 3+ where nobody acts** (main, stall) | 534 | 421 | 1,153 | -3.53 [-18.00, 13.72] | 22.88 [3.03, 47.34] |
| such runs | 39 | 60 | 120 | 0.66 [-1.28, 3.53] | 1.88 [-2.09, 6.25] |
| fights of 119 rounds or more | 2 | 2 | 9 | 0 [-0.09, 0.09] | 0.22 [0.06, 0.41] |
| all fights | 1,264 | 1,300 | 1,239 | 1.12 [-1.69, 4.06] | -1.91 [-5.81, 2.22] |
| rounds in all fights | 6,570 | 7,069 | 8,133 | 15.6 [-17.8, 48.9] | 33.3 [-17.0, 84.0] |
| titan fights | 185 | 229 | 227 | 1.38 [0.44, 2.38] | -0.06 [-1.53, 1.31] |
| rounds in titan fights | 2,781 | 3,678 | 4,519 | 28.0 [4.3, 54.5] | 26.3 [-14.9, 67.4] |
| rounds the bearer is shut in (titan fights) | 735 | 443 | 474 | -9.12 [-16.03, -3.59] | 0.97 [-3.94, 6.25] |
| rounds two of ours share a square | 56 | 9 | 7 | -1.47 [-3.34, -0.28] | -0.06 [-0.41, 0.19] |
| trades by the bearer | 0 | 0 | 185 | | 5.78 [3.94, 7.59] |
| trades by villagers | 0 | 0 | 3,328 | | 104 [71, 141] |
| villager deaths | 35 | 45 | 41 | 0.31 [-0.38, 1.28] | -0.12 [-1.12, 0.78] |
| titans slain | 70 | 76 | 75 | 0.19 [-0.22, 0.56] | -0.03 [-0.38, 0.31] |
| Table wins | 25 | 23 | 23 | -0.06 [-0.25, 0.12] | 0 [-0.16, 0.16] |
| lost Havens | 2 | 2 | 3 | 0 [-0.09, 0.09] | 0.03 [-0.09, 0.16] |

Per fight (ratio of totals, seeds resampled):

| | base | plain | trade | plain minus base | trade minus plain |
|---|---|---|---|---|---|
| rounds a titan fight | 15.0 | 16.1 | 19.9 | 1.03 [-1.37, 3.80] | 3.85 [0.03, 8.40] |
| rounds a fight, all fights | 5.2 | 5.4 | 6.6 | 0.24 [-0.49, 0.99] | 1.13 [0.08, 2.26] |
| shut-in rounds a titan fight | 4.0 | 1.9 | 2.1 | -2.04 [-3.23, -1.15] | 0.15 [-0.53, 0.83] |
| stalled rounds a fight | 0.42 | 0.32 | 0.93 | -0.10 [-0.48, 0.33] | 0.61 [0.10, 1.26] |

- Trading: rejected, for the reasons at the top.
- Making way (`plain`) lets the bearer out: shut in half as often. It does not
  cure the stall; that change is well inside chance.
- `plain` has more rounds in titan fights mostly because it fights more of
  them, nearly all Network masts and limbs, which are long. Rounds a fight did
  not clearly change.
- Not measured: resident-days, though it was named above as a harm check. This
  runner does not record it, and that was missed before the start. Trading
  fails without it. Making way is measured again, with it, as a third arm of
  the orders panel (714201-714264).

`second-panel.jsonl.gz` has one row a fight: arm, seed, day, who was fought,
rounds, idle and stalled rounds, and for titan fights the shut-in rounds.

## Correction, 2026-12-24: the road bot shut its friends in

Every run here with the road bot set `noFlee` on its own titan fights. The bot
meant its bearer only; the engine reads it as a sealed fight for everyone. A
friend whose fight had turned hopeless, or who had just taken a blow they could
not take twice, could not leave. Frightened people and cautious ones who were
hurt still could, and some did. Fixed on agent/w14-bot-people.

It was so in every arm, so no arm was favoured by it directly. In doubt, as
levels and as differences between arms: blades lost, friends' deaths,
rounds the bearer is shut in, stalled rounds and the length of titan fights. What a game with the way out open would show is not measured.

A second bot fault is in these runs too: when a policy left its turn unfinished,
the harness never struck a hostile PERSON, so a bearer left alone with one
passed every round. In the second panel that is 1 of the 2 fights of 119 rounds
or more in `base`, 1 of 2 in `plain` and 2 of 9 in `trade`.

What this does to the verdict on trading: the stalls count for less than was
said. Of trade's nine long fights, two are the bot's blindness to people, six
are titan fights in which hurt friends could not leave, and one (a warranty
caller) is neither. The bot faults were in `plain` as well, so they do not by
themselves explain why `trade` had more, but the size of that gap is not to be
trusted. The rejection rests on the rest: the first panel's gains did not repeat
and neither registered measure moved. Those two measures were taken under the
same seal, so this is "no case for it was shown", not "shown to be useless".
