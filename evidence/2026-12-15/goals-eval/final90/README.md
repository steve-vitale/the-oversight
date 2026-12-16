# Goals eval on the merged branch (fe3ce9a3dc), 2026-12-15

`node scripts/goals-eval.js --par 10 --out evidence/2026-12-15/goals-eval/final90 --baseline scripts/goals-baseline.json`,
run in a detached checkout of fe3ce9a3dc (pot, commons deal, assembly, villager Long Table and
ability records, w2 character diversity, w1 path winnability). Goal seeds 5001-5016, 90 days.

Met: food-solution-power, skills-make-or-break, builds-gained, gardens-worth-it, info-both-ways,
run-length. Not met: food-limits (reference bot), abilities-make-or-break (play-loop bot),
abilities-used, villagers-own-paths (play-loop bot), selfishness-by-personality.

Slipped since the baseline: food-limits (capable), abilities-make-or-break (playloop).

## food-limits (capable): bisected, not a real effect

- On the goal seeds, switching off the villager Long Table (mutant
  `villager-ability-long-table-never`, `longtable-bisect/mutant.json`) brings it back:
  fed-arm Havens saved 1 → 4 (`longtable-bisect/fl-nolt`).
- On 32 independent seeds (31001-31032; not the goal panel, not used for tuning):
  saved 10 with Long Table, 8 without (`fl32-with`, `fl32-without`). Long Table does not
  weaken the food limit; the goal-panel difference is 3 of 16 seeds moving by chance.
- The slip stays flagged (docs/EVALUATION.md: never re-baseline a slip away).

## abilities-make-or-break (playloop)

All 16 play-loop Havens are lost by day 90 in both arms (lostNone 16, lostCut 16), so the
measure is at its floor; removing abilities now gains resident-days (-0.118), since the
play-loop bot takes abilities since w2 (0 → 3.6 held) and pays food for them. It is met on
the reference bot for the first time (4 more Havens lost without abilities).
