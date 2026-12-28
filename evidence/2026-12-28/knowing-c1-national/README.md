# C1's national-reach drop (15/16 -> 11/16): a shorter-run snapshot, not a lost route (knowing lane, task 3)

**Question.** In the long lane's C1 screen (evidence/2026-12-28/long-c1-sweep), base 7809bde7d6
reached national scale in 15 of 16 runs and cand 81a6c368ef in 11 of 16. Is that a real regression,
noise, or a measurement effect?

**Verdict: mostly measurement (censoring by an earlier Table win) plus seed noise, and it does not
persist at the tip. No port defect was found and nothing was changed.** The replicate on fresh seeds
was not run (see the end). Confidence is moderate, not proven.

## Why

1. **The metric is censored.** balance-panel's `national` is `maxRank >= national` before the run
   ends, and a run ends at the Table win (sweep-compare.js:306). A lesser seat needs only regional
   scale (table.js lesser bars). National stages start only after the network has been live for 30
   days and a polity beat follows (hierarchy.js, around 2962-2963). So a run that wins sooner has less
   time to be seen reaching national.
2. **Cand runs were shorter.** The median run was 67 days on base and 59 on cand. Cand's five regional
   runs are 43, 58, 59, 62 and 63 days. Split by length, the two arms read about the same:

   | Arm (seeds 27001-27016 unless said) | National | Median days | National, run >= 60 days | National, run < 60 days | Won |
   |---|---:|---:|---:|---:|---:|
   | base 7809bde7d6 | 15/16 | 67 | 12/12 | 3/4 | 16 |
   | cand 81a6c368ef | 11/16 | 59 | 5/7 | 6/9 | 15 |
   | tip c17297c224 | 14/16 | 71 | 12/14 | 2/2 | 16 |
   | tip, Haven fights reverted | 13/16 | 69 | 12/15 | 1/1 | 15 |
   | tip + choice-bot fix, holdout 27101-27132 | 28/32 | 65 | 18/20 | 10/12 | 26 |
   | same, Haven fights reverted | 26/32 | 69 | 20/22 | 6/10 | 31 |

3. **Which seeds miss national changes from arm to arm.** Regional-only seeds:
   - base: {27005}
   - cand: {27005, 27009, 27010, 27012, 27013}
   - tip: {27007, 27013}
   - tip without Haven fights: {27001, 27002, 27009}

   No seed misses in every arm. A lost route would show up as the same seeds failing every time.
4. **At the tip, national is back to 14/16 on the same seeds and 28/32 (0.875) on the 32-seed
   holdout.** The bisect had already ruled out Haven fights (13/16 without them).
5. The one case the long lane flagged as not explained by length (27009: 62 days on base, 63 on cand)
   reaches national at the tip (72 days) and misses it with Haven fights reverted (68 days). That is the
   noise in point 3, not a cand-only loss.

## What is not proven

- The replicate (base and cand roots, seeds 28001-28032, 150 days, playloop, runner
  D:/owtmp/goal/knowing-out/c1nat/run.sh) never ran. The long lane held SIM-LOCK with its 64-seed
  holdout, and then the field lane took it for a 5-arm 64-seed holdout (about 3 hours). I stopped the
  queued job rather than leave a lock-taking process behind after this lane handed back. Running that
  script as it is gives the decisive test: if the drop is real, cand should again sit near 11/16 at
  matched lengths.
- These panels do not record the day a run reached national, so the censoring argument rests on run
  length, not on an observed national day.
- 16 seeds, and the holdout is 32 seeds, not 64. This is a screen, not a confirmation.

summary.json.gz: arm identities, per-seed rows (seed, days, gameDays, ending, maxRank, national, won)
for all six panels, and the replicate plan. Raw panels: D:/owtmp/goal/long-out/c1/ and
D:/owtmp/goal/bisect/c1/ (not in the repo).
