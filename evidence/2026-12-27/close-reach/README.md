# Every beast closes to what its own blow reaches: the danger 16

`encWantRange` stopped any beast whose blow is a line, beam, charge, burst or ambush 4
squares off, whatever its reach (w14's find). The Herald reaches 3 at most, so a bow shot
it for free, and about 20 kinds had the same gap by data. Fixed on agent/w8-close-reach,
2d5db420bc, from lead/next 0a90c60774: every beast closes to its blow's own reach, at
most 4. The belltoad (which stopped at radius + 1) folds into the rule. [needs-eyes]

## Terms, written and committed before the runs

- Before: 0a90c60774. After: 2d5db420bc. Each played from a frozen `git archive` of
  its commit, checked against the commit before the runs (hashes below once checked).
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
