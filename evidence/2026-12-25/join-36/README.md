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

# The read (once, 2026-12-25 19:32, all 64 runs, no counter errors)

**It passes its terms: no clear harm for either bot, and hunger is not clearly worse.**
Before 12b2eed1e9, after de8239abe5. Ranges are 95%, paired, 16 pairs a bot.

**Exposure.** Per run, after: 57 hunts worked out for the capable bot and 83 for the play
loop, some 40% of them ending on a trail with nothing killed; 49 and 68 begun with a
trail kept; 42 and 58 kills by villagers; 0.9 and 4 of the bearer's kills left where they
fell. Thin: the capable bot asked for a hunt 0.3 times a run and its bearer never carried a
kill home, so it says nothing about asked hunts or the kill card; the play loop asked 2.3 times.

| | Capable: before, after | Play loop: before, after |
|---|---|---|
| Resident-days, shared window (rule) | 1,039, 1,097; +58 [-29, +150] | 686, 942; +257 [+30, +507] |
| Lost Havens (rule) | 1, 0 of 16 | 4, 0 of 16; -0.25 [-0.50, -0.06] |
| Nights under 60% of need | 0.9%, 0.2%; -0.7 [-2.6, +0.4] | 4.8%, 0%; -4.8 [-10.8, -0.3] |
| Havens that ever went hungry | 1, 1 of 16 | 4, 0 of 16; -0.25 [-0.44, -0.06] |
| Food per resident-day, kcal | 2,740, 2,844; +104 [-259, +453] | 3,066, 3,124; +58 [-326, +457] |
| Game, kcal per resident-day | 311, 155; -156 [-492, +93] | 527, 366; -161 [-509, +104] |
| Fish | 208, 49; -159 [-238, -80] | 223, 80; -143 [-241, -47] |
| Foraged | 1,222, 1,576; +354 [+94, +644] | 1,440, 1,509; +69 [-323, +431] |
| Store at day 30, days a head | 7.9, 5.0; -2.9 [-5.0, -1.0] | 7.6, 4.9; -2.7 [-5.9, +0.1] |
| Store at day 60, days a head | 17.5, 15.2; -2.3 [-7.8, +3.0] | 20.7, 14.8; -6.0 [-9.5, -2.3], 13 pairs |

**Worse, though it decides nothing:** stores are thinner early on; in the first 30 days game
falls from about 500 kcal a resident-day to 50 (capable) and 117 (play loop); and the capable
bot has more nights a little short (under 95%) in days 15-30, 19.6% to 23.7% [+0.02, +8.8].
The play loop's deaths go from 2.8 to 3.3 a Haven [-0.4, +1.5] in Havens that stand longer.

**Meat left:** villagers leave 120 kg (capable) and 462 kg (play loop) a run where it fell
and fetch 20 and 103 back; 58 and 227 kg turn where they lie.

**What it can't say.** All five lost Havens were lost in the before arm, so the play loop's gain
rests on four Havens; 16 pairs show large differences only. The before arm has no labels for
trips home or for duty hunts, so those counts can't be compared, and the few-pickers split
could not be made (every Haven fell in one half). Eastern woodlands is one seed.
The whole table is read.txt.gz.
