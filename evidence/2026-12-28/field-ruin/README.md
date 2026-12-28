# A ruin is somewhere to scavenge in the play loop (C10 buildings, field lane, 2026-12-28)

The lead's question: a ruin was reached in 2 of 16 place-spread runs and nothing
was searched. Why, and does the play loop offer a building's own experience
the way the original played it?

## Why nothing was searched

- Every home map has one building: a single `ruin` tile within 3 tiles of
  Haven. Its detail cells are rubble, wall, plant, dirt and grass. Rubble
  offers **Forage**, which scavenges the ruin's `t.loot` (regional cans, a
  medicine cabinet, a book on the first search). Walls offer Examine.
- The room **Search** (`searchRoom`, `lootClaims`) exists only on building
  room cells (gym, class, office, ...). Home maps have none, so the original
  never searched a room on a home map either. "Nothing searched" is the map,
  not a missing verb.
- The play loop's dawn never aimed a way at the ruin. Forage plans aim only at
  plant ground, Explore only at landmarks and fog, so it was reached only by
  passing it.
- The held places kind "cache" (the sealed cellar) covers the types ruin and
  building. In 12 of the 14 runs whose ruin showed up in place-spread, the
  ruin is held ground and is met as a held standoff. place-spread classed it
  as plain "held", which hid it. It now writes `held:<tile>` (held:ruin).

## What changed

- `src/js/journeys.js` (explore): a ruin you know of is an Explore spot, "The
  old place, not yet worked", ranked with the found spots. Worked but with loot
  left, it says what you saw there (tileInfo). Picked clean, or still in fog,
  it is not offered. If the ruin is known to be held, it is left to its own
  held way at the dawn rather than offered as an old place to scavenge.
- `scripts/policies/playloop.js` chooseKind (shared bot, hook edit): the bot
  treats a ruin spot like a landmark spot.
- Standing there, the classic Forage on rubble takes from the ruin's loot.

## Proof

- `scripts/test-ruin-playloop.js` (green list, quick): 11 checks on seed 71001.
- Mutants, all killed: ruin-spot-unoffered, ruin-spot-in-fog,
  ruin-spot-picked-clean, ruin-spot-says-nothing, ruin-spot-held-offered
  (journeys); playloop-bot-ignores-ruin (instruments).
- Browser: `touch-recipe.js` with trusted CDP touch at 390x736 and 390x844,
  22 passed and 0 failed, rerun after the held-ruin skip. The scene is
  prepared and labelled: a new run, the squares to the ruin lit, and any
  holder cleared. Shots: `shots/` (dawn: "Creek bend -> Creekside grove -> The
  old place · 3 legs · The old place, not yet worked"; foraged: "You pry open a
  cupboard ..."). Trace: `touch-trace.json.gz`.

## Re-measure (place-spread, play loop, 16 non-goal seeds 71001-71016, 60 days)

A = ruin spots off (the mutant in `ruin-off-mutant.json`, applied in all 16
children). B = ruin spots on. C = B plus the held-ruin skip. All three are
classed with held:tile. The summaries are `place-spread-{A,B,C}.json.gz`.

| Run | Plain ruins: places / risk / forage hauls / kcal a haul | Held ruins: places / risk / forage hauls / kcal a haul |
|---|---|---|
| A off | 2 / 15 / 22 / 2,122 | 12 / 46 / 17 / 1,293 |
| B on | 2 / 22 / 23 / 2,109 | 12 / 105 / 6 / 1,234 |
| C on, held skip | 2 / 22 / 23 / 2,109 | 12 / 103 / 6 / 1,234 |

Reading:

- Reach is unchanged on these seeds. The two plain ruins were reached and
  worked either way, because a ruin 3 tiles from Haven sits on ordinary forage
  ways. The other 12 ruins are held cellars.
- A ruin's own experience shows in what people learned:
  - a plain ruin gives a modest kcal haul (about 2,100; its books and
    medicine are not kcal);
  - a held ruin is the most dangerous kind of held ground: 8.6 risk accounts
    a place in C, against 0.5 to 2.4 for the other held kinds (all regions).
- With spots on, held ruins drew more risk (46 to 103-105) and fewer hauls.
  The skip for known-held ruins did not change that, so it is not the bot
  choosing a ruin it knew was held. It may be the bot walking honestly into a
  cellar it didn't know was held, or one seed set's divergence. 16 seeds
  cannot separate the two. [needs-eyes] on whether the cellar should warn
  before you reach it.
