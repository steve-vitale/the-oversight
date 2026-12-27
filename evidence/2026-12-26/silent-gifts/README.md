# Lessons for gifts that already work: terms of the 16 (w6, 2026-12-26)

Written and committed before any run. The change: tending Haven's hearth, or
your own fire, teaches Pyrokinesis, and its heat grows with depth; Purify learns
from a meal it cleared that would have made somebody sick. Why: see
evidence/2026-12-26/depth-count. Iron Stomach already had that rule, and it was
kept as strict as it was.

- **Arms, same seeds:** `sg0` = 6debf56cae (lead/next) and `sg1` = the commit
  that adds this file. **Seeds 89701-89716,** capable and playloop, 120 days (the
  third depth needs 18 nights), varied landing: 64 runs. None has been run and
  no evidence note claims them.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 cannot clear a small harm; it is a screen.
- **Did it reach play:** villagers and bearers holding each of the three gifts,
  lessons by source, how many reach the second and third depth and when.
  Fewer than 8 holders with a chance is "too rare to size". I expect that of
  Purify and Iron Stomach, because Haven seldom eats bad food.
- **What it is worth:** logs burned at the hearth a day, days cut for wood, cold
  nights. If the saving is large it is reported for the broken-builds list, not
  trimmed.
- **Also:** food per resident-day, deaths, wins.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

## Added before the first run, at the lead's request

Because the hearth's saving now grows with depth, everything it could move is a
row of its own:

- logs burned at the hearth and logs cut, a day;
- person-days spent cutting wood, and the food those people ate on those days;
- nights the hearth went out, nights the cold hurt people, deaths from cold (the
  game caps that hurt at 1 health, so cold alone should kill nobody; it weakens);
- food eaten per resident-day, nights with short stores, meals under 95%.

The arms use the same bot files. `sg1` is 5f7e2fc2af; this note changes no code.
Before it is reported, the branch is joined with the then lead/next and quick
runs there.

## Amended before the first run: played to day 125 and past it

The lead asked for this on 2026-12-26. A run that stops early cannot tell a lost
win from a late one, and the bots sit at the Table on day 125 whatever the price.
So every run is played for **130 played days, not 120**. The calendar runs ahead
of played days, never behind, so each run that is still going reaches day 125
with time to finish. Nothing had been run when this was written. Arms, seeds,
bots and the stop rule are unchanged.

Rows added, both arms:

- the calendar day of each win, so late ones are seen as late;
- for each run with no win: whether the seat was there, how many doors stood
  open, and how far the best one was from the price the bots wait for;
- food packed, carried over, thrown away, and eaten at home out of a pack, from
  scripts/pack-hook.js (agent/w6-pack-counter). Neither arm holds
  the pack change, so eating a pack at home reads null, not zero.

The bots read that price before a player could see it (docs/EVALUATION.md, The
Table seat). Wins are a watched number here, not a verdict.

The two roots, `sg0` = 6debf56cae and `sg1` = 5f7e2fc2af (both named above before
any run), were compared with their commits, 661 game, bot and probe files: none
differs. The bots, the probe and the harness are the same in both. Written after
the runs started and before any result was read.

## Three runs were seen early (2026-12-26)

These terms say the result is read once, after the last run. That was not kept
for three runs, all seed 89701. While checking that the new counter wrote its
files, w6 printed how each stood with the Table: `sg0` capable, sat or ended on
day 125, no win; `sg0` playloop, won on day 110; `sg1` capable, sat or ended on
day 125, no win. No other row of theirs was seen.

One thing was changed afterwards because of it: the reader's row for runs with
no win now marks a run that is over as "sat-or-ended", where it would have said
that no seat was there. It is a label. No arm, seed, bot, length, number, stop
rule or game code was changed.
