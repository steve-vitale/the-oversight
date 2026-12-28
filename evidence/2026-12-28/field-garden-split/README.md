# Garden split and the crumb fix re-read (field lane, 2026-12-28)

Read-only observers on a snapshot of 7593d8fd07, after the crumb fix (1614c05805).
The run was 16 non-goal seeds (71001-71016): the playloop policy, arm none,
90 days, SIM_LANDING=varied, run under the SIM-LOCK. Raw output is outside the
repo, in D:/owtmp/goal/field-out/ledger/out5.

The files in this folder:
- `garden-obs.js` is the observer. It wraps harvestGarden, gardenLabour,
  gardenMaintain, gardenHarvestTaken and cultivateGarden, and changes no state.
- `garden-sum.js` is the summarizer. `garden-sum.txt` holds its full output.
- `garden-runs.json.gz` holds each run's harvest records and outcome.

## 1. The crumb fix (floor1 at the pantry draw)

The defect was in pantryDraw's floor1 branch. When a resident's remaining need
was smaller than the next fresh piece, the whole draw stopped. The resident then
ate short while smaller pieces were still in the bins. After the fix the draw
skips that piece and goes on, so a smaller whole piece that fits is still taken.

The proof, in scripts/test-pantry-crumbs.js (6 checks; on the quick list):

| | Taken from the bins | Resident (need 2440) |
|---|---|---|
| Control, without the fix | 1500 | ate 2000 (3 checks failed) |
| With the fix | 1700 | ate within 100 kcal of need |

The mutant `pantry-crumb-stops-draw` (area food) is killed.

Hunger meter, before and after, over resident-days in runs with no Hoarder holder:

| | Over 70 | 80 or more |
|---|---|---|
| Before (round 7) | 25.5% | 14.2% |
| After (6,160 resident-days) | 24.3% | 14.0% |

The meter barely moves. Its high readings come from the work ticks added during
the day, not from crumbs left at meals.

Meals over all runs, after the fix:
- full 75.8% (before: 63-80% on 4 seeds);
- short 8.8% (before: 9-24%);
- away 15.0%;
- mean shortfall 169 kcal (before: 174-235).

## 2. Where the garden's kcal come from

This counts plot yield at harvest (plotYieldKcal) over all 16 runs:
32,015k kcal from 3,536 harvests. That is a wider count than round 7's 19.4M,
which was pantry inflow in the no-holder runs only. Labour is gardenLabour plus
gardenMaintain, in person-days of work, and leaves out the time spent casting.
The tables give kcal per work-day; the game has no hour unit to convert to.

A bed counts as magic if it had magicGrowth > 0 or magicYield > 1 when it was
harvested.

| Split | kcal | Share | Harvests | kcal per work-day |
|---|---|---|---|---|
| Ordinary beds | 1k | 0.003% | 4 | **312** |
| Magic beds | 32,013k | 99.997% | 3,532 | **26,006** |
| Keeper (magic) | 16,755k | 52.3% | 1,874 | 45,156 |
| Bearer (magic) | 15,259k | 47.7% | 1,658 | 17,744 |
| Open ground (magic) | 28,990k | 90.6% | | 25,066 |
| Under glass (magic) | 3,024k | 9.4% | | 40,613 |
| Foraging, same runs | 34,108k | | 4,711 work-days | **7,240** |

Each ordinary-bed harvest gave 340 kcal.

Per work-day an ordinary bed gives about 1/80 of a magic bed and 1/23 of foraging,
so they are no food plan. **The canon "little for the labour" holds.**

By the caster's gift (who held it when the bed was tended):

| Caster | Share | kcal per work-day |
|---|---|---|
| Resident with cornucopia, green_thumb and green_whisper | 66.6% | 27,893 |
| Bearer with green_whisper | 8.8% | 15,380 |
| Resident with green_thumb and green_whisper | 7.5% | 44,772 |
| Resident with green_whisper | 5.8% | 19,788 |
| Bearer with cornucopia and green_whisper | 5.5% | 64,546 |
| Others | each 2.6% or less | |

Casts: 922 by residents, 396 by the bearer.

By season:

| Season | Share |
|---|---|
| Spring | 27.3% |
| Wet | 26.1% |
| Dry | 15.6% |
| Summer | 14.3% |
| Cool | 10.9% |
| Fall | 3.4% |
| Winter | 2.1% (673k, all from magic beds) |
| Hot | 0.3% |

Winter's only harvests are on magic beds, as the canon says.

Seed 71012 had no garden at all (83k kcal foraged; lost). In the other seeds the
first magic harvest came on day 8-55, except 71001 (day 145).

## 3. Proposal

None is needed. Ordinary beds supply 0.003% of the garden's food, at 312 kcal
per work-day against foraging's 7,240. When the garden is "a great food
solution" (C14), it is one because of magic: mostly one resident who holds all
three garden gifts, and the keepers working the beds that gift has tended.
