# Understanding 16, 74811-74826: results (w10, 2026-12-25)

**Direction, for every figure here: A is the base (old), B is the branch
(new). Every difference is B minus A.** Intervals are paired 95%, t over 16
seeds.

Terms: evidence/2026-12-25/understanding-16-terms/README.md.
- A: 73d77a9159 with B's playloop.js.
- B: agent/w10-understanding f04859e270.
- Bot: blob b2e05bb1c3 in both arms.
- Observer: measure11.
- All 64 runs finished, with no failures.

## Guards: no clear harm

| | play-loop A | play-loop B | capable A | capable B |
|---|---|---|---|---|
| lost Havens | 2 | 2 | 1 | 1 |
| won | 7 | 6 | 1 | 1 |
| deaths per 100 resident-days | 0.048 | 0.043 | 0.082 | 0.082 |

- Shared-window resident-days, B minus A:
  - play-loop +19 a seed, CI [-22, +60];
  - capable 0. The capable arms are identical run for run: that bot is
    always short of regard for an understanding, so it never sees equals,
    and its runs do not change.
- Lost Havens, B minus A: 0 in both bots.

## What the option did

This shows what the option does when it is used, not how often players will
use it. The revised bot always takes equals when it is offered and the
pantry holds 5 days.

Play-loop, link answers offered next to picked:

| | A offered | A picked | B offered | B picked |
|---|---|---|---|---|
| bind (link:accept) | 62 | 56 | 62 | 55 |
| equals (link:equals) | 0 | 0 | 6 | 1 |
| not now (link:decline) | 62 | 0 | 62 | 0 |

- In B, equals was shut 56 times: 55 times on regard (they don't know us
  well enough yet) and once because the village was already linked. It was
  never shut on the feast.
- Binding was never shut (no "wouldn't bow" line), and no binding answer
  carried "likely refuse".
- Of B's 6 offers of equals, the bot took 1. The other 5 came when the
  pantry held under 5 days, so the bot bound them.

Capable: 60 bind offers and 54 picked in each arm. Equals was offered 0
times, and in B it was shut on regard all 60 times.

## Ties, food, raids and joiners

- Ties at the end, play-loop:
  - A: 46 Haven over, 8 understandings, 5 Haven under, 5 none;
  - B: 45 over, 8 understandings, 5 under, 5 none, 1 both over and an
    understanding.
  - Runs ending with an understanding: 6 in A and 7 in B.
  - Capable: 63 over and 3 none in each arm.
- Food:
  - tribute in: play-loop 1,208,569 kcal (285 payments) in A and 1,211,700
    (286) in B; capable 2,309,325 (542) in each;
  - out on feasts sealing understandings: play-loop 9 feasts, 13,500 kcal,
    in A and 10 feasts, 15,000 kcal, in B; capable none;
  - meals under 60% of the full need: play-loop 619 of 23,403 in A and 532
    of 24,307 in B; capable 254 of 18,792 in each.
- Raids by villages tied to Haven at the time of the raid: play-loop none
  in either arm; capable 3 in each arm, all from villages Haven was over.
- Joiners from tied villages, by tie when they joined, play-loop:
  - A: 19 from villages Haven was over, 6 from villages both over and in an
    understanding, 2 from understandings, 2 from villages over Haven, and
    31 from untied villages;
  - B: 20 from over, 10 from understandings, 2 from under, and 29 from
    untied villages.
  - Capable: none from tied villages.
- The ladder reward:
  - play-loop: the stage-2 shelter 23 times in A and 24 in B; at stage 3 a
    village 9 and 8 times, and the shelter fallback 7 and 8 times;
  - capable: in both arms, the shelter 29 times, then at stage 3 a village
    2 times and the shelter fallback 13 times.

## Reading

- No clear harm, so by the terms the branch may go to its 64.
- The option rarely comes up. For these bots an understanding is nearly
  always shut on regard when the idea is raised. Where it was used, it
  traded one bound village for an understanding. That cost 1,500 kcal and
  left tribute unchanged.
- A 64 can confirm there is no harm. It cannot say much about the
  understanding itself unless regard is often 10 or more when villagers
  raise links.
