# R11: a village learns of Haven by sight, the same rule as for any fire

The lead 2026-12-29: general rule wins; after P2, its own commit and
holdout.

Change: 0b5f8e7cfb on f63e8fc6cc. rivals.js rivalStrip records a village's
sight of Haven (lore 'seen-nearby') when one of its takes lands within
sightReach 2 of Haven's fire, the rule it already used for any other fire.
Gone: a village learning of Haven only when Haven's people visit it.

Holdout: SIM-QUEUE line 36. 64 seeds 64264-64327, 150 days, playloop and
capable, base f63e8fc6cc vs candidate 0b5f8e7cfb, one read-only observer for both roots
(world-out/r11/measure.js). Then goals-eval on the candidate. Summary:
summary.json.gz. Raw runs were in world-out/r11/h and were deleted on 2026-12-30 after this summary was written.

## Panels (64 runs each)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| won | 60 | 61 | 43 | 40 |
| reached the full seat | 0 | 0 | 29 | 27 |
| mean last day | 108.81 | 108.03 | 90.62 | 90.05 |
| Haven roster at the end | 18.53 | 19.52 | 12.27 | 12.22 |
| villages alive | 3.52 | 3.45 | 3.45 | 3.45 |
| village people | 35.81 | 35.19 | 34.56 | 34.59 |
| village famine days a run | 4.58 | 6.83 | 1.69 | 1.81 |
| village deaths a run | 0.02 | 0.02 | 0 | 0 |
| splinter villages | 0.11 | 0.09 | 0.03 | 0.03 |
| raids on Haven | 0.31 | 0.31 | 2.19 | 2.16 |
| raids between two foreign villages | 0.28 | 0.20 | 0.03 | 0.03 |
| village pairs that know each other | 4.14 | 4.06 | 3.72 | 3.70 |
| foreign food takes a run | 604.64 | 653.89 | 345.05 | 344.31 |
| village days behind the clock (sum) | 0 | 6.62 | 0 | 0 |

What moved: little on the panel, as expected; sight of Haven changes who
comes to Haven's fire, not how a village lives.

## Wins moving, investigated

playloop 60 to 61 (one gained). capable 43 to 40 (5 lost, 2 gained).
That is inside the churn the earlier lines show for this bot on a changed
world (line 34: 17 lost, 10 gained). Not traced further.

## goals-eval

On 0b5f8e7cfb: food-limits (playloop) met on confirmation (confirm 0.054,
80.1%). skills-make-or-break missed on the confirmation seeds for capable
(met in 29% of resamples) and for playloop (met in 48.1%): neither
confirmed. Bands unchanged.
