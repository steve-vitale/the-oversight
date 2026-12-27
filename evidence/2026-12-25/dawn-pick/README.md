# Dawn pick: a known place chosen on the map (w9, 2026-12-25) [needs-eyes]

Branch `agent/w9-dawn-pick`, cut from ecc90a6d7e (batch 30). Approved by the
lead with conditions, dawn only. This is a game change to the play-loop dawn
screen. No sims were run for it, because no bot uses it (below).

## What it does

At dawn, a touch on the map picks a square and outlines it. The card then
shows the day out there, for the kind already chosen (forage, hunt, explore
or visit).

- The pick is made by `Game.journeyPlanPick(kind, x, y)` (journeys.js).
- It plans with `journeyPlanTo`, the planner the offered ways (and held
  ground) already use. The route, the day's reach (6 legs), the crossings and
  their costs, and the "home by" words are the same as for an offered way.
- When it cannot be walked today, the card says why, and Set out is
  disabled. The reasons are:
  - "You are standing there."
  - "Too far for a day out: N legs, and a day reaches 6."
  - "No way you know of goes there."
  - "Nothing grows there to gather." / "No game lives on that ground."
  - "Haven's own ground: nothing to gather/hunt there."
  - "No fire there to visit."
- Only lit squares can be picked. A lit square is ground the bearer knows
  (revealed or seen). A square in fog gives nothing, and nothing is said of
  it. The card's risk and yield lines are the dawn row's own (placeRisk,
  placeYield), so they show only what the bearer has learned.
- The touch picks the nearest lit square within a fingertip: inside it, or
  up to 12 CSS px outside its edge (`PICK_REACH`). A touch farther from every
  lit square does nothing.
- "Back to the ways offered" drops the pick. Changing the kind or staying in
  drops it too.
- Dawn only: at dusk the map takes no touch.
- Nothing scrolls. The pick replaces the card's text in place. The phone
  scene checks the page height at 390x844 and 390x736.

The limits follow the offered ways. Forage and hunt keep the ground rules an
offered way has: no safe tiles, and only ground with plants or game. The
score that ranks offered ways is not a limit and does not apply. So a known
square farther out than any offered way can be picked, but only within the
same 6-leg reach.

## The bots do not use it

No bot touches the map. The play-loop bot reads `journeyKinds` and its own
memory, and the classic bots never see the dawn screen. This change cannot
move a sim, and none was run. Whether a player uses it, and whether it
reads right, is a question for Steve, hence [needs-eyes].

## Proof

- `scripts/test-dawn-pick.js` (quick, green-listed). Through the real
  runtime:
  - fog gives nothing;
  - every offered way, picked by its square, is the same plan;
  - over every square of a fully known map, each pick that has a plan
    matches `journeyPlanTo`, and a pick is refused only where it makes no
    plan;
  - each reason is checked.
  - Control: a way over known ground does reach the far corner, so only the
    day's reach stops it.
- `scripts/screen-truth/w-dawn-pick.js`, by trusted touch at both heights:
  - outline;
  - the card's way;
  - the edge touch;
  - fog does nothing;
  - the far square's reason with no Set out;
  - Set out walks to the picked square;
  - no scrolling.
- Mutants:
  - Node: dawn-pick-no-reach, dawn-pick-unknown-shown,
    dawn-pick-no-ground-check.
  - Screen: dawn-pick-no-outline, dawn-pick-far-gets-setout,
    dawn-pick-reach-anywhere, dawn-pick-setout-ignores.
  - Results are in the commit message.
- Not covered by a check: dawn-only at dusk (no dusk scene).

## Also on this branch

The haven-putdown README's status line now says it was accepted and merged
(b03ee266ee). That is its own commit.
