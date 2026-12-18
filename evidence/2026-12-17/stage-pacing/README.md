# Stages wait for the System and follow earned work (sense review 2026-12-17, item 4)

Commit 1e82ec8cf [needs-eyes]. Steve: "Make sure each progression is more
than just a banner, it's new objectives, gameplay, and monsters"; DIRECTIVES:
transitions are never speedrunnable. Game length target is 80-120 days.

## What changed

1. **No standing before the System.** No ladder rung is held before the
   System arrives, and ladderTick says nothing then: no rung line and no
   cap line. No stage beat of any kind (wake, wave, ladder, rank, arc,
   tableSet) is detected before it either. Work done before the System
   still counts once it is here.
2. **Earned work only.** Every villager's and the bearer's track record is
   seeded with an occupation lean (tracks.js). That lean is taken back out
   (`ladder.js _ladderLean`), so walking in does not raise Haven's standing.
   Before, the lean alone put Village Standing on day 2.
3. **Arcs follow standing.**
   - Arc II (The Show) waits for Village Standing.
   - Arc III (Engines) waits for Regional Standing, or for a village that has
     already done a seat's deeds. The arc never raises the seat bar.
4. **Thresholds 12/26/40 → 30/64/96.** These were fitted on trajectories of
   seeds 610001-610012 (playloop + capable, not goal seeds), recorded with
   rules 1-3 in place.

## Measured

Seeds 610001-610012 for both policies, up to 130 days, using the first day
each stage beat fires (`_fireStage`). Before is the items 1-3 tree, whose
ladder and stage code matches 302942de7. After is 1e82ec8cf.

**Stage medians, playloop**

| stage | before | after |
|---|---|---|
| ladderVillage | 2 | 16 |
| wake | 8 | 8 |
| arc2 | 9 | 17 |
| ladderRegional | 10 | 35 |
| wave2 | 12 | 12 |
| ladderNational | 16 | 53 (10/12 runs) |
| wave3 | 25 | 25 |
| arc3 | 26 | 39 |
| wave4 | 34 | 34 |
| rankRegional | 33 | 40 |
| wave5 | 44 | 62 |
| rankNational | 63 | 73 |

- Largest gap between beats: 27 days before, 13 after.
- Runs reaching Arc IV (from the ladder trajectory rows): 7/12 before at a
  median of day 58, 10/12 after at a median of day 67.

**Stage medians, capable**

| stage | before | after |
|---|---|---|
| ladderVillage | 3 | 21 |
| wake | 8 | 8 |
| arc2 | 9 | 20 |
| ladderRegional | 14 | 45 (10/12 runs) |
| ladderNational | 24 | 75 (6/12 runs) |
| arc3 | 27 | 46 |
| arc4 | 62 (3/12 runs) | 90 (4/12 runs) |
| tableSet | 63 (3/12 runs) | 98 (3/12 runs) |

- Largest gap between beats: 24 days before, 16 after.

Nothing fires before the wake. Every rung now sits weeks apart, and the
three rungs span days 16-75 instead of days 2-24.

## Honest notes

- The ladder sums the whole living roster. The playloop roster floods to
  ~35, a known defect in w8's lane, so playloop climbs about 1.5x faster
  than capable, whose roster holds at ~11. When the flood is fixed, playloop
  will slow toward the capable numbers. The thresholds should then be
  re-checked on the same seeds.
- National Standing (needed only for the full seat) is reached by 10/12
  playloop and 6/12 capable runs, against 12/12 before. The lesser seat
  needs Village Standing only, which every run reaches.
- Median end day moved from 111 to 124 for playloop and from 96 to 87 for
  capable on these 12 seeds. goals-eval (screen 16, confirm 64) is the
  judge of any slip.
- Tests changed on purpose:
  - the ladder arithmetic tests pin 12/26/40 as a fixture and say so;
  - test-ladder-cap asserts the live 30/64/96;
  - the table and seat rigs read ladderCfg.

The summary in `summary.json.gz` has the daily track rows and the beats
for all three trees: before, fit and after.
