# The Finale's crew, faced again after a night at home

The crew fight on two trees: **before** (de50ba5b14) and **after** (1bb5847642, where
the fight ends when they fall or you leave, and a dead Break stays dead). Four real
parties kept from runs (716201, 716205, 716209, 716210), eight seeds each
(716301-716308), up to eight attempts. Between attempts the bearer goes home, is fed
and sleeps one night, by the game's own clock and dawn; the march camps, eats and
loses people as it does in a run. The bearer is the fight-choice bot of fe91fd2434 in
both arms. `night.js` plays it, `read.py` reads it.

## Set one: the bot as it is

Twelve of its 32 pairs had been looked at when the terms below were written, and an
earlier draft of the driver (sixteen pairs) had been stopped and thrown away because
its later nights did not pass. The result is beside set two's, further down.

## Set two: terms, written before any of it was played

Chosen **because of** those twelve pairs: with the fixes in, 28 of the 30 foes who
left did so because the bearer pressed Walk In, a talk check that sends the crew away
to be faced again. That measures the talk, not the fixes.

1. The same as set one in everything (parties, seeds, trees, bot, nights), except that
   the bearer is never offered Walk In, in either arm. A helper may still try their
   own.
2. Both sets are reported, one beside the other. Neither replaces the other.
3. Read first: attempts, helper-rounds and rounds (how much fighting there was). Then
   helpers fallen, per attempt and per 100 rounds, beside crews finished; then how many
   attempts a finish took; who left, and why; bearer deaths; the longest fight.
4. Intervals resample the four parties, then their seeds. Four parties is few, so
   they will be wide, and a difference that only one party shows is said to be that.
5. More helpers falling is reported, not a bar: this fight is meant to be hard (the
   lead, 2026-12-25). A fight that cannot end is a bar.

## Result: both sets

32 pairs each. Before, then after; the interval is per run, 95%, over parties then seeds.

| | Walk In as it is | | Walk In not offered | |
|---|---|---|---|---|
| Attempts | 118 to 90 | | 123 to 87 | |
| Helpers brought, all attempts | 2,807 to 2,487 | | 2,711 to 2,150 | |
| Rounds | 2,932 to 2,401 | | 2,962 to 2,259 | |
| **Helpers fallen** | 502 to 342 | -5.0 [-12.9, 0.5] | 521 to 324 | -6.2 [-14.7, -0.1] |
| fallen an attempt | 4.25 to 3.80 | | 4.24 to 3.72 | |
| fallen per 100 rounds | 17.1 to 14.2 | | 17.6 to 14.3 | |
| **Crew finished**, of 32 | 16 to 16 | | 16 to 19 | +0.09 [-0.16, 0.47] |
| finished, by party | 6, 8, 1, 1 to 4, 8, 0, 4 | | 6, 8, 1, 1 to 5, 8, 0, 6 | |
| Bearer killed | 0 to 2 | | 0 to 2 | |
| March too small to go on | 9 to 10 | | 8 to 8 | |
| Fights not over at the bot's limit | 0 to 2 | | 0 to 1 | |

- **There is less fighting, so fewer fall.** With the fixes nobody has to break the same
  Break again. Fewer also fall for each attempt and for each round.
- **The crew is not finished clearly more often.** One party gains (716210), one loses
  (716209, 1 to 0). Set one's first attempt is longer, +10 rounds a run [1.8, 21.6].
- **It can still be hard to end.** The three fights that were not over (all 716209, up to
  210 rounds) are the bot stepping back from the Spoiler and never closing. The way out
  was offered on each of its turns. Before, a rule that called the crew gone ended such
  fights (30 foes "walked clear" and 7 by the 120-round rule; now none).
- **A night's wait costs people.** They walk home hungry from the camp, so a third try
  is made with fewer.
- **What it can't say:** four parties, one bot, two of the four doing nearly all the
  finishing. A helper's own talk is still in both sets (2 foes before, 4 after).

## Walk In

Counted apart, on the after tree and set one's fights: how often it was pressed, how
often it ended the fight, and what the round after a failed one cost the bearer in
health, against the rounds in which it was not pressed.

**Result, 90 attempts on the after tree.** Pressed 68 times, once an attempt at most. It
ended the fight 60 times (88%). The other 8 times the bearer walked out in the same
round, so what a failed one costs is **not measured**: there was never a round after one.

- The odds are 35 + 2 for each point of resolve, 90 at most. These four bearers have
  26, 34, 49 and 35 points: 87, 90, 90 and 90 in a hundred. The button says only "Ability.": neither the odds nor what follows is shown.
- It is refused while the Break stands and offered once it is dead. The Break now stays
  dead, so it is there from the first turn of every later attempt: 34 of the 90 lasted
  one round, mostly walk in, press, walk home.
- Whoever is talked away is faced again as they were. The Network Note at 599 was
  sent off seven nights running and never fell.
- So it ends the fight and not the crew: nothing is won, and a night's food is spent.
  In set two, without it, three more of 32 finished; that is inside the noise.

`talk.js` asks which bodies of waves 4 and 5 it is offered on: every ordinary one, and
none of the titans or their pieces while the piece itself stands. Stare Down, which
sends one body away, is offered on the lesser bodies beside the Break and the heart.
