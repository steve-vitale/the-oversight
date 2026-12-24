# Ship checks for the live merge, frozen code e15d4c270f (2026-12-23)

`panel.json.gz`: `node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek,maker,merchant,caregiver --days 150 --out <dir>`

Seven policies, seed 7. It shows the observer does not change the runs it watches, and that the proof covers the current inputs. One seed per policy is not a balance result.

## Goals, varied landing (game code of e15d4c270f, unchanged in `src/` since)

`node scripts/goals-eval.js --par 4`: exit 0, no confirmed slip (`goals-report.json.gz`). Four goals missed the 16-seed screen and went to the 64 confirmation seeds:

| Goal | Bot | Confirmation | Verdict |
|---|---|---|---|
| food-limits | capable | 4 Havens saved without hunger; met in 92.5% of resamples | met |
| skills-make-or-break | capable | 5 more Havens lost without skills; met in 77% | met |
| food-solution-power | playloop | correlation -0.22 against +0.30; met in 0% | not met, as in the baseline |
| run-length | capable | mean day 121.6 against 80-120; met in 21.3% | not met, not a confirmed slip |

Still open and being worked on: food-solution-power, run-length, and the ability goals (abilities-make-or-break and abilities-used for the capable bot), see evidence/2026-12-23/GAP-PLAN.md.

## Phone

17 stages with real touch at 390x736 and 390x844, both complete. Receipts: evidence/2026-12-16/phone-frame-playloop.

## Full suite, first run (6c6b6140e3)

1,449 passed, 3 failed: one test still wanted a trust number that is now said in words (updated in 05a6c37a19); two long simulations hit their time limit on a crowded machine and passed alone (20 of 20; 84 of 84). The clean run on the shipped commit is reported by the lead.
