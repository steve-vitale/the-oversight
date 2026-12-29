# C37: combinations' strength, grid and holdout (lane fights, 2026-12-28)

Steve (his pick): "Yes, all at once: every combination family pays off strongly and has a food price like abilities."
The lead's rule, after the grid: take the strongest arm whose wins, deaths, hunger and Havens lost show no slip against BASE on 64 holdout seeds. S3P1 was the first candidate, S2P1 the fallback, and S2P0.5 the step down if both slipped.

## The grid

- Goal: synergies-make-or-break.
- Seeds: 27201-27216, playloop, varied landing, 90 days.
- Arms: BASE is pre-C37 (02c5f4771f). SxPy is strength x with prices at y times the starting price.
- Columns: residentDaysLoss is the cut arm against the arm with combinations on (the goal needs 0.1 or more, or 3 more lost). The other two columns are wins with combinations on and wins with them cut.

| arm | residentDaysLoss | wins with | wins cut |
|---|---|---|---|
| BASE | -0.058 | 14 | 15 |
| S1P0.5 | -0.027 | 15 | 15 |
| S1P1 | -0.017 | 14 | 15 |
| S1P2 | -0.019 | 14 | 15 |
| S2P0.5 | -0.099 | 13 | 15 |
| S2P1 | -0.065 | 11 | 15 |
| S2P2 | -0.058 | 11 | 15 |
| S3P0.5 | -0.053 | 14 | 15 |
| S3P1 | 0.006 | 13 | 15 |
| S3P2 | -0.017 | 12 | 15 |

- No arm meets the goal, and no Haven was lost on any arm.
- At 16 seeds the goal cannot see what combinations do: the arms move by one or two wins and by a few hundredths of resident-days either way.

## The holdout

- Seeds: 64, 27301-27364, playloop, 150 days, `balance-panel.js`.
- One collector for all three arms: the scripts of tip b1eae5a61d.
- The roots and panels are outside the repo, in D:/owtmp/goal/fights-out/c37hold and c37grid.

| | BASE | S3P1 | S2P1 |
|---|---|---|---|
| Table wins | 55 | 59 | 58 |
| Bearer deaths (player-flagged) | 9 | 8 | 10 |
| Havens lost (village lost) | 2 (27328, 27356) | 1 (27356) | 1 (27356) |
| Sampled hungry residents (hunger 80+) | 0.124 | 0.120 | 0.142 |
| Mean sampled living residents | 17.09 | 17.93 | 17.53 |
| Sampled reserve below 500 kcal | 0.0043 | 0.0003 | 0.0002 |
| Sampled hydration below 25% | 0.033 | 0.038 | 0.040 |
| First bearer alive at day 30 / 60 | 0.969 / 0.938 | 0.938 / 0.906 | 0.938 / 0.906 |
| People in the death record (whose not recorded) | 175 | 198 | 184 |
| of them by a stranger's beam | 34 | 42 | 38 |

- S3P1 shows no slip on wins, bearer deaths, hunger or Havens lost, so it is taken: strength 3 for every family, prices as started.
- S2P1 slips on bearer deaths and hunger.
- To review on S3P1:
  - The first bearer is alive at day 30 on 60 of 64 runs (62 on BASE). The compare marks this regression_watch.
  - The person-death record rises by 23. The record does not say whose these people were. Living residents rise, so they are not mostly Haven's.
- The full compares are cmp-BASE-vs-S3P1.json.gz and cmp-BASE-vs-S2P1.json.gz.

### Which beam the roots carry

All three roots carry the old beam, with BEAM_FLOOR and the x0.7 pieces. BASE is 02c5f4771f; S3P1 and S2P1 are the C37 commit 92735f3f3b with their numbers. None of them has C45 (92e546dac9). The beam deaths below therefore come from C37's runs under the same old beam. They are not C45.

### The 23 extra people in the death record

The panel keeps only counts per kind and cause. A per-death record (who, where, resident or not) is not in it.

| kind:cause | BASE | S3P1 | S2P1 | who it can be |
|---|---|---|---|---|
| person:alien_beam | 34 | 42 | 38 | a fighter on your side falling to a beam (tbPersonFalls takes only player, villager and ally kinds; the bearer is counted as player) |
| villager:(other) | 42 | 50 | 53 | Haven's residents dying off the fight card (monster 32 to 33, aid-runner 2 to 7, Gavel 0 to 3, contest 4 to 2, ...) |
| person:combat | 78 | 88 | 74 | mixed: your side falling (tbPersonFalls) and hostiles you killed (tbHostileFalls). Both are recorded with the same key |
| person:ambush | 12 | 10 | 9 | |
| player (the bearer) | 9 | 8 | 10 | |

- At least 16 of the 23 are on Haven's side or allied: 8 more beam deaths and 8 more residents dying off the card. The other 10 (person:combat) cannot be split from this record.
- The village is bigger on S3P1: 17.9 living residents against 17.1 on average. Even so, beam and off-card deaths per mean resident rise, from 4.4 to 5.1.
- Stranger fights rise too (alien_kit_use 101 to 125). Companion kills nearly double (companion_kill_beat 311 to 611), and so does the veterans' talk of kills (vet_killer_tale 63 to 251). Graves raised fall from 45 to 35.
- Read: stronger combinations make Haven's people fight more and win more, and more of them die doing it. This is a C37 cost, and it is named here.

## The goal stays unmet

synergies-make-or-break is not met by any grid arm. At 16 seeds the goal cannot see synergies. The holdout shows S3P1 is no worse than BASE, which does not prove the goal.

## Fight combinations: how often they turn up (read-only, from the grid's runs.jsonl)

- There are 28 fight combinations. 10 have their own legs from two god paths, and the duo combinations name two paths outright ("A duo of two god paths").
- In a typical run (16 seeds, combinations on):
  - about 18 of the 28 have a leg held by someone in the village (bearer or resident);
  - about 8 have every leg held somewhere in the village;
  - about 9 in 10 of those 8 are two-path combinations (BASE 115 of 127 run-combination pairs, S3P1 114 of 123).
- The run record does not say whether one person holds both legs, and it does not record offers. "Found" by one person cannot be counted from it.
- What stops them is that one person must walk two fight paths. The legs are in the village, but in different people.
- A per-person probe is the next step if wanted. It was not run.

## goals-eval on the tip with C45 and C37 (7229f0b770; SIM-QUEUE line 5b)

- Command: `node scripts/goals-eval.js --par 4` (16 goal seeds, both bots, 90 days, varied landing; confirmation on 64 seeds). The report is goals-report.json.gz.
- Four goals were missed on the screen and met in the baseline: food-limits (capable and playloop), food-solution-power (playloop) and skills-make-or-break (capable).
- None is a confirmed slip:
  - three were met on the confirmation seeds;
  - food-limits (playloop) was missed there, but it is inside the interval (met in 27.9% of resamples), the same as on field's feed-nightly tip earlier today.
- synergies-make-or-break is not met, as recorded above.
