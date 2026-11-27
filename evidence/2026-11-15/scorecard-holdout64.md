# Scorecard, 64 holdout seeds (2026-11-15)

Tree: 03abc0d67 on claude/phase0-truth-20261114 (all lanes, the settlement / keepsake-hat / fight-stance / save-size fixes).
Command: `SEEDS=190423-190486 POLICIES=reference,capable,competent DAYS=150 JOBS=20 node scripts/scorecard.js` (seeds disjoint from the 32-seed run 190391-190422).
Raw rows: scorecard-holdout64.json.gz.

| | reference | capable | competent | target |
|---|---|---|---|---|
| runs won | 54/64 (84%) | 54/64 (84%) | 24/64 (38%) | 35-60% |
| villages lost | 0 | 2 | 24 | |
| sat and lost the door | 8 | 6 | 15 | |
| bearer deaths per run | 3.55 | 1.39 | 3.98 | |
| first bearer alive at day 60 | 30% | 41% | 47% | >= 70% |
| doors at 5%+ of wins | 4 | 5 | 2 | >= 5 |
| dark wins | 5 | 0 | 2 | >= 1 |
| full-seat share of wins | 19% | 9% | 0% | >= 15% |
| distinct gods | 4 | 5 | 4 | >= 8 |
| synergies per run | 6.8 | 4.98 | 3.14 | >= 2 |
| abilities held per run | 5.66 | 5.95 | 4.88 | >= 6 |
| worn keepsake level (mean) | 2.89 | 2.9 | 2.96 | |
| wave 5 reached | 31 | 16 | 12 | |

Bearer deaths by cause (pooled over 64 runs):

| cause | reference | capable | competent |
|---|---|---|---|
| the wild (grid fight vs monsters) | 153 | 34 | 227 |
| a stranger (alien players) | 26 | 25 | 3 |
| dehydration | 16 | 7 | 0 |
| starvation | 13 | 2 | 3 |
| the night | 4 | 9 | 2 |
| the arena | 3 | 7 | 16 |

## Reading

- Winning is no longer the problem: both strong bots win 84%, above the band. The succession system lets a run win while its bearers die, so the win rate hides the cost.
- Survival is the headline gap. The first bearer reaches day 60 in 30-47% of runs against a 70% target, and the cause is overwhelmingly monster fights ("the wild" is tbFightDeathCause for a monster-only fight, not a missing cause).
- The reference bot (built to use the whole action surface) loses 2.5x as many bearers as capable, almost all to monsters: it engages fights capable avoids. The wins/deaths tradeoff of that bot is itself worth a look before treating its deaths as a game defect.
- Diversity targets met on reference: dark wins (5) and the full seat (19%). Still short: gods (4-5 of a target 8), five doors on reference (4).
- Next step: attribute 'the wild' deaths to monster, wave and day, and why the bearer did not disengage, before any lethality lever (MEASUREMENT-PLAN: matched seeds then holdouts).

## Follow-up: the reference bot's Haven forfeit (same day)

A read-only death observer (16 seeds 190423-190438, reference / capable / competent, every bearer monster fight recorded; purity checked: identical sweep rows and state with and without it) found that 44 of 47 reference 'the wild' deaths had zero strikes and zero ability uses. The bot's "outmatched at Haven" branch walked toward the nearest board edge, but the Haven node's board is walled on every side, so it then forfeited every turn until death. Not chosen fights: 44 of 47 started when a hungry monster walked onto the bearer at Haven.

Fixed in the policy (5fc45d6cf; game unchanged). Same 16 seeds, 150 days:

| reference | before | after |
|---|---|---|
| 'the wild' bearer deaths | 47 | 10 |
| bearer deaths per run | ~2.9 | 1.94 |
| runs won | (holdout 84%) | 15/16 |
| first bearer alive at day 60 | (holdout 30%) | 44% |

Remaining game-side findings for Steve (not changed):
- Lingering raiders are restored at Haven after killing a bearer (game.js "LINGERERS HOLD THE TREELINE") and kill the successor at once: 25 of 47 reference and 17 of 50 competent deaths came within a day of the previous bearer's. Conflicts with the recorded "No sheepish despawns" stance, so it needs a ruling (grace window or a pull-back).
- The Haven node's fight board has no exit, so a bearer who can only strike can never flee there (competent dies in 27 of 54 such fights).
- The Eulogy's narrated-ending kill (sigW4.js) is counter-or-die; capable always counters, simpler play does not. A readability question.

## Reference bot after the fix, 64 holdout seeds

Same seeds (190423-190486), tree with 5fc45d6cf. Raw rows: scorecard-holdout64-ref2.json.gz.

| reference | before fix | after fix | target |
|---|---|---|---|
| runs won | 54/64 (84%) | 62/64 (97%) | 35-60% |
| sat and lost the door | 8 | 0 | |
| bearer deaths per run | 3.55 | 1.95 | |
| 'the wild' bearer deaths | 153 | 54 | |
| first bearer alive at day 60 | 30% | 45% | >= 70% |
| doors at 5%+ of wins | 4 | 3 | >= 5 |
| dark wins | 5 | 2 | >= 1 |
| full-seat share | 19% | 18% | >= 15% |
| gods | 4 | 4 | >= 8 |
| abilities held per run | 5.66 | 6.06 | >= 6 |

Remaining bearer deaths: the wild 54, dehydration 20, a stranger 20, starvation 11, then single digits. With the bot no longer throwing fights the reference win rate is 97%, well above the band: the game is now too easy for a bot that uses its verbs, while the first bearer still dies before day 60 in more than half of runs. Both point at the same tuning question (how hard the first 60 days are versus how hard the Table is), which is a balance lever for the measurement plan, not a bug. Thirst and hunger together (31) now rival strangers (20) as bearer killers.
