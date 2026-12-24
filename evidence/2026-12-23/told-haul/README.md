# "It gave nothing" over what it gave (w11, 2026-12-23; blind study 1, item A)

All three players in blind study 1 saw night 1's "Told at the fire" say a
place "gave nothing" directly above "The map learned" showing what it gave:
p1 Creekside grove (Brazil Nuts, 115 handfuls), p2 Creekside grove (150
handfuls), p3 The old place (a ruin where a forage try came up empty and a
search found the Trapper Handbook).

## Cause

`placeLore.js tellTheFire` told only the forage account's kcal, and
`playloop.js toldText` said "it gave nothing" for 0 kcal. Food whose calories
you cannot know yet (nuts in the shell, an unsorted bag) is counted in
handfuls with no kcal, and a find made by another act at the same place (a
salvage) was never looked at.

## Fix

- `tellTheFire` adds `got` (today's own non-empty hauls at that place:
  forage, hunt, fish, salvage, material), `units` and `gotText` to each
  telling.
- `toldText` says the kcal when known, else "it gave <what you got>", and
  "it gave nothing" only when nothing came from the place.
- Not changed: what the listeners' place memory hears (`vbrainNotePlace`
  forage story) is still the kcal scaled by the ground. A grove of nuts in
  the shell is still told to their brains as 0. That changes where villagers
  forage, so it needs a balance proof and is listed in the verdict table, not
  fixed here.

## Proof

- `scripts/godpath/test-fire-told-haul.js` (quick): the grove (115 handfuls,
  0 kcal), the ruin (empty forage plus a book) and bare ground, through the
  real `placeLoreHearFire`, and the night line from playloop.js's own
  `toldText`.
- Failing control (`control-on-base.txt`): against base placeLore.js and
  playloop.js, 4 checks fail.
- Mutants `fire-told-kcal-only`, `fire-told-line-ignores-haul`,
  `fire-told-salvage-left-out`: all killed; catalog 0 problems.
