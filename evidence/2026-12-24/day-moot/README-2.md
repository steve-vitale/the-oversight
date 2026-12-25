# Day moot: the second rule failed too

The second rule: whoever is home stays, whoever gets home before the count sits
down, and nobody is counted who is not there, the accused included. Registered
in `register-2.md`, measured 2026-12-25, and dropped.

- Base `f6a0b46cdd`, rule `368002a7f8`. Stopped by the lead at 16 of the 32
  pairs (seeds 716301 to 716308, both players), at a whole pair, because the
  answer was already in. A first start was thrown away: one frozen copy was
  still being unpacked. Watching changed nothing (seed 716398).
- **It fails by the term registered: the first moot, from the same state, is
  often counted lower.** By one to three people, and every one of those moots
  sat with nobody coming in or leaving. The whole drop is accused people who were out:
  `mootQuorum` had always counted the accused as there, and the rule stopped it.

| moots | base | rule |
|---|---|---|
| you called | 35, 24 binding | 35, 13 binding |
| villagers called | 4, 4 binding | 13, 13 binding |
| counted though not home at the call | 8 people, 2 moots | 8 people, 2 moots |
| home at the call, gone by the count | 5 people, 1 moot | none |
| work given up (asks, trips ready to go) | done as well | 6 asks, 2 trips, over 2 moots |

- Called at first light 6 -> 6 (6 -> 6 binding), midday 3 -> 1 (2 -> 0), dusk
  4 -> 8 (2 -> 1), night 22 -> 20 (14 -> 6).
- **Why villagers called more.** A moot too small to bind leaves the case open.
  Three days on `mootAdvisoryTick` opens it again and `npcMootTick` has the
  victim call it, in the daily turn, when most are home. Seven of the nine
  extra came exactly three days after a moot the player called that did not
  bind. Nothing about villagers calling was changed.
- Resident-days 16,384 -> 17,719, convictions 9 -> 6, exiled 21 -> 18, killed
  8 -> 12, Haven lost 1 -> 0, won 3 -> 4. Sixteen pairs cannot tell these from
  chance.
- What held: nobody walked out on a moot, and people who came home while one sat
  were counted. Both are kept in the third rule, `register-3.md`.

Every moot of every whole pair is in `pairs-2.json.gz`.
