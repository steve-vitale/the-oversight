# Twist a line and hook, on a phone (2026-12-18)

w9 found that the play loop had no way to make a fishing line. The recipe
exists (fishing_line: 2 fiber + 1 stone, seen at L1 from day 0), but
playloop.js never called Game.craft. The only craft reachable from the
place scene was the trap set (fieldStores "Make and set").
fishChoices() offered "Cast a line" only with a line already in the pack.

## What changed

- fieldChoices.js: a new choice, "Twist a line and hook" (`twist`). It is
  offered when all of these hold:
  - you are by water;
  - there is no line in the pack;
  - the pack holds the recipe's materials (read from recipes.json);
  - the recipe is at least seen (L1).
- Pressing it runs `Game.craft('fishing_line')`, so the craft keeps its own
  materials, odds, time (32 ticks) and the L1 to L2 practice lesson.
- The promise is the recipe's own last sentence: "Fishes any water."
- At L1 the recipe is seen only, so the card adds "From memory: it may
  fail." The place card shows only the promise, so the warning goes there.
- Materials are named (in `cost`) only at L2 and above. At L1 the craft
  itself keeps them secret (its BLIND HONESTY rule).
- The place line after the press is the craft's own outcome sentence:
  "You make a Fishing Line. …" or "The Fishing Line comes apart …". The
  "You've only SEEN" preface stays in the log.

## The phone pass found a layout defect, and it was there before this change

Opening "More here" at a place with a "Smoke on the horizon" card ran the
page past the screen:

| | 390x736 | 390x844 |
|---|---|---|
| page height | 775 | 907 |
| overrun | 39px | 63px |

- The More list had a fixed `max-height: 34dvh` under a header of varying
  height.
- The same scene with no fiber or stone, so no twist card (`NOKIT=1`
  control), fails the same way on base 8ce002014 at both heights.
- Fix (playloop.css): while the list is open, the place screen is held to
  `100dvh`. The opened list takes the height that is left, at least 112px
  (two rows), and scrolls inside itself.
- After the fix, the control passes at both heights.

## Receipts (final code, seed 4242)

| | 390x736 | 390x844 |
|---|---|---|
| stages | 8 | 8 |
| page errors | 0 | 0 |
| failure | none | none |
| touches (all trusted) | 16 | 16 |
| page scroll at any stage | none | none |
| recipe level | L1, seen only (the day-0 default) | L2, set in the prepared scene |
| twist card | "Twist a line and hook" / "Fishes any water. From memory: it may fail." (52px) | "Twist a line and hook" / "Fishes any water." (52px) |
| after the press | fiber 2 to 0, stone 1 to 0, a line in the pack, ticks 8 to 40, recipe L1 to L2 | fiber 2 to 0, stone 1 to 0, a line in the pack, ticks 8 to 40 |
| place line | "You make a Fishing Line. twisted plant fiber with a knapped stone hook, wound on a stick. fishes any water." (69px of 69) | the same (69px of 69) |
| then | twist gone, "Cast a line / Running water · an hour" offered; cast by touch | the same |

- The loaded-response hashes of fieldChoices.js, playloop.js,
  playloop-field.js and playloop.css match the working files.
- networkFailures lists 1 to 2 data JSON bodies at each height. CDP could
  not return those bodies ("No resource with given identifier"); they
  are a recorder race, not page errors.
- Screenshots were inspected: stages 03, 04 and 05 at both heights, and
  the controls. They stay on D: as raw output.

## Prepared scene (Game API, labelled)

- A new village, with the map marked known.
- The pack is given 2 fiber and 1 stone, with any line taken out.
- The recipe level is set (736 L1, 844 L2).
- The plan is the first dawn plan whose first stop offers `twist`. The stop
  is probed by reading fieldChoices with the bearer set on it, then put
  back.
- Monsters on that stop are cleared.
- The game is saved, then entered by Continue.

After that the pass uses touch only. "More here" was opened by a tap and
the list was swiped slowly inside itself.

The recipe is `recipeSource` in summary.json.gz. It is built on
evidence/2026-12-18/forage-work-phone, which is built on the standing
replay-r1.js.

The summary also keeps:
- `firstPass`: the failed first pass before the CSS fix;
- `moreOverflowControl`: base fails, fixed passes.

## Proof

- `node scripts/test-hunt-fish-forage.js`: 68 passed on seeds 7 (quick's
  seed) and 42. It is on quick.
  - Seed 9101 crashes in section 7, before 8b, on HEAD too: that roster
    knows no safe plant, so the fixture's `known` is undefined. This is
    not from this change.
- Section 8b checks:
  - offered when it should be, and not otherwise: one fiber short, no
    stone, no water, recipe never seen, a line already in the pack;
  - the promise uses the recipe's words;
  - L1 says it may fail and names no materials; L2 names the materials;
  - the promise fits one line (43 characters or fewer);
  - a press runs Game.craft once, spends the materials, takes 32 ticks
    and makes the line, and then Cast is offered;
  - a blind failure: no line, the materials gone, the craft's own words;
  - control: a craft that makes no line is reported as ok false.
- Mutants, all killed by the test:
  - fish-twist-never-offered
  - fish-twist-no-craft
  - fish-twist-materials-ignored
  - fish-twist-blind-names-materials
  - fish-twist-blind-no-warning
  - fish-twist-line-preface
