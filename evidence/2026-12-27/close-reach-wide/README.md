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

## Results (read once, 2026-12-27)

Both roots verified against their commits. All 64 runs ended cleanly. `runs.json.gz` holds
every run's ending, residents by day, hook record and its fights with wide beasts.

| | capable | playloop |
|---|---|---|
| resident-days a run, after minus before (deciding) | 0.00 [0.00, 0.00] | 0.00 [0.00, 0.00] |
| lost Havens, Game.villageLost (deciding) | 0 to 0 | 0 to 0 |
| verdict | passes its terms | passes its terms |
| wide burst beasts: fights | 79 to 79 | 59 to 59 |
| wide burst beasts: won | 43 to 43 | 33 to 34 |
| wide burst beasts: bearer deaths, helpers dead | 0, 0 to 0, 0 | 0, 0 to 0, 0 |
| Table wins | 11 to 11 | 14 to 14 |
| people dead | 17 to 17 | 48 to 48 |

**Only one fight of 128 runs' worth differs.** Every other run is byte-identical in both its
summary and its fight log. In playloop 94602 one fight with a timeslot (size 2) went from
routed in round 11 to won in round 10: the beast closed to its burst and the fight was decided
at close quarters. Wide burst beasts closing to their blow is measured here as
near-unobserved in the play the bots meet: it changed one fight and no ending.
