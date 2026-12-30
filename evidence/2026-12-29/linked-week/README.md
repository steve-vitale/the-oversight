# P2 linked week: a linked village lives its week by the daily rule (STAND-INS R2)

The lead 2026-12-29: "_linkedVillageWeek: fold it into the same rule now, as
part of P2 ... It's a second copy of a stand-in, and general rule beats
special case."

Change: 7865547a8d on 549064d936. game.js _linkedVillageWeek lives a linked
village to the last night by the same daily rule (_villageLiveTo) before its
tribute is asked. Gone: the linked village's light week (its own forage
roll, ranged 60%, the 4-day cap again, and its day watermark jumped 7
ahead).

Holdout: SIM-QUEUE line 37. 64 seeds 64331-64394, 150 days, playloop and
capable, base 549064d936 vs candidate 7865547a8d, one read-only observer for
both roots (world-out/lw/measure.js). Then goals-eval on the candidate.
Summary: summary.json.gz. Raw runs were in world-out/lw/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 55 | 56 | 37 | 36 |
| reached the full seat | 1 | 0 | 33 | 29 |
| mean last day | 121.39 | 111.39 | 98.12 | 93.86 |
| Haven roster at the end | 19.47 | 21.27 | 13.05 | 12.94 |
| villages alive | 3.66 | 3.78 | 3.61 | 4.47 |
| village people | 36.98 | 32.58 | 36.41 | 34.22 |
| foreign food takes a run | 651.41 | 2083.44 | 354.62 | 1759.91 |
| foreign people mean HP | 98.43 | 78.01 | 99.17 | 71.25 |
| village famine days a run | 7.12 | 34.45 | 4.77 | 52.89 |
| village deaths a run | 0.09 | 0.94 | 0 | 0.27 |
| villages extinct a run | 0.03 | 0.22 | 0 | 0 |
| splinter villages | 0.14 | 0.45 | 0.06 | 0.92 |
| raids on Haven | 0.34 | 0.12 | 2.50 | 3.83 |
| raids by a village on Haven's allies or vassals | 0 | 0 | 0 | 1.47 |
| raids between two foreign villages | 0.25 | 2.41 | 0.09 | 2.53 |
| village pairs that know each other | 4.05 | 5.58 | 3.73 | 7.70 |
| hunger deaths, all runs | 6 | 60 | 0 | 17 |

## What moved, stated plainly

The linked villages now live every day of their week where they used to
skip it with a light roll. That is the intended change, and it makes the
world harsher for them: foreign food takes a run 651 to 2,083 (playloop)
and 355 to 1,760 (capable); village famine days 7.1 to 34.5 and 4.8 to 52.9;
foreign mean HP 98 to 78 and 99 to 71; hunger deaths among foreign people 6
to 60 and 0 to 17 over 64 runs. Hungry villages press on each other and on
Haven: raids between two foreign villages 0.25 to 2.41 and 0.09 to 2.53;
raids on Haven 2.5 to 3.8 for capable (0.34 to 0.13 for playloop). The late
famine itself is not new: on the line 38 base root a foreign fire's
pantries reach 0 from about day 50 to 100 as the season and the curve cut
foraging (0.90 to 0.40 by day 90) and their bodies fail, where Haven is
carried by its garden (world-out/ev/f; reported to the lead as a Haven
means the foreign fires lack). Accepted by the lead 2026-12-29: these
effects stand with a clean goals-eval.

## Wins moving, investigated

playloop 55 to 56 (3 lost, 4 gained); capable 37 to 36 (11 lost, 10
gained). Churn both ways.

## goals-eval

On 7865547a8d: five screen misses, none confirmed on the 64 confirmation
seeds. food-limits (playloop) met; food-solution-power (playloop) met (the
confirmation baseline missed it); skills-make-or-break (capable) missed but
met in 24.5% of resamples (the interval reaches the threshold);
skills-make-or-break (playloop) met; run-length (capable) met. Bands
unchanged.
