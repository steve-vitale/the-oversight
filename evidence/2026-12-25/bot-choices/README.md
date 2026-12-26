# Test players that choose what a gift becomes (w6, 2026-12-25)

The terms below were committed before any run. Results are added under them,
never over them.

## The 16, registered

- **The same game in both arms; only the test player differs.** `sb0` =
  f6a0b46cdd with the old player, which never makes the choice. `dc1` =
  c1860a0fec with the player that does.
- **Seeds 86401-86416**, capable and playloop, 120 days, varied landing: 64
  runs, three at a time. None of these seeds has been run.
- **Read after all 64 are in.**
- **Read out:** choices offered and taken by day 90 and by day 120, by whom and
  for which gift; how often the choice was a preference and how often the seed
  split an even one; what else changed.
- **Judged on whether the player does what a person reading the two cards could
  do, not on wins.** Nothing merges or fails on wins here.
- A split choice says nothing about which card people would like. It is counted
  so that nobody reads it that way.

---

## The 16, read 2026-12-25

64 runs, none failed. The counter had no errors, and every choice the player
made was accepted by the game. Per-choice rows are in `summary.json.gz`.

Only the bearer's choices are counted here. Villagers choose by their own rule,
which is the same in both arms.

| | capable, old | capable, new | playloop, old | playloop, new |
|---|---|---|---|---|
| Choices offered by day 90 | 35 | 34 | 44 | 35 |
| Taken by day 90 | 0 | 34 | 0 | 34 |
| Offered by day 120 | 38 | 40 | 46 | 42 |
| Taken by day 120 | 0 | 40 | 0 | 41 |
| Runs that reached one by day 120 | 14 of 16 | 14 of 16 | 14 of 16 | 14 of 16 |
| A waiting choice replaced by the next one | 21 | 0 | 32 | 1 |

(Runs can pass day 120 by a little; one more choice was taken there by each new
player.)

**The gifts.** Green Thumb opens the most choices: 9 of capable's 41 and 13 of
playloop's 42. No other gift opens more than 4 in either.

**Preference or split.**
- capable: 26 by preference, 15 split by the seed
- playloop: 25 by preference, 17 split by the seed
- A split says nothing about which card people would like.
- 30 of the 32 splits are one pair, Beautiful Chaos and Method Madness, whose
  cards both read to the player as fighting and nothing else. The other two are
  Kingmaker and Confessor.

**A fault in the player.** Both kinds of player always prefer the same card.
- Titan beat Ascendant every time it was offered, for both.
- Hearth beat Sovereign every time it was offered, for both.
- The cause is the player, not the cards. It adds up a point for each thing a
  card speaks to. Titan speaks to fighting and staying whole, Ascendant only to
  fighting, so Titan can never lose. The same goes for Hearth and Sovereign.
- So the player does choose, but it doesn't yet choose as that kind of person
  would. The second arm shows runs with chosen cards. It doesn't show what
  different people choose.

**What else changed.** Reported, not judged:
- Shared-day resident-days: capable +4.1% [+0.1, +10.7], playloop -2.5%
  [-7.1, +3.2].
- Lost Havens: capable 1 to 0, playloop 1 to 2.
- Wins: capable 4 to 5, playloop 14 to 12.
- The two capable runs and the one playloop run that never took a choice are
  identical to the old player's, so the new player changes nothing until it
  chooses.

**Not checked:** the competent, fight-averse and first-run players. They have
the same code and were not run.

---

# Second try: the average, not the sum

Written 2026-12-25, before the scoring was changed and before any run.

**What changes.** A card's score is the average over the things it speaks to,
not the sum. Saying more things no longer wins by itself. Nothing else about
the player changes: same words read, same kinds, same weight for the days it
has lived, same seed split when two cards come out even.

**What each kind of person should prefer**, from the words alone (the same
table is in `expected.json`). One person wrote it, me (w6), and I had already
read the first 16 and the word lists, so it is my reading and not a blind one.
A first-run player leans nowhere, so nothing is expected of it.

- the play-loop player wants food first, then to stay whole
- the careful one (capable) wants to stay whole, then food
- the fighting one (competent) wants fights, then people
- the one who never strikes first wants to stay whole, then people

| Pair | play-loop | capable | competent | never strikes first |
|---|---|---|---|---|
| Combat Surgeon / Plague Warden | Combat Surgeon | Plague Warden | Combat Surgeon | Plague Warden |
| Bloodline / Herd Dream | Herd Dream | Herd Dream | Bloodline | Herd Dream |
| Red Mist / Iron Warden | either | either | Red Mist | Iron Warden |
| Smoke Prophet / Waste Not | either | Smoke Prophet | Waste Not | Smoke Prophet |
| Kingmaker / Confessor | either | Confessor | Kingmaker | Confessor |
| Path Lord / Far Seer | Path Lord | Far Seer | Path Lord | Far Seer |
| Mind Reader / Cold Case | either | Mind Reader | Mind Reader | Mind Reader |
| Old Blood / Second Sight | either | Second Sight | Old Blood | Second Sight |
| Green Sovereign / Hearth King | Green Sovereign | Hearth King | Hearth King | Hearth King |
| Beautiful Chaos / Method in Madness | Beautiful Chaos | Beautiful Chaos | Method in Madness | Beautiful Chaos |
| Apex Predator / Untouchable | Untouchable | Untouchable | Apex Predator | Untouchable |
| Beloved Monster / Puppet Master | either | Puppet Master | Beloved Monster | Beloved Monster |
| Ascendant Horror / Titan | Titan | Titan | Ascendant Horror | Titan |

**Two readings.**

1. All 13 pairs put to all four kinds before a day is lived: 52 answers. I
   expect a preference in 45 and say "either" in 7. Counted: how many of
   the 45 the player agrees with, how many it gets the other way, and how many it
   leaves even. The "either" ones are listed apart and not scored.
2. A new 16 in play: seeds 86501-86516, capable and playloop, 120 days, varied
   landing, 64 runs. `sb0` = f6a0b46cdd (never chooses), `dc2` = this branch
   with the average. None of these seeds has been run. Counted: the same
   agreement over every choice taken, by kind. Here the days lived count too, so
   a player can rightly leave the table's answer; those are listed with what its
   days had been.

**Judged on that only.** I set no pass mark, because the lead reads it before
anything merges. The scoring isn't adjusted after the results, whatever they
are. Days, lost Havens and wins are reported and decide nothing.

**Reported apart:** even choices, which the seed splits and which say nothing
about what people like; and pairs where all four kinds take the same card. If
no kind of person would split on a pair, that is a finding about the two cards.
From the words I expect that of none, but Mind Reader / Cold Case comes closest:
no kind of person here wants Cold Case.

**The lead's rule for merging, added 2026-12-25 before the first run** (after
the 52 answers above had been read, before any seed was played). It merges if
the 16 shows all three:

- every choice offered is answered;
- both cards of the pairs it can't tell apart are taken somewhere;
- no choice is replaced before it was read.

The merge message must say two things it can't do: its picks are no evidence of
which card people would like, and it can't tell apart Smoke Prophet / Waste
Not, Kingmaker / Confessor, Path Lord / Far Seer, or Beautiful Chaos / Method in
Madness.

**The 52 answers, read before the 16.** 21 of 45 as expected, 4 the other way,
20 even. On eight pairs at least two kinds take different cards; on five no two
kinds do: the four above, where both cards read to it under one heading, and Mind
Reader / Cold Case. That last one looks like the cards: I didn't expect any kind
of person to want Cold Case. My own reading, not a measurement.

---

## The second 16, read once after the last run

64 of 64 runs finished. Seeds 86501-86516, capable and playloop, 120 days.

**Against the lead's three conditions**

1. Every choice offered is answered: **yes**. 63 of 63, 32 by capable and 31 by playloop.
2. Both cards of the pairs it can't tell apart are taken somewhere: **shown for one of the
   four**. Beautiful Chaos was taken 11 times and Method in Madness 9. Smoke Prophet / Waste
   Not, Kingmaker / Confessor and Path Lord / Far Seer were never offered in any run.
3. No choice is replaced before it was read: **yes**, none. The old player, which never
   answers, had 25 replaced.

The second one can't be met by this 16. When two cards come out even the player takes one on
an odd seed and the other on an even one, so it would split the other three pairs too, but
no run shows it.

**Agreement with what I wrote down.** 43 choices came from a preference and 20 were even.

| | as expected | the other way | I had said "either" | even |
|---|---|---|---|---|
| capable | 18 | 1 | 0 | 13 |
| playloop | 21 | 0 | 3 | 7 |

The one the other way is Old Blood over Second Sight. All 20 even ones are Beautiful Chaos /
Method in Madness. Only five of the 13 pairs were offered at all, and two of them, Green
Sovereign / Hearth King and Ascendant Horror / Titan, make up 37 of the 63.

**Does the kind of player matter?** On Green Sovereign / Hearth King, yes: playloop took the
Sovereign every time and capable the King every time. On Ascendant Horror / Titan both took
Titan every time, as I had expected of both.

**What else changed.** Reported, not judged.

| | capable | playloop |
|---|---|---|
| shared-day resident-days | +2.0% [-0.6, 4.9] | +6.8% [-5.7, 22.3] |
| lost Havens | 0 to 0 | 1 to 1 |
| wins | 2 to 5 | 14 to 15 |

The two runs of each player that never took a choice are the same as the old player's.
Per run: `summary-2.json.gz`.
