# Village pressure, season and place: measured (2026-11-15)

Steve 2026-11-15: "Yes most activities should count towards pulling weight.
I want all those pressures." and "Season and location should introduce
different pressures. Some times and locations means that food is abundant
and survival is relatively easy. Other locations and places are barren".

Changes judged: work credit on the freeloader clock (96b78f878), upkeep /
lean season / away raids (96b78f878), season-and-place abundance
(4324eae67), varied harness landings (fd2c6d750), and the winter tune
below. All panels: `scripts/scorecard.js`, 150 days, raw JSON beside this
file (gzipped). "Fixed" = the harness default, every seed lands in the
eastern woodlands in fall (first-run origin + frozen clock), so winter starts
around day 41 and lasts 115 days. "Varied" = `SIM_LANDING=varied`, the seed
picks one of the 6 playable regions and the start date.

## First read, 64 seeds 190423-190486 (winter food 0.5-0.55, severity to 1.2)

| | reference won / villages lost | capable | competent |
|---|---|---|---|
| before today (scorecard-merged64) | 56% / 1 | 47% / ~5 | 9% / 39 |
| fixed | 31/64 / 21 | 1/64 / 60 | 0/64 / 61 |
| varied | 30/64 / 8 | 15/64 / 29 | 1/64 / 49 |

Varied by landing (capable): long temperate winters lost almost every
village (woodland fall 6/6, EU/East Asia fall and winter mostly); the Amazon,
Sahel wet and South Asia wet lost none.

## Bisect, 16 seeds 190423-190438, fixed landing (capable | reference)

| config | capable won / lost | reference won / lost |
|---|---|---|
| all pressures | 0 / 15 | 8 / 3 |
| no season table | 8 / 4 | 8 / 0 |
| no upkeep | 0 / 15 | 10 / 4 |
| no away raids | 0 / 16 | 8 / 5 |
| none of the three | 10 / 1 | 11 / 1 |

The season table is the loss. Every loss is `scattered` (the famine rule:
pantry empty three days running), with 3-10 villagers still alive;
starvation deaths stay at 4. Combat deaths are unchanged. Bots do not
stockpile or preserve in the plentiful fall.

## Tune: temperate winter food 0.5-0.55 -> 0.85, severity keyframes 0.5/0.8/1/1.1/1.2 -> 0.5/0.7/0.85/0.95/1.0

| 16 seeds | capable won / lost | reference won / lost |
|---|---|---|
| winter 0.75, fixed | 3 / 13 | 5 / 3 |
| winter 0.75, varied | 8 / 6 | 11 / 0 |
| winter 0.85, fixed (kept) | 5 / 8 | 10 / 0 |
| winter 0.85, varied (kept) | 8 / 4 | 10 / 0 |

Kept 0.85: the woodland-fall start is the hardest landing and still loses
half of capable's villages; the reference bot wins 10/16 and loses none.

## Warnings and unknowns

- Screening reads (16 seeds), not the 64-holdout claim the measurement plan
  asks for a small effect. The 64-seed read above predates the tune.
- The reference bot now loses no village in 32 tuned runs; Steve's "it
  should still be difficult to get a village to the end" is not met for the
  strong bot. Stockpiling for winter is the lever bots ignore.
- Player-side water (the bearer's own bottles and wild sources) does not yet
  feel the season; only villager hauls do.
- Calendar start in live play is the real date, so a player's season depends
  on when they start; the region is random.
