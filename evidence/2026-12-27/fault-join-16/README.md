# The fault join against lead/next: a paired 16 (w15, 2026-12-27)

## Terms, written before any of these runs

- Why: the join (agent/w15-fight-faults-join) changes when "It got INSIDE" counts, and that is one of
  the crises the Table asks for. It also changes what four late beasts and three early bursts do.
- Arms: `base` = lead/next cc7fee9de2, `join` = the join's tip, which contains it. Whole frozen checkouts.
  The base arm reads the join's two bot files, so both arms have the same bots: they now keep still
  while the Strike counts, and base never shows that. Nothing else is shared.
- Bots: capable and playloop, 125 days, SIM_LANDING=varied, seeds 90601-90616, one run each. 64 runs.
- hook8.js watches only: the first day of each crisis, and every fight with the Timeslot, the
  Influencer, the Audit and the Strike.
- Read once, when all 64 are in (readj.js), in this order:
  1. Clear harm: the paired 95% interval (join minus base) wholly on the bad side for resident-days
     (shared window) or lost Havens. That stops it.
  2. The day each crisis is met, and the day the first, second and third are, in both arms.
  3. Wins and win days, told either way, never a verdict.
  4. The four beasts' fights. Under 10 with a beast in the join arm, the runs say nothing about it; the
     prepared fights in ../beast-items do.
- 125 days cuts off late wins: a run that would win later counts as not won in both arms.

## Read once, first time (2026-12-27): no clear harm; a fault of this join found

Join at 1b4aa840d5. All 64 runs in, no errors. Reader output: `join16-read-1.txt.gz`.

| join minus base | capable | playloop |
|---|---|---|
| resident-days | -68 [-154, 17] | -22 [-105, 61] |
| lost Havens | 4 to 7, 0.19 [-0.03, 0.40] | 1 to 1 |
| people dead | 21 to 35, 0.88 [-0.13, 1.88] | 79 to 81 |
| wins | 12 to 9 | 14 to 14 |

- **Not clear harm by the terms, but all three lean to the bad side with capable.** -615 of its -1,095
  resident-days are one landing (90601, which parted from base on day 7). Sixteen seeds cannot settle it.
- **"It got INSIDE" is met later, as meant:** median day 14 to 17 with capable (16 of 16 in both), 17 to 31 with
  playloop (16 and 15 of 16). The first crisis of the run comes 2.2 days later [-0.5, 4.9] and 8.1 days
  later [0.1, 16.1]. The third, which the Table waits on: capable met in 12 and 14 runs, median day 46 and
  48; playloop 14 and 13 runs, day 46 in both.
- Win days, playloop, median: 100.5 in base, 101.5 in join. Capable's wins are mostly on day 125 in both.
- **The fault.** An Influencer killed with a follower still up read as one that got away: 19 fights in the join
  arm. The body still paid, but it was not a win, and "It got away" was not true. A follower struck down was also in the list of
  what you killed. Both fixed (`influencer-slain-got-away`, `influencer-follower-is-a-kill`).
- Friends dead in the four beasts' fights: none in either arm. With under 10 fights, the Audit (capable),
  the Strike and playloop's Timeslot say nothing, as the terms have it.
- The join arm runs again on the same seeds with the fix, same terms, hook and reader; base is unchanged and
  kept. The second reading is the one that counts; this one stays here.

## Read once, second time, with the Influencer fix (2026-12-27): no clear harm, and capable still leans bad

The join arm is 32 new runs at 66f47646d4 on the same seeds; base is the first reading's. No errors. Reader
output: `join16-read-2.txt.gz`.

| join minus base | capable | playloop |
|---|---|---|
| resident-days | -69 [-154, 16] | 2 [-72, 77] |
| lost Havens | 4 to 7, 0.19 [-0.03, 0.40] | 1 to 0 |
| people dead | 21 to 35, 0.88 [-0.13, 1.88] | 79 to 84 |
| wins | 12 to 9 | 14 to 15 |
| "It got INSIDE", median day (runs) | 14 (16) to 17 (16) | 17 (16) to 31 (14) |
| first crisis, days later | 2.2 [-0.5, 4.9] | 8.1 [0.1, 16.1] |
| second | 0.3 [-1.8, 2.3] | 4.9 [-0.6, 10.5] |
| third, days later; runs that met it | -2.4 [-18.3, 13.5]; 12 to 14 | 5.1 [-3.4, 13.5]; 14 and 14 |

- The fix did its work: playloop's Influencer fights fall from 36 to 12 (14 in base). None lies dead and
  "got away". Before it, a slain one was not a win, and more of them came.
- Capable has barely moved, so the fault was not what made it lean. The lead's order for that case is a 64 on fresh
  seeds, 91701-91764, before this merges.

## The 64: terms, written before any of these runs

- Why: capable leans to the bad side on all three measures of harm and 16 seeds cannot settle it.
- Bot: capable only, where the lean is. 125 days, SIM_LANDING=varied, seeds 91701-91764, one run each, 128 runs.
- Arms: `base` = lead/next 0a90c60774, `join` = this branch joined to it (the merge that carries these terms). Whole
  frozen checkouts; base reads the join's two bot files, as before. Same hook8.js and readj.js.
- Read once, when all 128 are in. **Clear harm:** the paired 95% interval (join minus base) wholly on the bad side for
  resident-days (shared window) or lost Havens. That stops the merge. Anything else lets it go on.
- Told with it, not deciding: people dead, the day of each crisis and of the first three, wins and win days, the
  four beasts' fights.
- The 16's seeds are not pooled with these.

## The 64, read once (2026-12-27): no clear harm, and the lean is gone

All 128 runs in, none failed. Reader output: `join64-read.txt.gz`. The reader is readj.js with two changes, made
before the read: one bot can be named, and an interval over more than 30 pairs uses its own t value (readj.js used the
one for 16).

| capable, join minus base | |
|---|---|
| resident-days | 8.7 [-40, 57] |
| lost Havens (a Table gone against Haven counts) | 28 to 24, -0.06 [-0.17, 0.05] |
| Havens emptied | 7 and 7 |
| people dead | 76 to 69, -0.11 [-0.44, 0.22] |
| wins, and median win day | 34 to 37; day 101 to 97 |
| "It got INSIDE", median day (runs) | 13 (61) to 17 (61) |
| first crisis, days later | 3.0 [1.9, 4.0] |
| second | 2.9 [0.2, 5.6] |
| third, days later; runs that met it | -1.2 [-6.6, 4.3]; 48 and 44 of 64 |

- By the terms the merge may go on. What leaned bad on 16 seeds leans the other way on 64, so it was the seeds.
- The change costs the Table a few days on the first two crises and nothing that shows on the third.
- Friends dead in the four beasts' fights: none (133 fights in base, 126 in join). Followers came on the board
  57 times and 17 were struck down.
