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

## Results (32 runs, none failed, 0 tracer errors; tree 92fdb96349)

A first attempt was stopped after two runs: the tracer could not tell whose
fight earned a credit. It was fixed, checked on a prepared case under both
rules, and every run was made again. The game and the terms did not change.

**Under the old rule** another haven's fight was the first to credit us 27 times,
in 15 of 16 runs. Our own people faced 10 of those kinds later anyway; the other
17 (about one a run) were never faced by us at all: wave 1: 6, wave 2: 6,
wave 3: 1, wave 4: 2, wave 5: 1, wave 6: 1.

| | with abilities, old -> new | without, old -> new |
|---|---|---|
| seat opened | 7 -> 7 of 8 | 4 -> 4 of 8 |
| tables won | 5 -> 5 | 1 -> 1 |
| Havens lost | 0 -> 0 | 1 -> 1 |
| people alive at the end, total | 181 -> 186 | 156 -> 148 |

12 of the 16 pairs played out identically. Four differ:
- 7 with abilities: seat day 86 -> 82, won in both
- 1234 without: no seat in either, 12 -> 10 people
- 555 without: seat day 88 -> 166; not won -> won
- 777 without: seat day 91 -> 95; won -> not won

The check on the fix holds: the one pair in which no other haven's fight ever
counted first (555 with abilities) is identical, and no run under the new rule
credited another haven's fight.

**Read as:** the credit was given in nearly every run and seldom decided anything.
It can move a seat (555 without: 78 days). Eight seeds an arm cannot show a
change in wins or people. Bars, pass marks and seeds are unchanged.

Per run: runs.json.gz.
