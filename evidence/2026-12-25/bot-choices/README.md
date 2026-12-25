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
