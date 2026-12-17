# Balance maintenance proof, refreshed 2026-12-16 (held places, C10)

The held-places commits changed game source, so the proof from 2026-12-15
went stale (test-measurement-proof-update and test-measurement-workflow
failed in the quick check).

## The panel

Command, as given in docs/SIMULATING.md:

```
node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek,maker,merchant,caregiver --days 150 --par 2 --out <scratch>/neutral
node scripts/balance-proof-update.js evidence/2026-12-16/balance-proof/neutral-r1.json.gz
```

- Source: commit e67d96e766 (branch agent/w7), with no source edits during
  the run.
- 7 cases, 0 cached jobs, observed and unobserved runs for each.

## Results

- `validate` passed: neutrality matched for all 7 policies, with no
  warnings, no observer errors, and all contract metrics finite.
- test-measurement-proof-update: 9/9.
- test-measurement-workflow: 9/9.

This shows the observer does not change the game. It is not a balance
claim. Balance evidence for this change is in
evidence/2026-12-16/held-places/.
