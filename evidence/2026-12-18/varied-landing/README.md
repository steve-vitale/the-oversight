# Varied landing by default: the reference measured again (2026-12-18)

Steve, 2026-12-18: "Sims should vary." From now on the goals eval (and the other sim runners: balance-panel, sim-value, fun-eval, sweep-compare, garden-calibrate) lands each seed where and when it says, unless asked for `fixed`. The goal thresholds did not move. The condition they are measured under changed, so the reference game was measured again under it. Rule and tooling: docs/EVALUATION.md, Goals ("Landing: varied by default"); docs/SIMULATING.md ("Landing: varied by default").

## The reference, measured under varied landing

- **Game.** The same reference as both fixed baselines: the frozen root **3766f83883**, measured with the eval scripts of **a5ba54c3b** (sim-harness.js, policies/, goals-probe.js). The goals-eval.js and goals.json are this branch's.
- **The one addition.** The a5ba54c3b goals-probe.js got today's landing read inlined: `start` (mode, region, season, start date) and `leanDays`. It only reads: `reference-goals-probe.patch`.
- **Reproduction check.** A fixed run with the patched probe (capable, arm none, seed 50101, 90 days) equals the old reference record (`evidence/2026-12-16/goals-confirm/reference-runs.jsonl.gz`) field for field, apart from the two added fields.
- **Where it was built.** In a sparse worktree on D:, never from today's tree.
- **Tree identity.** goals-eval's source hash is 810475ae4ddca260 for both new baselines, the same as the fixed confirmation baseline.

```
node scripts/goals-eval.js --landing varied --write-baseline --reference "<ref>" --par 3 --out <D:>
node scripts/goals-eval.js --landing varied --write-confirm-baseline --reference "<ref>" --par 2 --out <D:>
```

| Run | Seeds | Runs | Failed | Time | Written to | Files |
|---|---|---|---|---|---|---|
| Screen | 5001-5016 | 136 | 0 | 1486 s | `scripts/goals-baseline-varied.json` | `reference-screen-log.txt`, `reference-screen-runs.jsonl.gz` |
| Confirmation | 50101-50164 (long panel: the same 64 at 200 days) | 576 | 0 | 6174 s | `scripts/goals-confirm-baseline-varied.json` | `reference-confirm-log.txt`, `reference-confirm-runs.jsonl.gz` |

Each baseline records `landing: "varied"`, its seeds, days and `reference`. The runs keep `start`, so any baseline can be re-measured with `--from`; w9 does this for the new gardens-worth-it measure.

### The reference game, fixed against varied landing

Each cell reads "met" or "missed", then the goal's main measures.

| goal (policy) | fixed, 16 seeds | varied, 16 seeds | fixed, 64 seeds | varied, 64 seeds |
|---|---|---|---|---|
| food-limits (capable) | met (hungryShare 0.064, residentDaysGain 0.116) | met (hungryShare 0.076, residentDaysGain 0.088) | met (hungryShare 0.071, residentDaysGain 0.084) | met (hungryShare 0.089, residentDaysGain 0.026) |
| food-limits (playloop) | **missed** (hungryShare 0.07, residentDaysGain 0.026) | met (hungryShare 0.081, residentDaysGain 0.263) | **missed** (hungryShare 0.056, residentDaysGain 0.09) | met (hungryShare 0.099, residentDaysGain 0.174) |
| food-solution-power (capable) | **missed** (spearman 0.279) | **missed** (spearman -0.25) | met (spearman 0.465) | **missed** (spearman -0.236) |
| food-solution-power (playloop) | met (spearman 0.545) | met (spearman 0.5) | **missed** (spearman 0.292) | **missed** (spearman 0.255) |
| skills-make-or-break (capable) | met (residentDaysLoss 0.183, lostMore 2) | met (residentDaysLoss 0.116, lostMore 3) | met (residentDaysLoss 0.116, lostMore 3) | met (residentDaysLoss 0.174, lostMore 10) |
| skills-make-or-break (playloop) | met (residentDaysLoss 0.138, lostMore 0) | met (residentDaysLoss 0.273, lostMore 0) | met (residentDaysLoss 0.176, lostMore 2) | met (residentDaysLoss 0.25, lostMore 12) |
| abilities-make-or-break (capable) | met (residentDaysLoss 0.042, lostMore 3) | **missed** (residentDaysLoss 0.022, lostMore 1) | **missed** (residentDaysLoss -0.046, lostMore -3) | **missed** (residentDaysLoss 0.045, lostMore 0) |
| abilities-make-or-break (playloop) | met (residentDaysLoss 0.112, lostMore 0) | **missed** (residentDaysLoss -0.077, lostMore -1) | **missed** (residentDaysLoss 0.014, lostMore 2) | met (residentDaysLoss 0.023, lostMore 6) |
| abilities-used (capable) | **missed** (playerUsedShare 0.733, villagerUsedShare 0.139) | **missed** (playerUsedShare 0.8, villagerUsedShare 0.111) | **missed** (playerUsedShare 0.8, villagerUsedShare 0.167) | **missed** (playerUsedShare 0.727, villagerUsedShare 0.167) |
| abilities-used (playloop) | **missed** (playerUsedShare 0.667, villagerUsedShare 0.138) | **missed** (playerUsedShare 0.75, villagerUsedShare 0.036) | **missed** (playerUsedShare 0.72, villagerUsedShare 0.057) | **missed** (playerUsedShare 0.6, villagerUsedShare 0.143) |
| builds-gained (capable) | met (pathShare 1) | met (pathShare 1) | met (pathShare 1) | met (pathShare 1) |
| builds-gained (playloop) | met (pathShare 1) | met (pathShare 1) | met (pathShare 1) | met (pathShare 1) |
| villagers-own-paths (capable) | met (grewShare 0.896) | met (grewShare 0.895) | met (grewShare 0.896) | met (grewShare 0.886) |
| villagers-own-paths (playloop) | **missed** (grewShare 0.549) | **missed** (grewShare 0.542) | **missed** (grewShare 0.561) | **missed** (grewShare 0.517) |
| selfishness-by-personality (capable) | **missed** (ratio 0.798) | **missed** (ratio 0.767) | **missed** (ratio 0.917) | **missed** (ratio 0.918) |
| selfishness-by-personality (playloop) | **missed** (ratio 0.977) | **missed** (ratio 0.851) | **missed** (ratio 0.921) | **missed** (ratio 0.989) |
| gardens-worth-it (capable) | met (ratio 4.633) | met (ratio 4.647) | met (ratio 5.596) | met (ratio 1.194) |
| gardens-worth-it (playloop) | met (ratio 2.748) | met (ratio 1.092) | met (ratio 2.062) | met (ratio 1.068) |
| info-both-ways (playloop) | met (runShare 1) | met (runShare 1) | met (runShare 0.984) | met (runShare 0.984) |
| run-length (capable) | met (meanEndDay 84.625) | met (meanEndDay 105.375) | **missed** (meanEndDay 77.063) | met (meanEndDay 90.906) |

What the landing does to the reference game:

| goal | effect of varied landing |
|---|---|
| gardens-worth-it | On 64 seeds the ratio drops from 5.6 to 1.19 (capable) and from 2.06 to 1.07 (playloop). It is still met, only just. Runs that land in a winter or dry season grow little (Steve, 2026-12-18: "Garden magic is the only way to cultivate in winter ... Greenhouse needed to grow in winter."). |
| food-limits (playloop) | Becomes met on both seed sets. |
| abilities-make-or-break | Playloop becomes met on 64 seeds. Both policies miss on 16. |
| run-length | Becomes met on 64 seeds: mean end day 90.9 against 77.1 fixed. |
| food-solution-power | Capable misses on 64 seeds. Playloop still misses on 64. |

Varied runs are judged against varied baselines only, so a goal the reference itself misses under varied landing can never be a confirmed slip.

Runs by start region (`reference-screen-log.txt`): the Sahel savanna is the hard landing. 4 of 5 capable Havens were lost there by a mean day of 59, and all 4 playloop Havens by day 29.

## Final goals-eval of agent/w5 under varied landing

Tree: agent/w5 at 2d49921d1 (this branch's game change: the night watch is kept for the night, the psycho tick runs at dawn only, alien loot adds up across every carcass searched; merged with garden-revamp-goals af03fa5a9). Command: `node scripts/goals-eval.js --par 2 --out <dir>`, so the run used the default varied landing and the two varied baselines above. Screen: 16 seeds (5001-5016), 90 days, 136 runs. Confirmation: 64 seeds (50101-50164), 256 runs, 11182 s. Exit 0. Log: `final-goals-eval-log.txt`; report: `final-goals-report.json.gz`. The raw runs stay on D:.

Missed on the screen but met in the screen baseline, then judged on the 64 confirmation seeds:

| goal (policy) | screen | confirmation | verdict |
|---|---|---|---|
| food-limits (capable) | residentDaysGain 0.052, lostSaved 1 | residentDaysGain 0.045, lostSaved 6; met in 81.9% of resamples | not confirmed: met on the confirmation seeds |
| food-solution-power (playloop) | spearman -0.109 | spearman -0.121; met in 0% of resamples | not confirmed: missed as in the confirmation baseline |
| run-length (capable) | meanEndDay 126.1 (8 runs) | meanEndDay 113.4 (60 of 64 ended, 4 capped); met in 86.2% of resamples | not confirmed: met on the confirmation seeds |

No confirmed slip. Two things to keep an eye on. Capable runs last longer than the varied reference: mean end day 113.4 against 90.9. Gardens-worth-it on the screen: capable ratio 1.56 and playloop ratio 5.26, both met. Other lanes' later merges (garden-revamp-goals a94e2894f, merged as 58c6eb71c) were not measured here.
