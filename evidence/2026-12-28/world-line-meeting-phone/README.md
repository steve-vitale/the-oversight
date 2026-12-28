# Another haven's person met on their snare line (C7, world lane, 2026-12-28)

Steve: "Right now, you can't talk to people or interact with most things."
The lead's gap: other havens' working parties are never met face to face in the field.

What exists and is used (no new NPC model): fieldStores.js already places one
person of each haven on the ground each day, the one whose turn it is to walk
their snare line (lineWalker), on the route their own wires make (lineRoute),
in the morning parts (lineSeenBy). That model already decides theft and who
sees you rob their snare. Now, when that walker has the bearer's ground in
sight away from their own fire, and the bearer knows that haven, the place
offers:

- "Speak with <name> of <haven>" (top of the place: a decision now). It runs the
  village card's own villageTalk, face to face with them, one talk a day, as at their fire.
- "Give <name> food for <haven>'s fire" (under More here, with 700 kcal of
  finished food in the pack). It runs villageShareFood: the pack pays and
  their pantry has it.

villageTalk and villageShareFood check again that the walker is really there
(metOnLine). A walker passed in by the caller is never trusted. The prose says
it happened on their line, not "You sit with" at their fire. The gift line
prints no trust number.

## Browser proof (trusted touch, scripts/screen-truth/world-line-meeting.js)

`PLAYWRIGHT=… CHROME=… SHOTS=<out> node scripts/screen-truth-check.js --only world-line-meeting [--height 736]`

- 390x844: 8 passed, 0 failed. Shots: world-line-meeting-met.png, -spoken.png, -gift.png.
- 390x736: 8 passed, 0 failed. Shots: 736-*.png.
- Failed pilot kept: pilot1-no-roster-error.png. The run's first neighbour had
  no named roster yet and the bearer had no lore of it, so nobody was met.
  The scene now prepares both, labelled PREPARED.

Prepared state: day 12, first light, one neighbour's fire three tiles west,
its wire one tile from the bearer, lore of a visit, a named person if the run
had none yet, 3 smoked fish in the pack.

## Node proof

- `scripts/test-line-meeting.js`: 14 checks, with controls for past midday, no wire, at their fire, an unknown haven, and a forged walker.
- Mutants killed: line-meeting-unoffered, line-meeting-unknown-shown, line-meeting-met-trusted, line-meeting-fire-prose.
- Still green: test-snare-theft (34), godpath/test-traps-people (17), test-commons-deal (19).

## Not done

- Only snare-line walkers have a place on the map. Other havens' foragers on shared ground (rivalStrip, noteSharedStrain) are only counts and tiles, with nobody standing there, so they cannot be met.
- An unknown haven's walker is not offered. Meeting a stranger who then tells you where they are from would need a lore record ('visit'); that call was left out.
- The play-loop bot does not use the meeting.
