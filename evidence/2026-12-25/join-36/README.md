# Can the hunting set go in? (w5, 2026-12-25): terms, written before the first run

The lead's order: one test of the whole join in place of the asked-hunt test, which
is dropped unrun. Two parts of the join have never been measured: the asked hunt and
w15's rate for a day's hunting. The pack limit has its 64
(evidence/2026-12-23/pack-limit), but without that rate.

- **Before:** 12b2eed1e9 (batch 36, confirmed). **After:** agent/w5-join-36 334ea9bbb0 (game files as of f4e1531eff), which is ef058ef496 with 12b2eed1e9 merged in.
- **What differs:** honest pay for asked work and the ask card's figures, meat known to be safe, the pack limit and what is left lying, asked and duty hunts as real hunts, w15's hunting grounds, deadly game and the day's rate.
- **Same in both arms:** the after arm's bot, harness and probe files, copied over the before arm's: playloop.js 65dc48e186, capable.js 8c70d57904, competent.js 688c031a23, sim-harness.js 17be957157, goals-probe.js 4561ee8e37. The bot works the kill card only where there is one.
- **Runs:** seeds 81801-81816, never run, set aside for the dropped test. Capable and play loop, both arms, 64 runs, 120 days, varied landing.
- **Counters** (trace6, t16, g120, mix, t36) only read. One old seed is run with and without them on both arms first.

## Exposure, reported first

Asked hunts and hunts people chose; hunts worked out; hunts that ended on a trail with
nothing killed; hunts begun with a trail kept; kills; meat brought home, left lying,
fetched and turned where it lay; the bearer's kills, left and taken. If a part hardly
happens in a bot's runs, those runs say nothing about it, and the read says so.

## What decides

- **Harm rule, as usual:** for either bot, a 95% range (paired, 4,000 draws) wholly on the worse side of zero in shared-window resident-days or in lost Havens is clear harm.
- **Hunger:** clearly worse means the same kind of range wholly on the worse side for nights under 60% of need, or for Havens that ever went hungry (a night when half or more of those who ate had under 60%).
- **No clear harm and hunger not clearly worse: it merges on that**, with the pack-limit 64 behind it (the lead, 2026-12-25). Otherwise the cause goes to the lead. Nothing is retuned.
- Also reported, deciding nothing: food per resident-day by source; stores at days 30, 60 and 90, whole and a head; deaths and hungry deaths; meals in days 1-7, 8-14, 15-30, 31-60, 61-120; Havens with few pickers; people in the bearer's party; wounds; by region.
- A figure for a late day comes only from pairs where both Havens still stand.
- 16 pairs a bot show large harm only. The land rule's later 64 covers the whole set.
