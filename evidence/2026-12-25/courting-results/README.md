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
74916 (day 68). Each time the bot answered bind.

**Checked by replay (correction, same day).** The first guess, that the
pantry held under 5 days, was wrong for two of the five. Replayed with an
observer that records the pantry at each link answer (measure12p; its
output equals measure12's but the new fields, checked on 74905, and the
four replays reproduce the 16's runs exactly), the pantry at the answer was:
74905 4 and 3 days, 74907 2 days, 74908 17 days, 74916 18 days.

The cause is not, in the main, the play loop's linkAnswer. A second replay
with the bot's choices logged (74905, 74907, 74908) shows who answered each
offer: capable's held conversation at 74905 d44, 74907 d54 and 74908 d49;
the play loop's linkAnswer at 74905 d63 (pantry 3 days, short of its 5).
74916 d68 was not replayed with the log: that capable answered it is
inferred, not shown. Four of five, then, were given in capable's held
conversations (the play loop holds its evening
talk through capable), where competent.js talkChoiceScore ranks "Bind them
to Haven" at 100 and has no rank for "Meet them as equals". So equals was
never going to be picked there, fed or not. The play loop's linkAnswer
answers only the link ideas in its own evening talk.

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
