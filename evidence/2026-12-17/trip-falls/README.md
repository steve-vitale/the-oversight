# villageLives is no second brain (sense review 2026-12-17, item 2)

Commit 9954a2022. Steve (2026-12-17): "very few things in this should be
dice driven".

villageLives used to pick one or two unassigned villagers a day, whether
they were away or not, and roll their day:

- 5%: a big haul;
- 30%: a haul;
- 15%: a wound of 15-28;
- then a sample line or a barter line.

Nothing the villager chose decided any of it. Now each beat comes from the
villager's own committed trip:

- **Wounds.** `objFooting` (villager-objectives.js) counts a fall on the
  trip's own ground. The ground sets the footing: forest floor 1 up to
  thicket or wetland 3; open ground never throws anyone. The dark doubles
  the strain. Temperament scales it: bold 1.5, cautious 0.6. Field skill
  divides it. A fall goes through `hurtVillager`. Leech and field surgery
  apply when the bearer is beside them (`villagerMishap`).
- **Hauls.** Hauls come only from the forage trip's return
  (`vbrainForageYield`). A big day is voiced.
- **Plants.** A forager looks at the ground they worked. They bring you a
  sample of a plant they know and you don't (`foragerBringsSample`).
- **Barter.** Two people who sit together on a visit trade.
- **No food from nowhere.** The ambient "armful into the store" no longer
  adds 100 kcal from nowhere.

## Measurement

Seeds: playloop 7101-7108, 90 days, the same seeds as the reviewer's
vprobe2. Before is the reviewer's raw2 (c4b3667b8, the same src as the
base).

| measure | before | after |
|---|---|---|
| villageLives wounds | 160 in 754 days (0.21/day) | 6 in 781 days (all "experiment": a tester tasting an "avoid" plant) |
| villageLives wounds to villagers who were away | 44 | 0 |
| trip falls | none | 68 (0.087/day), mean 22.7 HP, 0 deaths |
| forage-trip production | 612,943 kcal / 281 trip-days | 639,111 kcal / 257 trip-days |
| starvation hits (with item 1) | 839 | 473 |
| villageLives kcal in | 302,141 | 144,904 |

The kcal still counted in villageLives is not food. A check on seed 7101
over 40 days found 13,139 kcal, all of it inside `villagerExperimentBeat`.
That beat names an unknown plant or meat, and `pantryKcal()` then counts it.
No `stockPantry` runs inside villageLives any more.

Falls happen mostly on creek ground during water runs, which are 80% of all
trips.

## Coordination

Hauls now come only from real trips. This touches w9's lane, which ties
villager food to real work.
