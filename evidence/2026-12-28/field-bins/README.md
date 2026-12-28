# Bigger bins in the play loop: the control is already there (field lane, 2026-12-28)

The lead asked me to wire food.js expandStorage into the play-loop pantry. The
counter tells the player to "Expand storage to take more" (food.js
putAwayFinished, which the play loop calls from journeys.js), and the play loop
has no expandStorage button.

**I did not wire it.** The play loop already has a way to make the bins bigger,
built later as its own design.

- **The play loop's way: "Build bigger bins".**
  - Where it shows: a row in the evening Stores panel, under "The pantry".
  - Where the row comes from: havenLife.js havenGatherings 'storage', homed to
    the stores. It runs foodStore.js storageBuildOffer and startStorageBuild,
    ledger rule `storage_is_work`.
  - What it raises: the same pantryCapKcal (x1.5) and storageTier as
    expandStorage.
  - What it costs: parts of Haven's people's work, halved by a builder or by the
    stash's stone, branches and fiber.
  - It is in use: the playloop bot builds it when the pantry nears its cap
    (scripts/policies/playloop.js 'storage'), and runs in this lane's out5 data
    reached caps of 225,000 and 759,375 kcal.
- **The classic's way: expandStorage.** It is instant and takes branches, stone
  and vine from the bearer's pack.

Wiring expandStorage as well would put two ways to build the same bins, at two
different costs, on one phone screen. That is a parallel path. The defect is the
counter's words: they name the classic button.

## Proof that the play loop's control works by touch

`touch-recipe.js` uses the shared scripts/lib/phone-touch.js. The run: seed
71001, a new run, the evening at Haven.

**Prepared, and labelled:** the pantry is stocked to 90% of its cap with
stockPantry, so the case the counter speaks of is on screen.

The checks, all by trusted touch, all passing (16 of 16):
1. Open the Stores line by touch.
2. Swipe the opened list by touch until the "Build bigger bins (to 180,000 kcal)"
   row shows. It is touchable, and the day's own buttons stay on screen.
3. Touch the row. The engine's startStorageBuild begins 24 parts of work for
   Haven's hands, and the panel says so.

Run at 390x736 and 390x844. The shots in `shots/` are the row on screen and the
started build, at both heights. I looked at each of them.

The log emoji at the head of the build line shows as a box in the headless
Chromium. That is the test browser's fonts, not the page.

## What I propose instead (not applied; for the lead)

Make the counter's refusal name the way that exists in the view it is read in.
The smallest version: food.js:3286 says "Bigger bins would take more." in place
of "Expand storage to take more." That wording fits both views.
