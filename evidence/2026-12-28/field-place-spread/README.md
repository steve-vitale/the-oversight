# Do places differ? Per-place yield and risk, per region (field lane, 2026-12-28)

Ledger C10's sim line: "Per-place yield and risk spread across the map, per
region." Nothing measured it, so `scripts/place-spread.js` (new, tooling) reads
it. It reads only what people learned of each place, as the game keeps it:
`state.placeGains` (hauls, catches and empty hands, placeLore.js) and
`state.placeAccounts` (fights, monsters met, hurts and bodies, journeys.js).
Each place is classed by what the world already has there: a landmark on it,
held ground, or else its tile type. The world's true stock is never read.

`node scripts/place-spread.js --seeds 71001,...,71016 --days 60 --par 6 --out <tmp>`

The play-loop policy, 16 seeds (not goal or confirmation seeds), 60 days,
varied landing, code 1e09ec509b. 16 runs, none failed. Summary:
`place-spread.json.gz` (per region and kind: places, kcal per non-empty
forage/hunt/fish/search account, the empty share, risk accounts per place).
One screening, no thresholds (C10 sets none), no number tuned.

## Within each region, across kinds of place (kinds with 3+ places)

| Region (runs) | Forage kcal per haul, lowest to highest kind | Risk accounts per place |
|---|---|---|
| africa_sahel_savanna (2) | 1,359 to 6,336 (x4.7, 5 kinds) | 0 to 4.1 |
| na_eastern_woodlands (4) | 2,823 to 5,014 (x1.8, 6 kinds) | 1 to 5.2 |
| eu_temperate (2) | 2,848 to 7,836 (x2.8, 5 kinds) | 1.3 to 2.5 |
| sa_amazon (3) | 3,593 to 9,384 (x2.6, 9 kinds) | 0.3 to 11.7 |
| east_asia (2) | 2,117 to 9,014 (x4.3, 6 kinds) | 0.9 to 8.7 |
| south_asia (3) | 3,685 to 10,991 (x3.0, 5 kinds) | 1 to 3.2 |

## Across regions, the same kind

Forest floor (115 places) 1,359 to 7,836 kcal a haul; grove 3,213 to 10,991;
meadow 2,298 to 9,682, with risk 1 to 11.7 a place; creek 1,477 to 4,572. Held
ground (63 places, every region) gives 3,029 to 6,336 a haul at 1 to 3.2 risk
accounts a place. Every landmark kind was reached in 4-6 regions: a den 0.5 to
8.5 risk accounts a place; caches up to 11,877 kcal a haul (south Asia).

## Reading

- The kinds of place the world has (its tiles, held ground, the five
  landmark kinds) do differ in what they give and what they cost, within every
  region, and the same kind differs between regions. That is learned from
  hauls and survivors, as the game's rules require.
- Buildings: a home map has one ruin and no streets or buildings (tile census
  of 6 of these seeds). The ruin was reached in 2 of 16 runs (risk 2 and 16
  accounts); no search account was recorded anywhere (searchRoom). Whether a
  ruin offers its own experience in the play loop is not shown by this run.
- Roads: road villages are C7's (ledger roads: partial).
- Small samples per region (2-4 runs); a reading, not a verdict.
