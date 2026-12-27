# Day moot: the first rule failed

The first rule: whoever is home when a moot is called stays for it, and only
they are counted. It was measured as registered (`register.md`) and dropped.

- Base `a1e2f55152`, rule `53f5a1d055`. 32 pairs: 16 seeds (616201 to 616216)
  with each of `playloop` and `capable`, 90 days. Watching the runs changed
  nothing (same state and next random draw with the watcher off, seed 616298).
- 20 of 32 pairs were identical. 12 differed.
- In 11 of those 12 the first moot in both arms is the same one, called by the
  player from the same state. **The rule counted fewer people in all 11.** Seven of
  the 11 bound the village before; none did under the rule.
- **The reason first given here was wrong (corrected 2026-12-25).** It said the rule lost people walking
  home at dusk. The second set of pairs records late arrivals apart, and they
  are rare. The old order counts every accused person as there, even one who is
  out on a trip; the rule stopped doing that. In nine of the 11 no part of the
  day turned while the moot sat, so nobody could have walked in, and all of the
  drop is accused people who were out. The other two (called at ticks 373 and
  374, across nightfall) cannot be split from what was recorded.
- Over all the runs, moots the player called: 14 with 10 binding before, 24 with
  7 binding under the rule. More calls because a moot that could not bind left
  the case open and the players called again. Moots villagers called: 3 with 2
  binding, then 10 with 9 binding.

| 16 pairs each | playloop before -> after | capable before -> after |
|---|---|---|
| resident-days | 15,726 -> 16,213 | 14,174 -> 14,404 |
| convictions | 2 -> 0 | 2 -> 6 |
| exiled | 17 -> 15 | 17 -> 19 |
| killed | 13 -> 16 | 15 -> 12 |
| left other ways | 27 -> 28 | 19 -> 19 |
| Haven lost | 1 -> 1 | 1 -> 1 |
| won | 11 -> 10 | 1 -> 1 |

These run totals move for whatever follows a changed verdict; 16 pairs cannot
tell them from chance and nothing is claimed from them.

What was registered as expected (moots the player calls bind more often) was
wrong: people seldom walk out on a moot in these runs, because few are called
as a part of the day turns, and the absent accused had been making up the
number. The next rule is registered in `register-2.md`.
Every moot of every run is in `pairs-1.json.gz`.
