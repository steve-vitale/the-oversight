# The adopted haven starves: where its food goes (w8, coordinator Q2)

Coordinator (2026-12-16): "It's a conversion gap: off-screen, the neighbour
lived on its abstract production; once adopted, its people must produce for
real. Check that every adopted person gets real duties (forage, garden, hunt)
on their known turf. Check that the neighbour's measured off-screen intake
carries over through those people's work, with no flat stipend. Measure days
lived after adoption before and after."

Panel: capable bot, 90 days, shipped raid scale 0.25, a rout stood in on day
45 (`FORCE_SCATTER_DAY=45`, `scripts/forage-raid-probe.js` through
`scripts/forage-raid-measure.js`), screening seeds 61001-61016, confirmation
seeds 62001-62064. Raw output stays on D:/owtmp/w8 (econ-raw, garden-raw,
merged-raw, merged64-raw, pwin, prodp); `summary.json.gz` holds the
per-seed rows and the aggregates quoted here.

## 1. Their duties (yes, real work on their own ground)

Dawn picks of the adopted people themselves (person-days, pre-merge panel,
3516 person-days): eat 0.37, water 0.22, fish duty 0.105, deadfall (traps)
0.104, water duty 0.06, wood 0.055, cook 0.03, forage 0.02, hunt 0.003.
Their own forage trips bring 181 kcal per person-day into the stores, more
than Haven's people did at home (134, of which 31 foraged). Garden: none,
and none was possible (section 3).

## 2. Does the far record's living carry over? Mostly, and the rest is the season

Off-screen (simVillageDay), the neighbour that was later adopted took in
2000-2425 kcal a head a day over its last catch-up days (lower bound: a day
that hit the pantry cap counts only what was kept; 0-71% of days capped),
8 seeds. On-screen, the same people produce 1517-2007 a head a day at the
meal (villagerMealDay), plus 120-216 a person-day from their trips: about
85-95% of the far record.

The shortfall is the difficulty curve and the season, which the far sim
never applies. Haven's own people in the same days (46-70, seed 61001, no
rout) produced 2123 a head against 1914 for the adopted, and their meal
production fell from 3114 (days 1-45) to 2123 (days 46-70). No flat stipend
is involved anywhere: every kcal comes from a person's day.

Pantry flows, days 46-75, 8 seeds, home (no rout) vs adopted (kcal/day):
shared surplus into the stores 9439 vs 5245; meal draws -10114 vs -6288;
raiders gorging -2605 vs -1394 (not worse for the adopted); the bearer's
day outside endDay +2648 vs +285, most of it the garden harvest at home
(seed 61002: +6173 a day).

Days lived (a famine of three empty nights ends the run, the same rule as
at home): Haven itself, same seeds and no rout, lives 34.2 days past day 45;
the adopted haven 26.9 days past adoption (14 matched seeds; home runs from
the round-2 forage panel, evidence/2026-12-16/forage-raids). Home villages
also end in famine in 12 of 16 runs before day 90. The adopted haven dies the
same late-game death about a week sooner.

## 3. The gap found: the garden was pinned to the first Haven's tile

`gardenPlots()`, the work gate, the bed's ground, the garden keeper and the
green-hand casters all read tile (4,4). An adopted fire sits at the far
record's own x/y, so the bearer could never break ground or bring in a bed
there, and its people could never keep or cast on one. Fixed: the garden
lies at `gardenHome()`, the village's px/py, (4,4) when unset, the
playerAtHaven rule; a home game is byte-identical (village px is unset). The
old beds stay on the old ground. The phone UI and the competent controller
read the same home (the controller falls back to (4,4) on a root without
it). Proof: `scripts/godpath/test-garden-home.js` (19 checks), six mutants
killed (`garden-*`).

Days lived after adoption, before (garden pinned) -> after:

| code | seeds | pinned | fixed | paired mean (95% bootstrap) | alive at 90 | garden duty share |
|---|---|---|---|---|---|---|
| pre-merge (61a978dac) | 61001-61016 | 26.9 | 27.3 | +0.4 | 1 vs 1 | 0 vs 0.005 |
| merged with w9's food (db9fe7140) | 61001-61016 | 26.8 | 30.9 | +4.1 (-0.1, 8.6) | 0 vs 3 | 0 vs 0.019 |
| merged, confirmation | 62001-62064 (56 adopted) | 27.3 | 27.9 | +0.7 (-3.0, 4.8); 25 longer, 23 shorter | 7 vs 9 | 0 vs 0.011 |

Before w9's garden keeper work, the new fire's people barely kept the new beds (0.5% of their days). With it they take garden duty (1.1-1.9% of their days). The +4.1 days on the 16 screening seeds did not hold on 64 holdouts (+0.7, interval across zero): **the fix is a real conversion bug (an adopted fire could not garden at all), but it does not measurably lengthen the adopted haven's life.** A bed broken on day 45 rarely ripens before the famine.

## What still kills the adopted haven

The same late-game famine that ends Haven itself in 12 of 16 runs, about a
week sooner: it arrives with a far record's four-day store, no beds, no
mentored hands, and its surplus shared at trust in a newcomer. No single
conversion gap of the size of that week was found; the off-screen intake
carries over through their work within the season's cut.

## Not changed, and why

- The off-screen sim stays as it is. Making the far record live under the
  curve and season would starve every neighbour on the map: a world-wide
  change, not a conversion of the adopted.
- Sharing: adopted people put surplus into the stores at their trust in the
  bearer (`ov.trust`, 10-60 on arrival) and by personality (the pot: 0.41 of
  their meals vs 0.88 at home). Total stores flow is the same either way for
  someone who produces under their need; the difference is the surplus of a
  good day. Whether people should hold back from their own village's stores
  because a newcomer bearer is untrusted is a taste question (final report).
- `villageEvent` (a monster attack frightens only at (4,4)) and the
  leave-the-hall tile reset (13515) are the same pin; outside the food path,
  logged, not changed here.
