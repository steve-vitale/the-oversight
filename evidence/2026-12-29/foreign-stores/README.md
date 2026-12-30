# P2 part 2: foreign stores, lessons and years by Haven's rules (STAND-INS R2)

Change: 713adf9c98 on d3178db2b6. A foreign person learns only by their work,
as Haven's people do; nobody dies of their years in a run, as at Haven; a
foreign store holds what Haven's starts at (food.js pantryCapKcal). Gone:
learning as a 30% roll, old age as a 0.5% roll past 75, and the 4-day food
cap a head.

Holdout: SIM-QUEUE line 33. 64 seeds 64129-64192, 150 days, playloop and
capable, base d3178db2b6 vs candidate 713adf9c98, one read-only observer for both roots
(world-out/p2b/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/p2b/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 62 | 63 | 39 | 40 |
| reached the full seat | 2 | 2 | 25 | 25 |
| mean last day | 117.36 | 115.73 | 100.33 | 100.31 |
| Haven roster at the end | 21.67 | 21.84 | 12.66 | 12.64 |
| villages alive | 3.56 | 3.47 | 3.44 | 3.42 |
| village people | 34.47 | 34.39 | 35.41 | 35.36 |
| village famine days a run | 24.52 | 21.44 | 1.38 | 1.36 |
| village deaths a run | 0.08 | 0.08 | 0 | 0 |
| splinter villages | 0.44 | 0.36 | 0.02 | 0 |
| raids on Haven | 0.22 | 0.20 | 2.34 | 2.30 |
| raids between two foreign villages | 0.61 | 0.53 | 0.02 | 0.03 |
| foreign people mean HP | 96.14 | 96.54 | 99.69 | 99.69 |
| population vs roster drift | 3.19 | 2.88 | 0.08 | 0 |

What moved: village famine days a run 24.5 to 21.4 (playloop), splinters
0.44 to 0.36, the population/roster drift 3.2 to 2.9 (and 0.08 to 0 on
capable). Small, as expected: the cap and the lessons change little in 150
days.

## Wins moving, investigated

playloop 62 to 63 (2 seeds gained, 1 lost), capable 39 to 40 (one gained,
none lost). Nothing to trace.

## goals-eval

On 713adf9c98: food-limits (playloop) missed on the screen and on the
confirmation seeds, but met in 27.3% of resamples (the interval reaches the
threshold): not confirmed (confirm 0.018). skills-make-or-break (capable) was
met on confirmation. Bands unchanged.
