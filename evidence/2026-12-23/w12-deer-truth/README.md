# Highbeam Deer tests rewritten to the measured truth (w12, 2026-12-23)

Steve's call (2026-12-23): leave armored solo fights as they are. The two
red tests asserted "nobody kills it alone". That was an agent's benchmark,
not Steve's words. Steve's words are "It should be a fight. A hard one."

Tests: `scripts/test-real-fights-20261008.js` (strongest villager, N=200) and
`scripts/test-break-monsters3-fieldfights-20261008.js` (section 8 villager,
N=100). Each kit is the villager's whole pack, worn by autoEquip. HP is 100
at the start of each fight and the monster is at full HP.

## What both tests now hold

- bare, spear alone, bark armor alone vs the deer: 0 kills
- bark armor + spear vs the deer: at least 85% kills AND mean HP lost >= 40
- hide armor + spear (best craftable) vs the wave-3 Gavel: 0 kills

## Measured on lead/live-merge 63d2385897 (game code unchanged)

real-fights, N=200, seeds 101-108 and the default seed:

| kit | kills | mean HP lost |
|---|---|---|
| bare | 0 every seed | 75-89 |
| spear alone | 0 every seed | 91-102 |
| bark alone | 0 every seed | 65-79 |
| bark + spear | 193-200 of 200 | 53.1-67.0 |
| hide + spear vs Gavel | 0 every seed | 77-85 |

monsters3, N=100, same seeds, the villager's fighting skills set aside:

| kit | kills | mean HP lost |
|---|---|---|
| bare | 0 every seed | 77-88 |
| spear alone | 0 every seed | 92-102 |
| bark alone | 0 every seed | 65-79 |
| bark + spear | 95-100 of 100 | 53.6-67.2 |
| hide + spear vs Gavel | 0 every seed | 77-86 |

Bounds: 85% is about 4.6 sd under a 95% rate at N=100. 40 HP is 13 under
the lowest measured mean. No seed was picked to pass: the default seed is
the one each test already used.

## Finding, reported and not asserted

monsters3's section 5 teaches its villager `patient_aim` and `haymaker`. With
those skills, on the same seeds: a spear alone kills the deer 0-3 times in
100, and hide + spear kills the Gavel 0-12 times in 100. A skilled villager
in the best craftable gear can sometimes beat wave 3 alone. The tests set
the skills aside, because a skilled fighter is a different claim. Whether
that is intended is Steve's call.

## Mutants (scripts/mutants.json, area combat), all killed by both tests

| id | what | which check fails |
|---|---|---|
| ffight-armor-absorbs-nothing | worn armor absorbs 0 | bark+spear kills (0/200) |
| ffight-armor-absorbs-all | absorbs total-1 | hard fight (mean HP lost 6.4) |
| ffight-deer-damage-halved | deer total damage / 2 | spear alone kills (119/200); hard fight (27.4) |
| ffight-deer-gavel-frail | deer and Gavel at 30 HP | bare, spear, bark, hard fight, Gavel |
