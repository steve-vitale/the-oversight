# Six fight faults, measured together (w5, 2026-12-26)

Agent decisions on the lead's order; not Steve's words. What changed is in
docs/OPEN-QUESTIONS.md, rows "w5 ... fight faults". The part most likely to
move survival is that a stranger met by a village's field fight now has their
own health and not 20.

## Terms of the 16, committed before the first run

- Base: the lead/next tip that agent/w5-fight-faults joins. Arm: that join. Both
  commits are written here, and committed, before the first run.
- The same bot, harness and reader files in both arms (scripts/ taken from the arm).
  The bots read `check.finishes`, which only the arm's card sets. In the base it
  is missing, so there they run as they did before: that is part of what is
  being compared.
- Bots playloop and capable, seeds 90201-90216, 125 days: 64 runs. Not goal
  seeds (5001-5016) and not confirm seeds (50101-50164). Nothing is tuned on them.
- Read once, when all 64 are there. A run that crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is wholly
  below zero for resident-days, or wholly above zero for lost Havens.
- If harm: nothing merges, and the strangers' health is run alone against the
  same base on fresh seeds registered first.
- No harm at 16 is not proof of none. The interval is reported either way, with
  how large a loss it still allows.
- Reported beside it, no verdict: days lived; deaths of the bearer and of
  villagers; fights a village took to a stranger, how they ended and who died in
  them; runs from a fight, and how many of those killed the bearer; strangers
  who broke off; wins, in either direction.

## What the runs use (written before the first run)

- Base: 5566e632aa (lead/next), with scripts/ taken from 2dcdc1a4d5.
- Arm: 2dcdc1a4d5. Later commits on this branch before the runs touch notes only.
- Resident-days are counted over the days both runs of a pair could have had
  (goals-eval.js pairWindow), so a run that ends early in a win is not read as a loss.
- Runner and readers, by sha1: t60.js 2c1db7d3cf, trace6.js 9bb72cd20b (both only
  read the game), run-ff.sh ca61b5dbcf, read-ff.js e38147939f. The reader refuses
  to print until all 64 runs are there.

## Result (64 of 64 runs, read once, 2026-12-27)

No harm by the terms. But the part expected to matter most was never tried.

| Bot | Resident-days a run, base to arm | Paired 95% interval | Lost Havens |
|---|---|---|---|
| capable | 1,247 to 1,247 | 0 to 0: all 16 pairs identical | 0 and 0 |
| playloop | 1,078 to 1,066 | -61 to +31 | 0 and 0 |

- For playloop the interval still allows a loss of 61 resident-days, about 6%.
  7 of its 16 pairs were identical.
- Wins, no verdict: capable 12 and 12, playloop 15 and 14. Deaths of people a run:
  capable 1.25 and 1.25, playloop 5.19 and 4.81 (interval -1.00 to +0.19).
- **A village never fought a stranger in the field, in any of the 64 runs.** That
  fight (apVillagerRetaliate) follows only when a stranger has killed a lone
  resident out in the world, and it was never called. So these runs say nothing
  about strangers having their own health there. The terms called it the part most
  likely to move survival; that was wrong at this rate. Its only proof is the
  scripted scenes in scripts/godpath/test-fight-faults.js.
- The bots ran from about one fight a run (playloop) or none (capable). The card
  never said the bearer would die, and nobody died running.

runs-16.json.gz holds one row a run. read-ff.js is the reader as it was run; it
expects the raw outputs, which stay outside the repository.
