# Every beast closes to what its own blow reaches: the danger 16

`encWantRange` stopped any beast whose blow is a line, beam, charge, burst or ambush 4
squares off, whatever its reach (w14's find). The Herald reaches 3 at most, so a bow shot
it for free, and about 20 kinds had the same gap by data. Fixed on agent/w8-close-reach,
2d5db420bc, from lead/next 0a90c60774: every beast closes to its blow's own reach, at
most 4. The belltoad (which stopped at radius + 1) folds into the rule. [needs-eyes]

## Terms, written and committed before the runs

- Before: 0a90c60774. After: 2d5db420bc. Each played from a frozen `git archive` of
  its commit, checked against the commit before the runs (checked: see Result).
- The same bot files in both arms: the bots and the probe are whatever each commit
  holds, and the fix touches neither (only `src/js/game.js`, tests, a scene and docs).
- `hook.js` is loaded with `node -r` in both arms and only watches: the bearer going
  down (and in what fight), people of Haven who stood in a fight and died in it, how
  each fight ended.
- Seeds 91801-91816 (used nowhere before), `capable` and `playloop`, 130 days, varied
  landing, `ARM=none`: 64 runs, 3 processes at most.
- It fails if, in either bot, the 95% interval of the paired difference (goals-eval's
  own shared window) is wholly below zero for resident-days or wholly above it for lost
  Havens. Sixteen pairs see only a large harm. A pass means no large harm was seen.
- Beside it, not deciding: bearer deaths in fights (and in fights with a beast),
  helpers dead in fights, Table wins, people dead, fights with beasts.
- Read once with `read.js`, when all 64 are done.
- A pre-existing card defect seen in the scene: the fight card shows "Back off" twice,
  same text, same squares (logged here, not fixed in this change).

## Result: passes its terms

Read once with `read.js`, all 64 done, none failed. Both frozen roots matched their
commits file for file (verify.py: 14,469 files each, zero difference). After minus
before, a run.

| | capable | playloop |
|---|---|---|
| resident-days, shared window | +7.6 [-15.8, 38.5] | -1.3 [-4.5, 0.6] |
| lost Havens (read.js: over and not won) | 2 to 4, +0.13 [0.00, 0.31] | 1 to 1, 0.00 [0.00, 0.00] |
| Table wins | 14 to 12 | 15 to 15 |
| bearer deaths in fights | 0 to 0 | 0 to 0 |
| helpers dead in fights (with a beast) | 1 to 1 (1 to 1) | 9 to 11 (0 to 1) |
| people dead | 18 to 23 | 44 to 47 |
| fights with beasts | 500 to 506 | 304 to 303 |

- Only 5 of 32 pairs play out differently at all; the other 27 are byte for byte the
  same run. In these runs a beast whose blow reaches under 4 squares rarely meets the
  bearer from outside it (a line of length 5 or more already stopped at 4).
- The two extra losses in capable (91802 and 91812) are not lost Havens: each was a
  Table win on day 98 in the old arm and became a downgraded Table walk (a door lost)
  on day 122 and 125, with 18 and 14 people alive. read.js counts any ending that is
  not a win, as the earlier danger reads did. Two runs can't show a harm; they are what
  to watch. The interval for capable's losses touches zero.
- Sixteen pairs see only a large harm; none was seen.
- The card defect noted in the terms stands: "Back off" is listed twice on the fight
  card at 736 and 844 (k-close-reach's second screenshot), same text and squares.

Files: `runs.json.gz` (each run's end, residents by day, the hook's bearer and helper
deaths, fight count), `hook.js`, `read.js`. Raw runs on D:/owtmp/w8/cr/d16.
