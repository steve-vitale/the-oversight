# The bots read the bar before choosing a door: matched measurement (2026-12-17)

Coordinator decision (4)(c): the bots read the bar before they choose a
door. `scripts/policies/capable.js` `doorBarTerm` adds a margin term to each
door's Table score. The term is the bar minus what the run is predicted to
hold at the close.
- v1 (6de28261b) predicted the hold as the opening price plus one median climb per door.
- v2 (c7d34bfa4) predicts it from a fitted line per light door, have = a + b × price,
  fitted on 550 paths-win closes on non-goal seeds.
- Defiant and dark Beloved keep the additive climb.

All arms run `scripts/paths-win.js` with 16 cases (10 god paths, none, physical
and 4 roads) for 250 days. The trees differ only in capable.js:
- control: d1c9a9704 with `CAPABLE_READ_BAR=0`
- v1: d1c9a9704
- v2: d1c9a9704 plus capable.js from c7d34bfa4

Raw runs stay on D:\owtmp\w10 (pwn-*, pwb-*, pw2-*, pwhn-*, pwh2-*);
`summary.json.gz` holds one row per run, with its closes.

## Results

| seeds | control | v1 | v2 | v2-only wins | control-only wins | closes under the bar (control → v2) |
|---|---|---|---|---|---|---|
| 27001-27016 (in sample for the v2 fit) | 191/256 | 196/256 | 205/256 | 15 | 1 | 60 → 46 |
| 27301-27308 (holdout) | 112/128 | not run | 116/128 | 4 | 0 | 13 → 9 |

Over the 384 matched runs, the bar changed the result 20 times: v2 won 19
of them and the control won 1. No case lost wins on the holdout. In sample,
hunter was 14 vs 13, physical held at 14/16, and road:dark rose from 8 to 11.

Of the runs whose door v1 changed, 22 of 54 won, against 17 of the same 54
without the bar. So v1 helped as well. The earlier reading that v1 regressed
(214 → 196) compared it with a pre-merge baseline and was wrong: on the same
tree the drop comes from the base, not the bar.

## What it costs: fewer kinds of door

The bar pushes the bots toward the doors they carry. In sample, the doors at
the close were:

| door/branch | control closes (carried) | v2 closes (carried) |
|---|---|---|
| witness/light | 54 (41) | 116 (86) |
| beloved/light | 56 (46) | 69 (67) |
| feared/light | 57 (50) | 26 (21) |
| indispensable/light | 54 (38) | 22 (20) |
| relay/light | 9 (6) | 1 (0) |
| storm/light | 14 (9) | 14 (9) |
| defiant/light | 5 (0) | 1 (0) |

Witness now takes almost half the closes, and Relay is nearly gone. That is
bot taste, not game rules: a player still sees every door and its price.
But a policy that always takes the safest door will not show whether the
riskier doors are tuned. That question is in the w10 report.

## Proof

`scripts/test-table-door-bar.js` passes 7/0 on seeds 7, 1 and 42. Mutants
`table-bot-ignores-bar` and `table-bot-bar-unclamped` are killed.
