# What brings a titan closer (w14, 2026-12-23)

A titan used to start, be named and be found on daily draws. It now comes a step
closer each dawn: its own pace, plus what the run gives it, less what holds it
back. Weights are in `src/data/titans.json` `_omens`; the code is `titanPull` in
`src/js/titans.js`. The line that announces each step says the strongest cause.

| Titan | Comes on for | Holds back for |
|---|---|---|
| The Herald | fires that answer to Haven | fires going out in famine |
| The Nielsen | eyes on Haven | days with nothing worth watching |
| The Finale | an eventful week; another titan fallen | another still standing |
| The one held for Overtime | the Table's chair left empty | |

People out in the world and allied fires help to name and find one. They do not
bring it on.

## Pace against the old draws

The reach bot, 180 days. The omen's own day to the day it is found, in days.

| | Old, 82201-82216 | New | Old, 14001-14016 | New |
|---|---|---|---|---|
| Omen to found, median | 10 | 10 | 10 | 10.5 |
| Omen to found, mean | 10.4 | 10.7 | 11.0 | 10.8 |
| Omen to named, mean | 5.7 | 6.0 | 6.6 | 6.2 |
| Herald, median (longest) | 10 (14) | 10.5 (12) | 10.5 (20) | 10 (16) |
| Finale, median (longest) | 9 (15) | 12 (21) | 11 (22) | 12 (13) |
| Nielsen, median (longest) | 11 (13) | 9 (13) | 10 (13) | 10 (13) |

Runs of 16 that found and fought each one:

| | Old, 82201-82216 | New | Old, 14001-14016 | New |
|---|---|---|---|---|
| Herald found / fought / slain | 15 / 15 / 15 | 16 / 15 / 15 | 16 / 16 / 16 | 15 / 14 / 14 |
| Finale found / fought / slain | 14 / 13 / 6 | 16 / 15 / 1 | 15 / 15 / 5 | 14 / 13 / 7 |
| Nielsen found / fought / slain | 13 / 6 / 6 | 16 / 1 / 1 | 13 / 6 / 6 | 13 / 7 / 7 |
| Network summoned | 6 | 1 | 5 | 7 |

**Reading.** The average pace is today's. The Finale now takes a day or two longer
to find than it did, and the Nielsen a little less. Finales slain fell from 6 to 1
on one set and rose from 5 to 7 on the other: 11 of 32 before, 8 of 32 after. That
fits noise, but a small loss is not ruled out.

**How the weights were set.** Fitted on 14001-14008 against what the old draws
expect. The first run on 82201-82216 then came out a day and a half slow (mean
12.2), because the fit counted the omen's own day and the game does not. The two
thresholds were lowered for that (named 13.5 to 12, found 25 to 22) and both sets
run again. So neither set is fully unseen; the table is a check, not a blind test.

## Which causes spoke

In the 32 new runs, how many runs heard each cause given as the reason: fires
answering 32, eyes on Haven 30, the empty chair 30, an eventful week 23, a titan
fallen 22, another still standing 2. Never heard: fires going out, nothing worth
watching. Both work in the test; these runs never made them the strongest.

Not changed: once found, an unanswered titan still raids or strikes on a 45%
draw every fifth day (`titanEscalate`).

Test: `scripts/godpath/test-omen-causes.js`. Mutants `omen-drawn-again`,
`omen-named-without-reason`. `pace.json.gz` has each run's dates and causes.
