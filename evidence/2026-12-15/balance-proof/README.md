# Balance maintenance proof, refreshed 2026-12-15

The quick check's measurement-proof tests had been failing since 2026-11-28.
The proof hashes the whole game source, and many game changes had landed
since then.

## The panel

Command, as given in docs/SIMULATING.md:

```
node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek,maker,merchant,caregiver --days 150 --out .balance-neutral-20261215b
node scripts/balance-proof-update.js evidence/2026-12-15/balance-proof/neutral-r1.json.gz
```

- Source: commit 5303b442d4, with no source edits during the run.
- 7 cases, 0 cached jobs, observed and unobserved runs for each.

## Results

- `validate`: neutrality matched for all 7 policies, with no warnings, no
  observer errors and all contract metrics finite.
- test-measurement-proof-update: 9/9.
- test-measurement-workflow: 9/9.

This proves the observer does not change the game. It is not a balance
claim: one seed cannot support one (MEASUREMENT-PLAN.md). Balance claims come
from goals-eval (evidence/2026-12-15/goals-eval/final90) and matched
16/64-seed panels.
