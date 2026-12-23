# Late-war deeds: the Table counts deeds, not only kills (w5 r5, 2026-12-21)

Steve's choice (2026-12-19, "A Table win without fighting": "Yes, deeds count
(Recommended)", docs/godpath/STEVE-ANSWERS.md), with the Lead's rulings of
2026-12-21. Built on agent/w5-r5. The final tree is 9803add1da, which merges lead
tip ae4c4ad5d4.

## What the Table reads now

### veterans

Living people who came through waves 4-5 with deeds worth at least 1 point.
Each kind of deed counts once per person, using the weights in
src/data/table-beats.json price.lateWar.

| deed | weight | how it is earned |
|---|---|---|
| kill | 1 | waveKillLog |
| carried | 1 | a battle rescue in a wave-4/5 fight (godpath.js noteCareRescue) |
| runner | 1 | ran for help in a wave-4/5 crisis and came back, even if refused (comms.js) |
| creep | 1 | took from a wave-4/5 held place unseen (heldPlaces.js) |
| sheltered | 0.5 | did something to hold the shelter during a wave-4/5 muster |

The sheltered deed:
- What counts: worked the partial muster (village.musterWork, but not rest), stood the watch (onWatchIds), or tended the hurt inside (campHealerId).
- Where it is kept: shelter.js musterHeldNote, on the muster and on the crisis.
- When it is credited: at the all-clear, or when a wave-4/5 crisis ends without loss while Haven is mustered.
- Sitting indoors is attendance, not a deed (Lead's ruling). A stand-down earns nothing.

### lateKills: the late war answered

- Kills count as before: wave 4 is 1 and wave 5 is 2.
- A wave-4/5 aid crisis counts when it ended (fought or moved on) without losing anyone on its starting roster and help came to the door. It counts as the runner's when the runner fetched that help. A refused runner turns nothing (Lead's ruling: "turned means it worked").
- A crisis ended by a late-war kill counts once, as the kill.
- Wave 5 doubles.

### Unchanged

- The bands, barAdd and every bar.
- The full seat.
- TABLE.md had said barAdd was 5. It now says 8 and cites price.barAdd.

### Price lines

- The price lines name the deeds, for example "2 living veterans (1 killed, 1 ran for help and came back)".
- The Table's war-path beat names who did which deed (table.js tableLateWarDeedLine).

## Weights, set by sim on non-goal seeds only

Method:
- The averse and capable policies ran 150 days with varied landing.
- The r4 oracle arm (evidence/2026-12-21/table-endings/tools/arm-strong.js) searches every door and choice at the bot's own sitting.
- Each run used a frozen `git archive` tree with averse.js copied in.
- Per-run rows are in runs.json.gz, and the per-arm table is in arms.txt.

Fresh-seed check, 74001-74032, before and after on the same seeds:

| arm | tree | averse won | averse oracle-winnable | capable won | capable winnable |
|---|---|---|---|---|---|
| f-base | ae4c4ad5d4 | 3 | 4 | 2 | 8 |
| **f-h05 (chosen)** | sheltered 0.5 (= 9803add1da) | **6** | 7 | **2** | 8 |
| f-h1 | sheltered 1 | 9 | 9 | 7 | 13 |

- Weight 0.5 doubles the averse arm's Table wins and leaves capable exactly where it was.
- Weight 1 lifts capable from 2 to 7 for free, so it was rejected.
- The weights were swept on 73001-73016 (c4h05 and c4h1 in arms.txt). Earlier, superseded readings are kept as c1, c3A and c3B.

What "careful non-combat" means here: the averse player never starts a fight. Its village still kills.
- Every averse win at 0.5 had 2-7 wave-4/5 kills by the village: 74005, 74008, 74010, 74011, 74022 and 74024.
- At 0.5, no averse run in which nobody killed won.
- At 1, 74009 and 74026 won with 1 kill each, and 73016 won with 0 kills on the sweep seeds.

How the rules got here:
- **First reading:** the shelter deed was earned only at the all-clear.
  - Nobody ever earned it, because the muster holds to the end of the run. Diagnosed with diag.js: averse 73002 was mustered from day 58 to day 94, and 73010 from day 61 to day 125.
  - The crises at the door end "moved-on" every 7-10 days.
- **Second reading:** everyone inside earned it at each crisis's end. That was attendance, rejected by the Lead's ruling.
- **Rare deeds:** on the fresh f-h05 arm (64 runs) there were 29 runner deeds, about one per averse run; 4 battle rescues; 0 creeps; and 382 person-shelter deeds.

## Full seat: the wave bars (not changed; not in Steve's choice)

"Faced" counts a fight that was started and fled, so the bars (waves 5/5/4/3/2 distinct) ask for facing, not killing.

Fresh seeds, seat-f-*.txt:
- 0 of 12 averse sittings, and 0 of 19 capable sittings, were short of a wave bar.
- The 20 averse runs that ended before sitting were short of a wave bar 13 times. Every one also lacked the capstone, and all had ended by day 101, before the late waves had passed.
- No run anywhere was blocked by a wave bar alone.
- The capstone is the real gate for the full seat.

## goals-eval (9803add1da, varied landing, screen 16 / confirm 64, par 3): no confirmed slip, exit 0

Three goals missed on the screen and none confirmed:

| goal (policy) | confirm result | why not confirmed |
|---|---|---|
| food-limits (capable) | met in 52.7% of resamples | the interval reaches the threshold |
| food-solution-power (playloop) | missed | the confirmation baseline misses it too |
| skills-make-or-break (playloop) | met in 46.1% of resamples | the interval reaches the threshold |

The same three goals missed on the screen with the earlier rule (that confirm was stopped). The raw eval is on D:/owtmp/w5/r5/ge2.

## Quick (9803add1da)

- The 3 stale proofs fail as expected: measurement-proof-update, measurement-workflow and phone-frame-proof.
- test-hoarder-interest-parity and test-kill-xp also fail, the same way on base ae4c4ad5d4. They came with that tip.
- Everything else passes.

## Files

- runs.json.gz: rows per arm (tree, sitting, seat, oracle result per door, late-war facts and deed kinds, seat detail).
- arms.txt, sum-*.txt, seat-*.txt: summaries.
- tools/: tp.js (the r4 probe plus deed receipts and a measurement-only LW_WEIGHTS override), drive2.js, lw.js, arms.js, seatblock.js, diag.js. The raw runs stay on D:/owtmp/w5/r5/out.
