# Village loss: which half of item 5 (w6, round 5, item 4)

**Tree.** 38c930c6d: agent/w6-r5 with the lead's 053978696 merged. The petition crash fixed there made the earlier tip runs invalid: 0 questions or moots against 39 or 40 per run.

**Panel.** Play loop, 75 days, non-goal seeds 61001-61064, run on frozen detached worktrees with D:/owtmp/w6/probe/probe.js. `summary.json.gz` holds the per-run end state, player deaths and pl counters for each arm.

## Arms

| arm (summary key) | tree | villages lost | other ends | bearer deaths |
|---|---|---|---|---|
| p6tip (tip) | the full tree | 24 | 3 | 36 |
| p6no5 (item5Reversed) | item 5 reversed (fd83f3f9a, d1bc81bb7, 8c5af4d22) | 19 | 6 | 50 |
| p6nofood (foodOrderReversed) | only the food and map order reversed (d1bc81bb7, 8c5af4d22) | 29 | 3 | 42 |

## Tests

- Fisher, no5 against tip: p 0.454.
- Sign test on discordant seeds:
  - no5 against tip: 10 vs 15, p 0.42;
  - no5 against nofood: 9 vs 19, p 0.087;
  - nofood against tip: 17 vs 12, p 0.46.

## Reading

No difference is significant at 64 seeds. The direction is consistent, though. The state-read half of item 5 (fd83f3f9a: dawn plan, dusk, creep, snares and gatherings, read from state instead of coins) is the half that raises village loss. The food and map order gives back part of it. Item 5 as a whole also lowers bearer deaths, 36 against 50.

Counters differ between the arms. nofood has plDusk 650 against 503, and its mix of gatherings is different. These are where to look next, before any tuning.
