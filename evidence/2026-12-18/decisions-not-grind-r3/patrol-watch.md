# A standing patrol is the watch, not a trip (w13, 2026-12-18)

Branch `agent/w13-r3-patrol`, from `agent/w13-r3` at acc6b63d1. Commit 5350ff004.

## The finding

w5 found this: a villager with a standing patrol ask was often sent on a trip of their own (npcNodeTravel) on the same day, so they missed the night patrol. In w5's probe they walked 3 of the first 8 parts.

The cause is in `villager-brain.js` vbrainAlignObjective. A standing ask makes an ASSIGN candidate (assignFeedCandFor, weight 99). The duty mapping turned both `scout` and `patrol` into an outdoor EXPLORE errand. That errand is a trip with its own travel, so the patroller left Haven.

## The fix

An ASSIGN candidate for `patrol` now faces Haven's watch (`faceHaven('watch')`). A scout duty still explores, and so does a patrol duty that a villager takes on their own (not asked).

New header rule: `standing_patrol_is_the_watch`.

## The test

`scripts/godpath/test-standing-patrol-watch.js` has 7 checks. Over 3 days with 3 patrollers asked:
- no patroller is away;
- every patroller is home at Haven at each night part;
- each night's watch (v.nightWatch, read once the night part has ended) includes them;
- all are at Haven at the end;
- the patrol reports at least 3 times.

The failing control runs in a child process with `G.vbrainDisableAssignCands=true` and finds patrollers away.

The mutant `standing-patrol-is-the-watch` replaces the new condition with `false`. It is killed. Applied by hand, the mutant gives:
- 27 away parts and 27 explore trips;
- 0 of 3 nights home;
- 7 patrols, against 21 with the fix.

## Before and after on bots (non-goal seeds)

Settings: fun-eval panel, fixed landing, 150 days, seeds 34001-34016. "before" is acc6b63d1; "after" is 5350ff004. The summary is in `patrol-summary.json.gz`.

| policy | runs with an identical end state | won | Haven kept | mean days | deaths | bearer deaths | rows with water < 15 |
|---|---|---|---|---|---|---|---|
| playloop before | | 1 | 6 | 116.3 | 145 | 5 | 95/1313 |
| playloop after | 15/16 | 1 | 7 | 113.6 | 149 | 6 | 88/1277 |
| capable before | | 0 | 4 | 99.6 | 79 | 22 | 167/1568 |
| capable after | 16/16 | 0 | 4 | 99.6 | 79 | 22 | 167/1568 |

The play-loop bot posts a standing patrol rarely: 1 post before and 2 after, over 16 runs. It held its watch because a patrol was already standing 7 times before and 4 after.

Only seed 34011 changed. It is the seed where a patrol was posted early, on day 51. The two runs part on day 52, with a slightly larger pantry once the patroller stays home. After that the run diverges:
- before, Haven was lost (scattered) on day 146;
- after, Haven was kept and the Table was downgraded on day 102.

This is one seed of a chaotic run, so it is reported, not read as an effect. The direct proof of the fix is the test above, not this panel.
