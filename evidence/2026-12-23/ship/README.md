# Ship checks for the live merge, frozen code e15d4c270f (2026-12-23)

`panel.json.gz`: `node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek,maker,merchant,caregiver --days 150 --out <dir>`

Seven policies, seed 7. It shows the observer does not change the runs it watches, and that the proof covers the current inputs. One seed per policy is not a balance result.
