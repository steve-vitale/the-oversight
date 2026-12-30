# Foreign fires keep their own upkeep (step 3)

Step 3 of (c): a foreign fire mends, carries and grows its cistern through
Haven's own upkeepWearDay/upkeepJobsFor/upkeepBookJob (havenWork.js), and its
hunger reads fireHungerLevel (foodStore.js), the rule havenHungerLevel uses.
Commit 9172a57605. No new numbers; the test is
scripts/godpath/test-foreign-chores.js, with six ch-* mutants killed.

Holdout: SIM-QUEUE line 41. 64 seeds 64530-64593, 150 days, playloop and
capable, base c341ae665b vs candidate 9172a57605, one read-only observer for both roots
(world-out/c3/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/c3/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 51 | 62 | 38 | 43 |
| reached the full seat | 0 | 0 | 23 | 32 |
| mean last day | 112.56 | 104.50 | 99.70 | 100.81 |
| Haven roster at the end | 28.56 | 23.17 | 13.48 | 13.30 |
| villages alive | 3.23 | 3.56 | 5.44 | 4.58 |
| village people | 19.78 | 29.08 | 24.45 | 29.80 |
| foreign people mean HP | 39.67 | 67.26 | 25.83 | 57.75 |
| village famine days a run | 124.69 | 49.64 | 227.95 | 107.84 |
| villages extinct a run | 1.67 | 0.59 | 0.58 | 0.31 |
| splinter villages | 1.44 | 0.69 | 2.55 | 1.42 |
| raids on Haven | 0.16 | 0.16 | 7.12 | 4.78 |
| raids by a village on Haven's allies or vassals | 0 | 0 | 4.70 | 2.48 |
| raids between two foreign villages | 3.16 | 2.44 | 8.95 | 4.62 |
| foreign thirst deaths, all runs | 275 | 72 | 301 | 183 |
| foreign hunger deaths, all runs | 145 | 63 | 40 | 17 |

## Reading

Foreign people now keep their fires up. Mean HP 39.7 to 67.3 and 25.8 to 57.8,
famine days a run 125 to 50 and 228 to 108, extinct villages 1.67 to 0.59 and
0.58 to 0.31.

Thirst, stated plainly: foreign thirst deaths over 64 runs fall from 275 to 72
(playloop) and from 301 to 183 (capable). Hunger deaths fall from 145 to 63 and
from 40 to 17. Every village has water within 0 to 3 rings
(evidence/2026-12-29/foreign-water). The thirst deaths that remain are the last
blow to people already worn down by the late-season famine. The season food
factor (0.83 to 0.62) and production (1.09 to 0.65 by day 90) hit both sides,
and Haven is carried by a garden that runs on garden magic, which foreign
people do not hold. That famine is recorded as the living world in
docs/conversion/STAND-INS.md R2, and the question it hangs on is in
docs/OPEN-QUESTIONS.md: do people in other villages hold the System's abilities
the way Haven's people do? It is not patched with a floor.

Haven: wins playloop 51 to 62 (12 gained, 1 lost), capable 38 to 43 (16
gained, 11 lost), capable full seat 23 to 32 (20 gained, 11 lost). Raids on
Haven 7.1 to 4.8.

## Goals

goals-eval --par 6 on 9172a57605 (320 confirmation runs) exit 0, with no
confirmed slip. Screen misses: food-limits (capable and playloop),
food-solution-power (playloop) and skills-make-or-break (playloop). The three
food goals met on the confirmation seeds (food-solution-power's confirmation
baseline missed). skills-make-or-break missed on the confirmation seeds but met
in 13.5% of resamples, so it is not confirmed. It was also a screen miss on
line 39's root, before this step. Bands unchanged. Log lines: summary.json.gz
`goals`.
