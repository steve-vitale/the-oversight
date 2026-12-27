# Calm by the animal's state: the 16 (w12, 2026-12-27)

The terms are in TERMS.txt, committed before any run (881f938d7f).
- A = 52d53a0c22 and B = 658c381b94. The bots, goals-probe and harness are the same in both arms.
- Seeds 92001-92016, 130 days, capable and playloop, varied landing, ARM=none, at most 3 processes.
- Tools: calm-probe.js (a read-only observer), run-c16.sh and c16sum.py. The summary is in summary.json.gz.

## Result

| | capable | playloop |
|---|---|---|
| B-A resident-days, paired 95% CI | +0.0 [+0.0, +0.0] | +0.0 [+0.0, +0.0] |
| guard 1 | pass | pass |
| stand->fall / fall->stand | 0 / 0 (guard 2 pass) | 0 / 0 (guard 2 pass) |
| Havens lost in B only | none | none |
| won (A, B) | 7, 7 | 15, 15 |
| fell (A, B) | 7, 7 | 0, 0 |
| Calm presses (A, B) | 0, 0 | 0, 0 |

**Neutrality:** on seed 92001, obs0 and obs1 are byte-identical for both arms and both policies.

**Every one of the 64 observed runs is byte-identical between A and B.**

## What this means

The change did not reach a bot run.
- No bot pressed Calm in either arm, in a fight or out of one.
- In 9 playloop runs the player held Animal Ken: it used read_beast 34 times in all, but never Calm. Today the playloop bot picks hunt rows by id and has no 'calm' pick. Capable scores calm_beast only as a fight verb on a non-monster foe, and none came up.

So the 16 shows no harm and no stream shift on these seeds. It cannot show what Calm does for a player. That is the [needs-eyes] question, along with the k-calm-animal scene at 736/844.

Measuring Calm's effect would need a bot change in both arms of a fresh measure. For example, the playloop bot could press 'calm' on a frightened or fed animal it does not mean to hunt. That bot change has not been made here.

Wins: counted as far as a 130-day run shows them. They are equal in both arms.
