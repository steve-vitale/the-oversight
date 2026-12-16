# Mutation standard: first measurement of the old suite (2026-12-15)

Steve, 2026-12-15: "Tests mean nothing without mutation proof." The standard
is in [docs/EVALUATION.md](../../../docs/EVALUATION.md#mutation-standard-2026-12-15).
The mutants are in `scripts/mutants.json`, the areas and numbers in
`scripts/mutation-standard.json`, and the runner is `scripts/mutation-standard.js`.

## Runs

| file | what |
|---|---|
| `results-before.jsonl`, `summary-before.json` | the suite as it was (no test changed), 82 suite mutants in 11 areas, 679 suite tests |
| `results-after.jsonl`, `summary-after.json` | after the tests below were strengthened: 82 mutants, 682 suite tests (3 new) |

Command for both (Windows: `COMSPEC` pointed at Git's `bash.exe`, because
some old tests pipe through `grep | head` and cmd.exe cannot run that):

    node scripts/mutation-standard.js --par 10 --jsonl <results> --summary <summary>

The after run added `--write-baseline`, which wrote `scripts/mutation-standard-baseline.json`
(the ratchet: every area at 100%).

Blind control (bytes change, semantics don't): 0 tests fail in both runs, so every kill is credited.

Tests excluded because they fail with no mutant at all:
- They fail at HEAD as well. This was checked on a clean checkout of 7509b53b39 and is not a mutation-harness effect:
  - `test-convo-beats-20261006.js`: "bridge acknowledges the shift".
  - `test-feast-ritual-proof.js`: 2 broadcast-beat checks.
  - `test-raid-strike-20261017.js`: "a known unlinked village exists to raid".
  
  All three are on the green list and are broken on this branch.
- They pass alone but take longer than the 120 s cap that check.js counts as a failure: `test-simopt-trajectory-20261010.js` (213 s) and `test-predation-instrument-20261014.js` (221 s). In the before run, `godpath/test-living-garden-deed-attainment.js` (74 s alone) also timed out under load.

## Per area

| area | before | | after | |
|---|---|---|---|---|
| gardens | 15/15 | 100% | 15/15 | 100% |
| conversation | 3/5 | 60% | 5/5 | 100% |
| food | 7/10 | 70% | 10/10 | 100% |
| combat | 6/6 | 100% | 6/6 | 100% |
| contests | 4/7 | 57% | 7/7 | 100% |
| brain | 4/6 | 67% | 6/6 | 100% |
| abilities | 6/7 | 86% | 7/7 | 100% |
| godpath | 6/6 | 100% | 6/6 | 100% |
| table | 4/7 | 57% | 7/7 | 100% |
| saves | 6/7 | 86% | 7/7 | 100% |
| prey | 5/6 | 83% | 6/6 | 100% |
| all | 66/82 | 80% | 82/82 | 100% |

Before, five areas were below the proposed 80%: conversation, food, contests, brain and table.
The mustKill mutant `food-eat-inedible` also survived. Its rule is "Food must be known-edible AND in
edible state." (food.js header).

## Survivors, why the old tests missed them, and what now kills them

In every case the old tests loaded the mutated file but asserted nothing about
the rule. No assertion was loosened. Each strengthened test also has a control
that shows the rule's other side.

| area | mutant | why it survived | killed after by |
|---|---|---|---|
| food | food-injuries-cost-nothing | 177 food tests; none read `dailyNeed` with injuries | new `test-eat-order-and-need.js` (+150 kcal per injury) |
| food | food-eat-inedible (mustKill) | no Eat test held an `edible:false` stack | `test-eat-order-and-need.js` (inedible stack untouched; control: edible eaten) |
| food | food-eat-freshest-first | Eat tests had one stack, or enough room for all | `test-eat-order-and-need.js` (room for one unit: the soon-spoiling stack gives it) |
| contests | contest-duel-cap-flipped | no duel ever reached the 15-round cap | new `test-duel-rules.js` (fearless duelists, tiny blows, less-hurt wins both ways) |
| contests | contest-duel-weapon-ignored | duel tests used unarmed duelists | `test-duel-rules.js` (armed blows in [4+wb, 8+wb], unarmed in [4, 8]) |
| contests | contest-every-yield-kills | outcomes asserted as "someone won", never yield vs death | `test-duel-rules.js` (10% blow yields; control: 70% blow kills) |
| brain | brain-ignores-thirst | duty tests planted only pantry belief | `test-duty-dawn-candidates.js` (water belief <2 days: DUTY water, more urgent when nearly dry) |
| brain | brain-dead-take-duty | no duty test had a dead villager | `test-duty-dawn-candidates.js` (dead: no ads; control: alive gets ads) |
| abilities | ability-acts-twice | the stub `tbFighter` returned null, so the acted guard never ran | `test-ability-actions-20261007.js` §13 (acted: refused, no effect; control: unspent turn acts and spends it) |
| table | table-lesser-skips-late-war | no test built a seat one wave short | new `test-table-seat-rules.js` (missing wave 4 or wave 5 kinds: no seat) |
| table | table-seat-floor-off | every registered path is `minSeat: lesser` | `test-table-seat-rules.js` (a full-seat test path from a lesser seat: unearned, 0) |
| table | table-waiting-free | overtime penalty was 0 in every test | `test-table-seat-rules.js` (penalty 20 docks earned 60 to 40, not unearned) |
| saves | save-incomplete-clock | the failure test had no scenario where overtime leaves an incoherent clock | `godpath/test-time-save-failures.js` `bad-clock` (refused, warned "incomplete clock", later save `settlement_failed`) |
| conversation | lore-fire-tells-absent | everyone sat at Haven when the fire spoke | `test-fire-both-ways.js` (a villager away from the fire does not hear) |
| conversation | lore-best-own-secondhand | the talker carried no hearsay | `test-fire-both-ways.js` (richer hearsay is not told as their own ground) |
| prey | prey-creek-not-water | **equivalent**: `genDetail` writes no `'creek'` cell. Rivers on creek tiles are `'water'`, and the old creek channel-carve is gone. A census of seeds 1, 7, 42 and 99 found 0 creek cells in 66 creek tiles. | replaced by `prey-net-on-dry-land`, killed by `test-water-prey.js` (gill net refused on dry ground, kept; control: sets in a creek). Passes at default seed, 7 and 42. |

Each mutant above now names its killing test in `checks`, so `node scripts/mutation.js --only <id>` keeps proving it.

## Sim-level (goals) mutants

`goal-abilities-powerless` was added because `abilities-make-or-break` is met in the
goals baseline, and `test-goals.js` requires a breaking mutant for such a goal.
- **On this branch** the goal has slipped (the garden revamp; see `../goals-eval/README.md`). The check already fails without the mutant, so mutation.js reports `baseline`: nothing to kill today.
- **At the frozen root 3766f83883**, with this branch's scripts laid over it as `before90` was made:
  - 8 seeds: the goal is not met even without the mutant (playloop loss 0.061 < 0.1). The check was moved to the baseline panel's 16 goal seeds; no threshold changed.
  - 16 seeds: met without the mutant. With it, not met: playloop resident-days loss goes from 0.112 to 0.027.
  - The paired judge (`--sim`) calls it **survived**: the verdict flipped, but the paired interval crosses zero. At 16 seeds, this goal's measure cannot tell "abilities do nothing" from the game. Its met verdict in the baseline is itself within that noise.

All 12 goal mutants on this branch, under the paired judge (`node scripts/mutation-standard.js --sim`, each check's own seeds):

| mutant | verdict | reading |
|---|---|---|
| goal-selfishness-by-style | killed | flipped outside the noise band |
| goal-food-scarce | killed | flipped outside the noise band |
| goal-abilities-all-used | killed | flipped outside the noise band |
| goal-paths-easy-levels | killed | flipped outside the noise band |
| goal-garden-barren | killed | flipped outside the noise band |
| goal-villagers-never-grow | killed | flipped outside the noise band |
| goal-info-fire-silent | survived | flipped, interval crosses zero: noise |
| goal-builds-no-system | survived | flipped, interval crosses zero: noise |
| goal-skills-inert | survived | no flip: `skills-make-or-break` has slipped on this branch, so there is nothing to break |
| goal-abilities-powerless | survived | no flip: `abilities-make-or-break` has slipped on this branch (above) |
| goal-abilities-lifesaving | survived | no flip |
| goal-no-scattering | survived | no flip |

The goals area is 6/12. The six survivors are measurement problems, not test assertions to add:
- two goals have slipped on this branch;
- the noise cases need a larger panel (the 64-seed holdout, MEASUREMENT-PLAN.md) or a sharper measure.

Thresholds and goal seeds were not touched ("Do not game evals.").
