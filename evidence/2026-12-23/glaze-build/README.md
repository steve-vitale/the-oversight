# The light is built from the garden's build step (w11, 2026-12-23)

The coordinator relayed that Steve approved moving "glaze" into the garden's
build step, so the light is no longer its own button in the garden list.
Branch `agent/w11-glaze`, from `lead/live-merge` f1871449bf.

## What changed

- `src/js/game.js` `gardenBuildStep(gs, choice)`: the garden's build step as
  one choice.
  - When the player knows of no garden magic at Haven, nothing changes: the
    row is the plain `make` row, "New bed · 120 kcal".
  - When the light is offered (`gardenGlazeOffer`, the same glaze_one_decision
    rule: shown only where the player knows garden magic is at work), the
    `make` and `glaze` rows become one `build` row. With room for a bed it
    reads "Build · a new bed or a light" and opens both. With every bed made,
    the row is the light itself ("Build a light over bed N · a day's work"),
    pressed in one.
- `gardenChoices` no longer pushes a `glaze` row. The light's honest note
  ("Under it ... garden magic grows in the cold") stays on the light's option.
- `gardenDo('build', 'make'|'glaze')` builds what was picked. With only one
  option, `gardenDo('build')` builds it. `gardenGate('build')` is the
  matching gate.
- `src/js/playloop.js`: the garden card opens the build step as a list when it
  holds two things (`ui.gardenBuild`, like the seed list). Back closes it.
- Villagers still glaze on their own: `gardenGlazeDue` and the keeper's garden
  day are untouched.
- The playloop bot builds its new bed through the build step (bot change only;
  it never glazed).

## Proof

- `scripts/test-garden-glaze-build.js` (quick, green list): 17/17.
  - The control shows that the old list's rule would have drawn the light as
    its own row in the same scene.
  - The one-decision press, the full-beds case, unseen magic (no light, plain
    New bed row, the light refused), and the keeper's own glazing.
- Updated on purpose, with their assertions unchanged:
  - `scripts/test-garden-wild-glass.js` (34/34) reads the light among the
    build step's options and presses it through `build`. It adds the check
    "not a row of its own".
  - `scripts/godpath/test-garden-honest-card.js` (23/23) reads a choice among
    the build step's options.
- Mutants: 3 new, all killed by test-garden-glaze-build:
  - garden-glaze-own-row-again
  - garden-build-step-drops-light
  - garden-build-step-ignores-pick

  `garden-glaze-not-offered` was re-anchored to the new call site. It and the
  8 other glaze mutants were rerun and all were killed.
- Phone: `scripts/garden-build-browser.js` ran 26/26 at 390x736 and 390x844
  with trusted CDP touch (it is on no check list).
  - The garden card shows one build row and no light row, and fits the phone.
  - A touch opens New bed and the light. A touch on the light is the player's
    day (greenhouse work 1); after that, there is nothing more to press for the
    light.
  - Control: with the magic never seen, the plain New bed row shows and no
    light appears anywhere.
  - Screens are in `shots/`, the trace in `trace.json`.
  - The scenes were prepared on the state, and the trace labels them: one bed,
    Haven's wood, two rawhides, a resident with Green Thumb seen casting, a
    keeper.
