# C48: a rival's Table seat waits for wave 5 to arrive, the 64-seed holdout and goals-eval (world lane, 2026-12-28)

The lead's order, 2026-12-28 (general rule over special case: a rival's seat
follows the same rule Haven's does). The change is commit 6aa827912c
(renumbered from C47 in 43f1b24a56): rivals.js seats a rival only once
unlockedWave() has reached migration.rivals.seatWave (5), the lesser seat's
last wave bar. Rivals face no waves, so arrival is their form of that bar; the
14 days at National stay as the rival's own readiness. Its proof
(test-rivals.js, mutants rival-seat-no-wave-bar and rival-seat-wave-one-short,
check-wired, quick with only the known 7 failing) is in that commit.

## The holdout

- Seeds 62201-62264 (fresh, the world lane's range), capable and playloop,
  varied landing, 150 days, SIM-QUEUE line 17 (slot SIM-LOCK-3, 6 processes).
  150 days, not goals-eval's 90, because wave 5 arrives on day 87 at the median.
- Base c3f45f63b3, candidate 6aa827912c, each in its own frozen worktree; the
  harness and policies are identical between them.
- One observer for both roots: D:/owtmp/goal/world-out/c47/measure.js (read
  only). Each day: tableSeat, wave-5 kinds faced (its detail), unlockedWave,
  whether Haven had sat. At the end: rivalFirsts, waveArrivals, the win.
- "Table lost to a rival": a rival seat first, that is, a rival seated before
  Haven sat. Haven's own seat is untouched (table.js); it may still sit and win.
- "The gap": a rival seat first on or after wave 5's arrival and before Haven's
  first wave-5 kind faced (or Haven never faced one).
- Analysis: analyze.js; summary.json.gz holds its output and the goals-eval
  report. Raw runs are in D:/owtmp/goal/world-out/c47/h (256 runs, 0 errors).

## What it shows

| Measure (64 runs each) | playloop base | playloop C48 | capable base | capable C48 |
|---|---|---|---|---|
| Wins | 56 | 56 | 40 | 40 |
| Table lost to a rival (rival seat first) | 54 | 54 | 55 | 55 |
| Median rival seat day | 82 | 90 | 80 | 90 |
| Rival seat before wave 5 arrived | 33 | 0 | 36 | 0 |
| Rival seat in the gap | 14 | 46 | 11 | 43 |
| Of the lost, Haven sat anyway / won anyway | 50 / 49 | 50 / 49 | 54 / 36 | 54 / 36 |
| Haven's lesser seat (runs, median day) | 59, 100 | 59, 100 | 59, 92 | 59, 92 |
| Haven's full seat (runs, median day) | 0 | 0 | 33, 98 | 33, 98 |
| Wave 5 arrived (runs, median day) | 63, 87 | 63, 87 | 60, 87 | 60, 87 |
| Haven's first wave-5 kind faced (median day) | 94 | 94 | 92 | 92 |

Per seed, nothing changed between the roots: no win gained or lost, no lesser
seat gained or lost, no Table lost to a rival gained or gone, on either policy.

The bar does what it says: no rival seats before wave 5 exists (69 such seats
before, 0 after). It does not change who gets there first. Those seats move
8 to 10 days later, into the gap between wave 5's arrival (day 87) and Haven
facing its first wave-5 kind (day 92 to 94), and Haven's lesser seat comes
later still (day 92 to 100). So the gap matters: it now holds most rival
firsts (46 of 54 playloop, 43 of 55 capable). The share of runs a rival takes
first stays about 0.85, above rivals-matter's 0.4-0.8 band; the bar alone
does not bring it in.

## goals-eval on 6aa827912c (bands unchanged)

16 goal seeds, 90 days, varied landing, --par 6, with confirmation on 64
seeds. Slipped: none. Four screen misses (food-limits capable and playloop,
food-solution-power playloop, skills-make-or-break capable) were not
confirmed on the confirmation seeds. rivals-matter on the goal seeds:
capable 0.813, playloop 1.0 (c3f45f63b3's line-15 run: 0.875 and 0.938);
it was not met before and is not met now. Output: D:/owtmp/goal/world-out/c47/goals.
