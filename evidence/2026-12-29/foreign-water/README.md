# (c) step 1a: water competes for a foreign fire's hands; thirst by Haven's rule (STAND-INS R2)

The lead 2026-12-29 ((c) step 1): "one shared weighing function, lifted
unchanged from objPick and havenWork, called by both sides, built in three
steps".

Change: d5f586db63 on 7865547a8d. Each grown person weighs a water run
(havenWork.js waterRunWeight, objPick's own weight) against the food trip,
one pick by Haven's top 3 (villager-brain.js vbrainTop3Draw), on their
village's own stream. A run goes to the nearest water within the wild ring
and brings waterCarryL a load; they drink and go thirsty by Haven's rule
(drinkRation, drinkCup, thirstBodyDay: -5 a dry day, no floor).

Holdout: SIM-QUEUE line 38. 64 seeds 64399-64462, 150 days, playloop and
capable, base 7865547a8d vs candidate d5f586db63, one read-only observer for both roots
(world-out/c1a/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/c1a/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 54 | 58 | 38 | 38 |
| reached the full seat | 0 | 3 | 26 | 30 |
| mean last day | 113.89 | 113.80 | 99.73 | 102 |
| Haven roster at the end | 21.53 | 27.59 | 12.06 | 12.91 |
| villages alive | 3.64 | 3.20 | 4.25 | 5.53 |
| village people | 31.62 | 20 | 34.16 | 25.05 |
| foreign people mean HP | 75.69 | 46.47 | 74.79 | 26.61 |
| village famine days a run | 36.97 | 125.33 | 40.50 | 239.44 |
| villages extinct a run | 0.33 | 1.75 | 0 | 0.56 |
| splinter villages | 0.47 | 1.45 | 0.75 | 2.59 |
| raids on Haven | 0.39 | 0.20 | 3.72 | 7.53 |
| raids by a village on Haven's allies or vassals | 0 | 0.03 | 0.97 | 5.30 |
| raids between two foreign villages | 2.42 | 3.44 | 2.34 | 8.92 |
| foreign thirst deaths, all runs | 0 | 232 | 0 | 319 |
| foreign hunger deaths, all runs | 46 | 169 | 14 | 50 |

## What moved, stated plainly: thirst kills

Foreign thirst deaths go from none to 232 over 64 playloop runs (36 runs)
and 319 over 64 capable runs (44 runs); hunger deaths rise too (46 to 169,
14 to 50); villages extinct a run 0.33 to 1.75 (43 of 64 playloop runs lose
a village) and 0 to 0.56.

Traced (world-out/ev/w, reported to the lead): water is not far. On 24
holdout seeds every village has water within 0 to 3 rings (18 L a run at
ring 1, 6 L at ring 3). In one village traced over 140 days, each day's
runs bring what it drinks and the store ends each day at 0; from about day
80 to 100 its pantry reaches 0, as it does on the base with no water rule,
the bodies fail and the loads fall (12 L to 6 L). Hunger stops at 1 HP at
six or fewer (the never-below-six floor, an agent number in R2); thirst has
no floor, as at Haven, so it gives the last blow and is named the cause.
The famine under it is recorded as the living world for now: Haven's
garden runs on garden magic and foreign people hold none, and whether they
should is a question for Steve (docs/OPEN-QUESTIONS.md, 2026-12-29; the
late famine in STAND-INS R2). Step 3 (line 41, evidence foreign-chores)
roughly halves these deaths.

## Wins moving, investigated

playloop 54 to 58 (5 lost, 9 gained); capable 38 to 38 (15 lost, 15
gained). Churn.

## goals-eval

On d5f586db63: three screen misses, none confirmed. food-limits (capable)
met on confirmation (confirm 0.100, 96.9% of resamples); food-limits
(playloop) met (0.111, 62.1%); food-solution-power (playloop) missed on the
confirmation seeds, as in the confirmation baseline. Bands unchanged.
