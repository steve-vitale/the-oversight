# C25: courting in real play, the 64-seed holdout (world lane, 2026-12-28)

Round 6 item 2: find which condition kept courting at 0 and loosen that one.
The diagnostic and the change are in commit 72e86a9063: of rivals.js
_rivalCourts' conditions, the regard line (courtOpinion 20) held it, because an
ally's regard of Haven was under 20 on 4 of 1,042 ally-days. courtOpinion
moved to 29, the lowest quarter of allies' regard (predicted: about 8 runs in 64).

## The holdout

- Seeds 62101-62164 (the world lane's range), playloop, varied landing,
  120 days, under SIM-LOCK (the lead's SIM-QUEUE, line 4).
- Base 4102d0edfd (C27, courtOpinion 20), candidate 72e86a9063 (C25,
  courtOpinion 29), each in its own frozen worktree. They differ only in C25.
- Measure: D:/owtmp/goal/world-out/rivals/measure-courts.js (read only):
  each day every neighbour fire's road, whether it is Haven's ally, its regard
  of Haven and its ties; the rivals' courting log; allies, roster and the
  run's end. Analysis: D:/owtmp/goal/world-out/courts/analyze-hold.js;
  summary.json.gz is its output. Raw runs stay in D:/owtmp/goal/world-out/courts/h.

## What it shows

| Measure | Base | C25 |
|---|---|---|
| Runs with an ally of Haven | 22 | 22 |
| Runs where a rival courted an ally | 1 | 9 |
| Courtings begun / allies taken / allies kept | 1 / 1 / 0 | 10 / 9 / 1 |
| Allies at the end, all runs | 40 | 39 |
| Median regard of an ally | 37 | 40 |
| Runs over within the run | 60 | 59 |
| Median last day | 101 | 101 |
| Median roster at the end | 23 | 23 |

Paired: 8 runs gained a courting, none lost one. One run ended with one ally
fewer (62105: its only ally was taken on day 61). Run length moved in 5
pairs, 3 longer and 2 shorter (62101 -5 days, 62108 +7, 62125 +6, 62148 +30
and not over, 62152 -6); roster at the end moved by 2 or less in 5 pairs.
In 62158 the ally's regard recovered and it was kept.

## Reading

Courting now happens in real play: 9 runs of 64 instead of 1, near the
prediction. Each takes an ally into a rival's alliance after its answer days,
unless Haven's standing with it recovers. Nothing else moved beyond the noise
of five pairs. No slip.
