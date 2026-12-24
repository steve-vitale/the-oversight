# Bedtime bank: the play-loop bearer emptied Haven into a 5x calorie bank

w9, 2026-12-24. The diagnosis job, then the coordinator's approved fix (with
one change). Development seeds only (76101-76132); no goal or confirmation
seed was used for tuning.

## Cause

In the knack AB (32 pairs, 76101-76132), there was no cause overall: the
windowed per-pair t was -1.10, and the green_whisper deficit was the
early-win artefact. One real cause turned up on 76106. The play-loop
`bedtime()` topped the bearer up to `kcalCap`.

With deep_reserves, `food.bank_mult` x5 makes kcalCap 12,000 against a
2,400 fed line. The bearer took 10,529 kcal from Haven's pantry in one night
(day 8 to 9). By day 17 the bearer had taken 28.9k kcal against 10.4k in the
other arm. Haven's pantry went from about 40k to 0, and the village was lost
("scattered") on day 17.

Replays with the take capped at the fed line: 76101 and 76111 survive, and
76106 holds to day 39. The trace drivers and raw traces are in scratch, not
here.

## Check 1: do other bots do the same?

Yes. `competentEat` (scripts/policies/competent.js) eats when kcal is below
0.85 x kcalCap. It eats the pack first, then calls `takeFromPantry` in a loop
until kcal reaches 0.95 x kcalCap. capable calls it (capable.js) at any time
the bearer is at Haven, not only at bedtime, so it is the same drain, more
often.

Other policies that call `takeFromPantryBulk`: lairsham, ledgerdark,
musterfed, selfeed.

I have not changed capable: that changes capable's baselines, so it is the
coordinator's call.

## Check 2: can a human do it without knowing? Yes. This is a game fault.

- **The pack sheet** (app.js, "Pantry — pack for the day") shows the
  selection's items, kg, kcal and water. It does not show what the take
  leaves Haven, or that the kcal goes into the bank above the fed line.
- **The sleep preview** says "the night burns ~N kcal" only when kcal is
  below the need.
- **Nobody notices.** `takeFromPantryBulk` (game.js) reacts only when the
  bearer's 7-day take rate minus give rate is at least 3,000 kcal a day. A
  single 10,000 kcal night is about 1,430 a day over the week, so it goes
  unnoticed.
- **When it is noticed,** trust drops by 2 silently. The only visible line,
  "Someone watches you load up. They say nothing.", appears on
  `Math.random() < 0.3`: a dice roll, against the few-dice rule.

Proposal (not built):

1. The pack sheet shows "leaves Haven N days of food", in the words of w5's
   gift card, and marks a take that goes below the plenty line.
2. When the take passes the plenty line, a named person at Haven reacts by
   temperament (a caregiver objects, a shrewd one remembers), every time, with
   no 30% roll.
3. The meal and the food bar say when food goes into the bank above the fed
   line ("into your reserves").

## The fix (scripts/policies/playloop.js, commit 27ae1452c2)

`bedtimeTakeKcal`:

- From Haven the bearer takes the coming night, up to `status().fullLine`.
- Above that, it banks from Haven only up to `feedHeadroomKcal()`: the
  stores' plenty that the Feed it row spends. Otherwise the bank fills only
  from the bearer's own pack and catches.

`PL_BANKALL=1` is the old bot. The rule is not a flat 2,400 cap, so a
food-powered build still banks when Haven is full.

**Proof.** scripts/test-playloop-bedtime-bank.js (quick, 9 checks) uses a
prepared scene on 76106: a deep_reserves bearer inside Haven with a pantry
of dried meat.

- The control, PL_BANKALL, takes 10,400.
- The fix takes only the fed-line need.
- With 4,000 kcal of plenty, it banks the need plus 4,000.
- With 50,000 of plenty, it fills the bank as before.

Two mutants are killed: `playloop-bedtime-banks-from-pantry` and
`playloop-bedtime-bank-ignores-plenty`.

## w6's counts (play-loop, its 64 pairs)

These count runs with a furnace bearer: deep_reserves held, or two or more
of cold_blooded, feast_engine, extra_stomach, stoke, deep_reserves.

| runs | furnace | furnace lost | other | other lost |
|---|---|---|---|---|
| old code 80101-80164 | 16 | 4 | 48 | 8 |
| new code 80101-80164 | 9 | 2 | 55 | 5 |
| new code 80001-80016 | 3 | 1 | 13 | 3 |

80001's famine had no deep_reserves.

## AB after the fix

This is the knack AB rerun on the fixed bot (worktree at 27ae1452c2). It
compares before (`PL_NOKNACK=1`) with after (the knack sheet). The run used
32 pairs (76101-76132), the varied landing, 90 days, 14 goals and 192 runs
a side, with no errors. The windowed reading uses goals-eval's
`pairWindow`/`pairRd` on the none arm.

| reading | before the fix (bot b1b39d2605) | after the fix (27ae1452c2) |
|---|---|---|
| pooled resident-day loss, windowed | 0.079 | 0.010 |
| pooled loss, old full-run reading | 0.071 | 0.004 |
| per-pair windowed diff, mean (t) | -82.8 (t -1.10) | -9.9 (t -0.24) |
| pairs better / worse | 13 / 19 | 17 / 15 |

On the fixed bot, the none-arm totals and the 14 goals were:

- Wins: 13 before the knack, 14 after.
- Falls: 3 before, 2 after.
- Furnace runs: 4 before (1 lost), 7 after (0 lost).
- Goals: all 14 have the same met/missed verdict on both sides.

The knack sheet is no longer worse. By the rule written before the run,
agent/w9-bots with this fix is the measuring bot.

knack-ab-windowed.json.gz holds both goals reports and the per-pair lines.
Raw runs are in scratch.
