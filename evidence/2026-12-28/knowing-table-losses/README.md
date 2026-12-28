# Why three holdout runs never won the Table with nobody dead (lane knowing, 2026-12-28)

**The case.** The lead's 32-seed holdout (27101-27132, 150 days, root c17297c224 plus the
choice-bot fix 020fbba76e, D:/owtmp/goal/fights-out/s9404/tipfix, tipC's collector) lost the
Table on 27105, 27114 and 27128 with no bearer death (evidence/2026-12-28/choice-bot-stall).

**How it was traced.** Each case was re-run alone under SIM-LOCK with the balance panel's own
child command (`--policy playloop --observe 1 --days 150 --landing varied`) and a read-only
preload (D:/owtmp/goal/knowing-out/t4/hook-table.js): every policy day it records the arc, the
seat (`tableSeat`), each seat bar, the seat row (`tablePreview`) and every earned door with its
open price; every Table prompt the bot answers with its options and pick; the door's close
record (`T.closes`). All three re-runs match the holdout rows (27105: 150 days, no Table,
global; 27114: day 55, downgraded; 27128: day 89, downgraded). summary.json.gz holds the
per-day rows and the Table answers. Raw: D:/owtmp/goal/knowing-out/t4/.

## 27105 (south_asia): no seat in 240 game days. A game rule, not the bot.

From game day 106 every lesser-seat bar is met except one: **wave-3 kinds faced 2 of 3**.
By the end the run has faced w1 11, w2 4, w3 2, w4 7, w5 4; 23 contests survived, 3 crises,
global rank, stage 3, the food deed, ladder 3. The w3 count went 1 (day 78) to 2 (day 114)
and never moved again.

`lesserWaveGaps` (src/js/table.js:155-161) lets later kinds beyond their own bars stand in
for missing wave-1 and wave-2 kinds (w10 2026-12-26: the old waves stay in the wild at a few
percent of what spawns), but `lesserShort` (table.js:173) keeps `w3 < 3` as a bar that
nothing stands in for, and wave 3 thins out of the wild the same way once waves 4 and 5 are
the spawn. Five spare wave-4 kinds and three spare wave-5 kinds count for nothing here. The
comment there quotes Steve 2026-11-16 ("Early sitting should probably be harder"), which
names the late war (w4/w5) as never easing; whether wave 3 is "early" or "late" for that rule
is his call. Reported, not changed.

## 27114 and 27128 (africa_sahel_savanna): a lesser seat taken at a low price, door one to three short.

| seed | seat open (game day) | sat | price on the best doors | door | close |
|---|---|---|---|---|---|
| 27114 | 91 | 93 | Feared/Beloved/Witness open 4 | Beloved | audience 18 of 19 |
| 27128 | 94 | 107 | Feared/Beloved/Witness open 2 | Beloved | audience 16 of 19 |

- The bot sat when the seat row said "Today the table would not be moved. Your case is still
  growing." **and** one person had been lost to the wait (`losses` 0 -> 1, standing cost 3).
  That is table-judgment.js seenReady's rule as decided 2026-12-26: wait while the case grows
  and nobody has been lost, otherwise sit. The game said the door would not hold; it did not.
- The door: Beloved had both its reads met (people, keepsake) and the best reach by capable's
  door-reach read (DOOR_CLIMB0 9 + price + 2 per read - bar 19: -2 on 27114), the nearest door
  to carrying. Feared and Witness had a read short.
- The beats: every pick was the largest audience answer offered (both reads, hunter +2,
  the Showrunner build, the Eulogy +3). On 27114 it closed one short.
- After the fail the bot took the weakened Feared, walked it to its end: table-downgraded.
- Both runs were one wave-2 kind, one wave-4, one wave-5 and a capstone from a full seat.

**Verdict: a fair loss under the bot's documented sit rule, not a clear bot defect.** One
question for the lead: the rule sits on the first person lost even when the game's own row
says the table would not be moved, with 57 and 43 days of the 150 left. Waiting longer is a
real trade (people lost, standing cost) that this trace cannot price; a counterfactual arm
(sit only on "would hear you out" or the existing last-chance reads) would. Not changed.

No game or bot code was changed for this note.
