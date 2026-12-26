# Words that earned something they shouldn't: the 16

w16, 2026-12-26. Agent decisions, the harm rule by the lead; not Steve's calls. This part was written and committed before the first run.

## Arms

- Before: e005041978 (agent/w16-own-past-2), which plays the same as 9be8480f3e (8 of 8 runs identical but for the words shown).
- After: fdf9c375d6 (agent/w16-quoted-words). What changes in play:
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
