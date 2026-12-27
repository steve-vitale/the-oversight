# Real observer-neutral maintenance proof on tip 3ebecd593 (2026-12-27)

`panel.json.gz`: `node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek,maker,merchant,caregiver --days 150 --par 4 --case-timeout 1800 --out /tmp/ove-215-balance-neutral`

Seven policies, seed 7, 150 days, varied landing. Fourteen observer-on/off jobs. It shows the observer does not change the runs it watches, and that the proof covers the current Game/controller/harness and collector/contract inputs. One seed per policy is not a balance result.

Collected on branch `cursor/ove-215-balance-proof-refresh-60a4` at `3ebecd59396bb057c5a86e02e304b888914c4d35`. Sources stayed stable (`sourceHeadStart` and `sourceHeadEnd` equal that SHA). All seven cohorts matched with zero warnings. Panel SHA-256 of the retained gzip: `cdef054a3f082030e280dcaddeb9083b38778d4a1e5f1e5908dd3309bd284615`.

The retained 2026-12-23 ship panel cannot be revalidated onto this tip (`Proof source inputs are not current`). This panel replaces it as the registered maintenance proof after `node scripts/balance-proof-update.js evidence/2026-12-27/ove-215-balance-proof/panel.json.gz`. Hashes were not hand-edited. Game was not patched. The STD16 panel was not started.

This is apparatus maintenance evidence, not a 16/64 balance comparison, win-rate claim, or prove-out.
