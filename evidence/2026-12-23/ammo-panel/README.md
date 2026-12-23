# Bots carry ammo: paired panel (w11, 2026-12-23)

## Plan (stated before the run)

- Seeds 78001-78064 (64 non-goal seeds, none of them goal or confirm seeds), varied landing (`SIM_LANDING=varied`), 90 days, `ARM=none`, both bots (capable, playloop).
- Before: a frozen archive of `lead/live-merge` 63d2385897.
- After: a frozen archive of `agent/w11-ammo` e3b99c064e. That is 63d2385897 plus the dry-shot merge (a7b94ee9ca, Steve's approved "no arrows, no shot") plus the bot change.
- So "after" carries the game rule and the bots' answer to it together, as the coordinator asked ("before = your base, after = your branch"). The game rule alone was panelled in evidence/2026-12-22/dry-shot.
- Runner: `run.js` wraps the root's own `scripts/goals-probe.js`, with a read-only census:
  - days a ranged weapon is owned, and days it is dry;
  - ammo carried;
  - hunt kills (carcasses);
  - fight shots spent (spendAmmo);
  - bearer deaths, with the living ally fighters at that moment;
  - the bot's ammo counters.
- Two node workers. Raw output on D:/owtmp/w11/ammo (not kept here). `panel.sh` drives it and `agg.js` reads it. `summary.json.gz` holds the aggregate plus one compact row per run.
- Later on the branch, 7e0842b912 guards `ammoKeep` against a mock surface with no game behind it. Real play cannot take that path, so the panel stands.

"Solo death" here means: the bearer died of a fight cause (anything but starvation, thirst, exposure, sickness, poison or famine) with no living non-monster fighter beside them.

## Results: 64 pairs per bot

Means are per run. d is after minus before; the 95% interval is for the paired difference.

### capable: 51 of 64 runs byte-identical

| | before | after | d [95%] |
|---|---|---|---|
| Run end: alive at day 90 / village lost / table won | 61 / 2 / 1 | 61 / 2 / 1 | |
| Resident-days | 864.2 | 863.4 | -0.8 [-5.1, 3.6] |
| Hungry share | 0.1149 | 0.1143 | -0.0006 [-0.0031, 0.0018] |
| Kills: fights won | 17.06 | 17.48 | +0.42 [+0.03, +0.81] |
| Kills: hunt carcasses | 0 | 0 | 0 |
| Solo deaths | 0.297 | 0.250 | -0.05 [-0.16, 0.07] |
| Days a ranged weapon is dry (of 41.8 owned) | 38.7 | 35.4 | -3.3 [-6.2, -0.3] |
| Stones carried a day | 0.87 | 1.31 | +0.44 [+0.15, +0.73] |
| Fight shots spent | 0.08 | 0.50 | +0.42 |
| Food total, kcal | 1,891,459 | 1,879,393 | -12,066 [-30,057, 5,925] |

Food by source, before to after:

- Foraged: 999,424 to 1,006,640 (+7,215, interval [+1,063, +13,368]).
- Hoarder's interest: 356,814 to 330,736 (-26,079, interval crosses 0).
- Game meat: 217,375 to 218,495.
- Fish: 211,020 to 215,823.
- Garden: 39,357 to 39,733.
- Expedition: 33,981 to 33,721.

Bot actions: 32 stash takes (83 stones) and 24 blind craft tries (0 made). The low-ammo check fired 2,721 times and found no source 2,520 times.

### playloop: 13 of 64 runs identical

| | before | after | d [95%] |
|---|---|---|---|
| Run end: table won / alive at day 90 / village lost (scattered) / table downgraded | 21 / 32 / 11 / 0 | 25 / 31 / 7 / 1 | |
| Resident-days | 1017.4 | 981.7 | -35.7 [-96.7, 25.4] |
| Hungry share | 0.2127 | 0.2043 | -0.0085 [-0.0331, 0.0162] |
| Kills: fights won | 12.73 | 11.86 | -0.88 [-2.16, 0.41] |
| Kills: hunt carcasses | 3.97 | 4.06 | +0.09 [-0.68, 0.87] |
| Solo deaths | 0.438 | 0.422 | -0.02 [-0.21, 0.18] |
| Days a ranged weapon is dry (of 46.1 to 43.9 owned) | 43.8 | 38.8 | -5.0 [-9.3, -0.7] |
| Stones carried a day | 0.12 | 0.41 | +0.29 [+0.09, +0.49] |
| Food total, kcal | 2,568,571 | 2,388,283 | -180,289 [-386,245, 25,668] |

Food by source, before to after:

- Foraged: 1,004,932 to 1,007,657.
- Hoarder's interest: 614,626 to 464,622 (-150,004, interval [-330,598, +30,590]).
- Game meat: 449,481 to 411,707 (interval crosses 0).
- Fish: 231,319 to 236,383.
- Garden: 101,326 to 111,181.
- Expedition: 43,967 to 38,694.

Bot actions:

- 32 stash takes (83 stones).
- 195 takes refused because the bearer would be taking back their own gift.
- 581 times the Stash kept the sling's stones back.
- 0 crafts.
- Ready refused for an empty pack weapon: 924 times after, against 511 before. The empty bow now waits in the pack instead of in hand.

## What it says

- The bots now pick up what ammo the world shows them, and empty ranged weapons spend fewer days in hand. But most dry days remain. The low-ammo check finds no source about 93% of the time:
  - the stash rarely holds stones (it starts with 6);
  - no run ever knew the arrow or bolt recipe at level 2;
  - capable's 24 blind tries made nothing.
- That is a world supply question, not a bot question.
- Playloop lost fewer villages (11 to 7) and won the Table more (21 to 25). Resident-days and food intake fell, mostly in Hoarder's interest. Every interval crosses zero, so this is a direction to watch, not a verdict.
- Capable is nearly untouched. 51 of 64 runs are identical. Fights won went up slightly (+0.42) because rounds were spent as shots.
