# Bulk food in 500-kcal pantry pieces: 64-pair no-harm check (2026-12-23)

Change (agent/w10-granary-pieces, 71b278d9e7): the league granary draw, route
tariff, raid spoils, plunder, favor repaid and succession extort tribute now
reach Haven's pantry through `depositPantryPieces(..., 500)`, the same helper
and piece size tribute grain already used (hierarchy.js). Names, spoil days and
total kcal, remainder included, are unchanged. Whole-piece draws (no
fractionating) are unchanged; one 8,000-kcal slab no longer feeds only one
eater. Proof: scripts/test-pantry-pieces.js with slab controls, six killed
mutants (pieces-*-slab).

## Plan (written before any run)

- Base 346b2b1fb0, candidate d3452af6da (its src equals 71b278d9e7).
- Seeds 9901-9964: fresh, no goal or confirm seeds. Varied landing, playloop,
  120 days, one probe file for both arms.
- Per run: how often each site fires with food and its kcal, villages lost,
  famine losses, hungry share, lean days and hungry share on lean days.
- Paired differences with a sign test on losses. Tune nothing.

## Result

| | base | cand |
|---|---|---|
| runs | 64 | 64 |
| villages lost (famine) | 11 (11) | 11 (11) |
| won | 37 | 37 |
| hungry share of days | 0.1559 | 0.1559 |
| lean days (total) | 1390 | 1390 |
| hungry share on lean days | 0.1349 | 0.1349 |
| site fires (any of six) | 0 | 0 |

Every pair is identical: 0 pairs better or worse, sign test p = 1. Regions:
eu_temperate 15, sa_amazon 13, africa_sahel_savanna 11, south_asia 9,
east_asia 8, na_eastern_woodlands 8.

**None of the six sites fired in any of the 128 runs.** A call census on 3
candidate seeds (9905, 9920, 9950) shows why:

- drawLeaguePool, tradeTick, answerRaid, roadsPlunder and answerSuccession
  were never called. playloop forms no league, no trade link, no raid and no
  succession crisis inside 120 days.
- awayPartiesReturnTick runs daily (28-201 calls) but never repaid a favor.

So this panel is only a no-harm check: the change is inert under playloop at
120 days. It says nothing about benefit. A benefit claim needs a policy or
horizon that reaches leagues, routes and raids.

Raw per-run JSON stays in D:/owtmp/w10/gp64. summary.json.gz holds the
per-seed rows, the aggregate and the call census.
