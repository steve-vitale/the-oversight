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

## Result (2026-12-27)

64 of 64 runs, no crashes, no counter errors, read once. **It passes the stop
rule.** The same capable seed, 89722, lost its Haven in both arms. A 16 is a
screen, not a clearance.

Base, change, and the change minus the base with its 95% interval, 16 pairs each:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % | -0.13 [-0.54, 0.22] | -0.06 [-2.04, 2.13] |
| lost Havens | 1, 1 | 0, 0 |
| won | 7, 7 | 16, 16 |
| deaths a run | 1.38, 1.50: +0.13 [0.00, 0.38] | 4.25, 4.31: +0.06 [-0.56, 0.75] |
| food per resident-day, kcal | -5 [-17, 5] | +49 [-33, 150] |
| nights with short stores, % | -0.23 [-0.69, 0.07] | +0.07 [-0.04, 0.19] |
| **gift steps fed to villagers, a run** | 0, 2.63: [0.38, 5.00] | 0, 7.31: [3.69, 11.19] |
| trade steps fed to villagers, a run | 8.56, 7.00: -1.56 [-6.38, 3.25] | 30.31, 21.88: **-8.44 [-15.31, -2.31]** |
| kcal fed, pantry, a run | +3,448 [-3,129, 13,688] | +177 [-10,717, 10,034] |
| kcal fed, their own stores, a run | -570 [-3,060, 1,350] | +50 [-2,109, 2,275] |
| villager gifts at the 2nd depth by day 80 | 14.6, 15.3: **+0.63 [0.13, 1.25]** | 16.2, 18.1: **+1.88 [0.81, 3.19]** |
| villager gifts at the 3rd depth by day 80 | 6.6, 7.4: **+0.81 [0.06, 1.81]** | 7.5, 10.1: **+2.56 [0.81, 4.50]** |
| villager gifts at the 3rd depth by the end | 9.1, 10.1: **+1.00 [0.19, 2.00]** | 10.1, 12.9: **+2.81 [0.88, 5.00]** |
| villagers' share of damage to beasts, % | -0.85 [-3.41, 0.72] | -0.22 [-3.08, 2.82] |
| damage a villager's hit | +0.22 [-0.73, 1.31] | +0.13 [-1.04, 1.38] |

**Villager power, by the terms' own rule.** Depth rises with an interval wholly
above zero in both bots, so it goes to the lead by gift. Hitting power does not
move. Deaths put down to combat or a monster in the 16 runs: 11 and 11 for
capable, 42 and 42 for playloop.

Steps fed, by gift: Green Whisper 33, Cornucopia 14, Photosynthesis 10, Rain
Dancer 10, Green Thumb 9, Bloodhound 7, Pack Hunt 7, Pyrokinesis 7, Cold Blooded
6, Bird Strike 5, Dowsing 5, and 22 others at 4 or fewer. Mostly gifts that bring
in food or water. Some gifts no villager deepened on the base moved a little,
among them Trophy Room (2 of 45), Echo Location, Third Eye and Adrenaline Surge
(1 each). Purify and Iron Stomach got none.

**Reach:** a gift step was fed in 15 of 32 runs (capable 4 of 16, playloop 11).
131 steps came from the pantry and 28 from people's own stores.

**What it cost:** no clear rise in food. The kcal went to gifts in place of
trades, which is what the change allows. Playloop's villagers took 8 fewer trade
steps a run. Whether that slows trades enough to matter later does not show in
food, deaths or wins here.
