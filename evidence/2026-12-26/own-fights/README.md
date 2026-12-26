# Whose fight counts as faced: old and new scoring

Terms, committed before any run (w5, 2026-12-26; the lead ordered the runs).

**The fault.** Another haven's party that fights over held ground
(`heldPlaces.js` havensTry) and kills the beast, drives it off or gets away was
credited to our own Haven's `deedState().wavesFaced`, which the seat at the
Table reads. Proven on a prepared case: `scripts/godpath/test-whose-fight.js`.

**The runs.** 32: playloop bot, seeds 7 42 99 1234 555 777 2026 31337, with and
without abilities, 90 days, varied landings. Both rules run from this branch's
one tree (lead/next 76a0f69ae8, with the stand-in rule, plus the fix), so the
bot files are the same; "old" puts the old line back with SIM_MUTANT.

**Read from each run.** Who first earned each faced kind of waves 1 to 5 (ours,
the bearer or a recorded kill, or another haven's party), the day the seat
opened, tables won, Havens lost, people alive.

**What is decided beforehand.**
- The fix stands on the prepared case, not on these numbers. They show its cost.
- The seat's bars, the goals' pass marks and the seeds do not move because of
  them, in either direction.
- A check on the fix itself: a pair in which no other haven's fight ever counted
  must be identical in both rules. If one is not, the fix does something else
  too, and it stops here.
- Eight seeds an arm are few: a difference in wins, losses or people is a lead,
  not a finding.
- Any run that fails or any tracer error is reported, not dropped.
