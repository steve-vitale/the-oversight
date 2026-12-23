# Does the refusal hold cost Haven people? Isolated: no (w13 r6, 2026-12-22)

w8's panel (64301-64364) saw people accepted fall from 165 to 101 between
trees with and without the hold (2e941d34e9). But the later tree also had
the rivals and other merges, so that comparison was confounded.

## Plan and setup

- **One tree for both arms:** the garden-revamp-goals tip 0836ec2392.
- **Arms:**
  - **on:** the tip as it is;
  - **off:** the same tip with only `G.applicationHeld = () => false` set
    before the run. This is the failing control of `test-refusal-holds.js`.
- **Runs:** playloop, 120 days, varied landing (SIM_LANDING=varied), loaded
  as goals-probe loads it (`hold-probe.js`). 64 fresh non-goal seeds,
  65101-65164: 128 runs, at most 6 processes.
- **Analysis:** paired by seed (`hold-cmp.js`), with a 95% bootstrap interval
  from 10,000 resamples of the 64 per-seed differences.

## Result (on minus off)

| Metric (per run) | off | on | Difference | 95% interval | on higher / on lower |
|---|---|---|---|---|---|
| **people accepted (primary)** | 1.80 | 1.77 | -0.03 | [-0.44, +0.45] | 8 / 9 |
| refusals | 20.6 | 6.9 | -13.7 | [-18.8, -8.6] | 3 / 28 |
| most refusals of one person | 11.3 | 1.8 | -9.6 | [-13.1, -6.5] | 1 / 31 |
| residents per day | 12.19 | 12.29 | +0.09 | [-0.49, +0.69] | 15 / 17 |
| starvation deaths | 0.05 | 0.08 | +0.03 | [-0.02, +0.13] | 2 / 1 |
| Havens lost | 0.31 | 0.31 | 0 | [-0.08, +0.08] | 3 / 3 |
| wins | 0.61 | 0.58 | -0.03 | [-0.13, +0.06] | 4 / 6 |
| asks shown per evening | 1.86 | 1.72 | -0.15 | [-0.23, -0.06] | 11 / 21 |

The `appsShown` row in `hold-cmp.js` output counts only requests still open
at the evening's end. It undercounts, and it is not used here.

**People accepted do not fall.** The difference is -0.03 per run, and the
interval runs from -0.44 to +0.45. Residents per day, losses, wins and
starvation do not move either. The hold removes about 14 refusals per run
(the most for one person goes from 11 to under 2), and 0.15 asks an evening.

The fall w8 measured comes from the other changes in that tree, not from the
hold. As the brief asked, I stopped at step 1: no trace and no fix.

The per-run numbers and every refusal (day, person, cause, pantry days,
room, whether the pantry could carry one more) are in `hold-panel.json.gz`.
