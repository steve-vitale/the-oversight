# No ammo, no shot: paired panel (w11, 2026-12-22)

Branch `agent/w11-dry-shot`, commit cf8a06c6d2, against base 494f299ce7.
Both roots were frozen with `git archive` (index.html, src, scripts/sim-harness.js,
scripts/lib, scripts/policies) and observed by the same probe (`tools/dryprobe.js`).

The run:
- Seeds 63201-63216: new, and neither goal nor confirm seeds.
- Policies playloop and capable, 75 days each, landing on Columbus, Ohio (the harness default).
- At most two processes at once (`tools/panel.js`).
- The paired summary is `panel75.json.gz`, made by `tools/agg.js`. ci95 is the paired
  mean difference ± t(15) · SE.

The probe counts the following:
- **A hunt:** each new `scholar.animal` object, outside fights.
- **"Began dry":** a hunt that began with a ranged weapon in hand and zero of its ammo in the pack.
- **Hunt kcal:** the carcass kcal of the player's own field kills (`foodCarcass` inside `huntAnimal`).
- **Hungry share:** living NPC needs samples with hunger >= 80, at each endDay.
- **Famine loss:** `runEnd.why === 'scattered'`.

## Results

| | playloop A | playloop B | paired diff (ci95) | capable A = B |
|---|---|---|---|---|
| hunt kcal / run | 26,111 | 15,728 | -10,383 (-22,450 to +1,683); 6 down, 2 up, 8 same | 0 |
| field kills / run | 3.25 | 1.69 | -1.56 (-2.64 to -0.48); 8 down, 0 up | 0 |
| bearer below 500 kcal (share of days) | 0.27% | 0.13% | -0.14 pt (-0.40 to +0.13) | 0.41% |
| NPC hungry share | 46.1% | 45.6% | -0.5 pt (-3.5 to +2.5) | 41.3% |
| famine losses (of 16) | 5 | 5 | 63213 is lost only in A, 63215 only in B | 0 |
| hunts that began dry | 63 / 226 (28%), in 9 of 16 runs | 66 / 199 | | 0 / 35 |

How to read this:
- **Capable** never strikes on the field hunt (0 `huntAnimal` calls in 16 runs). Its two roots are identical, metric for metric.
- **Playloop, before the change:** 22 of its 52 kills were made with an empty sling or bow. It carried almost no ammo: a mean of 0.01 stones and 0.18 arrows in the pack.
- **Playloop, after the change:** those shots do not happen, and its hunt kcal falls about 40%.
- **What 16 pairs cannot settle:** they do not show a change in hunger or famine. The famine count moved one seed each way.

## Facts for Steve's ammo question (hunting does not spend ammo; unchanged)

- **Playloop, base, if each hunt shot spent one round:**
  - It struck 202 times in 226 hunts (0.89 strikes per hunt).
  - 80 of those strikes were with an empty ranged weapon, and only 3 with a loaded one in reach.
  - That is about 83 rounds in 16 runs, roughly 5 per 100-day run.
  - Empty-weapon kills took about 3.6 strikes each (80 strikes for 22 kills).
- **Ammo carried:**
  - Playloop: a mean of 0.01 stones and 0.18 arrows, at most 3 stones and 5 arrows.
  - Capable: a mean of 0.85 stones, at most 3, and no arrows.
- **Where ammo comes from (source):**
  - Clearing rubble gives 1-3 stones (game.js, the rubble branch of the path clear).
  - The car explore gives 1 stone (carexplore.js).
  - Haven's 'stone' task fills the communal pile, and villagers draw up to 6 stones from it for their volleys (game.js, ammo top-up).
  - Arrows are crafted 5 at a time from 2 stick, 1 stone and 1 fiber; bolts 5 at a time from 2 stick and 1 stone (recipes.json).
  - Fights spend one round per ranged strike (tbPlayerStrike, spendAmmo).
