# Three gifts now do what their cards say: terms of the 16 (w6, 2026-12-27)

Written and committed before any run. **The fault:** three cards promised
something the game never did. **The change** (agent decisions, in
docs/OPEN-QUESTIONS.md):

- **Diplomatic Incident:** once in seven days its holder ends a real quarrel by
  saying who is right. One trusts them more, the other as much less.
- **Third Eye:** it weeps when its bearer lies in a fight, so the lie does nothing.
- **Wanderlust:** resting in one place for more than two parts of the day's light
  costs five rest of 100, once a day; ground never stood on gives five, once a day.

- **Arms, same seeds and same bots:** `ma1` = 408cebc531 (agent/w6-missing-actions)
  and `ma0` = 60622525da (lead/next) with `ma1`'s playloop.js, which takes a side
  when the row is there. The old game never shows that row. **Seeds 92801-92816,**
  capable and playloop, 130 played days, varied landing: 64 runs. The lead named
  the seeds; none has been run.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **What this 16 cannot show.** No bot ever tells the lie, so Third Eye's change is
  never used here: its own tests are all it has. Capable never settles a quarrel
  for the bearer, so the bearer's side of Diplomatic Incident comes from playloop
  alone.
- **Seen once before these terms,** on one practice run used to prove the counter
  changes nothing (playloop, seed 86993, new game only, not in the panel; its
  result file is byte for byte the same with and without the counter): two people
  quarrelled once in 169 days, and nobody took a side. The bearer held Wanderlust
  41 days, itched on 25 of them and was lifted once. Villagers were lifted ten
  times and never itched.
- **Exposure, per gift, bearer and villagers apart:** runs and days it was held;
  Diplomatic Incident: days with a quarrel it could end, sides taken, quarrels
  mediated; Third Eye: lies told; Wanderlust: how often each half fires for each
  holder, and rest won less rest lost.
- **Also:** mean trust at Haven, people who left, deaths a run, food per
  resident-day, wins with their day.
- **What I expect:** no change to who lives. Wanderlust should cost this
  bearer a little rest, because bots wait at Haven. Diplomatic Incident should
  hardly ever fire, because quarrels are rare.
- A gift used in fewer than five runs is reported as not measured.
- Read once after the last run. A crash is retried once, then its pair is dropped
  and named.

## Result (read once, 2026-12-27)

64 of 64 runs finished, none crashed. **It passes the stop rule.** `ma1` minus
`ma0`, with 95% intervals over seeds:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % (up is better) | +0.56 [-0.97, 2.83] | +6.05 [0.46, 13.69] |
| lost Havens | 1 and 1 (92810 in both) | 0 and 0 |
| wins | 11 and 11 | 15 and 15 |
| deaths a run | -0.13 [-0.75, 0.25] | +0.25 [-0.25, 1.00] |
| kcal eaten per resident-day | +9 [2, 20] | +54 [-33, 162] |
| villagers' gifts at the second depth, end | -0.94 [-1.94, -0.13] | +0.44 [-1.63, 2.19] |
| villagers' gifts at the third depth, end | -0.69 [-1.88, 0.00] | -1.06 [-2.75, -0.06] |

23 of the 32 pairs ended the same day with the same people and deaths. The gain
in playloop is three seeds (92803, 92812, 92815), so don't read it as a benefit.
Four rows of about 60 fall outside chance, two each way.

**Each gift, old game and new, 16 runs a cell:**

| | capable | playloop |
|---|---|---|
| **Diplomatic Incident** held by the bearer, days | 1,191 and 1,212 | 1,047 and 1,003 |
| days the bearer held it with a quarrel to end | 0 and 0 | 0 and 0 |
| sides the bearer took | 0 | 0 |
| villagers holding it | 145 and 144 | 133 and 138 |
| quarrels, all runs | 23 and 23 | 23 and 23 |
| ended by a villager taking a side | 0 and 4 | 0 and 5 |
| days a quarrel was hot enough to breed a plot | 162 and 113 | 168 and 119 |
| people who left Haven | 31 and 32 | 46 and 53 |
| **Third Eye** held by the bearer; lies told | 0 days; 0 | 0 days; 0 |
| **Wanderlust** held by the bearer, runs and days, new game | 11, 375 | 8, 570 |
| itched, days | 331 | 213 |
| lifted, days | 14 | 55 |
| rest gained less rest lost | -1,580 | -955 |
| villagers holding it, new game, person-days | 2,352 | 3,430 |
| villagers lifted, itched | 169, 0 | 221, 0 |

- **Diplomatic Incident's bearer side was never usable: not measured.** Every
  quarrel in the game is one of the one or two old wounds drawn when a run
  starts. Nothing in play starts another. They are over before the bearer learns
  this, about a month in. Two people the bearer can end a quarrel between do not
  exist by then.
- **Its villager side works, rarely:** 9 sides in 32 runs, and about 30% fewer hot
  days.
- **Third Eye: not measured,** as the terms said.
- **Wanderlust is a cost to a bearer who sits still,** as its card says. Capable
  itched on 88% of the days it held it and playloop on 37%. That is about 4 and 2
  rest of 100 a day. No harm to anyone shows. I haven't split how many of the
  itches came from waiting and how many from bed before dark.
- **Villagers only ever get its good half.** None rested through three parts of
  the day's light in 5,782 person-days, because they always have work.
