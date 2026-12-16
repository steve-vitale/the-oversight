# Run length on 32 holdout seeds (2026-12-15)

The 90-day goals eval flagged `run-length` (capable bot): mean ending day
84.6 before the garden revamp, 74.1 after, on the 8-seed long panel. Eight
seeds can't separate that from noise, so the same comparison ran on seeds
7001-7032. Those seeds belong neither to the goal set nor to the garden
screening set.

| game | mean ending day | paired against the revamp |
|---|---|---|
| before (frozen root 3766f83883) | 81.3 | +8.5 (SE 3.8; 19 runs shorter after, 11 longer) |
| revamp | 72.8 | |
| revamp, villager garden magic off | 73.6 | +0.8 (SE 2.3) |
| revamp, volunteer off | 72.8 | identical (the reference bot names a keeper, so nobody volunteers) |
| revamp, ripe-bed rule off | 77.5 | +4.7 (SE 2.2) |

The revamp shortens runs, and about half of it comes from the ripe-bed rule:
picking ripe beds into a pantry that already reads full keeps the
full-pantry rule on. While it is on, villagers ease off their surplus
(PLENTYDEPRI) and foragers go to wood and stone, so Haven reaches the late
thinning with less put by. That is the food economy in
`../../revamp-audit/README.md` (question Q26): more food in the pantry makes
Haven produce less. The rest of the gap is not yet attributed. Candidates:
the weeds change, and the reference bot's new sow order (a controller change).

`runs.json` holds every run. `run.sh` and `run2.sh` produced them.
