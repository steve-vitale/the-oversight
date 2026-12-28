# Make-or-break scoring: a win holds (lane fights, 2026-12-28)

The fault (evidence/2026-12-28/c15-why): abilities-, skills- and synergies-make-or-break read
each pair of runs over a window that ends at the pair's first win. A win therefore counts for nothing.
Stripping System abilities cost 10 of 11 Table wins, and the goal read -0.007.

The change (the lead's call), in scripts/goals-eval.js (pairWindowHeld, pairRdHeld, used by strip()):
a won run counts as surviving to its partner's end and keeps the people it had at the win.
- When one run of a pair wins and the other does not, the window is the other run's. A fallen run is
  read to its horizon, with zero people after the fall.
- When both runs won, the pair is cut at the first win, as before.
- food-limits and info-both-ways keep the 2026-12-23 cut.

Pass marks and seeds did not move. Reports print the old cut (residentDaysLossCut) and each arm's wins.

Re-read on the same 64 cached runs (non-goal seeds 9501-9516, playloop, varied landing; runs from
evidence/2026-12-28/c15-ablation; `goals-eval --from`):

| goal | old cut | new (win holds) | mark | met old / new | wins none / stripped |
|---|---|---|---|---|---|
| skills-make-or-break | 0.109 | 0.112 | 0.1 | yes / yes | 11 / 9 |
| abilities-make-or-break | -0.007 | 0.078 | 0.1 | no / no | 11 / 1 |
| synergies-make-or-break | -0.051 | -0.031 | 0.1 | no / no | 11 / 13 |

lostMore (Havens lost) is unchanged: +1 for abilities, -1 for skills and synergies; mark 3.
With the win held, abilities still read under the mark. Many stripped twins hold about as many people
as the winner had at its win (9508, 9510, 9513 and 9516 end with as many or more), so holding that count adds little.
The stripped runs' cost shows in deaths, hunger and the lost Table, not in head-count.

Not chosen: the win as its own term (pairs won with everything and not stripped, minus the reverse,
against lostMoreMin 3). It would read +10 for abilities. That rule was picked before the re-read was
seen; changing it now would be choosing the rule by its result. It is left for the lead.

Proof: scripts/test-goals-win-holds.js (14 checks, quick list). Its control is the old cut on a
constructed pair where the full run wins and the stripped run does not. The mutant
goals-make-or-break-win-cut restores the old cut and is killed. test-goals-pair-window.js still
passes 16/16. Summary: goals-report.json.gz.
