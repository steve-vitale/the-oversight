# Den row: does it move the bots? A small count (w9, 2026-12-25)

These are the lead's terms for the lair row (19183bae9e). The count is 8 paired runs: 4 fresh seeds, each run with capable and with playloop, 120 days, SIM_LANDING=varied, through goals-probe.

- **Base:** the parent of 19183bae9e.
- **Cand:** 19183bae9e.
- **Seeds:** 77411-77414. These are not goal seeds, confirm seeds or any 16's seeds.

The observer is `hook.js`, in this folder. It only reads, and it records three things:

- the days on which the explore ways listed a den that was last seen taken (cand only, since base has no such mark);
- the days on which that sighting changed the order of the ways. This is found by making the same call again with the sighting hidden;
- every journey the bot started (day, kind and target), in both arms.

A changed pick means the run's list of started journeys differs between the arms.

**Rule (the lead's):**

- If picks changed in at most 2 of the 8 runs, the lair row merges on its tests, with that number stated.
- If more changed, it gets its own 16 before merging, and it drops out of the join.

## Results

(Filled in after the runs.)
