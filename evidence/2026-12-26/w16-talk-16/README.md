# Three fixes to talk, one 16

w16, 2026-12-26. Asked for by the lead. Branch agent/w16-talk-words: agent/w16-real-questions, agent/w16-heard-beats and agent/w16-kept-lines joined on lead/next 6debf56cae. What each does is in its own README (w16-real-questions, w16-means-what, w16-kept-lines).

## Terms, accepted by the lead before the first run

- **Before:** 6debf56cae. **After:** f1de048777. Same lean recipe for both: `git archive <hash> src scripts index.html sw.js`, without scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines.
- **Runs:** seeds 727401-727416, bots capable and playloop, 90 days, one at a time: 64 runs. They start only when the full phone scenes on f1de048777 are clean.
- **Clear harm:** a paired 95% interval wholly on the bad side in shared-window resident-days or lost Havens, for either bot. That stops the merge, and the three are split to find which.
- Everything else is reported and is neither pass nor fail. A clear move there, wins included, is looked into before the merge.
- **Shared window:** the earlier end of the two runs cuts both; a fallen Haven counts nobody after its fall.
- An empty or failed run is rerun and named, never dropped.

- **Seen early:** with about 23 of the 64 in, I printed the start of one result while looking for something else: "before", playloop, seed 727401 (69 days, won at the Table, 27 residents left). Nothing was compared and no term changed. Nothing else is opened until all 64 are in.

## Exposure (counts only, sent before any outcome run)

8 runs in each arm, seeds 727209-727212, 90 days asked. The runs drift apart once talk differs, so totals are not matched one to one.

| | capable before | after | playloop before | after |
|---|---|---|---|---|
| Talks | 1,709 | 1,794 | 938 | 858 |
| They open on a remembered line that asks | 140 | 147 | 56 | 56 |
| ...and you can answer | 58 | 147 | 25 | 56 |
| ...and the bot did | 46 | 117 | 24 | 55 |
| "What do you think it means?" offered after a line | 13 | 31 | 19 | 14 |
| ...pressed | 5 | 16 | 6 | 9 |
| ...pressed on a line that is a mystery | 0 | 16 | 0 | 8 |
| Unfinished talks taken up | 425 | 443 | 226 | 167 |
| ...quoting a line with nothing in it | 92 | 0 | 47 | 0 |

"Nothing in it" is the fixed list in `keptcount.js`.

## Result: no clear harm

64 of 64 runs came back, none empty. Everything `readout.js` prints is in `summary.txt.gz`. Every pair drifted apart, as expected once talk differs.

| | capable before | after | difference | playloop before | after | difference |
|---|---|---|---|---|---|---|
| Resident-days, shared window | 929 | 933 | +4 [-51, 68] | 1,706 | 1,777 | +71 [-48, 188] |
| Lost Havens | 0 | 0 | 0 | 0 | 0 | 0 |
| Wins | 0 | 0 | 0 | 12 of 16 | 12 of 16 | 0 |
| Deaths at Haven, a run | 1.00 | 0.81 | -0.19 [-0.81, 0.44] | 0.88 | 1.00 | +0.13 [-0.25, 0.50] |
| Talks a day | 4.84 | 4.83 | -0.01 [-0.13, 0.07] | 2.02 | 2.00 | -0.02 [-0.11, 0.06] |
| Trust | 80.4 | 79.5 | -0.9 [-2.3, 0.4] | 70.2 | 70.9 | +0.7 [-1.7, 3.1] |

Three of the other measures moved clearly. About two would be expected to by chance, across 21 measures for two bots.

- **Capable, food in store: 218,000 to 163,000 kcal [-111,000, -3,000].** Not shown to come from the talk. Food brought in by villagers and food eaten are the same in both arms, and nobody is hungry in either. It fell in 10 pairs and rose in 6 (middle pair -15,000), and a few "before" runs that ended far richer make most of it. For each resident the interval includes zero. Playloop moved the other way (+34,000, not clear). No talk choice the bot made much more often gives food away.
- **Playloop, work brought in: 33,800 to 42,600 kcal a day [1,300, 16,200].** Up in 13 of 16. Partly more people: for each resident it is +369 [-66, 746], not clear. Capable shows none of it (-328).
- **Playloop, villagers' social practice, each: 34.0 to 30.2 [-7.2, -0.6].** Partly the measure: it reads the last day of each run, and the "after" runs were 8 days shorter. Cut to the shared window it is 31.8 to 29.0 [-5.9, -0.1], still just clear, down in 11 of 16. Capable went the other way (+1.3). What is left is small and not explained.

What this does not show: a cause for any of the three, only that food, hunger, deaths and people do not suffer. `why.js` and `why-food.js` are the closer looks, made after the result was seen.
