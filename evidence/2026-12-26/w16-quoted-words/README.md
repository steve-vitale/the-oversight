# Words that earned something they shouldn't: the 16

w16, 2026-12-26. Agent decisions, the harm rule by the lead; not Steve's calls. This part was written and committed before the first run.

## Arms

- Before: e005041978 (agent/w16-own-past-2), which plays the same as 9be8480f3e (8 of 8 runs identical but for the words shown).
- After: 19420c15fb (agent/w16-quoted-words). This was fdf9c375d6 when the terms were first written; counting exposure (below), still before any run of the 16, showed one wrong case and it was fixed. What changes in play:
  1. A goodbye is never remembered or quoted as what a talk was about, and what somebody does between two things they said is not quoted as said.
  2. The look as a talk opens stands beside the line. It used to take the line's place and could be answered or remembered.
  3. "This line is about plants" comes from what the line is, not from words such as food or eat in it.
- Both from the same lean recipe: `git archive <hash> src scripts index.html sw.js`, without scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines.

## Runs

Seeds 727001-727016, bots capable and playloop, 90 days, one run at a time: 64 runs. `collect.js` reads one run and changes nothing; `readout.js` pairs by seed. Seeds 727001-727004 were also used for the identity runs of the arm before, and 727001 for tracing change 1; no number here was chosen from them.

## Rule

- **Clear harm:** a paired 95% interval wholly on the bad side in shared-window resident-days or lost Havens, for either bot. That stops the merge.
- Shared window: a win cuts both arms at the day of the win; a fallen Haven counts nobody after its fall.
- Everything else is reported and is neither pass nor fail: deaths by cause, food, water, trust, talks a day, lessons shown, social practice, work brought in, cases, votes, exiles, wins. A clear move there, wins included, is looked into before the merge.
- An empty or failed run is rerun and named, never dropped.

Changes 1 and 2 alter which lines come next and so the draws after them. Runs are expected to part early, so single pairs say little; only the paired intervals are read.

## Exposure, read before any outcome

`expose.js` plays the code before the change and counts where each change would have acted. Seeds 727201-727204, 90 days asked (up to 147 played). Its own 8 runs are not part of the 16.

| | capable, 4 runs | playloop, 4 runs |
|---|---|---|
| Talks | 1794 | 900 |
| 1a. A goodbye kept as what a talk was about | 4 | 6 |
| 1a. A goodbye quoted when a talk is taken up again | 3 of 401 | 0 of 190 |
| 1a. A goodbye accepted in the same check elsewhere | 5 | 10 |
| 1b. Narration quoted as speech | 7 of 401 | 2 of 190 |
| 2. The look took the line's place | 83 | 113 |
| 3. Lines read for plants | 2866 | 2024 |
| 3. The word search said yes, the new rule no | 64 | 44 |
| 3. The new rule says yes, the word search no | 29 | 72 |
| 3. Lessons shown whose bridge or plant would differ | 7 of 212 | 7 of 206 |

All three fire. The look is by far the most common. Goodbyes and quoted narration are rare, so the 16 says little about them alone.

Read by eye, most lines only the new rule finds are right ("About the pantry run, still need hands"). Two sorts were wrong: later lines of a talk that opened on a remembered lesson, fixed since, so the 72 and 29 above are a little high; and a few talks taken up again on another subject while a food favour stands open, not fixed.

## Result, 64 of 64 runs, none empty or rerun

**No clear harm for either bot.** Resident-days in the shared window: capable +10.3 [-16.6, 44.4] of 853, playloop -26.1 [-127.6, 71.7] of 1317. Lost Havens: 2 and 2 for each bot, on the same seeds.

- **What this cannot rule out:** for playloop the interval still allows about 10% fewer resident-days.
- **The first reading was wrong and was changed after I had seen it.** It cut the window only at a win, so days that only one arm played were counted, and it missed wins that came between two dawns. The rule says shared window, so now the earlier end of the two cuts both; a fallen Haven still counts nobody after its fall. The first reading, below, also shows no clear harm.
- **One clear move, looked into:** playloop's pantry held 23,390 kcal more a day [2,836, 46,939], about 10%. Food brought in is level (29,549 and 29,557 a day). The pantry was fuller on 8 seeds and emptier on 8; seeds 727004, 727005, 727010 and 727014 make the mean. With 21 measures for each of two bots, about two clear moves are expected by chance. I found no cause in the change and did not run more seeds.
- Deaths at Haven went from 0.69 to 1.00 (capable) and from 0.56 to 1.00 (playloop) a run. Neither is clear, and both go the same way.
- Two capable pairs have the same daily rows; no playloop pair does.

```
capable: 16 pairs, 2 with the same daily rows
resident-days, shared window (HARM)        852.81 ->     863.13  diff 10.31 [-16.63, 44.44]
lost Havens (HARM)                           0.13 ->       0.13  diff 0.00 [0.00, 0.00]
residents left                              11.50 ->      10.94  diff -0.56 [-1.56, 0.50]
wins                                         0.13 ->       0.06  diff -0.06 [-0.25, 0.13]
days played                                 90.94 ->      92.31  diff 1.38 [-0.31, 3.44]
deaths, Haven                                0.69 ->       1.00  diff 0.31 [-0.13, 0.75]
deaths, others                               0.50 ->       0.44  diff -0.06 [-0.56, 0.38]
hungry nights per 100                        0.20 ->       0.48  diff 0.27 [-0.14, 0.94]
kcal eaten a night                        2023.74 ->    2025.98  diff 2.23 [-13.92, 20.94]
pantry kcal, mean                       214410.10 ->  217954.75  diff 3544.65 [-18088.42, 30052.84]
clean water, mean                           93.45 ->      93.53  diff 0.08 [-18.69, 17.73]
trust, mean                                 76.68 ->      77.08  diff 0.40 [-1.38, 2.17]
talks a day                                  4.81 ->       4.83  diff 0.01 [-0.02, 0.05]
turns a talk                                 2.18 ->       2.19  diff 0.01 [-0.12, 0.13]
lessons shown                               59.94 ->      60.75  diff 0.81 [-3.50, 4.50]
social practice, you                        84.13 ->      91.94  diff 7.81 [-1.75, 17.88]
social practice, them, each                 41.64 ->      43.30  diff 1.66 [-2.14, 5.56]
work brought in a day                    27631.27 ->   27435.06  diff -196.21 [-2225.88, 1263.89]
cases                                        1.56 ->       1.56  diff 0.00 [-0.31, 0.25]
votes held                                   1.50 ->       1.50  diff 0.00 [-0.19, 0.19]
exiles                                       1.25 ->       1.38  diff 0.13 [-0.25, 0.56]
deaths by cause talkA {"the wild":2,"dehydration":1,"monster":6,"alien_beam":3,"combat":5,"ambush":1,"the arena":1}
deaths by cause talkB {"the arena":2,"combat":7,"monster":8,"The Spoiler":1,"the wild":2,"dehydration":1,"alien_beam":2}

playloop: 16 pairs, 0 with the same daily rows
resident-days, shared window (HARM)       1317.13 ->    1291.06  diff -26.06 [-127.56, 71.69]
lost Havens (HARM)                           0.13 ->       0.13  diff 0.00 [0.00, 0.00]
residents left                              16.38 ->      15.25  diff -1.13 [-3.69, 1.38]
wins                                         0.50 ->       0.69  diff 0.19 [-0.06, 0.44]
days played                                112.38 ->     115.69  diff 3.31 [-9.44, 14.56]
deaths, Haven                                0.56 ->       1.00  diff 0.44 [-0.13, 1.06]
deaths, others                               2.00 ->       2.56  diff 0.56 [-0.13, 1.31]
hungry nights per 100                        0.54 ->       0.83  diff 0.29 [-0.44, 1.34]
kcal eaten a night                        2016.63 ->    2035.27  diff 18.65 [-7.29, 44.06]
pantry kcal, mean                       225652.16 ->  249042.26  diff 23390.10 [2836.06, 46938.50]  clear move
clean water, mean                           74.21 ->      80.18  diff 5.96 [-10.05, 18.99]
trust, mean                                 72.40 ->      73.28  diff 0.88 [-0.52, 2.54]
talks a day                                  1.95 ->       1.91  diff -0.04 [-0.12, 0.05]
turns a talk                                 3.77 ->       3.79  diff 0.02 [-0.08, 0.13]
lessons shown                               42.38 ->      44.13  diff 1.75 [-3.75, 7.25]
social practice, you                        80.13 ->      81.38  diff 1.25 [-8.69, 11.81]
social practice, them, each                 32.28 ->      36.77  diff 4.48 [-2.68, 11.50]
work brought in a day                    29548.86 ->   29556.67  diff 7.82 [-2825.46, 2885.75]
cases                                        1.19 ->       1.31  diff 0.13 [-0.25, 0.50]
votes held                                   1.19 ->       1.31  diff 0.13 [-0.25, 0.50]
exiles                                       2.00 ->       2.25  diff 0.25 [-0.44, 1.00]
deaths by cause talkA {"sickness":1,"the Indian Crested Porcupine":1,"combat":26,"the Amur Tiger":2,"alien_beam":6,"monster":3,"the Eurasian Badger":1,"the night":1}
deaths by cause talkB {"sickness":1,"the Indian Crested Porcupine":1,"alien_beam":11,"combat":30,"monster":7,"the Amur Tiger":2,"starvation":1,"the arena":2,"aid-runner":2}
```

The first reading of the two harm measures:

```
capable: 16 pairs, 2 with the same daily rows
resident-days, shared window (HARM)        858.00 ->     869.13  diff 11.13 [-20.88, 48.44]
lost Havens (HARM)                           0.13 ->       0.13  diff 0.00 [0.00, 0.00]
playloop: 16 pairs, 0 with the same daily rows
resident-days, shared window (HARM)       1418.38 ->    1418.94  diff 0.56 [-170.50, 176.81]
lost Havens (HARM)                           0.13 ->       0.13  diff 0.00 [0.00, 0.00]
```

`summary.json.gz` holds each run: totals, and day, residents, pantry, clean water and mean trust for each day.
