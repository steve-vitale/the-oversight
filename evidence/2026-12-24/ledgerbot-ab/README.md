# The play loop reads the ledger's monsters: before/after read-out

**Status: tried, not merged.** The lead's decision, 2026-12-25: criterion 2 of the registered rule was not met, so it does not merge. The bar is not moved after seeing the result. The bot change stays on agent/w13-ledger-bot. This folder carries only the evidence.

w13, 2026-12-25. Registered in register.md before any run. All 128 runs finished before anything was read. The collector is ledger5.js (sha256 starts 31374936e6b767f1). The read-out script is lbread.js. summary.json.gz holds the read-out and each run's summary. The raw output stays outside the repo.

The bots see a price no player sees (KNOWN FAULT). Every win figure here carries that caveat.

## Setup

- P is rp-P6 (lead/next fa6dc70af1). F is rp-F6 (agent/w13-ledger-bot ef21bd2ff7).
- Bot: playloop. Seeds 93101-93164. 120 days.
- Differences are F minus P, averaged over the seeds and paired by seed. The brackets are a 95% bootstrap interval (1000 samples, fixed seed).

## Against the decision rule

| Criterion | Result |
|---|---|
| Only what a player could see | Yes. The rule reads only what the screen showed. |
| More distinct kinds faced per wave, interval above zero | **Not met.** All waves: 1813 vs 1804, -0.14 [-0.61, +0.25]. w1 +0.14 [-0.09, +0.39]. w2 -0.14 [-0.33, 0]. w3 +0.03. w4 -0.08. w5 +0.02. |
| No run errors or stalls | Met. All 128 ended on a terminal reason. |
| Repair: more bearer deaths in fights it starts | No. 0 deaths in such fights in either arm. |

By the registered rule, then, it neither merges nor goes back for repair. The lead decided: not merged.

## Fights the bearer's side starts

| Arm | How it began | Fights | Runs | Bearer deaths | Mean health at end |
|---|---|---|---|---|---|
| P | caught leaving | 173 | 57 | 0 | 90 |
| P | first strike | 18 | 14 | 0 | 92.5 |
| F | caught leaving | 157 | 55 | 0 | 89.6 |
| F | first strike | 21 | 16 | 0 | 92.5 |
| F | ledger face | 41 | 24 | 0 | 92.4 |

The ledger counters in F:
- 37 runs read a line.
- 41 faces, none refused.
- 154 errands to a sighting.
- 29 of the 41 faces were at a kind with no earlier record of a meeting in that run (field fights, started fights or kills).

## Everything else

| | P | F | Paired difference |
|---|---|---|---|
| Wins (the bots see a Table price no player sees: KNOWN FAULT) | 46 | 48 | +0.031 [0, +0.078]. Not a claim: the interval touches zero. |
| Lost Havens | 9 | 8 | -0.016 [-0.047, 0]. Not a claim: the interval touches zero. |
| Resident-days | 72803 | 70968 | -28.7 [-76.4, +10.0] |
| Table set by day 120 (KNOWN FAULT: the price the bots see) | 53 | 51 | -0.031 [-0.078, 0]. Not a claim: the interval touches zero. |
| Table set day, when both arms set it (51 runs) | 104.9 | 101.6 | -3.3 [-6.8, +0.4], median 0. Not a claim: the interval crosses zero. |
| Bearer deaths, all | 115 | 101 | -0.22 [-0.47, 0]. Not a claim: the interval touches zero. |
| Deaths of people, all | 115 | 101 | -0.22 [-0.47, 0]. Not a claim: the interval touches zero. |

## Runs where the Table was never set

P had 11 such runs, F had 13. They are the same seeds in both arms, plus 93125 and 93136 in F (both ended over-other).

Most are Havens lost early, short of w4/w5, and sometimes w2 and w3 as well.

Gap: the collector did not record what the seat lacked. Only the wave part could be rebuilt, from facedByWave and the thresholds. Whether contests or crises were also missing is not known.

## What to keep

The bot reaches kinds sooner but not more of them. 29 of its 41 ledger faces were at kinds it had not met yet in that run, but by day 120 the number of distinct kinds faced was the same. So what the player lacks is meetings, not knowledge of what to seek. (The lead, 2026-12-25: this fits beast sign as the next step.)

## Collector fix

ledger6.js replaces ledger5.js for later runs. It adds `seatLast`: everything the seat still lacked. That means every bar (w1-w5, contests, crises, rank, stage, food deeds, ladder) and the Table's own words for it (tableMissingBars). It is read each day until the Table is set and once more at the end, so a run that never sets the Table says why.

It is neutral against ledger5: on P6 seed 93104 over 20 days, the output was identical apart from `seatLast`. These 128 runs were collected with ledger5, so their never-set runs lack this.
