# Three functions with no live caller: when each lost it, and whether to rewire (knowing lane, task 5)

Branch agent/goal-knowing on lead/original-game ec0dc9c245. History from
`git log -S<call> -- src/js`. Verdict for all three: **dead code that a newer
path fully replaced. Not a port loss. Nothing rewired, nothing deleted.** No
ledger row or census line claimed zero unwired for journeys.js or these
game.js functions (the census counts reach per system and per game.js
section, not per function), so neither needed a correction.
`node scripts/check-wired.js src/js/journeys.js` still reports
`UNWIRED journeyPlan`. The flag stays visible on purpose.

## journeyPlan (journeys.js:743)

- Born in 2381e3e49f (2026-12-14, "Play loop v1: journeys engine..."). That
  commit is the only one that ever added or removed a `journeyPlan(` call in
  src/. It had no caller in game code even on the day it was written.
- What it does: it returns the i-th offered plan of `journeyKinds()`. Game code
  reads `journeyKinds()` plans directly (the dawn screen, playloop.js:582, indexes
  `kind.plans`). Held places need a plan to one known place, and
  `journeyPlanTo` was added for that in f5c84973b8 (2026-12-16). Map picks use
  `journeyPlanPick` (7a227c4e39, 2026-12-25). Both run the same
  `route`/`plan` costing.
- Only scripts/godpath/test-journey-backby.js calls it. The lead decided to keep
  it as the tests' lookup (d4c4c5a36d, 2026-12-27, comment only).

## luckAvoid (game.js:54612)

- Added in 61c31f3a0f (2026-11-19, "luck on the long shots", from Steve: "some
  abilities maybe should affect any RNG type outcomes, or some luck stat
  somewhere"). It had two callers, both in the roads raids:
  - the titan lurer's death coin `R() < luckAvoid(B.lurerDeathChance)`.
    70ed63687c (2026-12-17) removed it. Now the lurer lives if faster than
    the titan (`villagerSpeed(lurer)` against the monster's `speed`), with no
    coin. lurerDeathChance is no longer read.
  - our plunder fighters' death coin `luckAvoid(P.ourDeathChance)`.
    1851290d04 (2026-12-18) removed it. Now raidSources.js `strikeMeet`
    decides who meets whom, who dies and who is wounded.
- Both removals carry out Steve 2026-12-17: very few things should be dice
  driven (the dice census). No bad-outcome chance is left for luck to shrink.
  Putting luck back into those causes would bring a roll back. The luck stat
  is still live everywhere a chance remains: `luckChance` (pods.js:373), the hunt
  (encounters.js:2663, 2898), the forage yield (game.js:31109, 31440), and
  villager builds and magic (villager-build.js:169, villager-magic.js:109, 177-178).

## speciesRecognition (game.js:55029)

- Added in cbcc195b72 (2026-10-04, "forageable identity and recognition").
  Its one caller was the classic forage message: on a return trip to a tile
  whose `speciesSeen` held the species, it appended "You recognize it ...
  one of the edible ones. Uses so far: ...".
- 8414611dee (2026-10-05, "forage redesign", about three hours later)
  removed the call, ten weeks before the conversion began (2026-12-15). The
  original game the play loop converts never called it.
- What replaced it:
  - classic: `speciesHereLine` (its "compact variant") on the tile's here strip,
    nodeDetail game.js:27711 and app.js surroundHTML;
  - play loop: per-cell knowledge on every forage row, fieldChoices.js
    `cellKnowing`/`patches`. Each patch says the believed name
    (plantCalledName), which green you know to leave (avoid, greenWarns), and
    which unknowns you have studied. The place's lessons come from journeys.js
    `placeTaught`, and the night rows from playloop.js.
- `speciesSeen` is still recorded on every forage (game.js:31278).
  speciesRecognition's only extra was the "Uses so far" list. The codex
  already says that on the level-up line (game.js:31264, "Use unlocked: ...").
  It stays as a text helper that three tests read
  (test-knowledge-progression, test-break-knowledge-r2, test-forage-identity).
