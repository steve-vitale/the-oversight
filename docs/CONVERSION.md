# Converting the game to the play loop

The current project. Every session working on the play loop starts here.

> "We are converting the game, it's not from scratch." ... "There's
> basically nothing in the game that can't get ported in terms of gameplay
> and content designed. Pay special attention to creating a maintainable
> game that's guiding system survives between sessions." (Steve, 2026-12-15)

The play loop (`src/js/playloop.js` and its layers) is a new way to play
the game that already exists. The engine, the content, the simulations and
the decisions in `docs/` all stay. Each piece is carried into the play
loop's form; none is rebuilt beside it.

## The goal (2026-12-28)

> "It's the new version, simpler than the original to access and play, but
> without losing and of the depth below the surface." (Steve, 2026-12-28)

Before this, Steve said the play loop had become "a new worse game slapped
onto a couple of the old features". The game as it played before 2026-12-14
is the standard: whatever it let a player do, find, meet or fight, the play
loop must also reach, carried through from the same code and data.

The goal is done when the ledger's `goal.now` reaches `goal.done`:
- no system is `classic-only` or `partial`;
- no system is `unwired`;
- no work item is open.

`goal.start` holds the 2026-12-28 counts. The quick check fails when
`classic-only`, `unwired` or the open work rises, when the three out-of-reach
counts together rise (`partial` may grow only from systems coming up out of
the other two), or when `goal.now` disagrees with the ledger. Lower
`goal.now` in the same commit that closes a gap.

## The guiding system

Three files, kept true by a check that runs on every change:

| File | What it holds | Who writes it |
|---|---|---|
| `docs/conversion/census.md` / `.json` | For every system in `src/js`: whether the play loop reaches it, only the classic screens, only the engine, or nothing | Generated: `node scripts/conversion-census.js` |
| `docs/conversion/ledger.json` | Keep, convert or retire for every system, game.js area, data file and classic screen; each system's port status and work item; and the ordered work queue: Steve's words, what exists today, done-when, what simulation proves it, his open calls | By hand, each session |
| `docs/godpath/STEVE-ANSWERS.md` | Steve's words, verbatim | First thing, whenever he says something new |

`scripts/test-conversion-ledger.js` (quick check) fails when:
- the census is stale;
- a system has no entry;
- a status contradicts the code;
- an open system has no work item;
- a work item lacks its fields or claims "done" without proof files;
- a quote of Steve's isn't word for word in STEVE-ANSWERS.md;
- AGENTS.md stops pointing here.

## How a session works

1. **Read** `docs/godpath/STEVE-ANSWERS.md`, this file, and the work queue
   in `docs/conversion/ledger.json`. If Steve has said something new,
   record it verbatim first and add it to the work item it belongs to.
2. **Take the first open work item you can do.** Skip `blocked-on-steve`.
   The queue order is the priority.
3. **Port; don't invent.** The ledger lists the systems each item covers.
   Read them and carry their mechanics and content into the play loop's
   form:
   - one phone screen;
   - "decisions, not chores";
   - "if you don't know, it doesn't show".

   A new parallel system is a defect. Scaffold that exists is finished, not
   replaced.
4. **Numbers come from simulation.** A threshold, rate or level is set by a
   calibration over the standard sweep (`scripts/sweep-compare.js`), written
   to `src/data/`. Never hand-set a number except as a marked fallback.
   Example: `scripts/place-lore-calibrate.js` writes
   `src/data/place-lore.json`. Balance claims follow
   `docs/MEASUREMENT-PLAN.md` and `docs/SIMULATING.md`.
5. **Prove it:**
   - a node test through the shared harness;
   - a failing control;
   - a real browser check at phone size for anything on screen
     (`docs/BROWSER-PLAYTESTING.md`);
   - the sim the work item names.
6. **Update the guide:**
   - the systems' statuses in the ledger, and the item's `done` list,
     `proof` and status;
   - `node scripts/conversion-census.js`;
   - `node scripts/test-conversion-ledger.js`.
7. **Report** what changed and what still needs Steve's calls. Never push
   (see AGENTS.md).

## Where things stand (2026-12-15)

- **Keep, convert or retire** (Steve 2026-12-15: "Get everything mapped as
  keep, convert, or retire"). Every system, game.js area, data file and
  classic screen carries one, with why and its work item:
  - systems: 93 keep, 61 convert;
  - game.js areas: 21 keep, 31 convert;
  - data files: all 55 keep (content is preserved);
  - classic screens: two retire (map roaming as the way to play a day, and
    the action strip under the map), once the work items they name are done.
  Only a way of playing is ever retired, never content: a retire names what
  replaced it and where its content lives.

- **Census:** 154 systems.
  - 22 are reached from the play loop.
  - 63 only from the classic screens.
  - 56 run only in the engine; the player meets them only through message
    lines.
  - 13 have no caller the census can find.
- **Simulation:** the ~370 policies and the balance panel drive the engine
  directly, so they still measure the game. The play loop's own decision
  layer (journey plans, place actions, standoff moves) has no policy yet.
  That is work item C1. Done so far: placeLore's yield levels come from a
  150-day, 16-run sweep (`evidence/2026-12-15/place-lore-calibration/`).
- **Steve's open calls:**
  - fights: `docs/ONE-GAME.md`, calls 1–9;
  - snare setting itself (C8).

## Rules that hold everywhere

- Keep the whole game: nothing is dropped because it's unwired or old.
- Learned, not given: risk, rewards and knowledge come from survivor
  accounts and real outcomes, never from hidden truth.
- Everyone eats. Food is one of the biggest limits on a haven (C14).
- Villagers pursue their own paths, as selfishly as their personality
  says (C6). Other havens cooperate or compete (C7).
