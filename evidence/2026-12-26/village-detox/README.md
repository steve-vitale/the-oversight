# Village detox: the Sahel 16 (w11, 2026-12-26)

These are agent decisions, made on the lead's orders; none of this is in
Steve's words. The terms (terms.md) were written before any code or any run.
Nothing was tuned on these seeds.

## What was run
- **Arm A:** lead/next 76a0f69ae8. Manioc (c) is merged, so cassava is
  plain cooking.
- **Arm B:** agent/w11-village-detox 8a51d79f83, the chain tip. It has the
  village detox, the bearer's knowledge bar, and cassava needing its detox.
  It sits on top of counter-fever, root-forms and form-classes.
- **Bots:** both arms carry the same held bot files (agent/w11-pack-eat-bot),
  merged without a commit into each scratch worktree. These are capable,
  competent, playloop and pack-eat; their sha256 prefixes match across the
  arms: 9c043e47880d, d0bef03f1781, 261050ca01ba and 8f79e489cb1d. Neither
  arm's bots have a detox verb.
- **Runs:** capable and playloop, 120 days, africa_sahel_savanna, seeds
  726301-726316. That is 64 runs, all complete, with 0 crashes and 0 probe
  errors.
- **Collector:** armprobe7.js (sha256 prefix 841a4a3e203b), one collector
  for both arms, using goals-probe with ARM none.
- **Files:** the readout is readoutV.py, run against summary.json.gz. The
  summary holds the 64 rows without per-day traces; the raw runs stay in
  D:/owtmp/w11/arms/outV.

## Result (B minus A, per policy; 95% intervals over the 16 pairs)

| | capable | playloop |
|---|---|---|
| resident-days | +38.38 [-13.65, +90.40] | -60.25 [-360.79, +240.29] |
| hungry resident-days | +15.69 [-12.04, +43.41] (2930 -> 3181) | +41.19 [-128.92, +211.29] (4014 -> 4673) |
| lost Havens | 3 -> 2 | 4 -> 0 |
| bearer deaths | 3 -> 3 | 5 -> 1 |
| wins | 6 -> 5 | 10 -> 13 |
| manioc share of village kcal | 0.02% -> 0.04% | 1.55% -> 0.43% |
| manioc share of bearer kcal | 0.00% -> 0.00% | 0.30% -> 0.00% |
| village manioc units, raw / cooked | 0/13 -> 0/49 | 17/1429 -> 0/799 |

Detox activity in B:

| | capable | playloop |
|---|---|---|
| nights with roots on the counter | 55 | 375 |
| nights the cook knew the plant | 53 | 357 |
| started / finished | 52 / 49 | 971 / 961 |
| left on the counter at day 120 | 6 (3 fermenting) | 10 (10 fermenting) |
| spoiled before finishing | 0 | 0 |

Neither arm records any bearer harmed by manioc or any villager ill with it.

## Reading, against the terms
- **Guards (the harm rule): pass for both bots.**
  - Resident-days do not fall past their interval; both intervals hold zero.
  - Lost Havens do not rise: 3 -> 2 and 4 -> 0.
  - Bearer deaths do not rise: 3 -> 3 and 5 -> 1.
- **Wins moved: 6 -> 5 and 10 -> 13.** By the terms, win movement is
  investigated, not counted for or against. Eleven pairs changed outcome.
  The runs diverge early and in both directions:
  - On seeds 726301, 726306, 726309, 726312 and 726314 (playloop), A loses
    or stalls and B wins.
  - On seeds 726308 and 726313 (playloop) and 726316 (capable), A wins and B
    does not.
  - This is the scatter of diverged runs, not a single mechanism. Nothing
    ties the swings to manioc: no manioc harm or illness in either arm, and
    a small staple share.
- **Hunger is up in both bots but inside its interval:** +251 and +659
  hungry resident-days over the 16.
- **The staple share did not come back to A's level for playloop:** 1.55%
  falls to 0.43% of village kcal. By the terms the cause is read from the
  detox counts:
  - The cook knew the plant on 95% of the nights with roots (357 of 375).
  - 961 of 971 started stacks finished, none spoiled, and only 10 were
    still fermenting at the end.
  - So the detox works, and work is not being lost. What is lower is the
    manioc eaten (799 units against A's 1429): a root now waits its
    ferment days on the counter before it is food, and in A it was cooked
    the same night.
  - Reported, no change made: the share is small in both arms, and nothing
    in the terms asks for it to be raised.
- **Raw manioc in A:** A's playloop village ate 17 raw units, cassava with
  no fire. B ate none, because undetoxed roots never reach the pot.
