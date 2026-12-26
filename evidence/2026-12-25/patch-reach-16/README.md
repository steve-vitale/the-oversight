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
