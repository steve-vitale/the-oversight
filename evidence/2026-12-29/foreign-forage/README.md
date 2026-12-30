# P2 foraging: a foreign fire eats what its people's work brings (STAND-INS R2)

The lead 2026-12-29 (P2 foraging): "Use foodWorkPick weights against
Haven's 0.05 threshold. foodTripCatch on rivalStrip ground, one take per
trip, with workerBody reading their own body. Remove the hands-out roll and
the 60% ranged food."

Change: 4cbfe3ae43 on 713adf9c98. Each grown person weighs food work by
Haven's foodWorkPick against their fire's own need; those who go bring home
a food trip's pay (foodTripCatch) on their ground (rivalStrip), one take a
trip. No roll and no ranged 60%.

Holdout: SIM-QUEUE line 34. 64 seeds 64200-64263, 150 days, playloop and
capable, base 713adf9c98 vs candidate 4cbfe3ae43, one read-only observer for both roots
(world-out/p2c/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/p2c/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 61 | 59 | 42 | 35 |
| reached the full seat | 0 | 0 | 34 | 28 |
| mean last day | 111.55 | 110.45 | 102.67 | 98.33 |
| Haven roster at the end | 21.47 | 19.56 | 12.59 | 12.88 |
| villages alive | 3.55 | 3.70 | 3.55 | 3.50 |
| village people | 36.03 | 36.72 | 36.59 | 36.36 |
| village famine days a run | 11.98 | 14.22 | 2.39 | 0.11 |
| village deaths a run | 0 | 0.06 | 0 | 0 |
| splinter villages | 0.25 | 0.27 | 0.05 | 0 |
| raids on Haven | 0.12 | 0.23 | 2.50 | 2.28 |
| raids between two foreign villages | 0.34 | 0.61 | 0.22 | 0 |
| foreign food takes a run | 509.30 | 662.56 | 313.61 | 376.30 |
| takes on shared ground | 50.34 | 147.42 | 14.94 | 49.92 |
| held places cleared | 3.75 | 3.75 | 3.47 | 3.23 |

What moved as intended: their food now comes from their work: takes a run
509 to 663 (playloop) and 314 to 376 (capable), and three times as many on
shared ground (50 to 147, 15 to 50). capable's neighbours almost never go
hungry (famine days 2.4 to 0.1); playloop's go hungry a little more often
(12.0 to 14.2), where Haven's player takes more of the shared ground.

## Wins moving, investigated

playloop 61 to 59 (4 lost, 2 gained). capable 42 to 35 (17 lost, 10
gained), and the full seat 34 to 28 runs. A sign test on 27 changed seeds
gives about p = 0.25: churn with a tilt, not a clear effect. All the
same, wins moving is a warning, so I traced it. I reran five lost seeds
(64201 64207 64212 64218 64225) on the candidate, and one (64212) on the
base, recording the Table's close record (world-out/ev/p):

- Each lost run was 'downgraded': the bearer went to the Table and failed
  the door they chose (beloved in 4, witness in 1) by 1 to 7 points.
- In all five the late-war terms read nothing: veterans 0 and wave-4/5
  deeds 0 to 4, where the base's won run in 64212 had veterans 4 and
  lateKills 9. Two seeds took the full seat sooner (64212: day 105 against
  the base's lesser seat on day 126), so the bearer sat before the late war
  that pays that door.
- In three of them (64201 64212 64218) raids on Haven were 3 on the
  candidate against 1, 0 and 3 on the base. capable's mean last day fell
  102.7 to 98.3.

Reading: fed neighbours change when capable's run reaches the Table, and
capable picks a door without weighing late-war deeds it does not have. That
is a bot's choice on a changed world, not a defect in the foraging rule.
Reported, not tuned; recorded in STAND-INS (Lower) as a bot gap (the lead
2026-12-29). Later lines (36 and on) put capable at 40 to 43 wins
on other seeds.

## goals-eval

On 4cbfe3ae43: food-limits (playloop) met on confirmation (confirm 0.044,
80.1% of resamples), back from the slip it inherited. skills-make-or-break
(capable) missed on the confirmation seeds, but met in 14.7% of resamples
(the interval reaches the threshold): not confirmed. Bands unchanged.
