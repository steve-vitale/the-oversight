# The Choir Toad that stood four squares off, croaking; and dps-race-r1 fight A

On agent/w8-toad-four from 5743399551 (the lead's order).

## The toad at 4 was a stand-off, not an honest reach

The Resonant Croak is a burst of radius 2. In the chorus each joining toad hits only within
its own radius 2 (`tbChorusJoin`). A croak declared from 4 squares can't touch the bearer, so
standing there is not an honest reach. An observer on dps-race-r1 child D (seed 46, the
bearer at the corner 8,8) traced m_spawn_2's turns:

- On each turn it may act, the approach loop does step it toward the bearer, inside its
  croak (for example, 5,6 to 6,7, gap 2).
- Then, after it declares, PACK COHESION (game.js, tbMonsterTurn's end) moves it back:
  - "too far from the pack, step toward the centroid" pulls it toward the toads hanging back;
  - "spread to surround" prefers squares away from packmates over squares next to the bearer.
- Round after round it ended at 5,6 or 4,5: gap 3 or 4, croaking at nothing.
- Between declares, the spent throat (encCooldown 2) does not move. That is the toad's own
  rest, and it is honest.

Fix: a pack step never takes a beast out of what its own blow reaches. Within reach it stays
within. Short of it, no pack step takes it further off. Both the centroid pull and the
spread obey this (`keepsClose`).

| child D, seed 46 | before (5743399551) | after |
|---|---|---|
| ending | fled at round 42, bearer 31 | fled at round 30, bearer 26 |
| last gaps of the two toads left | 4 and 1 | 2 and 1 |
| barrier push | 1 | 1 |

- `scripts/godpath/test-pack-stays-in-reach.js` passes 3/0. The prepared toad stands 2 from
  the bearer, with two packmates far off, and it alone acts, 12 draws.
- Failing control, on 5743399551's game.js: 8 of 8 croaks are declared from 3, and every
  turn ends farther off than its reach.
- Mutant `pack-regroup-leaves-reach` (the centroid pull without the reach check) is killed.
- Also run: beasts-close-to-reach 10/0, flank 18/0, reunion-pack 21/0, chorus-20261031 17/0,
  phantom-pack 7/0, sig-chorus-line 27/0. The other toad, wolf and hummice scripts found by
  name fail for reasons unrelated to this change (old harness, missing evidence files). None
  is on the green list; gauntlet-pack fails the same on the base.

Found beside it, not changed: the toad's Lunge is a `single` blow with `range: 2`, but
`combat.js patternCells` gives a single its aim square at any distance and ignores range.
So encWantRange stops it at 4, and that is honest by the engine (it lands from 4). The data's
range 2 is not enforced for any `single` blow (strike, eulogy, cancellation, the Lunge,
and others). Whether a single should respect its range is a separate call.

## dps-race-r1 fight A (seed 13): a prepared fight that no longer happens

Child A replayed on this branch:
- `G.startCombat('hushwolf')` now opens as the breach at Haven: four hushwolves, and four
  people of Haven who join and all run in round 1.
- The test makes only the first wolf 400 HP. The other three keep their own HP, and each
  locks Harass onto the bearer ("moving won't dodge it").
- The bearer goes 100, 69, 37, 4, -6 in four rounds and dies. The bot measures the race
  once (dpsWindows 1); the assessment needs two.
- What fails is "A: lost-race assessment fires" (dpsFled 0, windows 1).

No fault was found in the fight itself. Four wolves together on one bearer whose people ran
is a fight lost that fast. The test's premise was one hushwolf, prepared to 400 HP, racing a
bearer, and that encounter is now a pack. A would need a re-prepared fight (one wolf alone).
That rewrites the proof, so it was not done here. **The test stays quarantined.** Fight D
now passes its checks (see tell-truth).

## The danger 16: terms, written and committed before the runs

- Before: 5743399551. After: 875f9ae214. Each played from a frozen `git archive` of its
  commit, checked against the commit with verify.py before the runs.
- The same bot files in both arms: the change touches only `src/js/game.js` (the pack step),
  a test, mutants and docs.
- `hook.js` is loaded with `node -r` in both arms and only watches: the bearer going down
  (and in what fight), people of Haven dead in a fight, how each fight ended.
- Seeds 93901-93916 (used nowhere before), `capable` and `playloop`, 130 days, varied
  landing, `ARM=none`. 64 runs, 3 processes at most.
- Fails if, in either bot, the 95% interval of the paired difference (goals-eval's shared
  window) is wholly below zero for resident-days or wholly above it for lost Havens.
  Lost Havens are counted by Game.villageLost (goals-probe's communityLost or a
  village-lost ending). Sixteen pairs see only a large harm.
- Beside it, not deciding: bearer deaths in fights (and with beasts), helpers dead in
  fights, Table wins, people dead, fights with beasts, how many pairs differ at all.
- Read once with `read.js`, when all 64 are done.

## The danger 16: results (read once, 2026-12-27)

Both roots verified against their commits (zeroDifference, nothing undeclared). All 64 runs
ended cleanly. `runs.json.gz` holds every run's ending, residents by day and hook record.

| | capable | playloop |
|---|---|---|
| resident-days a run, after minus before (deciding) | +1.88 [-2.44, 8.06] | +0.19 [0.00, 0.56] |
| lost Havens, Game.villageLost (deciding) | 1 to 1, 0.00 [0, 0] | 0 to 0 |
| verdict | passes its terms | passes its terms |
| old count, any ending not won | 5 to 7 | 0 to 0 |
| bearer deaths in fights | 0 to 0 | 0 to 0 |
| bearer down at all | 4 to 2 | 1 to 2 |
| helpers dead in fights | 2 to 2 | 9 to 8 |
| Table wins | 9 to 7 | 15 to 15 |
| people dead | 18 to 16 | 39 to 39 |
| fights with beasts | 525 to 524 | 311 to 318 |

**The two capable Table wins lost were looked into.** Seeds 93905 and 93906 won before and end
`table-downgraded` after: the bearer reached the Table and a door failed its bar there. The
Table has no fights. Both runs have more people alive after (12 to 15, 14 to 17), no
Haven lost and no one dead in fights. The runs part ways early, as any change to a fight
does, and reach the Table with different bars met. No other pair changed its ending. Two of
sixteen, both one way, is not a measured harm at this size, and it is recorded here rather
than set aside.
