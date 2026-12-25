# Haven's gate ends the chase, not the monster (w8, 2026-12-25)

The lead's order, on a branch from 73d77a9159. The fault: tbBarrierExit, on
entering Haven, marked every chaser fled and tbEnd('fled') deleted the
ordinary monster lifted at the fight's start. Only titans and lingering
raiders were put back (worldOrigin). The screen said "The wild goes quiet.
(Haven is safe — nothing follows you here.)".

## Before: the ship set garden-revamp-goals 1a83c54f23

replay-before-1a83c54f23.txt is w14's edge.js (D:/owtmp/w14/gap/scratch/edge.js,
buffering, seed 7) run on a git archive of 1a83c54f23. Three cases lose the
monster, and the lingerer is put back:

| case | 1a83c54f23 | after |
|---|---|---|
| a fight at Haven, out one square and back in | gone | beside Haven (5,5), same monster |
| met beside Haven (3,4), straight in | gone | back on 3,4 |
| met two away (2,4), in to Haven | gone | back on 2,4 |
| a lingering raider, out and back in | at the treeline (4,4) | unchanged |

The same three cases are the failing control in
scripts/godpath/test-haven-gate-restore.js. On 73d77a9159 that test fails
12 checks and then throws; with the fix it passes 24/24.

## The rule

- Every ordinary lifted monster remembers where the fight began
  (tbfight.fightOrigin; a monster met two squares out has no havenOrigin).
- A flee in through Haven's gate puts that same world object back, once,
  with the wounds the fight left (never healed). It goes to the square
  where the fight began, or, if that is taken or is Haven's own tile, the
  nearest free square that is not Haven. It has lost you (lostYou).
- It keeps its wounds into the next fight whatever its wave (keptWounds,
  through tbWorldHpFor), so running home and out again does not heal it.
- The words: "Nothing follows you inside, but <it> is still out there,
  just outside the gate / back where the fight began". "The wild goes
  quiet" is said only when nothing that chased is still standing.
- Unchanged:
  - lingering raiders and titan pieces (their own worldOrigin restore);
  - leaving a Haven fight outward (havenLeftBehind; if it already put
    the monster at the door, the gate does not place it again);
  - stayers (follows:false) and the relentless at the gate;
  - hostile people, who are not lifted from the map, so nothing is
    restored for them.
- The place screen's escape (fightChoices.js) never moves the bearer into
  Haven. From a Haven fight it marks the leave and havenLeftBehind meets
  the monster at the door, as before; it does not reach this path.

## Proof

- scripts/godpath/test-haven-gate-restore.js: 24 passed. It covers the four
  placement cases, a lingerer, a titan piece, a hostile person, a
  re-fight after a save and Continue, a mid-fight save, and the words.
- Seven mutants killed: haven-gate-deletes-monster, -heals-monster,
  -puts-monster-in-haven, -ignores-origin, -counts-twice,
  -refight-heals, -quiet-lie. A save mutant on the whitelist was dropped:
  the save snapshots every field of the fight, so the whitelist is only a
  fallback, and the save cases in the test carry it.
- Green tests that touch the barrier exit: 13 pass. test-combat2-breakit
  and test-flee-exit-telemetry fail the same way on 73d77a9159 without the
  change (three disengage checks; a missing module in the sparse checkout).

## Next (not run yet)

It leaves more monsters near Haven. Count monsters around Haven and fights
on leaving it, then a 16, with terms to the lead first.
