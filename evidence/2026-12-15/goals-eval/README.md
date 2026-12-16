# Goals eval: the game before and after the garden revamp (2026-12-15)

Steve: "We need evals on entire game to ensure our goals aren't slipping. Do
not game evals. Tests mean nothing without mutation proof."

`before90/` is the game at 3766f83883 (frozen root). `after90/` is the garden
revamp working tree. Both use the same probe, 16 goal seeds, 90 days, and both
bots. `scripts/goals-baseline.json` is `before90`. Each folder holds the
report, the run log and every run (`runs.jsonl.gz`).

## What the eval got wrong first, and how it was caught

1. **The fed arm filled the pantry to its cap.** A full pantry turns on the
   full-pantry rule and draws raids, so the "nobody hungry" Havens lost
   people. The positive control `goal-food-scarce` survived: making food
   scarce still read "food does not limit". Now the arm covers each
   villager's need and keeps the pantry from standing bare (2,000 kcal),
   never filled toward its cap.
2. **A scattered Haven counted as alive.** Under scarcity, a run scattered on
   day 7 with "12 alive": the people who walked away were counted. Now a
   Haven that scatters or dies out is lost, with 0 residents.
3. **Survival goals read residents alive at day 90.** Once scattering counted,
   most Havens were lost by then in both games, so the arms could not differ.
   They now read resident-days: how many people Haven kept, for how long.
   The bars are 10% (proposed) or 3 runs.
4. **A multi-line mutant could never apply on this checkout** (CRLF line
   endings). The harness now follows each file's line endings.
   `test-mutation-harness.js` proves it, along with the new rule that a
   mutant which breaks loading is invalid, not killed.

## Before and after (16 seeds × 90 days; long panel 8 × 200)

| goal | before | after |
|---|---|---|
| food-limits | reference met (+11.6% resident-days fed); play loop not | reference met (+10%); play loop not |
| food-solution-power | reference not (ρ 0.28) | **met** (ρ 0.74 / 0.93) |
| skills-make-or-break | met (−18% / −14% resident-days without skills) | **slipped** (−4% / −3.5%) |
| abilities-make-or-break | met (3 more runs lost / −11%) | **slipped** (removing them helps 7%) |
| abilities-used | not met | not met (villagers 0.14 → 0.23) |
| builds-gained | met | met |
| villagers-own-paths | play loop not met (55% grew) | not met (59%) |
| selfishness-by-personality | not met (0.80 / 0.98) | not met (0.92 / 0.79) |
| gardens-worth-it | met, on the player's casts alone | met, 208 villager casts |
| info-both-ways | met | met |
| run-length | met (84.6 days) | **slipped** (74.1; −8.5 on 32 holdout seeds) |
| Havens lost by day 90 | reference 12/16, play loop 16/16 | 16/16 and 16/16 |

The revamp is not done: it slips three goals. `run-length-holdout/` has the
first attribution (about half of the run-length drop is the ripe-bed rule).
`../revamp-audit/` says why: in this food economy, more food in the pantry
makes Haven produce less (Q26).

## Mutation proof

`scripts/mutants.json`: every goal has a mutant, and every garden rule has
one. `node scripts/mutation.js` gives each a verdict; all are in
`mutation-goals.txt`.

- Garden and fire-tell mutants: all 19 killed.
- Goal mutants: 7 of 11 killed.
- `goal-skills-inert` and `goal-no-scattering` read **baseline**: their
  goals have already slipped, so breaking them changes nothing. They prove
  themselves again once the slips are fixed.
- `goal-abilities-lifesaving` **survived**. Even villagers whom no hit can
  hurt do not make abilities matter, because famine scattering ends every
  run first. That is a finding about the game, not only about the control.
- `goal-selfishness-by-style` **survived** for the play loop. It works for
  the reference bot (ratio 1.69), but most play-loop villager work reaches
  the record by a path the control does not cut yet.

So the eval is not yet fully mutation-proven: two controls are open.
