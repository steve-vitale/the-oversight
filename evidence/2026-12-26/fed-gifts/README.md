# A villager's spare food deepens a gift: terms of the 16 (w6, 2026-12-26)

Written and committed before any run. The change: Feed it, which let the
bearer's food deepen a gift and a villager's only a trade, now does the same for
both, at the same prices and by the same gate.

- **Arms, same seeds:** `fg0` = 5f7e2fc2af (agent/w6-silent-gifts) and `fg1` =
  the commit that adds this file. In the game they differ only by this change.
- **Seeds 89721-89736,** capable and playloop, 120 days, varied landing: 64 runs.
  None has been run and no evidence note claims them.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **Villager power, in rows of its own:** villagers' gifts at the second and
  third depth, by day 80 and by the end; how many of those steps were fed; which
  gifts; steps in a trade given up for them; villagers' share of the damage done
  to beasts, and villagers lost in fights. If power rises with an interval wholly
  above zero, the lead hears it by gift before anything merges.
- **What it cost:** kcal fed to villagers, from the pantry and from their own
  stores; nights with short stores; food per resident-day.
- **Also:** deaths, wins.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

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

Roots named before the first run: `fg0` = 5f7e2fc2af and `fg1` = d540cf991b. Each
frozen copy was compared with its commit, 661 game, bot and probe files: none
differs. The bots, the probe and the harness are the same in both. The arms
differ in src/data/tracks.json, src/js/foodStore.js and src/js/villager-magic.js.
