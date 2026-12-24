# Cautious bots eat from Haven the day and night, and bank only the stores' plenty

w9, 2026-12-24. Branch agent/w9-capable-eat, commit ba61611750. This is the same fault the play-loop bot had (evidence/2026-12-24/bedtime-bank), and it gets the same fix.

## The change

- `competentEat` filled the bearer's whole calorie bank from Haven's pantry. A deep_reserves bearer could drain 10,000 kcal in one sitting.
- It now takes what the bearer needs to be fed, plus at most the stores' plenty. The plenty is the Feed it headroom, food above Haven's plenty line.
- This uses `havenTakeKcal`, which is shared with the play-loop bot's bedtime take.
- `COMPETENT_BANKALL=1` restores the old take, and the A/B uses it as its before arm.
- scripts/test-competent-haven-take.js: 9 checks.
- Killed mutants: haven-take-ignores-plenty, competent-eat-banks-from-pantry.

## The A/B

- Seeds 76201-76232, which are fresh development seeds, not goal or confirm seeds.
- 90 days, varied landing, capable bot.
- Arms none, skills and abilities, from goals-eval.
- Before is `COMPETENT_BANKALL=1` and after is the fix, both on the same frozen tree.

| | before | after |
|---|---|---|
| resident-days pooled loss (after vs before), windowed | | -0.001 (unwindowed -0.001) |
| per pair, windowed | | mean +1.2, sd 28, t 0.24 |
| pairs better / worse / identical | | 2 / 4 / 26 |
| runs with a bank bearer (deep_reserves held) | 3 | 3 |
| furnace runs (deep_reserves, or two of the furnace powers) | 6, 0 lost | 6, 0 lost |
| Havens lost | 2 | 2 |
| wins | 0 | 0 |
| goal verdicts (14) | 5 yes, 7 NO, 2 unknown | identical |

- Only a run whose bearer carries a bank can differ.
- The 6 changed pairs are exactly the 6 furnace runs. The worst pair is 76227, which went from 1028 to 947 resident-days.
- **Reading: no harm shown on the 6 affected pairs. That is not proof the fix is harmless.**
- Capable rarely carries a bank, so the fix seldom bites. That is unlike the play-loop bot, where it moved results.
- No goals baseline was rewritten.

The per-run summary for both arms is in runs-summary.json.gz.

## Panels whose bots eat by this rule

Every bot built on competent.js `competentEat`. In each of these, only runs with a bank bearer can move:

- the goals baselines and every goals-eval capable run;
- the ship balance panel: capable, risk-aware, socialite, winseek, maker, merchant, caregiver;
- goals long (capable, 200 days);
- the panel-competence-*.json panels;
- w6's cautious and capable runs;
- w8's capable-answers hunger panels;
- about 60 competent-*.js variant policies in scripts/policies. `grep -l competentEat scripts/policies` lists them.

## Goal readings on these seeds

These are not goal seeds, so the readings only inform.

- **abilities-used:** the player's share is 0.70 here against 0.80 in the shipped varied baseline. It rests on few held abilities: 33 held by the bearer across these 32 runs, against 25 in the baseline. The villagers' share is 0.97 (36 held) against 0.11 (36 held). The player share goes on the list for the end goals-eval.
- **skills-make-or-break:** loss 0.042 before and 0.056 after. The 95% bootstrap intervals over seeds are -0.005 to 0.088 and 0.002 to 0.104. The bar is 0.10 or 3 more runs lost. The shipped baseline was 0.116 and the 64-seed confirmation 0.174. This looks like the same borderline result, not a shown drop.
- **info-both-ways:** judged on playloop only, so it reads NO here only because these runs were capable-only.
- **pressure-rises and rivals-matter:** judged by the coordinator's bands (19cbcccce9).
- **Wins:** 0 of 32 is normal for capable at 90 days. The varied baseline had 0 of 24 and the confirmation 0 of 128.
