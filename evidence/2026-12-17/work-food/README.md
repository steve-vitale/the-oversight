# Villager food from real work, refused food kept, bigger bins, fish by cause (w9, 2026-12-17)

Agent work on branch agent/w9. Steve 2026-12-17: "tie to work, but villagers
are pursuing different path with diffferent roles ... it should be tied to
reality." and "ver few things in this should be 'dice3 driven". The levers are
in docs/SURVIVAL-LEVERS.md (top section). Numbers were set on non-goal seeds
only.

## What changed

1. **Food from work** (commit 6b19aaf43, tuned in 12db63acb). The flat
   villagerDayProduction is replaced: a villager eats and gives what their
   day's trips brought home (forage, hunt, fish, a home cook's day), from the
   ground, the season, the prey or fish actually there, and their body and
   skill. There is a +/-10% spread inside those causes and no flat chance.
   Roles lean by path, job and temperament. Supporting fixes found by sim:
   - next job before dusk;
   - the nearest pantry piece (the crumb stop flagged fed villagers as
     starving and blocked healing);
   - a farther forage on thin ground.

   `WORKFOOD=0` restores the flat day.
2. **Surplus leak closed** (100900179). CAPDOOR is on by default. What a full
   pantry refuses goes into the villager's own store, and the rest is eaten.
   The ledger records only what the pantry took.
3. **Bigger bins** (ca1c4783e). The play loop's Haven screen has "Build bigger
   bins". Residents do it as their home chore, so it costs food-work time.
   Preserved food stays inside the fresh cap; the sim showed no reason to move
   it out (capLost 0 in every work-food arm).
4. **Fish by cause** (w14 broken-builds item 1, in 6b19aaf43). The fish duty
   no longer picks the species uniformly. What a fisher lands depends on:
   - the nearest water that holds fish;
   - their arms and skill;
   - the land and carry room;
   - the stock in that water. Big fish hold a smaller stock and regrow
     slower.

## Tuning: kcalPerPart (seeds 72001-72012, fixed landing, 100 days)

| Arm | Playloop lost / won | Capable lost / won |
|---|---|---|
| flat day (base) | 4 / 4 | 8 / 1 |
| 2600 | 10 / 0 | 10 / 0 |
| 2600 + nearest piece | 8 / 0 | 10 / 0 |
| 3400 | 10 / 0 | 9 / 1 |
| 3400 + fish + thin ground | 7 / 0 | 8 / 0 |
| 4200 | 5 / 1 | 4 / 2 |
| **5000 (chosen)** | **4 / 3** | **5 / 1** |
| 4200, targetDays 4 | 5 / 2 | 6 / 2 |
| 3400, targetDays 12 | 8 / 0 | 12 / 0 |

## Re-measure: seeds 71001-71024, 100 days, base (302942de7) vs final

Lost = villages lost; famine = scattered by hunger (mean day).

| Panel | Lost (base -> after) | Famine | Won | Bins built (runs) | capLost per run |
|---|---|---|---|---|---|
| fixed playloop | 7 -> 6 | 6 @92 -> 6 @97 | 6 -> 6 | 0 -> 21 | 258k -> 0 |
| fixed capable | 19 -> 7 | 19 @79 -> 6 @75 | 0 -> 1 | 0 -> 23 | 89k -> 0 |
| varied playloop | 4 -> **9** | 4 @77 -> 9 @86 | 8 -> **3** | 0 -> 19 | 202k -> 0 |
| varied capable | 13 -> 9 | 12 @75 -> 9 @75 | 0 -> 1 | 0 -> 22 | 22k -> 0 |

Production over need, mean pantry and residents alive, by game-day window
(base -> after):

| Panel | 1-20 | 21-40 | 41-60 | 61-80 | 81-100 |
|---|---|---|---|---|---|
| fixed playloop | 1.51/60k/11.8 -> 1.52/131k/11.5 | 1.50/146k/18.5 -> 1.41/320k/17.8 | 0.94/144k/25.2 -> 0.70/409k/23.9 | 0.81/88k/27.4 -> 0.72/341k/24.3 | 0.72/53k/28.5 -> 0.65/331k/22.3 |
| fixed capable | 1.49/57k/11.2 -> 1.62/121k/11.1 | 1.47/129k/11.1 -> 1.64/257k/11.0 | 0.96/80k/10.4 -> 1.08/283k/10.4 | 0.85/16k/9.8 -> 1.20/232k/9.8 | 0.71/11k/9.2 -> 1.01/219k/9.0 |
| varied playloop | 1.20/59k/11.8 -> 1.58/136k/11.3 | 1.06/149k/18.7 -> 1.04/220k/17.1 | 1.01/174k/25.2 -> 0.95/341k/23.1 | 0.89/159k/28.9 -> 0.86/314k/22.2 | 0.82/139k/30.7 -> 0.86/259k/22.8 |
| varied capable | 1.16/63k/11.0 -> 1.58/136k/11.1 | 1.06/124k/10.8 -> 1.10/201k/10.9 | 1.06/81k/10.3 -> 1.47/218k/10.1 | 0.97/34k/9.4 -> 1.62/229k/9.7 | 0.89/16k/8.6 -> 1.58/188k/9.7 |

Reading:
- Capable Havens are lost far less often, both fixed and varied.
- The play loop holds on fixed landing but regresses on varied landing
  (9 lost against 4, 3 won against 8).
- The play loop's winter production falls to 0.65-0.72 of need on fixed
  landing. Its village stops growing at about 22-24 people where the flat
  day reached 28-31.
- The mean pantry is high in every window, so the play-loop losses happen
  in runs that crash, not across the board. This is open.

## Fish (seeds 9411-9413, varied landing, 45 bot days)

`fish-9411-9413.txt.gz` holds the base lines (the fish total excludes the
flat production) and the final lines (`"Fish catch"` is the fish duty's
stockPantry source).

| Seed, region | Policy | Fish, base (share) | Fish, after (share of all food stocked) |
|---|---|---|---|
| 9411 south_asia | capable | 392k (0.89) | 558k (0.39) |
| 9411 south_asia | playloop | 415k (0.80) | 463k (0.22) |
| 9412 sa_amazon | capable | 198k (0.64) | 101k (0.08) |
| 9412 sa_amazon | playloop | 401k (0.81) | 121k (0.06) |
| 9413 eu_temperate | both | 0 | 0 |

In the Amazon, big fish (pirarucu, tambaqui) need arms and skill, and their
small stock is fished out. A bare-handed non-fisher lands nothing there; a
Fisherman lands about 10k kcal a day until the stock is gone. In South Asia,
small fish keep landing about 4,900 kcal a day for an ordinary fisher and
about 10,400 for a Fisherman.

## Goals (screen 16, confirm 64), tree 12db63acb (before the lean-season change)

`node scripts/goals-eval.js --par 8`. Four goals missed on the screen and
were met in the baseline. Three were not confirmed: food-solution-power
(playloop), abilities-make-or-break (capable), and the confirmation baseline
misses those too.

**gardens-worth-it slipped, confirmed for both policies.** It was met in 0%
of resamples.

| Policy | Garden kcal per work-day | Forage kcal per forage-day | Ratio (min 1.0) | Baseline ratio |
|---|---|---|---|---|
| capable (confirm) | 1,793 | 18,766 | 0.10 | 4.63 (forage 823) |
| playloop (confirm) | 3,345 | 11,546 | 0.29 | 2.75 (forage 848) |

The cause is item 1:
- A villager's forage trip now carries the food the flat day used to
  provide: kcalPerPart is 5,000 a part out, and the probe counts four parts
  as a day.
- The goal compares that with a garden work-day.
- Lowering kcalPerPart to meet the ratio starves the villages (see Tuning).
- The garden's yield per work-day sits in the garden lane.

Not resolved here. The threshold was not moved and no goal seed was used.

## Lean season (coordinator item from w5, commit after 12db63acb)

- **Before:** isLeanSeason compared the early-softened food value with a
  strict `<` against 0.85, and temperate winters were 0.85.
- **Now:** lean is the land's own season food (region x season) at or
  under leanBelow. Temperate winter food is 0.7 in eastern woodland,
  temperate Europe and east Asia.
- Tested by `scripts/test-lean-season.js`; mutants lean-season-* killed.

Lean days in game days 1-100 come from `lean/leancount.js`, which reads
region and season only, on seeds 71001-71024.

| Arm | Fixed: lean days (runs with any) | Varied: lean days (runs with any) |
|---|---|---|
| before | 0 (0/24) | 477 (9/24) |
| comparison only (winter 0.85) | 1440 (24/24) | 696 (12/24) |
| **comparison + winter 0.7 (chosen)** | 1440 (24/24) | 867 (15/24) |

Village losses on the same seeds (100 days; famine mean day; wins):

| Arm | Fixed playloop | Fixed capable | Varied playloop | Varied capable |
|---|---|---|---|---|
| not lean (final work-food tree) | 6 @97, won 6 | 7 @75, won 1 | 9 @86, won 3 | 9 @75, won 1 |
| comparison only | 11 @95, won 3 | 14 @86, won 2 | 8 @84, won 4 | 9 @79, won 1 |
| **comparison + winter 0.7** | 6 @85, won 7 | 16 @85, won 0 | 7 @87, won 5 | 9 @77, won 1 |

0.7 was chosen because it loses the fewest villages over all four panels
(38 against 42), and the play loop does as well as or better than the
not-lean tree. Capable on fixed landing loses 16 of 24, up from 7, though
still under the old flat-day base of 19. This is open.

A likely cause, not verified: capable's putByForWinter keeps one or two
cooks on the smoke racks while hardSeasonAhead holds, which is now the whole
60-day winter. With food from work, cooks on the racks bring no food in.

The lean panels' summaries are in `panels-summary.json.gz`
(lean1-*, lean2-*).

## Raw

Raw panels and logs stayed on D:/owtmp/w9 (arc/out, wf). Only the gzipped
summaries are here (`panels-summary.json.gz`).
