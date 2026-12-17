# Neighbours off-screen live Haven's year (2026-12-17)

Coordinator (2026-12-17): "The far sim gets the same season and difficulty
curve as Haven. Off-screen neighbours shouldn't live in a kinder world than
on-screen ones. Measure the effect on neighbours' survival, adoption rate and
the scattered party's survival, base against tip, on 64 non-goal seeds. If
adoption becomes near-impossible, report it; don't add compensation."

## The change (55bf2a36a)

`Game.farLandFactor(day)` = `curveAt(day).production` x `seasonFoodFactor(day)`,
the same two factors `villagerMealDay` puts on Haven's hands. `simVillageDay`
and `_linkedVillageWeek` multiply a village's hands (before the turf cap) and
its ranging (the 60%-of-need cap) by it, on the village's own day
(`village.day`), not the scholar's. No compensation was added.

What the factor is (seed 62001, capable):

| day | 1 | 10 | 20 | 30 | 45 | 60 | 70 | 80 | 90 |
|---|---|---|---|---|---|---|---|---|---|
| curve production | 1.10 | 1.06 | 1.01 | 0.97 | 0.92 | 0.82 | 0.75 | 0.70 | 0.65 |
| season food | 1.35 | 1.35 | 1.35 | 1.35 | 0.87 | 0.86 | 0.86 | 0.85 | 0.85 |
| far land factor | 1.49 | 1.42 | 1.36 | 1.31 | 0.80 | 0.71 | 0.64 | 0.60 | 0.55 |

So the far world was not simply kinder before: it was flat (1.0). Haven's year
is richer than that in the growing season and leaner after it.

Proof: `scripts/godpath/test-far-season.js` (7 checks; the factor, the
production arithmetic at land 1 and 0.3, the village's own day, the linked
week's seven days). Mutants `far-hands-kinder-year`, `far-ranging-kinder-year`,
`far-land-no-season`, `far-land-haven-day`, `far-linked-week-kinder` (area
food), all killed.

## Panel

`scripts/forage-raid-measure.js` with the probe's new `neighbours` census
(each remaining neighbour caught up to the run's end day: population,
generated, hunger deaths, pantry). Capable, 90 days, seeds 62001-62064 (not
goal seeds), raid scale 0.25, Haven's rout forced on day 45 so every seed
scatters and the party asks a neighbour. Base root = ef39692b1 (game) with
the probe from 55bf2a36a; tip root = 55bf2a36a. Same probe, same seeds.

```
cd <root-fb> && node scripts/forage-raid-measure.js --arm "fb|0.25||45" --from 62001 --n 64 --days 90 --par 2 --raw <raw> --out fb-sum.json
cd <root-ft> && node scripts/forage-raid-measure.js --arm "ft|0.25||45" --from 62001 --n 64 --days 90 --par 2 --raw <raw> --out ft-sum.json
```

Paired over seeds, bootstrap 95% interval of the tip-minus-base mean:

| metric | base | tip | paired diff | 95% CI |
|---|---|---|---|---|
| neighbours' population / generated | 0.976 | 0.990 | +0.014 | [0.004, 0.024] |
| neighbours' hunger deaths per village | 0.322 | 0.094 | -0.228 | [-0.333, -0.135] |
| neighbours with an empty pantry | 0.014 | 0.027 | +0.013 | [0, 0.029] |
| neighbours' stores (days of food per head) | 3.73 | 3.61 | -0.12 | [-0.20, -0.05] |
| party adopted | 55/64 | 54/64 | -0.016 | [-0.078, 0.031] (z 0.25) |
| asks made | 0.859 | 0.859 | 0 | |
| refusals | 0.031 | 0.031 | 0 | |
| adopter's stores at the ask (days) | 3.66 | 3.63 | -0.01 | [-0.06, 0.03] |
| adopter in famine at the ask | 0 | 0 | 0 | |
| days the party lived after the scatter | 23.95 | 25.58 | +1.6 | [-1.5, 4.8] |
| days lived after adoption | 24.18 | 25.91 | +1.2 | [-2.0, 4.6] |
| alive at day 90 | 4 | 2 | | [-0.09, 0.05] |

Ends: base scattered 51, last bearer 9, alive 4; tip 53 / 9 / 2.

## Reading

- **Adoption is not near-impossible; it is unchanged** (55 vs 54 of 64).
  Neighbours reach day 45 with about the same stores, because the rich
  growing season fills them first (where the turf cap binds, the extra land does
  not add food; not separated here).
- **Neighbours starve less** (hunger deaths per village 0.32 -> 0.09): the
  growing-season surplus (land 1.3-1.5) carries them into the lean months.
  Their end-of-run stores are slightly lower (3.73 -> 3.61 days), which is
  the lean season showing.
- **The scattered party's survival** does not move outside noise.
- Haven's own hands are untouched by this change; it only moves the far sim.

Taste question for Steve (not decided here): neighbours now have a fat
first month. If the far world should feel harder before the season turns,
that is the season curve's job for everyone, not a far-sim-only lever.

`summary.json.gz`: the analysis plus one row per arm and seed (end, adoption
day and stores, answers, each neighbour's census). Raw per-seed output is on
D: (not committed).
