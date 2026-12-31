# Ship regressions: four tests green at 3ebecd5939, red on lead (2026-12-31)

Branch `fix/ship-regressions`, cut from lead/original-game c0dbaf926b. Each
test passed at the last live ship 3ebecd5939 and failed on 76a6576a07 and on
the lead tip. Bisected first-parent, then into the merged lane.

| Test | First bad | Cause | Fix |
|---|---|---|---|
| test-drifter-joinstay "every visible harvest removes exactly its reported stock calories" | 41d20dbfa4 (world lane; merged 5caeea7c5b) | Since c341ae665b a foreign hunt goes out through `rivalStrip`. With gifts (41d20dbfa4) the joined village's people learn the hunt pays and do hunt. A hunt takes game, not ground stock, but `rivalStrip` counted it as a take of stock and marked a grid plant picked. | Game: the food trip tells `rivalStrip` whether it stripped ground; a hunt is no take of stock and paints no picked plant. Sight, regard and commons strain unchanged. The test's exact-calories claim stands. Its per-trip `takes > 0` and three-day checks now read the stock takes, because a hunt trip is the design (c341ae665b; Steve 2026-12-30, "the same opportunities"). Mutants rs-hunt-counted-as-strip and rs-hunt-trip-says-strip were killed. |
| test-spoilgate "instrument fired" | aefe5dc95e (field lane; merged 8ac8196c3a) | Faces drawn from real rosters moved the world's random draws. On seed 44 the 30-day leadcourt bearer was never hungry enough to draw on the pantry (0 takes, against 8 before). 7 seeds probed on each side: 3 of 7 take, either way. This is not a pantry fault. | Test: three seeded campaigns (44, 45, 46), each in its own process. Takes must happen somewhere, and every take must be fresh. |
| test-mutation-harness "a multi-line mutant applies whatever the file's line endings" | 41d20dbfa4 | A comment line was put inside `gardenCapacity()`, so the fixture's two-line find text no longer existed and the mutant was invalid. No line endings changed. | Test fixture: the find text is the function's two current lines. |
| test-food-r8 (over 7 minutes, 20 s at the ship) | merge 5caeea7c5b (neither parent shows it) | Seed 11's 60-day winseek run meets the Influencer on day 61. It is a 2x2 monster at (2,0) on grove tile (4,3), walled in by trees, and its HP attack reaches no one. It calls up a fan every other turn. winseek always strikes the newest fan, so the fight never ends: 15,000 rounds with the clock stopped. Dead fans stay in the turn order, so each round costs more than the last. This is not a game loop. A person can walk to it or leave. 12 other seeds finish on both roots. | Bot: after eight turns on followers whose leader still stands, winseek goes for the leader. test-food-r8 runs in 23 s, 10/10. New quick test test-winseek-followers.js; mutant winseek-followers-forever was killed. |

## Where food-r8's time went

`node --prof` on the 60-day run: the hot path is `tbAdvance`, `tbNextTurn`
and `tbBlockedFor`/`routeField`. The fight's turn order grew by one dead fan
every two rounds. We tried compacting dead fans out of the order (not
committed). The run then finished in 155 s instead of hanging, so the
endless fight is the cost, and the growing list makes it worse. The turn
order keeping every dead follower is still unfixed. A person would rarely
fight that long.

## Unknown / for the lead

- A walled-in Influencer that cannot be reached, plus fans that keep coming,
  makes an endless fan farm. Fan kills give style (+20) and Strength growth.
  Is that an exploit? It is a design question, not settled here.
- Turn order keeps every dead follower (see above).
- Quick check: 1009 passed, 3 failed. The failures are
  test-measurement-proof-update, test-measurement-workflow (expected until
  the lead refreshes the proof) and test-phone-frame-proof (src/js/game.js
  and rivals.js changed, so the phone receipts need a refresh through
  scripts/phone-frame-proof-update.js; not done here).

## goals-eval on ca78b6d320 (SIM-QUEUE line 57, 1751 s)

No confirmed slip. One goal missed on the screen and was met in the
baseline: skills-make-or-break (capable). It was then met on the 64
confirmation seeds (57.6% of resamples), so it is **not confirmed**. The
other NO verdicts were also NO in the baseline. Full output is in
D:/owtmp/goal/shipreg-out/ge.txt.
