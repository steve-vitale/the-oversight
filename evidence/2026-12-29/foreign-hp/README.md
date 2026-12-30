# P2 part 1: foreign people have real HP (STAND-INS R2, the hunger-death roll)

Steve 2026-12-29: "Rivals need to play the game like any other village."

Change: 551c890df8 and its follow-up d3178db2b6. A foreign person has real
HP. Haven's famine (-4 a hungry day) and mending (+3 a fed day) are the same
rule for them (famineBodyDay), and they are hurt through hurtVillager. Gone:
a hunger death as a 30% roll.

Holdout: SIM-QUEUE line 32. 64 seeds 64065-64128, 150 days, playloop and
capable, base d84ee9eeaa vs candidate d3178db2b6, one read-only observer for both roots
(world-out/p2/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/p2/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 62 | 63 | 42 | 42 |
| reached the full seat | 2 | 3 | 31 | 31 |
| mean last day | 108 | 108.05 | 101.67 | 101.89 |
| Haven roster at the end | 20.42 | 20.56 | 13 | 12.97 |
| villages alive | 3.50 | 3.58 | 3.62 | 3.64 |
| village people | 36.33 | 36.64 | 37.06 | 37.20 |
| village famine days a run | 6.02 | 6.22 | 3.17 | 3.27 |
| village deaths a run | 0.31 | 0 | 0.17 | 0 |
| splinter villages | 0.05 | 0.09 | 0.08 | 0.09 |
| raids on Haven | 0.36 | 0.42 | 2.64 | 2.75 |
| raids between two foreign villages | 0.16 | 0.22 | 0.09 | 0.14 |
| foreign people mean HP | 100 | 99.24 | 100 | 99.36 |
| foreign people hurt (end) | 0 | 0.92 | 0 | 0.73 |

What moved as intended: no foreign person dies of a roll now (base: 20
hunger deaths over 64 playloop runs and 11 over 64 capable runs; candidate:
none). Their hunger shows as HP instead (mean 99.2 and 99.4 at the end).

## Wins moving, investigated

playloop 62 to 63 (one seed gained, none lost), capable 42 to 42 (no seed
changed). Nothing to trace.

## goals-eval

On d3178db2b6: food-limits (playloop) confirmed as a slip (confirm
residentDaysGain 0.004, met in 0%). This root sits on R6/R7 and lead
5a8b3cb553, whose base already slips the same goal (line 40, evidence
fires-between: confirm 0.019 on P1 + 5a8b3cb553 alone); not attributable to
this change. skills-make-or-break (capable) was met on confirmation. Bands
unchanged.
