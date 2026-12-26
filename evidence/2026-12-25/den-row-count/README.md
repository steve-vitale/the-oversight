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

## Results (all 16 runs in, 2026-12-25)

| bot | seed | days | days a den last seen taken was listed | days it changed the order | journeys started, base / cand | picks changed |
|---|---|---|---|---|---|---|
| playloop | 77411 | 137 | 1 | 1 (day 25) | 192 / 192 | no |
| playloop | 77412 | 129 | 0 | 0 | 216 / 216 | no |
| playloop | 77413 | 172 | 0 | 0 | 244 / 244 | no |
| playloop | 77414 | 130 | 3 | 0 | 270 / 270 | no |
| capable | 77411 | 125 | 61 | 61 | 0 / 0 | no |
| capable | 77412 | 104 | 9 | 5 | 0 / 0 | no |
| capable | 77413 | 115 | 0 | 0 | 0 / 0 | no |
| capable | 77414 | 125 | 0 | 0 | 0 / 0 | no |

**Picks changed in 0 of 8 runs.** In every run the list of started journeys is identical between the arms, day, kind and target. Under the rule the lair row merges on its tests.

- A den last seen taken was listed in 4 of 8 runs. It changed the order of the explore ways in 3 runs: 1 day in playloop 77411, and 61 and 5 days in capable 77411 and 77412.
- Capable starts no journeys (it reads the list but does not walk it), so in its runs the row can change what the screen shows but never what the bot does.
- Playloop's one changed order (77411, day 25) did not change its pick: that day it went foraging, not exploring.
- So this count says the row changes the order shown on some days and moves neither bot. It does not say what a player would do with the changed order.

`runs.json.gz` holds each run's hook record (the listed days, the changed days and every started journey).
