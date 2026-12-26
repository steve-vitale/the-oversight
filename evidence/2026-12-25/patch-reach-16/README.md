# Patch reach: the 16, terms (w9, 2026-12-25)

Written and committed before the first run. The results go below this section when the runs are in; nothing here changes after the start.

**The change (82ab53fa55, on batch 37 e1e9945a43).** With an animal or monster on the place, areaPrepare tries every open side of a patch and walks the shortest real way. Before, it took only the nearest side by straight line and gave up when that side had no path. Finding no way at all records the bearer's own `noWay` (never place lore). The stay says "No way through to the green from this side." The dawn ranking weighs that ground down on a way in by the same side. The branch with no animal or monster is unchanged.

**Arms.**
- **Base:** e1e9945a43.
- **Cand:** 82ab53fa55.
- Both are run from lean exports (`git archive <rev> src scripts index.html manifest.json`).

**Runs.**
- Bots: playloop and capable, 16 seeds each, 77501-77516. These are not goal seeds, confirm seeds or any earlier 16's seeds.
- 120 days, SIM_LANDING=varied, through goals-probe with ARM=none.
- 64 runs in all.

**Observer.** `hook.js` (this folder), the same for every run. It only reads, and it records:
- each areaPrepare with an animal or monster on the place: whether it reached the patch, the ticks it took, and whether it found no way;
- each stay line's ending ("cuts the work short", "No way through");
- food that came into the pack from field work: kcal of known food, plus handfuls of unknown food;
- the bearer's `noWay` records at the end;
- journeys started, by kind.

**Measures, per pair (after minus before), with mean and 95% interval for each bot.**
- Shared-window resident-days.
- Lost Havens.
- Table wins.
- The bearer's field food: kcal and handfuls.
- Walks with an animal present that reached the patch.
- Stays that ended "cuts the work short".
- Time spent walking with an animal present.
- Forage and hunt trips.

**Reading.**
- Expected: in playloop, walks with an animal present reach the patch more often, and "cuts the work short" falls. Field food should rise or hold.
- Capable takes no journeys and works the field rarely. It should show no movement; any it does show is reported.
- Lost Havens or resident-days with an interval wholly on the bad side for either bot is a warning to the lead, not a verdict.
- Wins moving either way prompt a look, never an automatic verdict.
- Nothing is tuned on these seeds.

## The branch with no animal (counted before the 16, left unchanged)

This change does not touch areaPrepare's branch with no animal or monster, which sets the bearer beside the patch without a path check. Before deciding, it was counted in six replays (seeds 77223, 77225, 77239; playloop; base e1e9945a43 and the ranking candidate; 120 days). A hook checked at each call whether any walkable neighbour of the patch could be reached from where the bearer stood. Food is attributed to the last patch prepared on the tile, so it is approximate.

| Seed and region | Arm | A way through | No way through | Tile with no way | kcal from those patches |
|---|---|---|---|---|---|
| 77223 eu_temperate | base | 67 | 4 | (5,4) grove | 1,160 (20 units) |
| 77223 eu_temperate | cand | 47 | 1 | (5,4) grove | 0 (12 units) |
| 77225 na_eastern_woodlands | base | 39 | 1 | (5,4) creek | 0 |
| 77225 na_eastern_woodlands | cand | 65 | 1 | (5,4) creek | 0 |
| 77239 east_asia | base | 70 | 0 | none | 0 |
| 77239 east_asia | cand | 53 | 0 | none | 0 |

In all: 341 patches with a way through gave 304,480 kcal and 4,136 units; 7 with none gave 1,160 kcal and 32 units. The lead's call: leave it, log it as a known issue (docs/ROADMAP.md, section 3), and fold it into the same reach question at the next change to that code.

## Results (64 runs, all in; read by the terms above)

Per pair, after minus before: mean [95% interval], 16 pairs per bot. Run-level data in `runs.json.gz` (summary plus one row per run).

| Measure | playloop | capable |
|---|---|---|
| Shared-window resident-days | +45.4 [-88.6, +179.3] | 0 [0, 0] |
| Lost Havens | -0.06 [-0.20, +0.07] (1 to 0) | 0 (1 to 1) |
| Table wins | 0 [-0.19, +0.19] (15 to 15 of 16) | 0 (5 to 5) |
| Field food, kcal | +48,718 [-58,907, +156,342] | 0 |
| Field food, handfuls | +131 [-167, +428] | 0 |
| Walks with an animal present that reached the patch | +4.1 [-14.7, +23.0] | 0 |
| Stays ending "cuts the work short" | -1.81 [-4.66, +1.03] | 0 |
| Stays ending "No way through" | +0.62 [+0.05, +1.20] | 0 |
| Time walking with an animal present, ticks | -15.6 [-96.8, +65.5] | 0 |
| Forage trips | +3.9 [-4.8, +12.6] | 0 |
| Hunt trips | -0.06 [-3.2, +3.0] | 0 |

Totals over the 16 playloop runs:

| | Before | After |
|---|---|---|
| Walks with an animal present | 1,034 | 1,075 |
| Reached the patch | 993 (96.0%) | 1,059 (98.5%) |
| Found no way at all | not recorded | 10 |
| Stays | 702 | 741 |
| "cuts the work short" | 33 | 4 |
| "No way through to the green from this side" | 0 | 10 |
| The bearer's `noWay` records at the end | 0 | 5 |

**Reading.**
- As expected in playloop: walks with an animal present reach the patch more often (96.0% to 98.5%), and "cuts the work short" falls from 33 to 4. The 10 walks that found no way say so, as the stay's own line. Field food holds; its interval spans zero, leaning up.
- Capable shows no movement at all: every pair is identical, as it takes no journeys.
- No warning: Lost Havens and resident-days have no interval on the bad side, for either bot. Lost Havens go from 1 to 0 in playloop (77507).
- Wins are unchanged in count (15 of 16 each), but two seeds swap. 77507 is lost on day 93 before and won after; 77508 is won before and unwon after, at day 191 with the Haven still standing. Both are read as drift on a changed walk; nothing here points at the change for 77508's slower run, and nothing is tuned on these seeds.
- The `cutShort` drop and the no-way line are the measured effect; everything else is within noise.
