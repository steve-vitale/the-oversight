# Is the game winnable from every path? (paths-win.js)

Generated 2026-12-17T02:05Z from commit 439467feb0 (plus the working tree it ran on), Node v24.13.0, 39 minutes.

Exact command:

```
node scripts/paths-win.js --cases none,physical,road:dark --seeds 27001-27016 --days 250 --par 2 --out D:/owtmp/w10/pw-merged
```

| path | build | policy | counted/16 | wins/counted | won as the path (ended on it) | mean win day | run ends (counted runs) | doors won (path/branch/seat) | excluded (of them won) | pure counted (won) | failed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| none | magic, no class | reference AMBITION_PATH=none | 16 | **12/16** | 2/4 | 84 | won 12, table-downgraded 4 | indispensable/light/full 6, feared/light/full 3, beloved/light/full 3 | 0 (0) | 4 (2) | 0 |
| physical | physical | reference AMBITION_PATH=physical | 16 | **13/16** | 0/2 | 95 | table-downgraded 3, won 13 | beloved/light/full 6, feared/light/full 3, beloved/light/lesser 1, relay/light/full 1, witness/light/full 1, indispensable/light/full 1 | 0 (0) | 2 (0) | 0 |
| road:dark | unforced | reference-dark ROAD_HOLD=1 | 16 | **11/16** | 11/16 | 122 | won 11, table-downgraded 4, village-lost 1 | beloved/light/full 2, indispensable/light/full 3, feared/light/full 5, beloved/dark/full 1 | 0 (0) | - | 0 |

A win is `Game.won` (a Table door walked to its end). Counted runs are those that took their path (see the header of `scripts/paths-win.js`); run ends list counted runs only: `won`, the engine's run-end reason, or `survived` (still playing at the day cap: censored, not a loss).

Columns: *counted* = runs that took the path (god path: the game named the bearer's class on it on some day; road: it led Haven's roads on some day; none / physical: the first bearer never held a class / any magic and never ascended, through their whole tenure). *won as the path* = wins whose run ended still on the path, over counted runs that ended on it (the bearer at the end named on that god path; the road still leading; none / physical: the bearer at the end without class / magic and god). *excluded (of them won)* = runs that never took the path, and how many of those still won. *pure* (none / physical) = counted runs where no bearer ever held a class / any magic.

## Excluded runs (the path was never taken)

None.

## Classes and gods on the god-path arms



## Doors lost at the Table (counted runs: the door, its main read, have/bar)

- none: indispensable/light (leverage) 20/21, 20/21; witness/light (swing) 16/18; defiant/light (dignity) 15/20
- physical: beloved/light (audience) 18/19; indispensable/light (leverage) 20/21; witness/light (swing) 14/18
- road:dark: beloved/light (audience) 14/19; indispensable/light (leverage) 19/21, 19/21; beloved/dark (audience) 19/21

## Duo synergies found (runs where the bearer / a villager found each)

- none: ember_harvest 2/9, thorn_purse 0/11, mourners_chorus 1/7, called_shot 0/5, sanctuary 2/1, slipstream 1/2, last_breath_stalk 0/1, paid_to_leave 0/1, hammer_and_anvil 1/0
- physical: ember_harvest 0/15, last_breath_stalk 0/3, mourners_chorus 0/5, sanctuary 1/3, thorn_purse 1/8, slipstream 0/3, paid_to_leave 0/2, called_shot 0/2, sand_and_knuckles 0/3
- road:dark: ember_harvest 1/21, last_breath_stalk 0/1, sanctuary 1/5, thorn_purse 0/7, mourners_chorus 0/2, called_shot 0/3, slipstream 0/1, hammer_and_anvil 0/1
