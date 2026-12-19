# goals-eval of agent/w5-r2 (game at 15aba843c), varied landing

Tree: `git archive` of agent/w5-r2 at 15aba843c. Its game equals 2559533e8: the watch fixes on top of garden-revamp-goals 0a3cb6524. The later commit fe679c6b3b changes only the eval scripts.

Command: `node scripts/goals-eval.js --par 3 --out <dir>`. That is varied landing, the varied baselines, a 16-seed screen and 64-seed confirmation. It took 9892 s and exited 0. Log: `goals-eval-log.txt`. Report: `goals-report.json.gz`. The raw runs stay on D:.

Three goals missed on the screen, met in the baseline:

| goal (policy) | screen | 64 confirmation seeds | verdict |
|---|---|---|---|
| food-limits (capable) | residentDaysGain -0.048, lostSaved 0 | residentDaysGain 0.004, lostSaved 0; met in 38.3% of resamples | not confirmed (the interval reaches the threshold) |
| food-solution-power (playloop) | spearman -0.174 | spearman -0.064; met in 0.4% | not confirmed: the confirmation baseline misses it too |
| skills-make-or-break (playloop) | residentDaysLoss 0.066, lostMore 0 | residentDaysLoss 0.104, lostMore 19; met in 100% | not confirmed: met |

No confirmed slip.

One to watch is food-limits for capable. On agent/w5 2d49921d1 the confirmation read residentDaysGain 0.045 with lostSaved 6, met in 81.9% of resamples. Here it reads 0.004 with lostSaved 0. Whether that comes from the watch change or from the other lanes merged into 0a3cb6524 was not measured.

The five pressure goals read unknown, as built: no part has landed, the bands are unset and no policy plays their arms. This run predates pressure-rises, so it shows four of them. Waves fought on the screen (capable, from combat_start): wave 1 106, wave 2 102, wave 3 82, wave 4 151, wave 5 8.

Run length on the screen's long panel is 109.6 (8 runs), met.
