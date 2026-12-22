# Round 4 bot reads: the village-loss ablation, quick and goals-eval

Branch agent/w6-r4, merged with garden-revamp-goals (c77592ffc) at
a4655f1b6.

## Village loss at 75 days (playloop)

These are non-goal seeds 61001-61064, 75 days, with the default landing. The
probe is D:/owtmp/w6/probe/probe.js, one harness per process. The per-seed
ends are in summary.json.gz.

| arm | 61001-61032 | 61033-61064 | 64 seeds | bearer deaths |
|---|---|---|---|---|
| base 8ce002014 | 2 | 10 | 12 | 52 |
| items 1-4 (dfe40a7b8) | 4 | 6 | 10 | 53 |
| items 1-5 (8c5af4d22) | 7 | 11 | 18 | 37 |

- The first half's 2 against 7 was partly a low draw for the base. On the
  second 32 seeds the base lost 10.
- Items 1-4 do not move village loss: 12 against 10, Fisher p 0.82.
- Item 5 is where any rise is: 10 against 18 (p 0.13), or 12 against 18 from
  the base (p 0.30). Item 5 covers the play-loop coins judged from state:
  dawn plan, dusk, creep, snares, gatherings and the food/map order. It also
  lowers bearer deaths, 53 against 37.
- Neither difference is significant at 64 seeds.
- Per seed the losses barely overlap between arms, so a single seed is not
  evidence either way.
- At 150 days, w13's own tree loses 6-8 of 16 on 34001-34016, about the
  rate the final tree shows there (8 of 16).

## Checks on the merged branch

- Quick (`check.js --quick --jobs 1`): 509 passed, 4 failed. The failures are
  the stale proofs: test-controller-census, test-measurement-proof-update,
  test-measurement-workflow and test-phone-frame-proof.
- goals-eval (screen 16, confirm 64, par 2) exited 0: no confirmed slip.
  Two goals missed on the screen while met in the baseline. Both missed on
  the confirmation seeds, but so does the confirmation baseline, so neither
  is confirmed:
  - food-solution-power (playloop): spearman -0.382 on the screen, -0.196 on
    confirm.
  - abilities-make-or-break (capable): residentDaysLoss 0.002 on the screen,
    -0.042 on confirm.
