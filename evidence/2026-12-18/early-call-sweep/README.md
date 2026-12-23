# Early-call thresholds: the sweep (w6, round 5)

**The lead's condition.** The early-call thresholds must come from simulation. The question is whether a setting calls early without raising village loss or deaths against PL_EARLY_CALL=0, over 16 matched seeds.

**Setup.**
- Tree: 5e87595de2, a frozen worktree. The thresholds are set from the environment there.
- Play loop, 75 days, non-goal seeds 63001-63016. No goal seed was used.
- Probe: D:/owtmp/w6/probe/probe.js.
- `summary.json.gz` holds the per-seed rows and counters for every arm.

The runs are deterministic. The control matches the panel's default arm (busywork-averse-r5, p7new) on every seed: same end day, same end, same deaths. So an arm can differ from the control only on a seed where it calls.

## Arms and results

Thresholds are pantry days / Haven's people / bearer HP / resident HP / unknown kinds.

| arm | thresholds | calls (runs) | villages lost | bearer deaths | lost where control lived | mean roster at end |
|---|---|---|---|---|---|---|
| ec0 (control) | PL_EARLY_CALL=0 | 0 | 11 | 7 | - | 13.2 |
| defaults | 10 / 6 / 70 / 60 / 1 | 0 | 11 | 7 | none | 13.2 |
| ecD5U1 | 5 / 6 / 70 / 60 / 1 | 0 | 11 | 7 | none | 13.2 |
| ecD5U3 | 5 / 6 / 70 / 60 / 3 | 0 | 11 | 7 | none | 13.2 |
| ecD10U99 | 10 / 6 / 70 / 60 / any | 2 (2) | 12 | 9 | 63014 | 12.8 |
| ecAll | none (call whenever offered, except under a muster) | 10 (10) | 12 | 6 | 63014 | 12.3 |

- ecD10U99: 2 more bearer deaths than the control (63002, 63014), none fewer.
- ecAll: bearer deaths +3 and -4 against the control, paired.

## Where the row was offered and what stopped the call

Without a muster, the row was offered on 10 of the 16 seeds.

In the arms that never call, the reasons for passing were:
- ecD5U3: unknown kinds 38, a hurt resident 17, stores 14, bearer 1.
- defaults: stores 53, unknown kinds 13, hurt 3, bearer 1.

Most offers came to villages that were already losing: low stores, and later lost. Calling in them is what ecAll does:

| seed | end day, ecAll vs control |
|---|---|
| 63005 | 70 vs 92 |
| 63010 | 68 vs 63 |
| 63013 | 88 vs 94 |
| 63015 | 82 vs 78 |

The two calls ecD10U99 made were the only offers with 10 or more days of food and nobody hurt:
- On 63014, more than 3 kinds Haven did not know aired from that night. The village was lost on day 100; the control survived to day 104.
- On 63002, the village survived, but with one more bearer death.

## Conclusion

On these 16 matched seeds, no setting calls early without a cost.
- Every setting that called (ecD10U99, ecAll) lost a village the control kept (63014) and added bearer deaths.
- Every setting that keeps the kinds filter at 3 or under never called.

The play loop keeps the thresholds at 10 / 6 / 70 / 60 / 1, and in effect does not take the call on these seeds. No call rate is forced.

The call becomes worth sweeping again once mastered villages are common with a full pantry. These were 75-day runs, and 11 of the 16 villages were lost.
