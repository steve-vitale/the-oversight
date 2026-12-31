# Tiles, built for real (build/tiles, 2026-12-31)

Steve 2026-12-31: "Lock tiles, build for real." The board is the default
screen; the play-loop overlay draws only with Settings > Journey screens on.

## What changed

- Merged agent/green-sketch (cc6c8938ec) and proto/tile-day (842dca6e54) onto
  lead/original-game 76a6576a07; lead game logic kept, field/UI taken.
- 0c827e2185: walking pays the load (game.js walkStepKcal multiplies by
  calories.js burdenTier moveMult: light 1, laden 1.25, heavy 1.6, straining
  2.0, the existing numbers); homeReach no longer adds the multiplier a second
  time. The tile day's rules in the engine (greenField.js): sightPass,
  sightingChoices, stayChoices, farWalkPlan, packSnapshot/haulBetween/haulWords,
  fireScene. scripts/test-tile-day-rules.js (38 checks, quick).
- ac22f8b226: the production tile-day UI on the board (app.js td*, main.css),
  play loop off by default (playloop.js enabled()), armadillo sprite, a held
  place's choices in the thumb row, person rows at 3 thumbs, the browser
  driver scripts/tile-day-browser.js.
- Docs: PHONE-FRAME.md (board is the game; the retained phone witness still
  plays the opt-in play loop), ledger C55 (with the play-loop-only list),
  census refreshed.

## Holdout (line 55 of D:/owtmp/goal/SIM-QUEUE)

76a6576a07 (lead) vs 0c827e2185 (walking pays the load), capable and playloop,
150 days, fresh seeds 91001-91064, one observer (measure.js sha256 7838dc4cf201...,
summarize.js 99c2e4d88c54...). Raw panels stay in D:/owtmp/goal/tiles-out/h.
Summary: holdout-summary.json.gz.

| policy / arm | won | over, not won | median first lesser seat | first full seat | village famine days | bearer low-kcal days | kcal mean | heavy+straining share |
|---|---|---|---|---|---|---|---|---|
| capable base | 43 | 20 | 92 | 32 | 54.9 | 0.03 | 2347 | 0.486 |
| capable cand | 42 | 21 | 92 | 31 | 56.6 | 0.03 | 2348 | 0.487 |
| playloop base | 56 | 7 | 95 | 0 | 29.9 | 0 | 2714 | 0.492 |
| playloop cand | 58 | 5 | 94 | 0 | 28.8 | 0 | 2667 | 0.503 |

Capable: 62 of 64 seeds end on the same day; one run moves each way (the
won/over shift is one seed). Playloop: the walking cost changes trajectories
(21 seeds longer, 35 shorter, 8 same), wins 56 to 58, the bearer's mean kcal
down 48, slightly more heavy-pack time. No harness errors in either arm.
Observer gap: the death cause field read empty for every ended run (measure.js
reads gameOverReason/overReason/deathCause; none was set), so causes are
unknown, not "none".

## Phone proof

- Tile day: scripts/tile-day-browser.js, one whole day by CDP trusted touch,
  seed 7, 25/25 at 390x844 and 25/25 at 390x736 (25th: Sort opens the pack with the fire closed) (one screen at every stage,
  at most 3 thumbs, no caught [tileday] warning).
- Retained phone-frame witness refreshed by scripts/phone-frame-proof-update.js
  from fresh 17-stage receipts (phone-frame/receipt-736-r1.json,
  receipt-844-r1.json). Honest limit: that recipe switches the play loop on,
  so it proves the opt-in overlay and the classic fight/talk/pack, not the
  tile day.

## Reshoot (one full day, 390x844, trusted touch, seed 7)

Annotated images (decision / now / depth / problem) in D:/owtmp/tiles-final/
(outside the repo; raw shots in D:/owtmp/tiles-final/run4). The reshoot found
and fixed two faults before this note: Sort the haul opened the pack under the
fire scene, and the far-walk button cut off its price. Problems still open are
listed per image: the stay picks' small line clips, the sighting card title cuts off,
the day-1 world board is mostly fog, a far walk is 3 taps from a place, and
the next dawn carries an unsorted 6 kg haul when the player skips Sort.

## Goals (queue line 56)

`node scripts/goals-eval.js --par 6` on adb02ed674 (varied landing, 200 runs,
exit 0). Later commits change only app.js, CSS, the browser driver and proof
files, none loaded by the node sims. Two goals missed on the 16-seed screen
and met in the baseline: food-limits (playloop) and skills-make-or-break
(capable). Both were run again on the 64 confirmation seeds and met there
(59.7% and 57.6% of resamples; the confirmation baseline met): not confirmed,
so no slip. Goals not met on the screen and also not met in the baseline
(abilities-make-or-break capable, synergies-make-or-break capable,
abilities-used, waves-on-calendar capable unknown, food-decisions-matter,
dark-side-tempts unknown) are standing gaps, not this change's slips. No goal
threshold or goal seed was touched.
