# Haven gate 16: terms (w8, 2026-12-25; terms approved by the lead before any run)

What is measured: the Haven gate fix (agent/w8-haven-exit) in whole runs. A
monster that chased the bearer in through Haven's gate is put back outside
with its wounds (havenGateRestore). The roaming cap now thins unhurt
strangers first and nothing in view. A monster put back at the gate has lost
the bearer for the one step out only.

## Arms and runs

- base: 73d77a9159 (the branch's base, before the fix)
- candidate: e4656d6780 (gate fix 4d9d28efe7, census ae7e3f7738, cap order
  and one-step quiet e4656d6780)
- One frozen root per arm, built from `git archive` and checked with
  verify.py: zero undeclared differences. The probe (scripts/gprobe.js, a
  copy of the tribute 16's hprobe10.js plus read-only gate counts) is
  declared.
- Seeds 81301-81316 (unspent, not goal seeds). Policies playloop and
  capable-answers. 120 days, SIM_LANDING=varied. 64 runs, 2 at a time,
  launched after the tribute 16's base arm ends.
- Read once, at the end. Raw output stays on D:; this folder gets this
  README, the results and a gzipped summary.

## Harm rule (the standing one)

Harm is either bot showing a paired 95% bootstrap interval that lies wholly
on the bad side for:
- shared-window resident-days, or
- lost Havens.

Deaths and every count below are reported, not verdicts.

## Report order

1. **Exposure first.** Gate restores per run, and the number of runs in
   which any happened. If this is small, the 16 cannot speak to safety, and
   the claim rests on the staged tests (test-haven-gate-restore.js 37/37).
2. **The harm guards** (above).
3. **Deferred thinning.** How long the roaming count stayed above the cap
   because thinning was deferred:
   - the days over the cap;
   - the longest spell over the cap;
   - whether the bearer was within 2 squares of Haven on those days.

   If a bearer who stays near home can hold the count above the cap for
   days, that is how a ring would build, and it is fixed before the 64.
4. **Watched counts:**
   - monsters within 2 squares of Haven per day (median and max);
   - fights begun on the first step out of Haven;
   - deaths in those fights;
   - flees ending inside Haven;
   - of the monsters put back, how many were met again, how many were
     thinned before being met, and how many left the world another way;
   - thinnings while monsters were in view;
   - days Haven was ringed (every open neighbour held a monster);
   - fights and flees in total.

## Results (read once, 2026-12-25)

64 of 64 runs, none missing. Base 73d77a9159 and candidate e4656d6780 were
each run from a verified frozen root (zero undeclared differences). gprobe
was checked against hprobe10 on 79801 for both bots: identical apart from
its gate field. summary.json.gz holds the summary and every run's gate
counts. Raw output stays at D:/owtmp/w8/g16/out.

### 1. Exposure

| | playloop | capable-answers |
|---|---|---|
| gate restores, candidate | 3 | 7 |
| runs with any restore (of 16) | 3 | 6 |
| flees ending inside Haven, base / cand | 9 / 21 | 22 / 23 |

Base has no restore (the function is new). Ten restores in 32 candidate
runs is thin. **The 16 cannot speak to the restore's safety.** That claim
rests on the staged tests (test-haven-gate-restore.js 37/37, which fails 9
on the old game.js). What the 16 does measure is the change that touches
every run: the cap's new order, the in-view deferral and the one-step quiet.

### 2. Harm guards (paired over 16 seeds, 95% bootstrap)

| | playloop | capable-answers |
|---|---|---|
| lost Havens, base / cand | 0 / 2 | 2 / 1 |
| lost, cand - base | +0.125 [0, 0.313] | -0.063 [-0.188, 0] |
| resident-days, cand - base | -150.6 [-389.5, 83.9] | -6.8 [-90.2, 68.6] |
| human deaths, base / cand | 43 / 42 | 34 / 35 |
| wins, base / cand | 12 / 12 | 3 / 7 |

**No guard tripped:** neither interval lies wholly on the bad side. One
lean is reported, not judged: playloop's two lost Havens (81310 and 81316)
both scattered from shortage with no gate restore in the run. Their
divergence from base came through the world-wide changes, and 16 seeds
cannot say whether that is cause or chance.

### 3. Deferred thinning

| | playloop base / cand | capable base / cand |
|---|---|---|
| runs with any day over the cap | 16 / 16 | 14 / 16 |
| days over the cap (sum of runs) | 386 / 625 | 448 / 590 |
| longest spell over the cap (days) | 16 / 30 (81312) | 40 / 59 (81306) |
| excess over cap: median, p90, max | 2, 4, 6 / 2, 4, 5 | 2, 4, 8 / 2, 5, 8 |
| thin calls still over cap after the call | 2623 / 3944 | 2279 / 3216 |
| of those, calls that removed nothing | 2609 / 3927 | 2271 / 3201 |

The base is over its cap too, about as far: the exempt monsters (broods,
lairs, holders, raiders, headliners, anything on a trail or a person's
tile) are not thinned in either arm. **The candidate stays over the cap
about 1.3 to 1.6 times as many days, with longer spells, but no further
over.** In the longest spell (capable 81306, days 60-121) the excess rose
to 7 and fell back to 3-4. Monsters within 2 squares of Haven stayed at
1-5 in that spell.

**Whether the bearer was near Haven:** the probe cannot answer this as
written. It samples once a day, at the day's end, when the bearer is home,
so its "home" flag reads 1 on 625 of 625 and 541 of 590 over-cap days.
For the same reason it cannot separate monsters held back by the view rule
from those held back by the exemptions. The rise between arms (+239 and
+142 days) is the upper bound of the view rule's effect.

### 4. Watched counts (sums over 16 runs, base / cand)

| | playloop | capable-answers |
|---|---|---|
| monsters within 2 squares of Haven per day: median of run medians, highest | 3, 11 / 3, 8 | 3, 9 / 3, 13 |
| days Haven was ringed | 0 / 0 | 0 / 0 |
| fights begun on the first step out | 29 / 41 | 85 / 59 |
| deaths in those fights | 0 / 0 | 2 / 1 |
| steps out of Haven | 1575 / 1458 | 1813 / 1758 |
| fights: won, routed, fled, lost | 203, 140, 29, 2 / 209, 94, 47, 2 | 337, 228, 63, 10 / 370, 253, 48, 13 |
| restored monsters met again | - / 2 | - / 4 |
| restored, thinned before met | - / 0 | - / 0 |
| restored, gone another way | - / 1 | - / 4 |
| restored, still in the world at the end | - / 2 | - / 3 |

No restored monster was thinned before the bearer met it again, and Haven
was never ringed. The cap's view rule keeps the wild over its cap for
longer, up to 59 days in one run. A ring needs every open neighbour held.
Neither arm came close (highest near-Haven count 13).
