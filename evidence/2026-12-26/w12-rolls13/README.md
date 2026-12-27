# Rolls 1-3: the 16 (w12, 2026-12-26)

The terms were written before the first run, in TERMS.txt. The observer is
r13-panel.js, copied here. Per-seed rows are in summary.json.gz.

## Setup

- A = 248866560c; B = 31b3f50e7e. The bot files are the same in both arms.
- Seeds 76501-76516; 90 days; SIM_LANDING=varied; ARM=none.
- Neutrality: on 76501, obs0 and obs1 are byte-identical for both arms and both bots, with warn 0.

## Rule

- Guard 1, resident-days B-A (paired 95% interval):
  - capable: -30.1 [-123.7, +63.6], up 7, down 6, same 3.
  - playloop: +92.0 [-116.0, +300.0], up 10, down 6.
  - Neither interval lies wholly below zero.
- Guard 2: capable stand->fall 1, fall->stand 1 (difference 0); playloop 0/0.
- Result: passes.

## Lost Haven examined: capable 76506

- In B the Haven scattered by famine on day 25. In A it stood to the end, but starving all run: lean from day 2, no day of plenty, 100 hungry person-days, dusk food per head averaging 6.7k.
- In B the change acted only twice before the loss: two tightened steps to known ground, and no trip given up for the day.
- The new step takes no draw where the old one rolled, so the RNG stream moves from there.
- Read as a fragile seed moved by the stream, not as harm traced to the change.
- The reverse happens on capable 76501: A scattered on day 81, and B stands with 14 alive.

## What the change did (sum over the 16 seeds, B)

| | capable | playloop |
|---|---|---|
| trips given up for the day | 29 | 84 |
| evening chore kept: fire / racks (cook) / bins (build) | 19 / 7 / 3 | 73 / 6 / 5 |
| tightened steps to the best known tile / with none | 201 / 0 | 1,118 / 0 |
| dusk food per head, mean of run means: A -> B | 12,138 -> 16,411 | 19,418 -> 17,333 |
| lowest dusk food per head: A -> B | 277 -> 504 | 110 -> 1,668 |

## Watched numbers (not verdicts)

Wins (table-won) moved:
- capable 1 -> 1: 76510 lost, 76509 gained.
- playloop 9 -> 13: 76501, 76504, 76513 and 76514 gained, none lost.

The rise in playloop wins prompts a look, but it is not traced. On all four
of those seeds A also stands to the end.

playloop's mean dusk food per head fell (19.4k to 17.3k), while its lowest
rose (110 to 1,668).

## Follow-up: is the playloop win rise the change or the stream? (lead, 2026-12-26)

### The traced seed, 76513 (A = 248866560c, B = 31b3f50e7e)

- B departs from A on day 3, at its first changed call: a tightened water trip's step.
- After that the runs differ throughout:
  - A received 58 letters and accepted 9; B received 19 and accepted 6. A's roster reached 26, B's 16.
  - B's dusk stores were higher from day 21 to 57.
  - B walked the Table on day 95 (the beloved path, lesser seat). A never walked it by day 138.
- One seed cannot tell the change from the stream moving.

### Stream-kept diagnostic

The diagnostic root is r13draw: B plus the old draws put back (one
Math.random at the tightened step, two in objDeferChore), so the RNG stream
stays in step with A where the old code rolled. It is not for merge. It was
run on playloop, seeds 76501-76516, on the same terms.

| | A | B | stream-kept B |
|---|---|---|---|
| playloop wins of 16 | 9 | 13 | 12 |

- With the stream kept in step, the wins stay up: 76501, 76504, 76513 and 76516 are gained, and 76507 is lost.
- So the rise comes mostly from the change, not from the stream moving.
- Resident-days, stream-kept B minus A: -31.4 per run [-176.2, +113.4].
- The runs still part early. Once a tightened step or a deferral decides differently, the run changes from there.
