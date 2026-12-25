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
