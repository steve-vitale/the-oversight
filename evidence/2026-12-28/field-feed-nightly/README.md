# Feed it: no flat one-a-night count (field lane, 2026-12-28)

The lead approved this change after the surplus read
(evidence/2026-12-28/field-surplus).

## The change

- villageFeedTick (src/js/foodStore.js) used to feed at most
  tracks.json `feed.pantryPerNight` = 1 resident a night from Haven's pantry.
  That count is gone.
- Each resident whose own gate allows it is now fed, the least grown first,
  while the plenty line holds. A resident's gate allows it when they are at
  Haven, not hungry, share the pot, and have not been fed today.
- feedGate re-reads the headroom (fresh food above 8 days of eating) after every
  feeding, so the line stops it, not a count.
- Locks (b) and (c) are untouched: the fresh-only plenty line, and the put-by
  with a hard season ahead.

## Proof

- **Test:** scripts/test-feed-ability.js, claim 6, now 6 checks (42 pass in total).
  - The data has no per-night count.
  - With plenty for all, every resident whose gate allows it is fed in one night
    (11 in the test).
  - Each of them pays once.
  - Room above the line for two steps feeds exactly two.
  - The fresh food left stays on the plenty line.
  - Under the line, nobody is fed.
- **Failing control:** the same test with HEAD's foodStore.js and tracks.json
  (the count restored) fails 3 checks: one fed of 11, and one fed where two had
  room. See `control-old-code.txt`.
- **Mutant:** `food-feed-one-a-night` (area food) puts the count back (a break
  after the first pantry feeding). It is killed. It replaces
  `food-feed-pantry-feeds-all`, whose find string no longer exists.
- **check-wired:** src/js/foodStore.js has 0 unwired functions.
- **check.js --quick:** 948 passed, 7 failed, exactly the 7 known failures.

## The 64-seed holdout

Seeds 72001-72064, non-goal, playloop policy, arm none, 90 days, landing varied,
under the SIM-LOCK (`run7.sh`).
- **Baseline:** the 73f349f3d4 game. Its src matches HEAD; HEAD differs from
  3bab4815bd only in docs and evidence.
- **Candidate:** the same game plus the new foodStore.js and tracks.json.

Both arms use the same observers.

| | Baseline | Candidate |
|---|---|---|
| Wins | 46 / 64 | 50 / 64 |
| Median days to a win | 65 | 66 |
| Human deaths | 148 | 146 |
| Hungry resident-days | 9,681 / 78,171 (12.4%) | 8,903 / 77,738 (11.5%) |
| Spoiled | 17,428k kcal | 13,337k kcal (-23%) |
| Feedings | 2,223 | 13,335 |
| Kcal into growth | 4,687k | 27,509k |
| Resident feedings | 1,396 | 12,432 |
| Levels gained per villager | 4.02 | 4.79 |
| Abilities gained per villager | 2.96 | 3.14 |
| Applications accepted / refused | 279 / 298 | 301 / 303 |
| Joins | 1,095 | 1,135 |
| Raids' take | 2,574k | 2,574k |

**Wins moved, and per AGENTS.md that prompts investigation.**
- Five seeds went from a loss to a win: 72009, 72013, 72033, 72039, 72042.
- One went from a win to a loss: 72063.
- Of the other 58 seeds, five lost both times and the rest won both times. Some
  wins came on a different day, either way: 72031 day 44 then 70, 72002 day 79
  then 54.

**What I read from it:**
- Fed growth goes into people. Hunger fell rather than rose, and so did spoilage.
- Deaths are level.
- Food that used to rot is now feeding growth (27.5M kcal in, 4.1M less spoiled).
  Hunger falling suggests a fed and grown village works its food better.
- I have not traced why 72063 was lost.

`holdout-runs.json.gz` holds each run's outcome, feedings, growth, deaths, hunger
and spoilage.

## goals-eval (the working tree with this change; goal seeds as the eval runs them, never tuned on)

`node scripts/goals-eval.js --par 12` ran under the SIM-LOCK and exited 0: no
goal confirmed a slip. Its output is in `goals-eval.txt.gz`.

Five goals were missed on the 16-seed screen but met in the baseline. The
64-seed confirmation run judged each of them:

| Goal | On the 64 confirmation seeds | Resamples meeting it |
|---|---|---|
| food-limits (capable) | met | 99.7% |
| skills-make-or-break (capable) | met | 76.4% |
| skills-make-or-break (playloop) | met | 97.5% |
| food-limits (playloop) | missed, inside the interval | 27.9% |
| food-solution-power (playloop) | missed; the confirmation baseline misses it too | 33.8% |

Not confirmed means not a slip. food-limits for the play loop is the one to
watch: hungry share 0.104, and resident-days gained when fed is -0.086.
