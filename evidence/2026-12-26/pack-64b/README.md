# Leftovers in a pack, mended: a fresh 64 (w6, 2026-12-26)

Written and committed before any run. The first 64 (evidence/2026-12-26/pack-64)
measured a build with a fault in the change. This one measures the mended change.

- **Arms, same seeds:** `pk8a` = 6debf56cae (lead/next) and `pk8b` = the commit
  that adds this file (that tip with the mended pack change joined). In the game
  they differ only by the pack change.
- **Seeds 89501-89564,** capable and playloop, 90 days, varied landing: 256 runs.
  Nobody else has claimed them and none has been run.
- **The rule:** it merges unless a bot shows lost Havens, or resident-days over
  the days both runs lived, wholly on the bad side of the 95% interval.
- **The opposite worry:** if nights with short stores, or meals under 95% of
  need, come out wholly below zero for either bot, it goes to the lead first, as
  food being less of a limit.
- **Watched by name:** playloop's wins. The first 64 had them at 73.4% to 62.5%,
  -10.9 points [-23.4, 1.6]. No guard; if it is wholly below zero here the lead
  hears that before any merge.
- **Reported, no guard:** food eaten per resident-day, days of food in store,
  meals under 60%, food spoiled and lost with packs, deaths.
- Intervals are a paired bootstrap over seeds. A crashed run is retried once; if
  it crashes again its pair is dropped in both arms and named. More than two such
  pairs: stop and tell the lead.
- **Read once,** after the last run.

## What it showed

All 256 runs finished, none crashed. Read once. Per-run figures: `runs.json.gz`.
`pk8b` is 5e6f80a051. Some of it ran beside other work, which changes how
long a run takes and nothing in it.

| base, change, difference [95% interval] | capable | playloop |
|---|---|---|
| resident-days over shared days, % | +0.23 [-2.37, 2.80] | +2.19 [-5.05, 10.32] |
| lost Havens, of 64 | 0, 0 | 2, 0; -3.13 points [-7.81, 0.00] |
| nights with short stores, % | 11.50, 10.41; -1.09 [-4.45, 1.95] | 5.68, 4.60; -1.08 [-3.34, 0.67] |
| meals under 95% of need, % | 17.67, 17.71; +0.05 [-1.16, 1.31] | 13.99, 13.40; -0.59 [-1.93, 0.63] |
| meals under 60%, % | 0.44, 0.32; -0.12 [-0.58, 0.42] | 0.41, 0.23; -0.18 [-0.58, 0.01] |
| food eaten per resident-day, kcal | 2,119, 2,126; +7 [-22, 38] | 2,776, 2,823; +47 [-26, 122] |
| days of food in store | 9.12, 9.22; +0.10 [-0.98, 1.24] | 12.19, 11.93; -0.26 [-1.74, 1.16] |
| spoiled in the pantry, kcal per resident-day | 94, 112; +18 [-42, 84] | 242, 230; -12 [-96, 67] |
| lost with packs, kcal a run | 27,647, 4,197; -23,450 [-27,012, -20,017] | 37,746, 5,463; -32,283 [-38,117, -26,354] |
| carried over in packs, kcal a run | 0, 14,144 | 0, 15,420 |
| deaths per run | 1.14, 1.05; -0.09 [-0.45, 0.28] | 3.81, 3.91; +0.09 [-0.55, 0.77] |
| won, % | 6.25, 1.56; -4.69 [-10.94, 1.56] | 75.0, 75.0; 0.00 [-10.94, 10.94] |

- **It passes the rule.** No guard is wholly on the bad side for either bot.
- **The opposite worry does not come true:** neither short-store nights nor short
  meals moved wholly below zero. One figure with no guard did: playloop's nights
  on rations, 0.61% to 0.22%, -0.39 points [-0.94, -0.05].
- **Playloop's wins,** down 10.9 points in the first 64, are level here.
- **The change now does what it says:** six in seven of the kcal that used to be
  thrown away with old packs no longer are.

## Capable's wins, 4 to 1: what happened (asked for by the lead; a fact, not a verdict)

Read from the saved outputs after the result above; nothing was rerun. "4 to 1"
is four seeds that lost a win and one that gained one. No seed won in both arms.

| seed | base | change |
|---|---|---|
| 89525 | won, day 103, 87 of its 90 played days | not sat; run stopped day 103, 13 alive, 1 death |
| 89541 | won, day 86, 83 days | not sat; stopped day 92, 12 alive, no deaths |
| 89546 | won, day 90, 90 days | not sat; stopped day 93, 15 alive, 1 death |
| 89556 | won, day 91, 90 days | not sat; stopped day 92, 7 alive, 2 deaths |
| 89511 | not sat; stopped day 101, 17 alive | won, day 99, 85 days |

- **They ran out of played days.** The runs stop after 90 played days. No capable
  run without a win got past day 108 on the base or day 113 on the change, so
  none reached day 125. All four Havens were standing.
- **Nobody sat and lost.** Every Table sitting by capable, in both arms, was a
  win: 4 and 1. The four had no sitting at all.
- **How far short of the price is not known.** The outputs do not save it, so
  whether the seat was not yet open or the bot judged the price too high cannot
  be told apart. Bots read a price players do not see, a known fault.
- **The change did touch all four.** They carried over 13,036, 5,012, 9,957 and
  10,197 kcal in packs, 0.2% to 0.8% of what their people ate. The supper share
  was not recorded (the counter has a field for it that nothing fills). How a
  carried meal led to no sitting cannot be shown: a small early difference
  changes everything after it, and headcounts had parted by played day 21 to 79.
- All five wins came on played days 83 to 90 of 90, so at this length capable's
  win count mostly says who finished just before the stop.
