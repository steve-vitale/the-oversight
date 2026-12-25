# Day moot: the third rule holds

The third rule: whoever is home stays, whoever gets home before the count sits
down, and the accused counts in or out, as before, and the choice says so by
name. Registered in `register-3.md` before the first run, measured 2026-12-25.

- Base `ae55464812`, rule `406d7a2298`, both copies checked against git file by
  file. 32 pairs: seeds 726301 to 726316, `playloop` and `capable`, 90 days.
  Watching changed nothing (seed 726398). No run reported an error.
- **Term 1 holds.** Nobody home at the call was gone by the count, in 45 moots.
- **Term 2 holds.** 18 pairs had a first moot. All 18 were read from the same
  state, 13 of them on a second run without the player's wait, as registered.
  None was counted lower; all 18 counted the same.
- The exception (an accused gone for good) was never used.

**What this shows: no clear harm. It does not show that the rule helps.** The cure
is proved by the test, not by these runs, and waiting did not bring the accused
to the fire. It goes in as a fairness and truth fix. Nobody walked out on a moot in
the base either, on these seeds, and nobody came in while one sat. The part of
the day turned on 2 of 45 moots, both with the rule. The runs show that it does no harm to the
count. That it cures the walk-out is shown by `scripts/godpath/test-day-moot.js`,
where yesterday's order loses the people and the rule keeps them, and by the
one moot that lost five people in `README-2.md`.

Harm guards, rule less base, paired over 16 seeds, 95% interval of the mean. The
shared window is the days both arms lived; six pairs that ended on different days
were run again with a count per day, and each came out the same as its first run.

| guard | `playloop` | `capable` |
|---|---|---|
| shared-window resident-days | 16,143 -> 16,053, mean -5.6 (-93.3 to +82.0) | 15,574 -> 15,354, mean -13.8 (-58.8 to +31.3) |
| Havens lost | 4 -> 4, no pair differs | 1 -> 2, mean +0.06 (-0.07 to +0.20) |

Neither is wholly on the bad side for either player. The intervals are wide: a
loss of up to 9% of resident-days (`playloop`) or 6% (`capable`) is not ruled out.

| 32 pairs | base | rule, player waits | rule, no wait in the 13 |
|---|---|---|---|
| moots, binding | 40, 30 | 45, 40 | 39, 32 |
| you called, binding | 33, 23 | 39, 34 | |
| villagers called, binding | 7, 7 | 6, 6 | |
| accused judged without being there | 43 of 98 | 47 of 110 | 42 of 97 |
| calls put off, by a day each | 0 | 27 | 2 |
| exiled | 32 | 33 | 30 |
| killed | 20 | 25 | 18 |
| resident-days | 32,220 | 31,951 | 32,356 |
| Haven lost, won | 5, 8 | 6, 8 | 5, 7 |

- **More moots bind because the player waits, not because of the count.** 26 of
  the 27 calls were put off because an accused was out, 1 because too few were in.
- **Waiting did not get the accused there.** I expected fewer to be judged
  without being there; it is 44%, 43% and 43%. After two days they were
  often out again, and the player called it anyway.
- Work given up: 1 ask and 5 trips ready to go, over the 2 moots that ran past
  the turn of the part.
- Deaths went 20 -> 25 with the wait and 20 -> 18 without it. Thirty-two pairs
  cannot tell either from chance, and no single cause runs through them.
- With no wait, 25 of the 32 pairs end on the same next random number. Two of the
  other seven had a later call put off. In two of the remaining five, followed
  step by step, the first thing to differ is where people stand: they sit at the
  fire and no longer walk about Haven while the moot sits. The other three were
  not followed.

Every run and every moot is in `pairs-3.json.gz`.
