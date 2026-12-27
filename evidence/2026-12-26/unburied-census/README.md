# Unburied bodies: whose they are and where they lie (w9 2026-12-26)

The lead asked for a census of the unburied bodies that burial step 1's tally
missed, before step 2's terms were written.

## Setup

- The playloop bot, seeds 7001-7016, varied landing, 60 days.
- Run on ba34e7824b: burial merged with lead/next 6debf56cae.
- At days 30 and 60, every person's body not yet buried is recorded. For each:
  - whose it was;
  - its cause and killer;
  - where it lies (distance from Haven, the kind of ground);
  - how rotted it is;
  - the source lines that registered the death.
- Runner: `census-runner.js.gz`, called as `node census.js <tree> <seed> 60 <out.json>`.
- Rows: `summary.json.gz`. Raw outputs were kept out of the repo.

## Result

There were 3 unburied bodies at day 30 and 28 at day 60, across 12 of the 16
seeds. None had a death-news record or a burial plan.

| Whose | Count | How they died | Where | At day 60 |
|---|---|---|---|---|
| Strangers (no villager id) | 18 | Killed in fights by the bearer or the bearer's people | 1-6 squares out, mostly 2-3 | 14 are bones; dead 0-30 days |
| Haven's own, fallen beside the bearer | 8 | Alien beams in the bearer's fights | 1-6 squares out, mostly 1-2 | 6 are bones; dead 3-28 days |
| A resident killed at Haven by a plot's ambush | 1 | betrayal.js | At Haven | Unburied for 35 days |
| The dead bearer | 1 | A tiger | At Haven | 4 days; the successor's act by design |

- **Other Havens and raiders:** none.
- **Why the 8 residents were missed.** tbVillagerFalls takes them off the
  roster before registerDeath runs. deathNewsOpen and burialSnapshot therefore
  treated them as nobody of Haven's: Haven knew and grieved at once, and no
  mourner was named.

## What the lead decided (2026-12-26)

These are agent decisions, recorded as the lead's.

1. Fix the gap first. Commit 43b30b9212 does this, with
   `scripts/test-fallen-in-fight.js`.
2. Close mourners at Haven bury a body at Haven the next morning, at a work
   part and the rot dose, with no row. The bearer's body stays the successor's
   act.
3. and 4. Build nothing for strangers. Their bones stay where they fell.
