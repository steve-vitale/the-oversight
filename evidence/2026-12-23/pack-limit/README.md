# The pack limit: a kill too big to carry stays where it fell (w5, 2026-12-25)

One weight rule for the bearer and the people of Haven. A carcass too big for a pack lies where it was taken. Whoever knows of it judges whether to fetch it, and it turns on the ordinary clock.

## A first look, registered before it is run

- **Before:** 245c1c48d8, the confirmed base f6a0b46cdd with the known-meat fix (2b7b86dcf1) and the after arm's two bot files. That commit is for measuring only.
- **After:** agent/w5-pack-limit 77ce4a512c. The commit that adds this file changes nothing else.
- **Runs:** seeds 81401-81416, 90 days, landing varied, both bots, the same seeds in both arms. 64 runs. No use of these seeds was found in the main line, the 40 newest branches or the workers' scratch folders.
- **What is reported:** meat killed, brought home and rotted; hunts and hunting wounds; food in per resident-day with its 95% range; nights under 60% of full need; Havens lost; the bearer's kills apart from villagers'.
- **What is expected:** food in falls, because the free meat ends. The question is whether Haven can live with that.
- **What it can say:** 16 seeds show large effects only. This is a first look and settles nothing. A fresh 64, with its own terms, follows it.
- Meat is counted as cut, about 1,000 kcal a kilogram. Meat that rots after it reaches Haven's stores is not counted here. Only meat left on the ground is.

## Caveats

- **Hunting numbers here will change.** Villagers take tigers and deer near Haven on most days from day 1. Separate work (w15) has them leave predators alone unless told, and it waits for Steve's yes.
- **"Fetch before you kill" is rare.** In six 90-day runs (seeds 81203-81205, both bots), 132 kills were left lying. 57 of them would have filled somebody's pack, and 23 at least half of Haven's packs. Someone set on a hunt knew of such a load for 11 bodies, and it became 8 errands, all on one seed. No effect is claimed for it.
