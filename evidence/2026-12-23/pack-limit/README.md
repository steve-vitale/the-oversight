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

## The first 16: what happened (read once, all 64 runs in, 2026-12-25)

Before = 245c1c48d8. After = 7893965a70, where the terms above say 77ce4a512c.
The only commit between them is the one that added those terms, and it changes
no file in src or scripts, so the game that ran is the one registered. Capable 16 seeds and play loop
16 seeds, 90 days. Means per run, with the 95% range of the paired difference.
Every line is in first-16.txt.

| | Capable before / after | difference | Play loop before / after | difference |
|---|---|---|---|---|
| Food into the pantry per resident-day, kcal | 2600 / 2450 | -151 [-466, 180] | 2832 / 2583 | -249 [-787, 298] |
| of it game meat | 402 / 299 | -103 [-212, -9] | 456 / 370 | -86 [-305, 112] |
| Nights under 60% of need, % | 0.05 / 0.07 | +0.02 [-0.01, 0.05] | 1.81 / 3.39 | +1.6 [-0.5, 4.6] |
| Resident-days | 869 / 853 | -17 [-57, 17] | 940 / 945 | +5 [-241, 247] |
| Havens lost, of 16 | 0 / 0 | | 1 / 0 | |
| Villagers: kg killed | 398 / 461 | +63 [-43, 177] | 769 / 603 | -166 [-916, 303] |
| Villagers: kg brought home from the hunt | 398 / 292 | -106 [-228, -4] | 769 / 410 | -359 [-1048, 44] |
| Villagers: kg left where it fell | 0 / 169 | +169 | 0 / 193 | +193 |
| All bodies: kg turned before anyone took it | 0 / 121 | +121 | 0 / 147 | +147 |
| Kg fetched later | 0 / 20 | +20 | 0 / 42 | +42 |
| Bearer's kills | 0 / 0 | | 4.8 / 5.7 | |
| Hunting wounds | 0 / 0 | | 0.06 / 0.13 | |
| Deadly animals killed on people's own hunts | 5.2 / 7.1 | | 3.8 / 5.8 | |
| of those, with empty hands | 2.1 / 3.1 | | 2.1 / 2.9 | |

Haven lived with it on these seeds: no Haven was lost in the after arm, and
nights under 60% stayed under 4% of person-nights. Only the fall in capable's
game meat is outside chance; the fall in all food is not. 16 seeds cannot rule
out a harm to hunger in the play loop, where the mean nearly doubled. The deadly
kills are the fault w15 has since fixed (9597691eca), which is in neither arm.

## The 64: terms, written before it is run (2026-12-25)

- **Question:** does the pack limit do clear harm to a Haven?
- **Before:** agent/w5-pack64-before 90780d83dd = the first 16's before arm (245c1c48d8) plus w15's deadly-game fix (9597691eca).
- **After:** agent/w5-pack64-after d19f49f533 = the first 16's after arm (7893965a70) plus the same fix. The commit that adds these terms changes nothing else.
- **How the arms differ:** only by the pack-limit branch. Every game file that differs: index.html, sw.js, src/data/characterGen.json, src/js/ encounters.js, fieldChoices.js, fieldStores.js, food.js, foodStore.js, game.js, heldPlaces.js, killCarry.js (new), party.js, playloop-field.js, playloop.js, villager-mapmem.js, villager-objectives.js. The bots (scripts/policies) and the harness are the same in both.
- **What the pack limit is made of,** all of it in the after arm: a kill weighs what it weighs and what does not fit lies where it fell; the kill card; people judge whether to fetch it; the errand goes by the game's own spoil clock; hunters tell Haven what they left, a hoarder does not; a full load they know of comes before a new hunt.
- **Runs:** seeds 81701-81764, 90 days, varied landing, capable and play loop, the same seeds in both arms, 256 runs. No use of them was found in the 45 newest branches' docs, scripts and recent evidence, or in the scratch folders' file names.
- **Checked before the first run:** each tree's commit is the one named here and its game files are clean.
- **Stop rule (the usual one):** clear harm for either bot stops it. Clear harm is a 95% range wholly on the worse side of zero in shared-window resident-days (pairWindow in scripts/goals-eval.js) or in lost Havens. Ranges are bootstrapped over pairs, 4,000 draws.
- **Watched, named beforehand:** nights under 60% of need (1.8% to 3.4% for the play loop in the 16), food into the pantry per resident-day, kg left that turned, hunting wounds, deaths. If nights under 60% are clearly worse for either bot (range wholly above zero), it goes to the lead before any merge even if the stop rule passes.
- **Also reported:** nights under 95%, game meat per resident-day, meat fetched, deadly kills and whether by empty hands (the fix should make the last zero), and each bot's figures by region.
- **What it does not say:** nothing about asked hunts (this branch has the old asked hunt), and nothing about a land where game runs down. Both are separate work.
- The figures are read once, when all 256 runs are in. No seed is looked at before then except to see that runs finish.

### The arms, brought up to date before any run (2026-12-25)

No run of the 64 had started. The lead had it wait for w15's hunting change:
people judge game by what they could take themselves, remember empty ground,
and gather when a hunt finds nothing. It counts hunting food, so it goes into
both arms.

- **Before:** agent/w5-pack64-before a9bbd560b1 (was 90780d83dd).
- **After:** agent/w5-pack64-after 50de320906 (was d19f49f533). The commit that adds this note changes nothing else.
- **What was put in, the same in both:** the diff 9597691eca..c20937b806 of src and scripts, not a merge, because a merge would have brought newer main-line work into this test.
- **Re-checked:** the changed lines in src are the same in both arms and the same as w15's. The arms still differ only in the files listed above.
- **Bots and harness, the same files in both** (git blobs): playloop.js cadf5bfcca, capable.js ece5fb1cff, competent.js 1b4510e202, sim-harness.js a0d1b9d90e, goals-probe.js 4561ee8e37.
- **One test fails in both arms, and why it does not matter here:** test-villager-spatial-sense puts down an animal called "rabbit", which is not in the game; the hunting rule now looks animals up. The test is corrected on agent/w5-asked-hunt.
- Seeds, stop rule and what is watched are unchanged.
- **Added:** if nights under 60% are clearly worse, it goes to the lead before any merge. Passing the stop rule means "do not stop", not "proved harmless".

## The 64: what happened (read once, all 256 runs in, 2026-12-25)

**It passes its rule.** Neither bot is harmed: no 95% range for shared-window
resident-days or lost Havens lies wholly on the worse side. Nights under 60% are
not worse either. 95% ranges are over 64 pairs a bot.

| | capable before, after | difference | play loop before, after | difference |
|---|---|---|---|---|
| Resident-days, shared window (rule) | 872, 873 | +2 [-21, 25] | 875, 896 | +21 [-63, 113] |
| Lost Havens (rule) | 1, 1 of 64 | 0 | 11, 7 of 64 | -6 points [-16, 2] |
| Nights under 60%, % | 0.61, 0.58 | -0.03 [-0.19, 0.11] | 3.64, 3.34 | -0.30 [-1.82, 1.25] |
| Food in per resident-day, kcal | 2,462, 2,343 | -119 [-248, 1] | 2,727, 2,730 | +3 [-188, 205] |
| Game meat per resident-day, kcal | 283, 140 | -144 [-269, -58] | 370, 207 | -163 [-282, -71] |
| Lion, tiger and buffalo meat home, kg | 194, 40 | -154 [-296, -49] | 407, 72 | -335 [-687, -64] |
| Left lying by villagers, kg | 0, 105 | +105 [40, 200] | 0, 152 | +152 [75, 258] |
| Bodies: kg fetched, kg turned | 0, 22; 0, 67 | | 0, 55; 0, 110 | |
| Deaths a run | 1.53, 1.36 | -0.17 [-0.45, 0.11] | 3.36, 3.73 | +0.38 [-0.13, 0.84] |

- Game meat about halves, as meant: nobody carries home a whole tiger. For the
  play loop other food made up for it. For capable about a twentieth of the
  food goes, near the edge of its range, and people did not eat less for it.
- Most of what is left lying still turns before anyone fetches it.
- Play loop deaths lean up, but its runs were also 5 days longer [1, 10]. Per day lived
  the two arms are 0.047 and 0.049. Not shown either way.
- Food by region ran from -370 to +205 kcal a resident-day, on 6 to 14 pairs each. That
  is too few to read a region.
- No hunting wounds to speak of in either arm (0 and 1 run).

**What it can't say.** Both arms have w15's hunting grounds but not the later rate
for a day's hunting (466298db65), under which people hunt with less
success. The carry limit should matter less with that in, and that has not been run.

**Stated limit, carried to the join (agent/w5-asked-hunt):** the 64 ran without
w15's rate for a day's hunting (466298db65), which this branch has. The two have not been
measured together.
