# How often known villages are in famine (measure only)

Asked by the Lead (2026-12-23): the seed 64404 saves showed all six known
villages "Starving" on day 88 and two of two on day 45. Is that real, how long
does a famine last, and why? w8 is making starving villages demand food, so
this sets how often that happens. Nothing in the game was changed for this.

## Method

- 32 non-goal seeds, 74001-74032. Varied landing (`loadGame({seed, landing:'varied'})`).
  The play-loop bot (`scripts/policies/playloop.js`) ran for 90 days, one
  `runDays(..., {days:1})` at a time. Regions: sa_amazon 8,
  africa_sahel_savanna 6, eu_temperate 5, south_asia 5, east_asia 4,
  na_eastern_woodlands 4.
- The game code was a frozen copy of lead/live-merge b63c05705d
  (`git archive` to a scratch folder). The observer only read state.
  - It wrapped `depositPantryPieces` with a pass-through that records tribute
    and arrears grain.
  - It read rivals.log for yokes.
  - It made no random draws.
- Each day, for every village Haven knows (`knowsVillage`), it recorded:
  - famine (`v.famine`), and whether it was abstract;
  - pantry;
  - population;
  - whether the village has been approached (`generated`);
  - turf kcal;
  - its link to Haven, with arrears;
  - whether it is yoked;
  - season and lean season.
- Six runs lost the village before day 90 (74004, 74007, 74015, 74016, 74023,
  74029). Each checkpoint uses only the runs still going on that day.
- Scratch tools are on the worker's D: drive (`census.js`, `agg.js`). Per-seed
  raw output was not kept in the repo.

## Share of known villages in famine

| day | runs | known villages | in famine | share | runs with every known village in famine | not yet approached: share in famine | approached: share in famine |
|---|---|---|---|---|---|---|---|
| 15 | 32 | 89 | 6 | 6.7% | 1 | 9.5% (of 42) | 4.3% (of 47) |
| 30 | 32 | 103 | 42 | 40.8% | 5 | 68.8% (of 48) | 16.4% (of 55) |
| 45 | 31 | 116 | 42 | 36.2% | 4 | 61.8% (of 55) | 13.1% (of 61) |
| 60 | 31 | 122 | 52 | 42.6% | 4 | 68.3% (of 60) | 17.7% (of 62) |
| 90 | 28 | 128 | 62 | 48.4% | 1 | 75.8% (of 62) | 22.7% (of 66) |

Across all known village-days, 38% were famine days. For villages not yet
approached it was 61%.

So it is real, though the seed 64404 save is at the high end. From day 30 on,
about two in five known villages are in famine, and by day 90 nearly half are.
"All known villages starving" happened in 1-5 of about 30 runs at each
checkpoint.

## How long a famine lasts

- There were 134 famine episodes. 55 had already begun before Haven knew the
  village.
- Onset day: median 26 (p25 18, p75 50).
- 51 famines ended. Median 14 days (p25 8, p75 24, longest 48).
- 83 famines (62%) were still going at the end of the run, at a median of 52
  days in.
- By group:
  - not approached: median 14 days when ended; 68 of 113 never ended;
  - approached: median 9 days when ended; 15 of 21 never ended;
  - Haven's subordinates: median 11 days when ended; 31 of 50 never ended.

A famine ends only when the pantry is back above 6,000 kcal.

## Why (state at onset; a famine can have several causes)

| cause at onset | episodes | share |
|---|---|---|
| village not yet approached (abstract drain only) | 113 | 84% |
| own ground short (turf < population × 1,500 kcal) | 84 | 63% |
| lean season | 45 | 34% |
| winter | 23 | 17% |
| Haven's subordinate | 50 | 37% |
| paid tribute or arrears to Haven in the 14 days before | 33 | 25% (median 4,000 kcal) |
| owes Haven arrears | 28 | 21% |
| Haven bows to them | 4 | 3% |
| yoked by a rival | 0 | 0% |
| abstract famine (played-out turf) | 0 | 0% |
| none of tribute, yoke, winter, lean, abstract or subordinate | 57 | 43% |

Seasons at onset: wet 40, winter 23, dry 19, spring 16, fall 12, cool 11,
summer 8, hot 4, dry_cool 1.

### Reading

1. **The main cause is the abstract drain on villages Haven has not
   approached.**
   - Such a village (`generated:false`) starts with 15,000-25,000 kcal and
     8-12 people (game.js world generation).
   - `villageAgency.js _vaSimInner` takes population × 120 kcal a day and adds
     nothing back. That empties the pantry in roughly 10-26 days.
   - Once empty, only an outside event refills it (a gift, a payment, a loot
     return).
   - Most of these villages are known by rumor or link, not visited. So
     "Starving" on the list is mostly that drain, not hunger the land made.
     Their own ground is not consulted.
2. **Approached villages (the real catch-up sim) starve far less**: 13-23% at
   each checkpoint. When they do, it is shorter (median 9 days when ended).
3. **Tribute to Haven is a real factor in a quarter of onsets.**
   - Haven's subordinates (37% of onsets) start their famines late: median
     day 50, and median day 57 for those that paid tribute.
   - Weekly tribute takes up to the full 4,000-6,000 kcal from their pantry.
   - 39 of the 50 subordinate famines are in villages not yet approached. They
     carry both the abstract drain and the tribute.
4. **Season is a minor factor.** Winter was present at 17% of onsets and a
   lean season at 34%. Wet seasons (Amazon, South Asia) were the most common
   onset season, which matches the landing mix.
5. **Yokes and abstract (played-out turf) famines did not occur at all** in
   these 32 runs.

## For w8 (starving villages demand food)

- If every famine in a known village made a demand, Haven would face about one
  starving village in every 2-2.5 known from day 30 on.
- Five in six of those would come from the not-yet-approached drain.
- The not-yet-approached famines mostly do not end (68 of 113 still going at
  day 90). A demand tied to them would stand for most of the run.
- A demand from approached villages only would be about 13-23% of known
  villages at a time, lasting about 9 days when it ends.
