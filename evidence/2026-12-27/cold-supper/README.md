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
