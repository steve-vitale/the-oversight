# Ship 2027-01-02: early stakes, finite followers, blind-study fixes

Candidate: lead/original-game at e13f44cdf8 (early stakes 470a26b1b7, then fix/stakes-tests ed2e529556 and fix/blind-bugs e13f44cdf8), version-bumped, plus these proofs.

Contents since the last live ship f571b7188f:
- Finite followers (f10e02b557): summoned followers come from a finite following; dead fighters leave the turn order.
- Early stakes (Steve 2027-01-01, "All three"): the bearer's body drains through the day by day part; the bearer eats from the one pot by the same share rule as residents; the stores line names the coming winter against the nights put by, only when known.
- build/tile-fun carried in: foragers walk home at nightfall (with b1ebc9b375: an asked day is not split into two trips), a wound ends a stay, and the fun-pass screen fixes.
- Home line: carried food reads "In your pack".
- fix/stakes-tests (ed2e529556): the village meal says "You are full" with no want and "No food in the pantry. The village is hungry." with an empty pot (two mutants); test and probe repairs for the one pot and body drain (12 failures of the first full check); depth-choice policy reads the full status under SIMOPT (mutant depth-watch-slim-status).
- fix/blind-bugs (e13f44cdf8), from blind study 1: the stores line measures what the pantry actually lost between nights (pantryMeasuredDraw, bearer transfers netted out); the day haul is recorded before the unload; "While you were out: ..." says who left Haven while the bearer was away; stable bottom slots (home / here / More); Head home under a watching monster walks to the edge first; a square-panel layout fix. tile-day-browser 72/72 at 390x844 and 390x736.

Proof:
- Holdout 97001-97064 (line 62) and the merge candidate on 128 fresh seeds 98001-98128 (line 65), base c037b42f2a vs root-fix: playloop wins 120 -> 116, rival famine on shared days +1.4 +- 3.8; capable wins 72 -> 68, rival famine on shared days +10.5 +- 4.9.
- goals-eval on root-fix: no confirmed slip (food-limits playloop missed on the screen, met in 29.6% of resamples: not confirmed; skills-make-or-break met on confirmation).
- Ship check (line 71), 470a26b1b7 vs e13f44cdf8, fresh seeds 96401-96464, 150 days: playloop wins 55 -> 56, rival famine on shared days +8.3 +- 4.8; capable wins 34 -> 36, rival famine on shared days +11.5 +- 5.3, capable last day 98.0 -> 86.9. goals-eval on e13f44cdf8: no confirmed slip (food-limits playloop missed on the screen, met on the confirmation seeds, 61.6% of resamples). The two roots also differ in the depth-choice policy fix, so the policy, not only the Game, changed between them.
- Balance proof: panel.json.gz (7 seeds, capable/risk-aware/socialite/winseek, 150 days). Phone frame: phone-frame/ receipts, 17 stages at 390x736 and 390x844.

Checks on the version-bumped candidate (e13f44cdf8-20270102-065642):
- Full check.js: 1888 passed, 1 failed (test-gorgedrive-20261014.js, failing since fix/blind-bugs; bisected: passes at 470a26b1b7 and ed2e529556). Two fixture drifts, no game change: (1) the red case assumed the bearer ended 25 policy days on Haven's tile, where the gorge line is said (GORGE GATE); it now stands the bearer at Haven and checks it; (2) part 3b called the policy daily raw, so a Choir Toad fight opened on the first wrapped day stayed open and blocked the layer; it now plays out an open fight with the harness driveFights as runDays does. No assertion loosened; green on both the lead and ed2e529556 (7 cases, 39 checks). Then check.js --quick: 1019 passed, 0 failed.
- Proofs re-recorded after the bump: balance proof from panel.json.gz; phone frame 17 stages at 390x736 and 390x844, test-phone-frame-proof 26/26.

KNOWN OPEN (logged, not blocking; non-critical by AGENTS.md):
- Rival famine rises about +8 to +11 days a run on shared days in both line 65 and line 71 (two separate changes, both adding random draws or policy moves on the shared stream). Not yet attributed per change; the taught-plant fix (fix/taught-plant, attribution line 70) removes the known coupling. The earlier "rival gardens -18%" was a summary-script fault (base summed over whole runs); on matched days no garden change exceeds its standard error (-2% to -8%, 64 seeds). Rival gardens couple to Haven through legitimate channels: plants taught on visits and shared ground. The taught plant is a uniform random pick (since 6059026d4d), which can switch a rival garden on or off; against "very few things dice-driven", to be made a chosen lesson next. See evidence/2027-01-01/early-stakes/famine/.
- Prepared winter scene: at dawn of day 320 a villager conversation opens instead of a route row (tile-day-browser 40/1).
- The drain lands in steps at part turns; a full forage day ends at 150-250 kcal and the night meal refills it (tension vs nagging is for Steve's eye; the fun tools lane measures it).
