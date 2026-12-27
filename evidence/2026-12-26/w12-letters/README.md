# Join letters wait: the 16 (w12, 2026-12-26)

The terms were written before the first run, in TERMS.txt. The observer is
letters-panel.js, copied here. Per-seed rows are in summary.json.gz.

## Setup

- A = eb8dcf5c74 (silence is an answer, with the moot fix).
- B = 643fe0ac50 (a letter asking to join waits two days, then silence counts as a refusal).
- Both are frozen git-archive roots.
- Seeds 76201-76216; 90 days; goals-probe; SIM_LANDING=varied; ARM=none.
- capable and playloop are read separately.
- Neutrality: on 76201, obs0 and obs1 are byte-identical for both arms and both bots, with warn 0.

## Rule

- Guard 1, resident-days B-A (paired 95% interval):
  - capable: -0.7 [-24.1, +22.8], up 6, down 6, same 4.
  - playloop: -43.5 [-102.1, +15.1], up 4, down 6, same 6.
  - Neither interval lies wholly below zero.
- Guard 2: stand->fall 0, fall->stand 0 for both bots.
- Lost Havens: 2 for capable and 1 for playloop, the same seeds in both arms. No Haven was lost in B that stood in A.
- Result: passes.

## Letters (sum over the 16 seeds)

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| received | 35 | 69 | 209 | 178 |
| accepted | 0 | 0 | 111 | 89 |
| refused | 0 | 0 | 97 | 44 |
| ran out by silence | 0 | 69 | 0 | 43 |
| lapsed / came by another road | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| still open at the end | 35 | 0 | 1 | 2 |
| arrived from letters | 0 | 0 | 110 | 89 |
| dusks with a full inbox (3) | 678 | 20 | 3 | 0 |
| most open at once | 3 | 3 | 3 | 2 |
| dusk food per head, mean of run means / lowest | 16,265 / 464 | 16,774 / 500 | 20,326 / 357 | 20,699 / 357 |

## capable

capable never answers a letter, in either arm. In A, its three letters
stay open for the whole run: the inbox is full on 678 of about 1,440
dusks, and no new letters can come. In B, each letter runs out by silence
after its wait, so the inbox empties and more letters arrive (35 to 69).
None of them is ever accepted.

## playloop

- In B, playloop leaves 43 letters unanswered past the two-day wait, and those become silences.
- Its refusals fall from 97 to 44.
- Accepted letters, and so arrivals, fall from 111 to 89 (-21). Fewer letters were received (209 to 178), and the accept rate fell slightly (53% to 50%).
- This is the main thing to watch: the bot now loses some applicants it would have answered later.
- Resident-days: -43.5 per run, with an interval that crosses zero.

## Watched numbers (not verdicts)

Wins (table-won) moved:
- capable 2 -> 0: 76201 and 76215. In both, A won at day 92, at the edge of the 90-day horizon. In B both Havens still stand at the end (76201: 11 alive against 13; 76215: residents 962 against 800).
- playloop 8 -> 9: lost 76211 and 76215, gained 76203, 76214 and 76216.

In capable the two arms diverge early (76215 from day 23). B draws more
letters, so its RNG stream moves. The win changes are not traced to a cause.
