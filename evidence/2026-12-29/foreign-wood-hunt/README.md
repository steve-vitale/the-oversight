# Foreign fires cut wood and hunt by Haven's rules (steps 1b and 2)

Steps 1b and 2 of (c): a foreign fire's wood comes from Haven's own
woodJobsFor/hearthBurnFor/havenCutLogs, and its hunters go out by
hunterHome, read from where the village lives. Commits bdf24ef7f7 (wood) and c341ae665b (hunting), on
87ac582287 (which holds step 1a). No new numbers.

SIM-QUEUE line 39 was first marked done without ever running. The word was
removed and the line was rerun from world-out/c12/run.sh; these are the
numbers from that rerun.

Holdout: SIM-QUEUE line 39. 64 seeds 64465-64528, 150 days, playloop and
capable, base 87ac582287 vs candidate c341ae665b, one read-only observer for both roots
(world-out/c12/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/c12/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 55 | 51 | 42 | 39 |
| reached the full seat | 1 | 0 | 37 | 27 |
| mean last day | 124.12 | 116.70 | 98.94 | 97.77 |
| Haven roster at the end | 29.80 | 29.91 | 13.41 | 13.59 |
| villages alive | 2.72 | 2.89 | 5.19 | 5.14 |
| village people | 17.31 | 17.25 | 25.75 | 24.77 |
| foreign people mean HP | 42.26 | 42.21 | 32.20 | 30.74 |
| village famine days a run | 159.56 | 149.94 | 216.95 | 232.94 |
| villages extinct a run | 2.34 | 2.27 | 0.56 | 0.64 |
| splinter villages | 1.64 | 1.73 | 2.33 | 2.36 |
| raids on Haven | 0.14 | 0.12 | 6.95 | 6.75 |
| raids by a village on Haven's allies or vassals | 0 | 0 | 4.81 | 4.59 |
| raids between two foreign villages | 3.56 | 3.62 | 7.70 | 7.55 |
| foreign thirst deaths, all runs | 335 | 330 | 310 | 363 |
| foreign hunger deaths, all runs | 153 | 155 | 53 | 44 |

## Reading

The foreign world barely moves: mean HP 42.3 to 42.2 and 32.2 to 30.7, thirst
deaths 335 to 330 and 310 to 363, hunger deaths 153 to 155 and 53 to 44.
Haven's wins drop at churn level: playloop 55 to 51 (9 seeds lost, 5 gained),
capable 42 to 39 (14 lost, 11 gained). That drop is why line 41's base, on the
same root but different seeds, scores 51.

Capable's full seat 37 to 27 (15 lost, 5 gained, sign test p about 0.04) is the
one move worth tracing. Three lost-full seeds (64465 64474 64483) were rerun on
both roots, and the seat terms were read at the end (seatTrace in
summary.json.gz; probe world-out/ev/s/measure.js). On the base, all three took
the full seat on days 103 to 118, with 3 to 4 crises, rank global and a
capstone (feast_embassy or military_tribute). On the candidate, capable took
the lesser seat early (64465 on day 87) or no seat at all (64474 ended on day
83). It did so while the full gate read short on waves or crises (2 of 3), with
no capstone yet and rank only national. Raids on Haven in those seeds fell (5
against 8, 5 against 11), but across all 64 seeds raids are unchanged (6.95 to
6.75). No world mechanism from 1b or 2 to Haven's crises was found. It is the
capable bot's hold rule: it takes the lesser seat early when the full seat
looks far off, so its seat moves with when crises arrive. This is recorded
under Lower in docs/conversion/STAND-INS.md as the capable bot gap, next to
line 34. Not tuned (the lead, 2026-12-29). Step 3 (line 41,
evidence/2026-12-29/foreign-chores) takes the full seat from 23 to 32.

## Goals

goals-eval --par 6 on c341ae665b exit 0, with no confirmed slip.
Screen misses: food-solution-power (playloop) and skills-make-or-break
(playloop). food-solution-power also missed on the confirmation seeds, as the
confirmation baseline did. skills-make-or-break missed on the confirmation
seeds but met in 18.7% of resamples (the interval reaches the threshold), so
it is not confirmed. Bands unchanged. Log lines: summary.json.gz `goals`.
