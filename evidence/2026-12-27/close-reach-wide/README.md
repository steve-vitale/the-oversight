# Close-reach joined with w15's fight faults: wide burst beasts closing (a danger 16)

The first close-reach 16 (evidence/2026-12-27/close-reach) ran before w15's fight faults
(251). In the join (126efc42ef) w15's rule that wide beasts (size 2 or more) keep 4 squares
was dropped: the eel's honesty lives in tbShockCells, and every beast closes to its own
blow. So wide burst beasts now close in, and that is unmeasured. The lead asked for this 16.

## Terms, written and committed before the runs

- Before: 894eb2ff51 (lead/next, w15's rule in). After: 126efc42ef (close-reach joined with
  it). Each played from a frozen `git archive`, checked with verify.py before the runs.
- The same bot files in both arms. close-reach changes no bot or probe; a merge brings both
  sides' files, and verify.py checks each root against its own commit.
- `hook.js` is loaded with `node -r` in both arms. It only watches: bearer downs, people of
  Haven dead in fights, fight endings, and each fight's beasts with their size.
- Seeds 94601-94616 (used nowhere before), `capable` and `playloop`, 130 days, varied
  landing, `ARM=none`. 64 runs, 3 processes at most.
- Fails if, in either bot, the 95% interval of the paired difference (goals-eval's shared
  window) is wholly below zero for resident-days or wholly above it for lost Havens, counted
  by Game.villageLost. Sixteen pairs see only a large harm.
- Beside it, not deciding: fights with a wide burst beast (a kind with a damaging burst, at
  size 2 or more), how they ended, and bearer and helper deaths in them; bearer and helper
  deaths in all fights, Table wins, people dead, pairs that differ at all.
- Read once with `read.js`, when all 64 are done.
