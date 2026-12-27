# Supper at a cold hearth: terms of the 16 (w6, 2026-12-27)

Written and committed before any run. **The fault:** Haven's rule is that nothing
cooks while the hearth is cold, but supper at Haven was counted as cooked whether
or not the hearth was lit. scripts/godpath/test-cold-supper.js shows it on the
old code. **The change:** with no fire, supper is eaten as it is. What needs no
fire goes first, and raw food keeps its raw value and its danger.

- **Arms, same seeds and same bots:** `ch0` = 354e41e76f (lead/next) and `ch1` =
  81b9087eb6. **Seeds 90801-90816,** capable and playloop, 130 played days, varied
  landing: 64 runs. The lead named the seeds; none has been run.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **Did it reach play:** nights with no fire and the longest unbroken stretch in
  each run; suppers eaten at Haven with no fire, how much of that food was raw,
  and what it was; people made ill by those suppers; the bearer's own raw plates.
- **Does a long stretch without fire hurt now?** Every run with ten or more
  fireless nights on end is listed in both arms, with illness, deaths and how it
  ended. These are few, so they are described, not tested.
- **What I expect:** little. Food villagers forage, hunt and grow is stored as
  safe, with no raw state, so it is not raw at a cold hearth either. If the
  fireless suppers turn out to be almost all such food, the change is right but
  a fireless Haven still barely suffers, and that is reported as the finding.
- **Also:** food per resident-day, deaths by cause, wins with their day.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

## Result (read once, 2026-12-27)

64 of 64 runs finished, none crashed. **It passes the stop rule, and a Haven
without fire still barely suffers from its food.** `ch1` minus `ch0`, a run:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % | -0.11 [-0.45, 0.12] | +0.43 [-0.04, 1.10] |
| lost Havens | 0 and 0 | 1 and 1 (seed 90810) |
| wins | 11 and 11 | 15 and 15 |
| deaths | +0.06 [0.00, 0.19] | +0.19 [0.00, 0.50] |
| kcal eaten per resident-day | -1 [-6, 2] | -53 [-145, 12] |
| nights the hearth went out, % | -0.93 [-2.55, 0.35] | **+1.09 [0.18, 2.32]** |

The last row is outside chance for playloop. Its extra nights are nearly all in
two runs, 90815 and 90816 (18 and 30 nights). Playloop also won no more often by
calendar day 125 (11 before, 9 after, [-31, 0] points). I have no cause for
either, and there were 40 rows to look at.

**What people ate with no fire** (all 16 runs together):

| | capable old | capable new | playloop old | playloop new |
|---|---|---|---|---|
| nights with no fire | 104 | 85 | 64 | 89 |
| villagers' suppers those nights | 1,155 | 906 | 660 | 910 |
| of them with anything raw in them | 2 | 2 | 4 | 0 |
| raw share of the food, % | 0.15 | 0.01 | 0.06 | 0 |
| game meat that carries no raw state, % | 12 | 7 | 2 | 3 |
| people made ill by those suppers | 0 | 0 | 0 | 0 |

So the hole was real and is closed, and there was almost nothing in it. Most of
the food is "Foraged food", which needs no fire. The game meat villagers bring
home is stored with no raw state, so it is not raw at a cold hearth either.

**Every run with ten or more fireless nights on end:**

| run | longest stretch, old and new | deaths, old and new | end |
|---|---|---|---|
| capable 90803 | 16 and 13 | 1 and 1 (combat) | won, 17 alive in both |
| capable 90807 | 9 and 14 | 0 and 0 | won, 13 and 15 alive |
| playloop 90812 | 10 and 10 | 1 and 1 (combat) | won, 14 alive in both |
| playloop 90816 | under 5 and 13 | 7 and 7 (fights, beasts) | won, day 144 and day 181 |

Nobody died of cold, hunger or sickness in any of them.

**Water is where a fireless Haven does suffer.** Creek water nobody could boil
was drunk on 139 and 117 nights (capable) and 74 and 76 (playloop), and gave
people gut rot 135, 110, 55 and 55 times. Few of those died: one death by
sickness in each playloop arm, none in capable.
