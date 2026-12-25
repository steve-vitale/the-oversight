# What is left in a pack is eaten first (w6, 2026-12-24)

Written before any run. Results are added below, never over this part.

**Question.** Someone away is packed a day's food in whole pieces, and what
they left used to vanish with the pack. Now it is eaten first. A Haven keeps
that food. Is anyone worse off, and does it stop food being a limit?

**Arms**, the same seeds in each: base, lead/next 3bb14b8bff; fix, da2af427b0
(that base with the pack fix and nothing else in the game).

**Seeds**, claimed here: 85701-85716, capable and playloop, 90 days, varied
landing, 64 runs. None has been run. They are outside every goal, confirm and
holdout range. The size probe used 85685-85690.

**Read out**, fix against base, for each policy:
- resident-days over the shared window (goals-eval `pairRd`)
- lost Havens
- food eaten per resident-day (villagers' meals; the count of eaten kcal over
  resident-days)
- share of nights under a rationing vote
- food spoiled in the pantry, and food lost with packs

**The opposite worry**, that Havens stop being short of food: days of food in
store, nights with stores tight or starving, and meals under 95% and under 60%
of need.

**Terms.** Shared-window resident-days wholly below zero, or lost Havens
clearly up (95% interval wholly above zero), in either policy: it is not
queued. Nights with short stores or meals under 95% wholly below zero in
either policy: it goes to the lead as food being less of a limit, before any
merge. This is a screen and does not settle a small effect; the lead decides.
Everything else is descriptive.

Intervals are a paired bootstrap over seeds, 95%. A crashed run is retried
once; if it crashes twice its pair is dropped in both arms and listed by seed
and error. More than two such pairs: stop and tell the lead.

---

## What came back (64 runs, no crash, 77 minutes on two lanes)

Fix less base, 95% intervals. The observer was checked first: the game plays
the same with and without it, on both arms.

| | capable | playloop |
|---|---|---|
| shared-window resident-days, % | -0.1 [-6.2, 5.5] | -1.6 [-10.1, 7.3] |
| lost Havens, of 16 | 0 to 0 | 0 to 1 (+6.3 points [0, 18.8]) |
| food eaten per resident-day, kcal | +32 [-28, 91] | +146 [-11, 306] |
| suppers under a rationing vote, points | 0 [0, 0] | 0.0 [-0.1, 0.1] |
| **meals under 95%, points** | **-1.7 [-3.3, -0.2]** (19.0 to 17.2) | -0.6 [-2.9, 1.9] |
| meals under 60%, points | -0.2 [-1.7, 1.2] | +0.6 [0.0, 1.9] |
| days of food in store | -1.3 [-3.5, 0.9] | +1.2 [-1.6, 4.7] |
| **nights with short stores, points** | +1.3 [-5.8, 8.7] | **+2.6 [0.6, 5.3]** (3.5 to 6.1) |
| kept in packs, kcal per run | 10,961 | 11,846 |
| lost with packs, kcal per run | 27,871 to 19,813 | 41,882 to 26,285 |
| spoiled in the pantry, kcal per resident-day | +35 [-23, 138] | +68 [-44, 225] |
| deaths per run | +0.4 [-0.3, 1.3] | +0.4 [-1.0, 2.0] |

**Against the terms.** Nothing blocks it: resident-days span zero in both
policies, and one lost Haven in 16 is not clearly up. One tripwire is hit:
capable's meals under 95% fell and the interval is wholly below zero, so it
goes to the lead as food being less of a limit.

**How far to trust that.** The size is 1.7 meals in 100; 17 in 100 are still
short. Eleven of 16 seeds moved that way. The other half of the same worry
went the opposite way: nights with short stores rose in both policies, clearly
so in playloop. Between them that does not read as food ceasing to matter.

**Not explained.** Why stores were short on more nights (11 seeds more, 2
fewer, over both policies) when less food was lost. And the lost Haven:
playloop 85708, lost with the fix, 28 starving nights, not lost without it.
Two runs of one seed drift apart after the first difference, so one Haven
proves nothing either way; it is named here so it can be looked for again.

Per run: `summary.json.gz`.
