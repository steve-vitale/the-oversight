# C1 sweep: the playloop bot on the game before and after the conversion goal work (lane long, 2026-12-28)

**What this measures.** One controller and one collector (the playloop bot with its night,
trouble, line-walker and pack-in-fight behaviours, scripts/ at agent/goal-long 81a6c368ef) over two
frozen Game roots: base = 7809bde7d6 ("Conversion goal: nothing the original game had is out of
the play loop's reach"), cand = agent/goal-long 81a6c368ef (lead/original-game merged in, so every
lane's work). The same scripts/ tree was copied into both roots. Observer, contract and registration
digests match across the two panels; only the source digest differs. So this compares the GAME, not
the bot. It does not measure the bot change itself (both arms run the new bot).

**Command** (under D:/owtmp/goal/SIM-LOCK):

```
node scripts/balance-panel.js --root <root> --policies playloop --seeds 27001,...,27016 --days 150 --par 4 --out <root>-panel
node scripts/balance-panel.js compare --before base/panel.json.gz --after cand/panel.json.gz --out compare
```

Varied landing (the default). 16 matched seeds, a screen only: no 64-seed holdout was run, so
nothing here is a confirmation. Raw panels and logs: D:/owtmp/goal/long-out/c1/ (not in the repo).
summary.json.gz: config, digests, the full comparison report, per-seed rows with all 33 metrics
for both arms, and the bot's own counters.

## Decision: review_required

All 33 contract metrics (scripts/balance-metrics.json), playloop, 16/16 pairs unless said:

| Metric | Base | Cand | Status |
| --- | ---: | ---: | --- |
| won (Table win) | 1.00 | 0.9375 | change_watch |
| entered | 1 | 1 | none |
| table (sitting) | 1 | 1 | none |
| national | 0.9375 | 0.6875 | **regression_signal** (interval -0.50 to -0.06) |
| survival30 | 0.8125 | 0.9375 | none |
| survival60 | 0.8125 | 0.9375 | none |
| playerDeaths | 0.1875 | 0.125 | none |
| playerDeaths100Days | 0.190 | 0.126 | none |
| villageDeaths (legacy, incl. monsters) | 40.4 | 38.9 | descriptive |
| villageDeaths100Days | 40.0 | 40.4 | descriptive |
| humanDeaths | 2 | 1 | insufficient (1/16 pairs known) |
| humanDeaths100Days | 1.72 | 1.22 | insufficient (1/16) |
| communityLost | 0 | 0 | none |
| livingNpcs | 12.7 | 16.8 | none (+4.1, interval 2.5 to 6.0) |
| lowFood | 0 | 0.0011 | none |
| lowWater | 0.0213 | 0.0043 | none |
| lowHealth | 0.0018 | 0 | none |
| npcHungry | 0.149 | 0.109 | none (interval below zero) |
| classAccess | 1 | 0.9375 | **regression_watch** |
| npcClassAccess | 0.605 | 0.601 | none |
| goodGear | 1 | 1 | none |
| contestShowGear | 1 | 1 | none |
| craftTradeGear | 0 | 0 | none (zero in both arms) |
| corpseGear | 0 | 0 | descriptive |
| usefulIntake | 0.983 | 0.980 | descriptive |
| bearerChanges | 0.1875 | 0.125 | descriptive |
| abilityAccepted | 199 | 246 | descriptive |
| luckHunt | 0.867 | 0.816 | descriptive |
| luckTrap, luckSnare, luckPit, luckFish | unknown | unknown | not_observed (0/16): stay unknown |
| luckOverall | 0.867 | 0.801 | descriptive |

## Warnings and what they say

1. **Wins: 16/16 before, 15/16 after, every one by game day ~43-86.** The one change is seed 27015:
   cand ends `table-downgraded` at day 67 instead of `table-won`. A win rate near 100% inside 90 days
   is itself the bigger warning (Steve: "Winning shouldn't be easy"); it holds on both roots, so it
   predates this round. Not investigated further here.
2. **National reach 15/16 -> 11/16 (regression_signal).** Four seeds that reached national on base
   end regional on cand (27009, 27010, 27012, 27013); 27005 is regional on both. Three of the four
   cand runs are shorter (27010 43 vs 76 days, 27012 58 vs 75, 27013 59 vs 67), so part of this may be
   the Table won before national scale is reached, but 27009 is the same length (63 vs 62). Needs a
   look at which national routes the cand game no longer reaches in 60 days; not done here.
3. **classAccess 16/16 -> 15/16 (regression_watch):** seed 27001's player has no named class on
   cand (wins anyway, day 55).
4. **Movements the other way:** more living NPCs (+4.1 sampled, interval clear of zero), fewer hungry
   NPCs, first bearer survives to day 60 in 15/16 vs 13/16, more accepted abilities. None is a verdict.
5. **Unknowns stay unknown:** trap, snare, pit and fish luck were not observed in either arm;
   humanDeaths is known for 1 pair of 16. craftTradeGear is zero in both arms: zero calls need an
   opportunity inspection before anyone calls it a defect (not done).

## The bot's own behaviours (counters, cand root)

The panel rows do not carry the bot's pl* counters, so the same 16 seeds were run once more on the
cand root with D:/owtmp/goal/long-out/pilot/driver.js (150 days; NOTE: the driver uses the harness's
default setup, not the panel's varied landing, so these are not the panel's trajectories). Totals:

- Line walkers: met 439 times (451 offered), food given 63 times.
- Fights: 322 choice fights; pack used 58 times (53 rations, 3 healing items, 2 gravity wells);
  hurt below 40% with the action free 56 times.
- Trouble card: 3 encounter stops, 3 faced (all thicket; no tent or feast trouble came up).
- Night: out past dusk deciding the way home only 14 times in 16 runs; 8 were within a leg of
  home (walked home), 3 refused (freezing/empty), 2 slept out (rough). The bot plans to be home by
  dusk, so the night out stays rare: the behaviour works when the chance comes, and the chance is
  rare for this bot.

An earlier 2-seed pilot (8801, 8802; 40 days) met walkers 34 times and gave food 4 times, but had
no night-out, trouble or pack press; that is what led to the opportunity counters (plOutAtDusk,
plEncounterStop, plPackFightLow).
