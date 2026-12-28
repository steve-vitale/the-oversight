# C14's goals on the play loop, one screening (field lane, 2026-12-28)

The lead asked to take C14 to done. Its done-when needs a simulation for three
of its four lines, so this is the one screening the brief allows: the play-loop
policy, 16 matched seeds that are neither goal seeds (5001-5016) nor
confirmation seeds (50101-50164), 90 days, varied landing, both arms the goals
need (none, fed).

`node scripts/goals-eval.js --goal gardens-worth-it,food-limits,food-solution-power --policies playloop --seeds 71001,...,71016 --par 6 --no-confirm --out <tmp>`

Code: 75a6399517 (agent/goal-field, src identical to lead/original-game
91d1f6db8d apart from the Pack header word). 32 runs, 270 s. The report is
`goals-report.json.gz`; the raw runs stayed in a temp folder. There is no
baseline for these seeds, so this is a reading, not a slip check. No number was
tuned.

| Goal (C14 done-when) | Verdict | Measure |
|---|---|---|
| gardens-worth-it (a garden is worth its time) | met | garden 40,802 kcal per work-day against foraging's 8,406 (ratio 4.85, threshold 1); 15 of 16 runs invested; 569 garden work-days; 2,602 harvests; no bed died to weeds; casts: player 570, keeper 239, others 495 |
| food-limits (food stays one of the biggest limits) | not met | hungry share 0.139 (needs 0.05: met); resident-days gain with nobody hungry 0.095 (needs 0.10), runs saved 1 (needs 2) |
| food-solution-power (food turns into power) | not met | rank correlation of food per resident-day against power per resident -0.059 (needs 0.30) |

## Reading

- C14's first line (process what you carry with the existing verbs) is met in
  the play loop: the counter, the pantry, the carcass and the field verbs
  (ledger C14 done entries).
- Its fourth line (gardens) is met on this screening, on the play loop. Only
  1 of 16 runs gardened without magic, so "a plain hand's garden" is not read
  here.
- The second and third lines are not met on the play loop. food-limits misses
  narrowly on both of its "or" branches. food-solution-power is far off, as on
  the ship screen and confirmation (evidence/2026-12-23/ship: -0.22 on the 64
  confirmation seeds, also unmet in the baseline). GAP-PLAN lists it as open
  work (abilities, builds); it is not a play-loop screen gap this lane can
  close with a press.
- So C14 stays in progress. Done would need both goals met on the play loop.

## Also grounded this round

`node scripts/mutation.js --only den-` (the earlier run that matched the garden
mutants) had one baseline failure: goal-garden-barren's check,
`goals-eval.js --goal gardens-worth-it --n 8 --par 8 --strict`, fails without
the mutant. Run alone (goal seeds 5001-5008, read only): playloop met (ratio
3.92), capable unknown: only 6 of 8 capable runs cast garden magic, fewer than
the goal's 8-run minimum, so `--strict` fails. It is the check's sample size
(8 seeds can never give 8 invested runs unless every one invests), not a
garden fault. At 16 goal seeds the baseline passes (196 s), but the mutant
then survived: its edit broke only the older beds' yield (cultivation
version 1); the real-rates beds (version 2) take their harvest from
gardenBedKcal in the other branch of gardenHarvestUnits, so the goal never
saw a barren bed. The mutant now empties both branches, as its "why" says
("magic or not"), and is killed at 16 seeds (831 s under load).
