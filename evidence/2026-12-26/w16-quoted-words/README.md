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
