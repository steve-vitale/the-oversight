# A single blow lands no farther than its written range

The lead's decision (2026-12-27): a single blow ignoring its range is a world-truth fault, so
`combat.js patternCells` enforces it. A Lunge of range 2 landed from 4. Built on
agent/w8-single-range, which merges toad-four (941499e86c). encWantRange follows the real
reach: `tbBlowReach` gives a single blow its range.

A single blow written without a range still reaches the aim square at any distance, as before.

## Every single blow the change touches (monsters.json: range written)

| beast | blow | range |
|---|---|---|
| gallowdeer | Antler Sweep | 1 |
| belltoad | Lunge | 2 |
| memory_projector | Blooper Reel | 1 |
| glasswing | Skyfall Dive | 3 |
| glasswing | Grounded (no damage) | 1 |
| sunbasker | Sun-Charged Bite | 1 |
| sunbasker | Bask (no damage) | 1 |
| landlord | Collect Rent | 9 (past the 9-square ground: no change) |
| heckler | Compulsion | 2 |
| union_rep | WALKOUT (no damage) | 1 |
| nightcourt | Adjournment, Second Hearing | 4 |
| statickite | the Dip | 1 |
| giant_mosquito | Drink | 1 |
| alien_tick | Latch, Feed | 1 |

Untouched, written without a range: alien_tick's The Latch, terms_of_service, ad_break,
strike, suburb, eulogy, cancellation, spoiler, nielsen.

Some of these declare through their own code (the glasswing's dive marks the target's square
with commitCells). Where the resolve rebuilds cells through `tbPatternCells`, the range now
holds.

The disengage gate (`tbMonsterReach`) already read a single blow's range (`pat.range || 3`), so
for the beasts above it now agrees with where the blow lands. A single blow written without a
range is still read there as 3 while it lands at any distance; that gap is older than this
change and is left as it was.

## Checks (on the single-range head, before the 16)

- test-single-range 5/0: the roster rule, the Lunge wants 2, a prepared Lunge misses from 4 and
  lands from 2, and a failing control with the old patternCells (it lands from 4).
- beasts-close-to-reach 11/0, beast-faults 56/0, fight-tell-where 6/0, fight-tell-whom 8/0,
  pack-stays-in-reach 3/0, test-mutation-catalog 15/0.
- Old single-blow proofs: break-monsters2-patterncells 11/0, break-monsters-sunbasker 3/0.
- Mutants single-any-range and single-reach-unbounded are killed.

## The danger 16: terms, written and committed before the runs

- Before: 941499e86c (toad-four joined with tell-truth and close-reach). After: this commit's
  code, the single-range head. Each played from a frozen `git archive` of its commit, checked
  against the commit with verify.py before the runs.
- The same bot files in both arms: the change touches `src/js/engine/combat.js` (the single
  blow's cells) and `src/js/game.js` (tbBlowReach), a test, mutants and docs.
- `hook.js` is loaded with `node -r` in both arms and only watches: the bearer going down,
  people of Haven dead in a fight, how each fight ended, and each fight's beasts with their
  size, so wide burst beasts are read apart (the lead asked for them in this 16 too).
- Seeds 94001-94016 (used nowhere before), `capable` and `playloop`, 130 days, varied landing,
  `ARM=none`. 64 runs, 3 processes at most. Run after the wide 16 ends.
- Fails if, in either bot, the 95% interval of the paired difference (goals-eval's shared
  window) is wholly below zero for resident-days or wholly above it for lost Havens
  (Game.villageLost: communityLost or a village-lost ending). Sixteen pairs see only a large
  harm.
- Beside it, not deciding: bearer deaths in fights, helpers dead in fights, Table wins,
  people dead, fights with beasts, the wide-burst section of `read.js`, and how many pairs
  differ. Any Table win moving either way is looked into, not waved through.
- Read once with `read.js`, when all 64 are done.
