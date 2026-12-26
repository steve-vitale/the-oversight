# Silence is an answer: the 16 (w12, 2026-12-26)

Terms: TERMS.txt, written before the first run (revised before scoring: B
is eb8dcf5c74, the moot fix). A = 42d08091ff, B = eb8dcf5c74, seeds
76101-76116, 90 days, observer cards-panel.js. 96 of 96 runs, warn 0.
Neutrality: 76101 obs0 and obs1 byte-identical for every arm and read.
Per-run figures: summary.json.gz (raw outputs kept off the repo).

| read | B-A resident-days, mean [95% CI] | lost Havens A / B | wins A / B | deaths A / B | hungry person-days A / B | silence closes in B |
|---|---|---|---|---|---|---|
| capable | 0.0 [0.0, 0.0] | 2 / 2 | 0 / 0 | 17 / 17 | 1577 / 1577 | favour 28 |
| playloop | -24.8 [-77.5, +28.0] | 0 / 0 | 11 / 11 | 66 / 67 | 3335 / 3298 | demand 1 |
| playloop ignoring favour, link, counter | -24.2 [-84.1, +35.6] | 0 / 0 | 13 / 12 | 50 / 62 | 2600 / 2745 | favour 46, counter 3 |

Guards (reads 1 and 2): guard 1 passes, stand->fall 0, fall->stand 0.
Read 3 is an extreme: no Haven lost, no run ended but by a win, so no stop.

WATCHED NUMBER (the lead, a watched number, not a verdict): in the
ignoring read, deaths went from 50 to 62.

Card durations (cards-panel; longest dusks open, open at the end):
- capable favour: A longest 71, 14 of 14 open at the end; B longest 2, 1.
- ignoring read favour: A longest 117, 14 open at the end; B longest 1, 1.
- ignoring read counter: A longest 105; B longest 2.
- ignoring read link: 16 open at the end in both arms, longest 127 (B).
  A diagnostic rerun of 76111 (B, ignoring read) shows the open link card
  is the First accord, which is outside the rule (the lead). A new
  speaker's renegotiation already expired after seven days on its own.
- capable never answers a letter asking to join: 29 open at the end in
  both arms, longest 87 (the join letters branch).

Kinds never met in any read: defence, trade call, covenant crisis, a
petition left after its moot (the petition card was met and answered),
the refuge offer. Each has its direct test in scripts/test-silence-answer.js
(card from the game's own code, two days of silence, outcome equal to the
explicit refusal, failing controls, mutants).
