# P1: every village lives every day from day 0 (C50, STAND-INS R1)

Steve 2026-12-29: "Rivals need to play the game like any other village."

Change: 25c44173f8 on 9866ae3414. Every village lives its own day each night,
met or not, from its own seeded stream; "generated" only says what Haven has
seen. Gone: the flat 120 kcal drain and the 10-day turf famine for unmet
villages, the replay with dice on approach, the "unapproached" ground strip,
and the generated filter on havens trying held places.

Holdout: SIM-QUEUE line 24. 64 seeds 62301-62364, 150 days, playloop and
capable, base 9866ae3414 vs candidate 25c44173f8, one read-only observer for
both roots (world-out/p1/measure.js). Then goals-eval on the candidate.
Summary with all panels: summary.json.gz. Raw runs were in world-out/p1/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 63 | 62 | 43 | 41 |
| reached the full seat | 0 | 1 | 40 | 28 |
| mean first lesser seat day | 103.1 | 109.5 | 92.8 | 92.9 |
| mean last day | 102.6 | 110.0 | 99.2 | 94.5 |
| Haven roster at the end | 23.1 | 19.8 | 12.3 | 12.0 |
| villages alive | 3.48 of 4.30 | 3.69 of 3.75 | 3.83 | 3.66 |
| village people | 32.3 | 36.3 | 37.3 | 36.4 |
| village famine days a run | 51.2 | 7.6 | 13.6 | 2.6 |
| village days behind the clock (sum) | 3,316 | 80 | 1,256 | 0 |
| splinter villages | 0.73 | 0.19 | 0.27 | 0.09 |
| held places cleared | 3.38 | 3.56 | 3.23 | 3.17 |
| runs with a rival first (information only) | 55 | 59 | 57 | 55 |

What moved as intended: villages no longer lag the clock or starve from the
stand-in drain (famine days 51 to 8 and 14 to 3). Fewer starving villages
split (splinters down).

## Wins moving, investigated

Wins: playloop 63 to 62, capable 43 to 41: inside run-to-run churn (capable:
24 runs lost the full seat, 12 gained it).

The capable full seat fell, 40 to 28 runs, and among wins 29 full and 14
lesser became 19 full and 22 lesser. This is about two standard errors, so I
traced it. In six seeds that lost the full seat (62307 62320 62329 62332
62340 62347), read at the day the lesser seat opened on each root
(world-out/p1/diag.js, summary.json.gz fullSeatDiag):

- On the candidate, every one is short on crises (2 of the 3 the full seat
  needs). On the base, every one had 3 or 4 crises.
- The missing crisis is the schism in 4 of 6 (betrayal.js: fired when Haven
  exiles one of its own, by moot or the freeloader vote).
- Waves are short on both roots (w5 1 of 2), so the full seat waited on later
  waves either way. capable's hold rule (holdsForFullSeat) then sits the
  lesser seat sooner when the full seat looks farther off.

Reading: in the base, unmet villages starved on the stand-in drain and sent
refugees to Haven (playloop's roster is 3 people larger in the base). Some of
those refugees were voted out, and the exile was a crisis toward the full
seat. With villages fed by their own real days, fewer refugees come, so there
are fewer exiles and the schism crisis comes less often. The full seat leaned on the
stand-in's starvation. This is not tuned here. It is reported for whoever
owns the crisis gate (STAND-INS: the crises bar counts any three).

## goals-eval on 25c44173f8

Bands unchanged. Two goals missed on the 16 screen seeds that the baseline met:
food-limits (playloop) and skills-make-or-break (capable). Neither is confirmed
on the 64 confirmation seeds: both are met there. So no goal slipped.
rivals-matter is information only.
