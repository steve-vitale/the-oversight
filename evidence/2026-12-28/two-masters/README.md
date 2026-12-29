# C26: two masters, the 64-seed holdout (world lane, 2026-12-28)

Steve's pick in the question UI, 2026-12-28, of the lead's options for two
masters: no paying two at once; while Haven serves one master a second may
still demand, and Haven can refuse, change masters (the first reacts by who
its people are and how strong it is: a raid, arrears called in, or letting
Haven go, never a roll), or send word to the first and let it deal with the
second. The change is commit ac70e02ed6; its proof (test-two-masters.js,
8 mutants, k-two-masters at 390x844 and 390x736) is in that commit.

## The holdout

- Seeds 62101-62164 (the world lane's range), playloop, varied landing,
  120 days, under SIM-LOCK (the lead's SIM-QUEUE, line 4).
- Base 0a2c9e4766 (C24), candidate ac70e02ed6 (C26), each in its own frozen
  worktree.
- Measure: D:/owtmp/goal/world-out/masters/measure-masters.js (read only):
  how many masters Haven serves each day, tribute paid, the rivals' tribute
  log, the bot's second-master answers, every sendWordToMaster and
  changeMasters call with its result, raids, and the run's end.
- Analysis: analyze-masters.js. summary.json.gz is its output. Raw runs stay
  in D:/owtmp/goal/world-out/masters/h.

## What it shows

| Measure | Base | C26 |
|---|---|---|
| Runs with any master | 3 | 3 |
| Runs serving two masters at once | 0 | 0 |
| Runs paying tribute | 3 | 3 |
| Tribute paid, kcal, all runs | 229,844 | 229,844 |
| Times the bot sent word to the first master | (no such answer) | 0 |
| Times Haven changed masters | (no such answer) | 0 |
| Runs over by day 120 | 60 | 60 |
| Median last day | 101 | 101 |
| Median roster at the end | 23 | 23 |

All 64 pairs are identical, record for record. In the three runs with a
master (62115, 62122, 62139), no second village ever demanded, so no run
reached the case C26 changes. The bot's "send word" answer was taken 0 times
in 64 runs, and no first master was ever asked to stand against a second.

## Reading

No slip: nothing a run does changed. The two-masters case does not arise in
play on this range with the play-loop bot, which matches the rarity of
masters themselves (3 of 64 runs). What send word, refusal and changing
masters do is proven on prepared states in test-two-masters.js (the first
master stands only if it is not hungry, holds no grudge and outnumbers the
second; leaving a master brings a raid, arrears or release by its temper and
strength), not by this holdout. A holdout that wants to see the answers
played would have to prepare a second demand; none was run.
