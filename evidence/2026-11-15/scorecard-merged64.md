# Scorecard after merging the six 2026-11-15 lanes (64 holdout seeds)

Tree e985cdb49 (roster, loss model, stage beats, early variety, gear actions, difficulty curve). Seeds 190423-190486, 150 days, scripts/scorecard.js. Raw rows: scorecard-merged64.json.gz.

| | reference | capable | competent | target |
|---|---|---|---|---|
| runs won | 36/64 (56%) | 30/64 (47%) | 6/64 (9%) | 35-60% |
| villages lost | 1 | 4 | 39 | |
| villages reaching the end (lead's proposal) | 58% | 59% | 28% | 35-60% |
| mean run length, ended runs | 86 | 90 | 75 | 80-120 |
| bearer deaths per run | 2.95 | 1.5 | 3.97 | |
| doors at 5%+ of wins | 4 | 6 | 2 | >= 5 |
| dark wins | 0 | 0 | 0 | >= 1 |
| full-seat share | 14% | 23% | 0% | >= 15% |
| distinct gods | 6 | 5 | 2 | >= 8 |
| wave 5 reached | 42 | 31 | 19 | |

How the reference non-wins ended: 18 lone deaths (re-run of those 18 seeds with Game.runEndReason: every one 'lone-death' — the bearer exiled by the freeloader vote, then dying outside any village), 8 survived to the 150-day cap, 1 village lost, 1 lost at the Table.

## Reading

- The headline rows are in band, but for the reference bot the drop from 97% comes almost entirely from exile permadeath, not from the village dying (1 village lost in 64). Steve: "we are tuning for village deaths". The village itself is still rarely lost by a strong player.
- The freeloader vote counts every kcal the bearer takes from the pantry against them, including food burned on abilities; the bearer usually has nothing to give back (R45). This is an open design call (STEVE-ANSWERS: "Abilities should be stronger, and they were always meant to be powered by food").
- Competent (a strike-only bot) now loses 61% of its villages, mean loss day 68: the curve bites players who don't use the game's verbs.
- Dark wins vanished (0 on every bot; reference had 2-5 before the merge). Worth a look.
- Gods rose to 6 on reference (from 4).
