# Goals eval, round 3 (2026-12-16)

`node scripts/goals-eval.js --par 2` on the 16 goal seeds (5001-5016), 90
days, the eval's own arms. Only the reports are committed. The raw runs
(runs.jsonl) are on D:/owtmp/w8/goals-*.

- **base**: garden-revamp-goals at 53ba1db25, archived to a scratch root.
  It has none of w8's work.
- **final**: agent/w8 at b6ed18251. Its src is identical at d0b7f05a2 and
  later: rare Haven raids, the scattering and adoption through people,
  titans alone, the vassal-road bot, adopted people knowing what they
  lived, carried people keeping what they knew, and the adoption numbers
  set by simulation.
- **final, raid scale 1** (diagnosis only, not a change): the final tree
  with `difficulty-curve.json havenRaidRare.chanceScale` put back to 1
  (`raid-scale-1.mutant.json`, SIM_MUTANT). Only the two goals that
  slipped were run.

| goal | base | final | final, raid scale 1 |
|---|---|---|---|
| food-limits | yes | yes | |
| food-solution-power | yes (0.432 / 0.591) | **NO (capable 0.088, playloop 0.262; min 0.3)** | yes (0.494 / 0.747) |
| skills-make-or-break | NO (capable) | yes | |
| abilities-make-or-break | NO (capable, playloop) | NO (capable) | |
| abilities-used | NO | NO | |
| builds-gained | yes | yes | |
| villagers-own-paths | yes (grew 0.888 / 0.808) | **NO (capable 0.744, playloop 0.607; min 0.75)** | yes (0.808 / 0.799) |
| selfishness-by-personality | NO | NO | |
| gardens-worth-it | yes | yes | |
| info-both-ways | yes | yes | |
| run-length | NO (mean end 77.5) | yes (102) | |

These are raw goal-seed results. The coordinator confirms them on the 64
confirmation seeds ("screen 16, confirm 64"); w11's tool is not on the
base yet.

## Against base

- Slipped: food-solution-power (capable, playloop) and villagers-own-paths
  (capable, playloop).
- Mended: skills-make-or-break (capable), abilities-make-or-break
  (playloop) and run-length (capable).
- Fewer villages were lost in the plain arm: capable 19 -> 16 of 24,
  playloop 13 -> 10 of 16. Mean end day rose: capable 75.8 -> 90.7,
  playloop 83.4 -> 95.8.

## Cause

With the raid scale put back to 1 and everything else unchanged, both
slipped goals are met again. The slips come from rare Haven fights (Steve:
"Haven fights should be rare"; the coordinator kept 0.25), not from
adoption or knowledge. Round 1 found the same: villagers grew on the fights
at Haven. On the final tree, home villagers who lived 30-60 days grew less
often (0.69 -> 0.42 capable), and food intake no longer predicts power.

Adopted people are not the cause. 51 (capable) and 55 (playloop) adopted
villagers appear in 5 runs each, and they grew more often than home
villagers did (0.98 against 0.60 capable; 0.78 against 0.48 playloop).
