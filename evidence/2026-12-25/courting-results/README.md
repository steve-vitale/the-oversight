# Courting 16 on 74901-74916: the stop rule was hit (w10, 2026-12-25)

Terms: `evidence/2026-12-25/courting-terms/README.md` (committed before any
run). A = 12b2eed1e9 (batch 36), B = agent/w10-understanding 67097c83e1.
One play-loop bot in both arms (blob 9f1c43c721, PL_COURT=1), capable the
same in both, observer measure12, 120 days, varied landing. All 64 runs
finished; none failed. Aggregate: `summary.json.gz` (aggct.py).

## Exposure, the stop rule

The terms: if fewer than 8 of B's 16 play-loop runs hold an understanding at
the end, stop and report, and read no guard.

**5 of 16 B runs hold an understanding at the end (A: 4). The rule is hit.
No verdict on the branch is drawn from this 16.** The guards were printed
by the aggregator and are in the summary. Under the terms they are not read.

| play-loop, 16 seeds | A | B |
|---|---|---|
| link ideas offered | 53 | 57 |
| equals offered on a link idea | 0 | 5 |
| equals picked | 0 | 0 |
| answer picked (every time) | bind (link:accept) 52 | bind 56 |
| runs holding an understanding at the end | 4 | 5 |
| ties at the end: over / ally / ally+over / under / none | 50 / 5 / 0 / 3 / 6 | 55 / 4 / 3 / 2 / 3 |
| food shared while courting (times) | 0 | 0 |
| codex sittings | 225 | 258 |
| guest meals | 0 | 0 |
| neighbours reaching regard 10 | 54 | 62 |
| median day trust 10 / regard 10 | 16 / 46.5 | 18 / 56.5 |
| median days from trust 10 to regard 10 | 16.5 | 23 |
| feast kcal (proposeAlliance) | 13,500 | 13,500 |

Every understanding held at the end, in both arms, came from a
proposeAlliance feast, not from a link idea answered "as equals".

## Where equals was offered in B

Five times: 74905 (day 44 and 63), 74907 (day 54), 74908 (day 49),
74916 (day 68). Each time the bot answered bind. Its linkAnswer takes
equals only when the pantry holds 5 days. The likely reason is that the
pantry held fewer than 5 days on those days. This is not verified: the
observer does not record the pantry at the answer.

## Why courting did little

- **Food was never shared.** The habit shares a day's food only while the
  card offers no codex. In the runs inspected the card offers the codex
  from the first visits (74905 B: first sitting on day 6), so the share
  branch almost never had a turn. Best explanation, not checked run by run.
- **Regard came mostly from broadcasts.** B regard gained by source
  (events, total): broadcast 561 / +1122, fed 30 / +300, codex 49 / +147,
  visit 15 / +30, gift 5 / +25, unattributed 162 / +137, people lost
  37 / -168. A is similar (broadcast +840, fed +200, codex +135).
  Sittings bring regard slowly (about 3 per sitting).

## What this means for the next step

The bot as written cannot test understandings: it declines equals on a
thin pantry, and its courting food never fires. Changing the bot or the
seeds to reach exposure is the lead's call. Nothing here is tuned, and
the understanding branch 2326c48d33 still waits.
