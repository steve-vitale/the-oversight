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
