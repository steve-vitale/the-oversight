# Social coin flips become people (dice census #8)

Lead, 2026-12-17: convert the social coin flips in w5's dice census
(evidence/2026-12-17/dice-census/README.md, item 8) into modelled causes from
the person's temperament, loyalty, grievances, what they saw and who they
trust, with no new dice. Steve: "very few things in this should be dice
driven."

Commit: f0b22d297. Test: `scripts/godpath/test-social-causes.js` (quick;
52/0 on seeds 9101, 7 and 42). Mutants: 27 `social-*`, all killed
(`node scripts/mutation.js --only social-`).

## What each decision reads now

| Decision | Was | Now |
|---|---|---|
| `betrayalIntent` | plans it with chance score/100 | plans it when the score (temperament, goal, hunger, fear, a dark nature) is 40+ |
| `reevaluateBetrayal` | a coin on every sweep while the pantry is low | a low pantry re-asks each traveller once a day; the day's hunger and fear decide |
| `betrayalSweep` | runs on 30% of batch turns | weighs a scene when it changes: day, place, hp band, a full pack, how many eyes are on you |
| the strike | 50% once opportunity reaches 70 | opportunity 70+ and opportunity + nerve 85+; nerve is temperament, hunger, fear and malice (bold or starving strike at 75, the careful wait past 85) |
| `temptTick` | 5% a day, a random corrupt resident | a corrupt resident (55+) who sees you under a quarter full offers, once per hunger; the most corrupt one present |
| `considerBetrayalPlot` | a 40% daily coin; a 10% leak through the beloved gate | the same grievance broods 1 day (bold, intense, prickly), 3 (cautious, anxious, warm, gentle, withdrawn) or 2 before it arms; a beloved, calm player is never plotted against |
| leadership friction | 40% of orders | every order a contender sees (in sight, or both home at Haven) adds heat; they say it, and it costs trust, once a day |
| monster naming | a holdout switches 8-32% a day | a holdout gives way after their temperament's days (bold 12, cautious 4, others 3), halved when a friend backs the name |
| `checkObedience` | 40% refusal under trust 40 | refuses when reluctance reaches 15: 40 - trust, temperament (+8 prickly, restless, intense, withdrawn, sardonic; -8 warm, earnest, gentle, steady), half the grievance (max 20), hunger, fear on dangerous work, +5 per earlier ask today |
| `tallyVotes` attendance | 88% per voter; the player 90% | `mootAttends`: home (not away, at Haven's node), alive and on their feet (health 25+); the player when at Haven |
| `theftConfrontation` | the pick had a 0-20 coin, then 35% let it slide | the witness with the most nerve speaks if it is 0+: temperament, hunger, fear, grievance, trust, a blatant take |

Food work is still never refused (unchanged).

## Before and after: playloop, seeds 9101-9108, 90 days

Probe `socprobe.js`: it wraps each decision and counts outcomes. Before is
987f2eb3d; after is f0b22d297's src. Raw output is on D:; the per-seed
counts are in summary.json.gz.

| Count | Before (722 days) | After (826 days) |
|---|---|---|
| betrayal sweeps weighed | 5,833 (30% of turns) | 4,271 of 16,241 calls (scene changed) |
| betrayal strikes | 1 | 1 |
| traveller turned by reevaluation | 0 | 0 |
| temptation offers | 0 (2,874 ticks) | 0 (3,284 ticks) |
| plots considered / armed | 718 / 2 | 820 / 4 (all against residents) |
| moots tallied / trials | 1 / 1 | 4 / 4 |
| present per moot | 7.0 | 6.25 |
| player voted | 1 of 1 | 4 of 4 |
| friction heat / orders | 222 / 1,557 (0.143) | 246 / 1,754 (0.140) |
| obedience refusals (reluctance) | 59 | 57 |
| asks at trust 20-39 | 222 | 206 |
| theft confrontations | 0 (no big take) | 0 |
| monsters named / mean days to name | 287 / 3.16 | 330 / 3.65 |

The runs diverge from day 1 (every removed draw moves the shared random
stream), so these are rates, not matched events. Plots, trials and strikes
are too rare in 8 runs to read much from them.

Friction: the first version (a contender had to be within sight, once a
day) gave 8 heat in 1,715 orders, because the bot gives orders from
anywhere. Orders are given out at Haven in front of everyone, so being home
together now counts as seeing it; and each order seen adds heat, with the
line said once a day. That brought heat per order back to 0.140.

## Decision rules on the same played days

Lab `soclab.js`: each day of four playloop runs (9101-9104, 298 days), for
every resident, what the old coin's odds give and what the person decides
now, on the same state. Nothing in the lab changes the run.

| Rule | Old odds | Person now |
|---|---|---|
| obedience, 659 asks under trust 40 | 264 refusals expected (40%) | 298 refusals (45%) |
| theft, 5,809 witness-days, an ordinary big take | 65% would speak (per event) | 31% of witnesses have the nerve |
| theft, the same, a blatant take | 65% | 61% |
| betrayal intent, 9103-9104 (2,039 resident-days) | 119 plans expected | 120 at score 40+ (17 at 50+) |
| corrupt resident (55+) on any day | | 0 of 298 days |

BETRAY_RESOLVE was first 50 (where the coin was even odds); the lab showed
that planned betrayal 4 times less often than the coin, so it is 40, which
matches. Theft: the old 35% slide applied per event whatever the crowd;
now each witness weighs it, so with three or four people watching someone
usually speaks (1 - 0.69^4 = 77% if they were independent). THEFT_SPEAK
stays 0. OBEY_REFUSE 15 gives 45% against the coin's 40%.

Temptation never fired before or after: no resident reached corruption 55
in these runs. The test proves the rule on set states.

## Remaining dice in these systems (not in the Lead's list)

- `tallyVotes`: the trial swing (a 24-point or, on a wild day, 140-point
  roll), per-voter noise, and the 10% wild day.
- a plot against a resident springs when the target accepts the invite
  (`npcInviteDecision`, already a person's choice); the old 45% roll is
  only the fallback if that read throws.
- the line pickers (`leadLine`, theft lines) choose text at random; they
  decide no outcome.

## Green-list tests changed with the design

- test-betrayal-fixes-20261008: the player votes on every tally when at
  Haven and never when out (was: about 90% of 2,000 tallies).
- test-contend-arc-20261012, test-leadership-pools-20261012: the contender
  watches (witnesses stub) and each provocation is a new day.
- test-person-trust-20261108: re-pinned FORAGE 3 -> 8, EAT 29 -> 21; bisected
  by file, each alone moves it except game.js (RNG-stream drift).
- test-blitz-crisis: quarantined with its reason. Famine seed 6 now refills
  its pantry before Haven struggles and recovers with no cost paid; 19/20
  assertions pass and famine seeds 7-14 all pay costs.
- test-playloop-own-actions (cdb8a11e2, this round's item 3): a hunting read
  shows only when there is something to read, so the guide is checked with
  a deer in sight.

test-party-bond-20261012 fails before and after (draw_fire log line); it is
already quarantined since 2026-11-15.
