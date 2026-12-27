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
