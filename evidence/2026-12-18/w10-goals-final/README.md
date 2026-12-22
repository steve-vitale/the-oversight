# goals-eval on agent/w10 at 8336c0abb (2026-12-18)

Command: `node scripts/goals-eval.js --par 2`. It screens 16 goal seeds per
policy and confirms on 64. It ran on an archive of 8336c0abb on D:.
This tree has the merge of garden-revamp-goals 8ce002014, plus:
- ascension counts only magic-with-magic synergies;
- the forage stay's account;
- the journey re-aim;
- the twist-a-line choice;
- the trial room, cues and lures as causes;
- the Hoarder card text.

**Screen:** 7 of 11 goals met. run-length is met: capable mean end day
93.25, all 8 ended.

Missed on the screen and met in the baseline:
- **food-solution-power (playloop).** Not confirmed: it missed on the 64
  confirmation seeds, and the confirmation baseline misses it too.
- **abilities-make-or-break (capable).** Not confirmed: met on the
  confirmation seeds in 52.6% of resamples. The confirmation baseline
  misses it.

**No confirmed slip.**

The merge tree alone, screen only (it was stopped at confirmation once the
later commits made it stale), missed three goals:
- food-limits (capable);
- food-solution-power (playloop);
- abilities-make-or-break (capable).

The final tree meets food-limits for capable on the screen.

The log and the merge-tree screen log are in summary.json.gz.
