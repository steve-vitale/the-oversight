# Bearer meal: the 64 on 79801-79864 (registered 2026-12-24, before any run)

Registered by w8 before any of these seeds was run, on the lead's order
("Go to the 64 on 79801-79864, both arms on 492ed13d6d").

## Arms

- **base**: lead/next 492ed13d6d.
- **FF**: agent/w8-bearer-meal-492 at 43cc198c66, which is 492ed13d6d plus the
  14-day newcomer clock, the table by need and option (ii) (the price part
  served past the fed line, paid first the next night, and counted in the
  burn clock). The branch tip a83255908a differs from 43cc198c66 only in
  scripts/mutants.json, so src/ is the same.

## Runs

- Seeds 79801-79864 (64), each in both arms, with the bots playloop and
  capable-answers: 256 runs.
- 120 days, SIM_LANDING=varied, ARM=none. The observer is
  scripts/hprobe8.js, the same file in both roots. It is hprobe6 plus
  read-only blocks: water (hprobe7), death context, and a price column in the
  bearer-night rows. hprobe7 was checked against hprobe2 on 79307 over 40
  days: no field differed. hprobe8 is checked the same way, and against the
  79901-screen output for 79915 and 79906, before any of the 64 is counted.
- Raw output goes to D:/owtmp/w8/m6. Only the summary is committed.
- Files written as .part are renamed only when complete. A half-written file
  is never counted.

## Merge rule (per bot; decided now)

These are measured per bot and paired by seed (FF minus base), with 95%
bootstrap intervals:

1. **Lost Havens.** Harm if the interval for the difference lies wholly
   above 0.
2. **Resident-days.** Harm if the interval for the difference lies wholly
   below 0.

No harm on both bots: bearer-meal merges after cistern-water, in the lead's
order. Harm on either: no merge; report to the lead.

## Named watch (reported in full; not a gate by itself)

1. **Bearer deaths per 1,000 bearer-days, by cause group.** The groups are:
   - big cats (tiger, jaguar, lion, leopard, panther, cougar);
   - bears;
   - other animals and "the wild";
   - people (strangers, the arena);
   - thirst;
   - hunger;
   - sickness;
   - the night;
   - other.

   This watch exists because the 79901 screen leaned the wrong way in
   playloop (3.9 to 5.4) and the right way in capable-answers (9.3 to 5.1),
   and six of its eleven playloop deaths came from two seeds. So each group's
   count is given with each seed's largest single contribution shown. No seed
   is removed.
2. **For each bearer killed by an animal**, in both arms:
   - where it happened (tile, and distance from Haven);
   - why they were out (the bot's journey kind and target);
   - health, kcal and hydration on leaving;
   - nights fed before: consecutive nights at or above 95% of full need, and
     fed nights of the last 7.

   This is meant to answer "does a fed bearer go out more?" directly, with
   departures per bearer-day also given for each arm.
3. **Bearer kcal against full need, plus the ability price.** The ratio is
   split into the meal eaten (ate minus price) over need, and the price
   over need. A ratio above 1 is fine only if the extra is the price.

The rates are given per run, per resident-day and per bearer-day.

## Spent seeds

79801-79864 are used here, for the final bearer-meal version only.

## Results (added after all 256 runs were in)

No runs are missing. The rule passed on both bots, so bearer-meal merges
after cistern-water, in the lead's order. Summary: `summary.json.gz`
(made by D:/owtmp/w8/m6/agg64.js; raw output on D:).

| | playloop base | playloop FF | capable base | capable FF |
|---|---|---|---|---|
| Lost Havens (of 64) | 8 | 12 | 5 | 6 |
| Paired lost, FF minus base (95% CI) | | +0.063 (-0.031..0.172) | | +0.016 (-0.078..0.109) |
| Resident-days | 64,264 | 62,571 | 72,411 | 74,133 |
| Paired resident-days a run (95% CI) | | -26 (-152..105) | | +27 (-35..80) |
| Wins | 44 | 44 | 10 | 7 |
| Bearer deaths per 1,000 bearer-days | 3.90 | 3.58 | 5.72 | 4.50 |
| Big cats / bears / other animals | 9 / 2 / 13 | 8 / 2 / 7 | 0 / 0 / 18 | 0 / 0 / 15 |
| Thirst / hunger / sickness / people / night | 0 / 2 / 2 / 2 / 0 | 5 / 0 / 0 / 5 / 0 | 5 / 6 / 3 / 8 / 2 | 6 / 1 / 1 / 6 / 5 |
| Repeat deaths on the same tile (big cats) | 2 (0) | 7 (1) | 7 (0) | 2 (0) |
| Outings per bearer-day | 0.785 | 0.751 | n/a | n/a |
| Meal eaten / need | 0.999 | 0.985 | 0.913 | 0.898 |
| Ability price / need | 0 | 0.148 | 0 | 0.142 |

Notes:
- **Price.** The price averages 0.148 of need in playloop and 0.142 in
  capable. Heavy ability users reach about 1,000 kcal a night (79823: "Your
  abilities took 2,325 kcal of it" on its worst nights). An earlier figure
  of 0.05-0.09 came only from the six hunted bearers on screen seeds 79906
  and 79915. It was a small, light sample and is replaced by these numbers.
- **Thirst 0 to 5 in playloop.** Four of the five are on 79861: four bearers
  in a row foraged to tile 5,8 (distance 4), camped wild there for 9-30
  days, never set out again and died of thirst. No Network piece was on the
  board before day 120, and no "static now" or "No way out" line appears. It
  is a stranding, not the Network limb trap. It is being replayed on
  9714f30663.

## What the 64 measured: mostly the 14-day clock, then the price

The FF arm differs from base in three ways: the 14-day newcomer clock, the
table by need, and the price served past the fed line. The clock is most of
the difference. These are bearer-days with the original body, trust under
30, past day 14, which are a half ration on base and the full table on FF:

| bot | bearer-days | share | runs with any |
|---|---|---|---|
| playloop | 2,436 of 7,488 | 32.5% | 54 of 64 |
| capable | 5,078 of 7,497 | 67.7% | 62 of 64 |

Half-ration days fell from 38.6% to 6.5% of bearer-days (playloop) and from
78.3% to 11.8% (capable). The price served past the fed line is second
(0.148 and 0.142 of need).

The clock is a reading of docs/DECISIONS.md 2026-10-23, an agent decision
awaiting Steve (docs/OPEN-QUESTIONS.md). If Steve takes the other reading
(the original body is new for life), the merged version is a different rule
and needs its own 64.

## Famine replays (the lead's ask, before merge)

A food ledger for each Haven that fell to famine in one arm only, from the
last day both arms agreed (hprobe9.js, read-only, checked neutral on 79856
against the 64). The bearer's extra is FF minus base kcal a day.

| seed | lost in | bearer extra a day | what drove it |
|---|---|---|---|
| 79856 | FF | below base (half ration) | two masters at once: bowed to Dębowa day 8 and Eichenau day 10, 20,000 kcal of tribute in 7 days; the bot accepted every term and pressed every tribute row |
| 79817 | FF | +410 | 19.6 heads against 12.4 |
| 79820 | FF | -862 | not the plate |
| 79823 | FF | +1,115 | price up to 2,325 a night, but 22 heads and residents about 30,000 a day short ("Haven eats about 35,000 kcal a day more than its people bring in"): shared |
| 79825 | FF | +1,333 | 19.3 heads against 14.3 and 21 tributes; tribute, heads and plate together |
| 79844 | FF | +1,082 (meal, price 21) | the plate plausibly a major part: about 32,000 over 30 days against a pantry going 45,000 to 2,200. The screen said "reserves critical" daily from day 30 and "finished empty" from day 34, with a rationing vote and HUNGER WINTER on day 36; lost day 38 |
| 79852 | FF | +61 | not the plate |
| 79807 | base | | eaters killed |
| 79840, 79858 | base | | FF held, its bearer eating more |

The ledger residual is large and positive: pantry adds the probe does not
log, minus spoilage. The two cannot be told apart, so the residual is
reported and not split. The lead's reading: there was no fault in the
change, and one Haven where the plate plausibly mattered, where the player
was told for eight days. That is food being a limit.
