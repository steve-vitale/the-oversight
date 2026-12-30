# R6/R7: one drive between any two fires (STAND-INS R6, R7, half of R10)

Steve 2026-12-29: "Rivals need to play the game like any other village."

Change: f68756fb94 and its follow-up e323732a6c, on P1 (25c44173f8) merged
with lead 5a8b3cb553. Demands, yokes, raids, answers and courting between
any two fires come out of one drive (raidSources.js villageDriveToward):
the shared-ground strain, the demander's own hunger and the other's
surplus. Gone: feuds that start only when Haven sows them, tribute at a
fixed 400 kcal a head every 7 days, yokes at 0.25 of stores, and
courtOpinion's moved line.

Holdout: SIM-QUEUE line 29. 64 seeds 64001-64064, 150 days, playloop and
capable, base 94d8d65295 (P1 + 5a8b3cb553, no R6/R7) vs candidate
f338cff502 (the same + R6/R7), one read-only observer for both roots
(world-out/r67/measure.js). Then goals-eval on the candidate, and line 40:
goals-eval on the base alone for the one goal that slipped. Summary:
summary.json.gz. Raw runs were in world-out/r67/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 62 | 62 | 45 | 44 |
| reached the full seat | 1 | 1 | 32 | 33 |
| mean last day | 107.2 | 107.7 | 102.2 | 102.2 |
| Haven roster at the end | 21.0 | 21.0 | 13.3 | 13.3 |
| villages alive | 3.64 | 3.64 | 3.58 | 3.56 |
| village pairs that know each other | 0 | 3.78 | 0 | 3.36 |
| village pairs with a grudge | 0 | 1.31 | 0 | 0.69 |
| raids between two foreign villages | 0 | 0.22 | 0 | 0.03 |
| raids on Haven | 0.19 | 0.17 | 2.61 | 2.61 |
| roads built | 3.70 | 0.13 | 3.58 | 0.03 |
| village famine days a run | 9.2 | 8.7 | 3.7 | 3.7 |

What moved as intended: villages come to know each other and hold grudges
between themselves, and two foreign fires now raid each other. Roads, which
the old feud code built as a side effect, are no longer built by it.

## Wins moving, investigated

playloop 62 to 62 (no seed changed); capable 45 to 44 (one seed lost, none
gained). Inside run-to-run churn; nothing to trace.

## goals-eval

On the candidate: two screen misses. skills-make-or-break (capable) was met
on the 64 confirmation seeds. food-limits (playloop) was confirmed as a slip:
confirm residentDaysGain 0.006, met in 0% of resamples.

Line 40 asked whether the slip comes from R6/R7 or was already there. The
base root alone (P1 + lead 5a8b3cb553, no R6/R7) also slips: screen -0.014,
confirm 0.019, met in 0.2% of resamples, "SLIPPED (confirmed)". P1 alone
(line 24, 25c44173f8) met it: confirm 0.046, met in 58.9%. So the slip came
in with lead 5a8b3cb553 (the long lane's C31-C35), as other lanes also found;
R6/R7 lowered the number a little more (0.019 to 0.006) on a base that
already slips, and was not traced further (the lead 2026-12-29: "If the base
slips as well, don't trace it inside your lane"). Later on this branch, P2
foraging (line 34) took it back to met (confirm 0.044) and R11 (line 36)
kept it met (0.054). Bands unchanged.
