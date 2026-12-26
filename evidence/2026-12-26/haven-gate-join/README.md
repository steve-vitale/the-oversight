# The Haven gate, joined to lead/next, with its three phone wording fixes

Branch `agent/w8-haven-gate-join` was cut from lead/next at 3cc81c931e. It holds three commits:

- 20df1d29c8 merges agent/w8-haven-exit.
- 33c47f8ccf merges the gate 32 evidence (`evidence/2026-12-26/haven-gate-32/`).
- The commit that adds this note fixes three wordings that the gate made false. It is marked [needs-eyes].

The gate does one thing. A fight that ends with a Run into Haven puts the origin monster back outside the gate, wounded and having lost you. Before the gate, the monster disappeared. These three things on screen still described the old behaviour.

## The three fixes

Each one takes its answer from the facts the gate itself uses: where the run ends (`tbExitIntoHaven`, the same tile check that `tbBarrierExit` makes), and whether the monster is still alive and where it is.

1. **The day screen after the run.** The gate's line ("BARRIER CROSSED ... the X is still out there, just outside the gate") used to be hidden. In its place the strip showed whatever answer had been given before the fight.
   - Now `tbBarrierExit` records the line it said in `state.gateSaid {day, line}`.
   - The play loop's Run handler copies that line into `ui.gateSaid`, clears the earlier answer (`ui.beatSaid = null`) and opens the list so the line shows whole.
   - `dawnScreen` puts the gate line first.
   - Tests: test-haven-gate-restore sections 14 and 17.
   - Mutants: gate-line-not-recorded, gate-line-not-shown, gate-line-not-in-list, gate-line-under-old-answer.
2. **The breach card.** It used to say the thing was gone.
   - When the monster was driven off to the square outside the gate, `havenGateRestore` (and `havenLeftBehind`) record `state.breachOutside {id, tx, ty}`.
   - `breachStillOut()` is true only while a world monster with that id is on that square with hp > 0.
   - While it is true, the card uses `crises.breach.outside.text`: "The thing is not gone. It is out there past the gate ...".
   - After a kill, or once the monster has left the world, the old "gone" text returns.
   - Test: section 16.
   - Mutants: breach-says-gone-when-outside, breach-gate-not-recorded, breach-outside-stale.
3. **The Run note.** For an edge that leads into Haven, the note now reads "You get inside; the X stays outside the gate." and "It may follow." is dropped. Runs that end anywhere else keep the old note.
   - The note is computed per edge, through `havenLeaveNote(f, dx, dy)`.
   - Test: section 15.
   - Mutants: run-note-ignores-haven, run-note-not-by-edge.

test-haven-gate-restore: 52 passed, 0 failed.

## What the breach does besides its words

`fireCrisis('breach')` fires at `startCombat` whenever `playerAtHaven()` holds, which means the Haven tile or one of the 4 squares beside it. It does three things:

- records "Crisis survived";
- counts toward arc 3 and the Table's crisis count;
- queues its card.

It fires **once per run**, because `pg.crises` dedupes it. Running in and out of Haven again and again does not fire it again, so it cannot be farmed. Running inside does not fire it at all: the crisis fires when a fight starts beside Haven, not when the fight is left.

## A kept feud plus a gate restore leaves one monster

`feudKept` (godpath.js) only writes the two kinds into `village.beastFeuds` and says a line. It never places a monster. At the end of combat the join keeps both calls, `feudKept` first and then the `havenGateRestore` flee line. So a fight that does both still leaves exactly one monster outside the gate. Section 13 of the test checks this.

## The place screen's escape never reaches the gate

Most players run from the place screen, through "Run with what you carry" or "Drop the pack and run". That is `runEscape` in fightChoices.js:

- It ends the fight with `tbEnd('fled')` and calls `markLeftHaven` when the fight was at Haven.
- It never goes through `tbBarrierExit`, so `destIsHaven` and `enteredHaven` are never set and `havenGateRestore` never runs.
- Its note is `havenLeaveNote(f)` with no edge, which is the old note, unchanged.

Only the "Run for it" buttons on the grid beside Haven reach the gate. This bounds everything gate 32 measured: the gate changes only grid runs that end on the Haven tile.

## Phone screens (prepared scenes)

All scenes are **prepared**:

- an earlier answer is put on the screen;
- a fresh meeting is placed one square west of Haven, wounded to 90;
- the bearer starts at (7,2).

From there everything is real taps: the edge square, then "Run for it · east". Before the final screens, the service worker was unregistered and the caches cleared, so the screens show the loaded code.

The screens are in `screens/`:

| Screens | What they show |
|---|---|
| `736-run-for-it.jpg`, `844-run-for-it.jpg`, `736-after-run-stale-line.jpg`, `844-breach-after-gate.jpg` | Before the fix: "It may follow.", the earlier answer in place of the gate line, and the breach card saying gone |
| `fix-*-breach-outside.jpg` | The breach card after the gate, saying it is out past the gate |
| `fix-*-run-note.jpg`, `fix-*-after-breach-gate-line.jpg` | The first fixed version |
| `final-736-run-note.jpg`, `final-844-run-note.jpg` | The Run note: "You get inside; the stutter in the world stays outside the gate." |
| `final-736-gate-line-leads.jpg`, `final-844-gate-line-leads.jpg` | After the run, the gate's line leads the day screen, whole, and the earlier answer is gone. The faint "you break away" in the 844 shot is the fading move animation. |

The final run had no breach card because this save's breach had already fired once in the run.
