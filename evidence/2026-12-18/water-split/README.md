# Why water reads irrelevant: split by landing and season (w14, 2026-12-18)

The round-2 broken-build search ([broken-builds-r2](../broken-builds-r2/README.md))
flagged `irrelevant_water` in 16 of 40 screening runs. The lead asked for a
split by landing (arid against wet) and season, with no change to any water
number. This note reports the split. It changes nothing in the game.

## What the flag reads

`scripts/lib/exploit-detector.js` flags `irrelevant_water` on a run of 30 days
or more when two things hold: no day's reading found hydration under 50, and
the player never drank by hand (`drinkWater`). The reading is taken at the
policy's daily look, after the dawn meal.

## Method

- Probe: `scripts/water-split-probe.js`, base `23f5f1d59` (agent/w14-r3 on
  garden-revamp-goals 036923eca).
- Bot: the playloop bot (the reference player).
- Runs: 45 days each. All six playable landings, six seeds per landing
  (9701-9736), 36 runs. Each seed sets the start date, so seasons vary.
- Recorded each day:
  - the season;
  - the body's lowest hydration, read after the night's burn and before the
    dawn cup;
  - the detector's own reading;
  - where water came from: the hall cup, drinking by hand, a cell, the wild;
  - the cistern;
  - whether the player woke at Haven.
- No goal or confirmation seeds were used. Raw runs stayed outside the repo.
  `summary.json.gz` holds the split and, for each run, its day rows.

## Per landing

The sahel is the only arid landing; no desert landing is playable. South
Asia is monsoon.

| Landing | Climate | Flagged | Drank by hand / run | Water from the hall cup | Lowest hydration |
|---|---|---|---|---|---|
| africa_sahel_savanna | arid, dry tropical | 4/6 | 0.8 | 99% | 20 |
| south_asia | seasonal, monsoon | 2/6 | 4.0 | 95% | 0 |
| sa_amazon | wet, tropical | 3/6 | 1.2 | 99% | 0 |
| eu_temperate | wet, temperate | 4/6 | 1.2 | 99% | 12 |
| na_eastern_woodlands | wet, temperate | 3/6 | 3.3 | 96% | 0 |
| east_asia | wet, temperate | 4/6 | 2.2 | 98% | 10 |

The flag fires in 20 of 36 runs (56%):
- arid: 4 of 6;
- monsoon: 2 of 6;
- humid: 14 of 24.

It does not split by aridity.

## Per landing and season

Columns:
- **dawn low**: mean lowest hydration of the day.
- **cup**: share of days the hall cup refilled the player.
- **by hand**: share of days the player drank by hand.
- **cistern**: the cistern's mean and least water.

| Landing / season | Days | Dawn low | Cup | By hand | Cistern mean (least) | Days cistern under 10 L | Nights at 0 hydration |
|---|---|---|---|---|---|---|---|
| sahel / dry | 150 | 35 | 100% | 3% | 49 L (0) | 3 | 0 |
| sahel / dry_cool | 45 | 36 | 100% | 0% | 64 L (33) | 0 | 0 |
| sahel / wet | 75 | 39 | 100% | 0% | 79 L (16) | 0 | 0 |
| south_asia / hot | 129 | 35 | 94% | 8% | 52 L (0) | 10 | 6 |
| south_asia / wet | 51 | 39 | 100% | 6% | 132 L (34) | 0 | 0 |
| south_asia / cool | 90 | 37 | 100% | 0% | 102 L (30) | 0 | 0 |
| sa_amazon / dry | 135 | 36 | 99% | 4% | 122 L (27) | 0 | 1 |
| sa_amazon / wet | 135 | 39 | 100% | 1% | 79 L (4) | 1 | 0 |
| eu_temperate / spring | 44 | 37 | 100% | 2% | 67 L (8) | 1 | 0 |
| eu_temperate / summer | 66 | 35 | 95% | 3% | 119 L (44) | 0 | 0 |
| eu_temperate / fall | 111 | 38 | 100% | 0% | 89 L (28) | 0 | 0 |
| eu_temperate / winter | 49 | 38 | 100% | 2% | 93 L (12) | 0 | 0 |
| na_eastern_woodlands / spring | 48 | 37 | 96% | 4% | 78 L (36) | 0 | 0 |
| na_eastern_woodlands / summer | 72 | 33 | 92% | 10% | 84 L (2) | 4 | 3 |
| na_eastern_woodlands / fall | 46 | 38 | 100% | 0% | 118 L (30) | 0 | 0 |
| na_eastern_woodlands / winter | 104 | 38 | 98% | 4% | 58 L (12) | 0 | 0 |
| east_asia / spring | 16 | 37 | 100% | 0% | 61 L (24) | 0 | 0 |
| east_asia / summer | 85 | 36 | 95% | 6% | 140 L (29) | 0 | 0 |
| east_asia / fall | 109 | 38 | 100% | 0% | 85 L (39) | 0 | 0 |
| east_asia / winter | 60 | 39 | 100% | 5% | 110 L (25) | 0 | 0 |

## What it says

1. **The body is thirsty every night, everywhere.**
   - The night's burn (engine/calories.js `hydrationBurn`) is 30, plus 12 for
     the day (×1.5 when clear, ×0.75 when cold), plus exertion. It takes the
     body from about 100 to a mean dawn low of 33-39.
   - That holds in every landing and season: under 50 on 99-100% of days.
   - So water does bind on the body. The flag says otherwise because of
     when it reads.
2. **The dawn cup answers it, not the player.**
   - The hall cup (`hallCup`, Steve 2026-12-17: "We want the player making
     decisions, not just grinding out resources constantly") gives a litre of
     clean cistern water for each 50 the body is short.
   - It refilled the player on 92-100% of mornings. It was 95-99% of all the
     water the player drank, in every landing.
   - The detector reads after that cup. So does any read that comes after
     the dawn meal. The bot woke at Haven on 99-100% of days.
3. **Landing and season decide whether the cistern holds.** They do not
   decide whether the player feels thirst. Water binds where Haven's cistern
   runs short:
   - monsoon hot season: cistern down to 0 L, 10 days under 10 L, 6 nights at
     0 hydration, hand-drinking on 8% of days;
   - temperate summer in the eastern woodlands: 4 days under 10 L, 3 nights
     at 0 hydration, hand-drinking on 10% of days (the most);
   - sahel dry season: 3 days under 10 L, the lowest mean cistern (49 L), but
     no night at 0 hydration.
   
   The wet and cool seasons keep 79-140 L on average. Arid against wet shows
   in the cistern, by season: sahel dry 49 L against sahel wet 79 L, and
   monsoon hot 52 L against monsoon wet 132 L. It barely shows in the player.
4. **The flag rate is not about climate.** About half of the runs flag in
   each class. In unflagged runs the player happened to drink by hand once
   or more, or read under 50 on a day away from the cup.

## For Steve (no change made)

- **Design.** Is water meant to be Haven's job? w11 made water and upkeep
  people's work, and the hall cup put the player's drink at the table. If
  so, the flag is the intended shape: water binds the village's cistern in
  hot and dry seasons, and the player meets it only away from home or when
  the cistern runs dry.
- **If water should press on the player too,** the lever is the cup or the
  cistern (labour, season inflow), not the burn. The burn already takes the
  body under 50 every night.
- **Measurement.** The detector could read the dawn low (before the cup), or
  the cistern, instead of a reading taken after the dawn meal. That would
  change the instrument, not the game. Not done here.

## Reproduce

Per seed, with at most 3 processes at once:

```
SEED=9701 REGION=south_asia DAYS=45 OUT=<dir outside the repo>/south_asia-9701.json node scripts/water-split-probe.js
node scripts/water-split-probe.js --analyze <dir> <out.json>
```
