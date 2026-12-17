# Play loop: villagers' own paths and abilities (gap 5)

2026-12-16, branch agent/w10. Steve 2026-12-15: "We need evals on entire game to
ensure our goals aren't slipping." Two goals were not met with the play-loop policy
(evidence/2026-12-15/goals-eval): `villagers-own-paths` (grewShare 0.58, needs 0.75)
and `abilities-make-or-break` (needs resident-days loss 0.1 or 3 more villages lost
when abilities are stripped).

All numbers here are on non-goal seeds (9101-9124); the goal seeds 5001-5016 were not
used for this work.

## Why villagers grew less in the play loop

`deeds-probe.js` counts every deed credited to a villager (seed 7, 60 days):

| deed | capable | playloop |
|---|---|---|
| conversation | 158 | 3 |
| fight_won | 105 | 47 |
| discovery | 422 | 222 |
| cooking / preserving | 21 / 19 | 0 / 0 |

The capable bot holds two conversations a day (`capableTalk`, by need); the play-loop
bot never talked, though the play loop reaches conversations through "Everyone at
Haven" (playloop.js `classic_reachable`). The play-loop bot now holds the same
conversations at the evening (`talkAtHaven`, scripts/policies/playloop.js), chosen by
capable's code as it already does the fight grid and contest cards. `PL_NOTALK=1` is
the counterfactual arm, same code otherwise.

## Measured (goals-eval, playloop only, 90 days)

| panel | arm | villagers-own-paths grewShare | abilities-make-or-break residentDaysLoss / lostMore |
|---|---|---|---|
| 9101-9108 | no talk | 0.662 (not met) | 0.039 / 0 |
| 9101-9108 | talk | **0.797 (met)** | 0.153 / 0 |
| 9109-9124 | no talk | 0.597 (not met) | -0.005 / 1 |
| 9109-9124 | talk | **0.780 (met)** | -0.051 / 1 |

Commands (outputs `ge-*.txt` here):

```
PL_NOTALK=1 node scripts/goals-eval.js --goal abilities-make-or-break,villagers-own-paths --policies playloop --seeds 9101,...,9108 --par 2
node scripts/goals-eval.js --goal abilities-make-or-break,villagers-own-paths --policies playloop --seeds 9101,...,9108 --par 2
(the same for 9109-9124)
```

**villagers-own-paths is met** on both panels once the bot talks (0.597-0.662 to
0.780-0.797; top goal share stays about 0.1, so the goals stay spread).

**abilities-make-or-break is still not met in the play loop.** The first panel moved
to 0.153 but the 16-seed panel gives -0.051: the 8-seed result was noise. Across both
panels almost every play-loop village is lost by day 90 in both arms (lost 22/24
with abilities, 23/24 without, talk arm), so resident-days barely separate; stripping abilities
does leave fewer alive at the end (aliveLoss 0.25-0.56). One plausible part, not yet
proven: the bearer pays each held ability's `metabolic.daily` kcal (game.js
`metabolicDaily`, e.g. photosynthesis 150) in a village that is starving, so in the
play loop's food economy abilities cost about what they return. Not tuned here (no
flat lever without simulation and Steve's call); see the final report.

## After merging garden-revamp-goals (439467feb)

Same command, seeds 9101-9108, playloop, 90 days (`merged-talk-9101-9108.md`,
`merged-notalk-9101-9108.md`, PL_NOTALK=1 for the second):

| arm | grewShare | villagers |
|---|---|---|
| talk at Haven | 0.741 | 85 |
| PL_NOTALK=1 | 0.573 | 82 |

Talk still lifts villagers' own growth by about 0.17, but after the merge (the
play-loop bot now fights through the fight's choices, and the base moved) the
goal's 0.75 is not met on these seeds with talk either. Nothing was tuned. The
mutant `playloop-bot-never-talks` now checks the talk itself
(`scripts/test-playloop-policy.js`: "it talks with people at Haven", seeds 7,
1 and 42), since the goals-eval check had no passing baseline after the merge.
