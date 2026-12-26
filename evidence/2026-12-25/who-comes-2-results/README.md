# Second who-comes 16 on 74981-74996: not blocked (w10, 2026-12-25)

Terms: `evidence/2026-12-25/who-comes-2-terms/README.md`, committed before
any run. A = 12b2eed1e9 (batch 36, root wA). B = agent/w10-pkg-nofamine
9b14f87c64 with the re-ask rule (root wB2). One bot in both arms (playloop
blob 2f331e9b65, capable unchanged). Observer measure10n, sha1 5b5d5e9274.
120 days, varied landing. All 64 runs finished; none failed. Aggregate:
`summary.json.gz` (aggwc.py plus reask.py).

**Direction: every difference is B minus A.**

## The verdict by the standard rule

| | play-loop | capable |
|---|---|---|
| resident-days per seed, shared window (mean A / B) | 1766.6 / 1808.6 | 1235.1 / 1235.1 |
| difference, paired 95% t | **+42 [-89, +173]** | 0 (the games are identical) |
| lost Havens (A / B) | 1 / 1 | 1 / 1 |
| won (A / B) | 7 / 10 | 4 / 4 |

Neither bot is clearly worse on either measure, so B is not blocked. The
lean is to the good side, so the extension seeds (75001-75016) are not
needed. Wins went from 7 to 10 in the play loop. That is reported, not read
as a verdict.

**Capable never answers anyone who asks to join.** All 27 and 44 of its
applications stay open, so its game is the same in both arms. Its higher
count in B (44 against 27) is people asking again on a changed life (shortage
11, name 5, trouble 1), with no answer from Haven.

## Exposure: the re-ask rule was exercised

| play-loop, 16 seeds | A | B |
|---|---|---|
| applications (cards) | 164 | 222 |
| distinct people asking | 129 | 172 |
| refused / accepted | 79 / 85 | 101 / 121 |
| asks again after a no, same person | 35 | 50 |
| of those, the same reason / a changed reason | 21 / 14 | 25 / 25 |
| re-asks whose card says what changed | 0 | 50 (all) |
| median days from the no to the next ask | 5 | 10.5 |
| the most re-asks by one person in a run | 3 | 3 |
| cards per run, mean (largest run) | 10.2 (31) | 13.9 (29) |
| the busiest day (cards in one day) | 1 | 1 |
| reasons given | famine 121, partner 31, name 10, ties 2 | famine 141, partner 43, trouble 15, name 12, shortage 6, ties 5 |

Every B re-ask came with a change in the asker's own life, and the card
said what changed: reason 25, trouble 13, Haven can feed one more 9, one of
theirs at Haven 4, Haven has room 3, home worse 1. A, with the old hold,
asked again 35 times with no change said.

**Quick re-asks after a Haven change.** 16 of B's 50 re-asks came within
5 days of the no. Seven came the next day or the same day: 4 on "Haven can
feed one more", 2 on "Haven has room", 1 on "one of theirs at Haven". Haven's
food can flip from "cannot feed" to "can feed" from one day to the next as
the pantry moves, so a person who knows Haven may ask again the next day.
That is the rule as built (a Haven change they would know of counts). It
is reported for the lead's call and not changed here.

## Other records

- Deaths by place, Haven's size on days 30, 60 and 90, joiners by route and
  petitions are in the summary. Play-loop Haven size, A / B: day 30 11.4 /
  13.3, day 60 18.4 / 19.3, day 90 21.3 / 21.3.
- Famine village-days, play-loop: 1637 / 1231. That is fewer days of famine
  in neighbouring villages in B. The best explanation is that more of their
  hungry people came to Haven. It is not a proof.
- The bot names newcomers from a list of 8 names that runs out (the
  use-name quirk). It is the same in both arms; it is fixed only in the bots
  kept for the final run.
- The first who-comes 16 (74931-74946) stands for the version it measured,
  which had no re-ask rule.

## Check after the Haven-change causes (5aac4af14c, root wB3)

The lead asked that a Haven change bring someone back only by its causes
(it stood in the way at the no, and word reached their village since:
someone from Haven at their fire). Play-loop's B was rerun on the same 16
seeds as a check, not a new verdict.

| play-loop, 16 seeds | B (9b14f87c64) | B check (5aac4af14c) |
|---|---|---|
| applications | 222 | 216 |
| asks again after a no | 50 | 46 |
| on a Haven change (food / roof) | 9 / 3 | 1 / 0 |
| re-asks within 5 days of the no | 17 (9 on a Haven change) | 12 (none on a Haven change) |
| shortest gap from the no | 0 days | 1 day |
| the most re-asks by one person | 3 | 5 |
| cards per run, mean | 13.9 | 13.5 |
| lost Havens | 1 | 1 |

Resident-days, the check minus B: -23 [-57, +11], not clearly worse; the
check minus A: +18 [-101, +137]. One person asked again 5 times, each on
a change in their own life (a new reason, trouble or one of theirs at Haven).
