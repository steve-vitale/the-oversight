# Screen 16, confirm 64: the confirmation baseline and the first judged run (2026-12-16/17)

Steve, 2026-12-16 (docs/godpath/STEVE-ANSWERS.md, "Evidence size and goal slips"): "Screen 16, confirm 64". Rule and tooling: docs/EVALUATION.md, Goals; `scripts/goals-eval.js`; proof `scripts/test-goals.js` and the four `goals-*` instruments mutants in `scripts/mutants.json`.

## 1. The confirmation baseline (`scripts/goals-confirm-baseline.json`, written once)

The same reference game as `scripts/goals-baseline.json` (its metadata: "runs from b90r3", i.e. `evidence/2026-12-15/goals-eval/before90`): game source at the frozen root **3766f83883**, measured with the eval scripts of **a5ba54c3b** (sim-harness.js, policies/, goals-probe.js), plus today's goals-eval.js and goals.json for the seeds and the slip rule. Built in a sparse worktree on D: (`git worktree add --no-checkout --detach <D:> 3766f83883`, sparse `/src/ /scripts/ /index.html`, those scripts checked out from a5ba54c3b), never from today's tree:

```
node scripts/goals-eval.js --write-confirm-baseline --reference "game 3766f83883 (frozen root of goals-baseline.json) with the eval scripts of a5ba54c3b" --par 2 --out <D:>
```

Reproduction check before writing: six probe runs of that worktree (capable none/abilities/fed 5001/5009/5003 at 90 days, capable none 5001 at 200 days, playloop skills 5002 and none 5007) equal the before90 runs record for record; with 3766f83883's own harness and policies the playloop runs differ, which is why the a5ba54c3b scripts are used. Also: the new goals-eval.js measuring the before90 runs (`--from`) gives per-policy results identical to goals-baseline.json.

576 runs (64 seeds 50101-50164, both policies, every arm, 90 days; run-length: capable, 200 days, the same 64 seeds), no failed runs, 7924 s. Files: `reference-goals-report.md`, `reference-log.txt`, `reference-runs.jsonl.gz` (all runs, so the baseline can be re-measured with `--from`).

What the reference game does on 64 seeds where it met the goal on the 16:

| goal (policy) | 16 goal seeds (goals-baseline.json) | 64 confirmation seeds (same game) |
|---|---|---|
| skills-make-or-break (capable) | met: resident-days loss 0.183 | met: loss 0.116, 3 more villages lost |
| skills-make-or-break (playloop) | met: 0.138 | met: 0.176 |
| abilities-make-or-break (capable) | met: 3 more lost | **missed**: loss -0.046, 3 fewer lost |
| abilities-make-or-break (playloop) | met: 0.112 | **missed**: 0.014, 2 more lost |
| run-length (capable) | met: mean end day 84.6 (8 seeds) | **missed**: 77.1 (64 seeds) |
| food-limits (capable), gardens, builds, info | met | met |
| food-solution-power (playloop) | met: spearman 0.545 | **missed**: 0.292 |

So three goals the screen baseline counts as met were not met by the reference game itself on a larger sample. Under the rule a screen slip of those can never be confirmed (the confirmation baseline did not meet it).

## 2. The eval on the current garden-revamp-goals

Tree: garden-revamp-goals at **53ba1db25** (sparse worktree on D:) with this branch's goals-eval.js and goals.json. Command: `node scripts/goals-eval.js --par 2 --out <D:>`. 136 screen runs + 384 confirmation runs, 8543 s, **exit 0: no confirmed slip.** Files: `current-goals-eval.txt` (the printout), `current-goals-report.md/json`, `current-runs.jsonl.gz` (the 136 screen runs only: `--out` did not yet keep the confirmation runs, corrected 2026-12-17; their measures are in the report and the printout), `goals-table.md` (every goal and policy with all four measures).

| goal (policy) | screen, 16 seeds | confirmation, 64 seeds (met in % of resamples) | confirmation baseline | verdict |
|---|---|---|---|---|
| skills-make-or-break (capable) | **missed**: loss 0.069, -2 lost | met: loss 0.100, 8 more lost (90.1%) | met | not confirmed: met on the confirmation seeds |
| abilities-make-or-break (capable) | **missed**: loss -0.120, -2 lost | met: loss -0.010, 3 more lost (56.8%) | missed | not confirmed (baseline missed; met anyway) |
| abilities-make-or-break (playloop) | **missed**: loss 0.068, 2 more lost | met: loss 0.096, 7 more lost (94.0%) | missed | not confirmed (baseline missed; met anyway) |
| run-length (capable) | **missed**: mean end day 77.5 (8 seeds) | met: 86.4 (98.7%) | missed (77.1) | not confirmed (baseline missed; met anyway) |
| food-limits, food-solution-power, builds-gained, villagers-own-paths, gardens-worth-it, info-both-ways (both bots where measured), skills-make-or-break (playloop) | met | - | - | held, or met now where the baseline missed |
| abilities-used, selfishness-by-personality | missed | - | - | not met in the baseline either |

The printed reason lists "the confirmation baseline did not meet it either" before "met on the confirmation seeds" when both hold (judgeSlip checks the baseline first); the verdict is the same either way. Since 2026-12-17 "met on the confirmation seeds" is said first.

## Limits

- Count thresholds: `lostMoreMin` is three more villages lost, an absolute count. On 64 seeds it is far easier to reach than on 16 (8 more lost on 64 seeds is a smaller share than 2 on 16). The confirmation baseline is judged on the same 64 seeds, so a slip is still a like-for-like comparison, but "met" on 64 seeds is a weaker statement than on 16. Thresholds are unchanged (the ask); whether the count should scale with the seed count is Steve's call.
- The long panel (run-length) has 8 seeds on the screen and 64 on confirmation; the confirmation is the first time it has a real sample.
- One reference build, one current run; the bootstrap is deterministic (sha256-seeded per goal and policy).
