# Time settlement and durable saves

`timeSettlement.js` installs after `Game.init` completes, around the final
synchronous `tickAction`, `advancePart`, `endDay`, `sleep` and `tbEnd` methods. Load
engine extensions before initialization, as the entry page/shared harness do.
Keep new before/after-dawn hooks inside this chain. A direct endDay call needs
the same protection as Sleep or a clock action.

A resolved combat requests a checkpoint after the final initialized outcome
chain, including theft, food counterplay and any mantle handoff. Combat entry
alone cannot preserve a later fight result. A no-op `tbEnd` requests no new
checkpoint. Actual run-ending wipes remain immediate. This uses the same
transaction and ordinary saver; it adds no separate combat save queue.

Nested `Game.save()` requests still run `syncRun` normally. The storage write
is deferred until the outer successful time call has finished all hooks and
waking recovery. One complete run payload is then committed through the
ordinary Game/state saver. Readiness, costs, metabolism, healing, RNG and
Table thresholds are unchanged. A skipped/refused action with no save request
does not conjure a new checkpoint. Legitimate death/win wipes and tombstones
remain immediate; the transaction never resurrects an ended run.

Save results during time settlement:

| Result | Meaning |
| --- | --- |
| `deferred` | Requested inside time settlement; no durable write yet |
| `settlement_failed` | This in-memory state suffered an uncaught settlement failure; reload/Continue before playing further |
| `true`, `false`, `stale`, `tombstoned` | Existing saver results outside the transaction or at final commit |

Never interpret a truthy string as durable success. The app's periodic save
consumer checks explicit results and gives compact reload/Continue guidance.
A thrown time failure keeps the prior payload and blocks later autosave/unload
of that partial state. A coherent completed dawn whose storage write fails can
retry normally; quota/index errors remain distinct from partial settlement.
An invalid completed clock also refuses persistence rather than clamping time.

This protects future writes. It cannot reconstruct an already-written legacy
partial night without a known earlier checkpoint. Keep the retained day266/
part4 artifact as evidence; never replay metabolism or invent a replacement
clock to call that save recovered. Existing optional hooks that swallow their
own errors remain a separate audit; the transaction does not claim to identify
every possible semantic failure inside those hooks.

## The save before this one

`state.save` keeps one earlier copy per run: the bytes of the last committed
save, moved to `scattering-earlier-save-<run>` when the next one replaces it. Only
whole saves are ever written, so a copy is never the middle of a night.

- It is read only when the current save cannot be: spoiled, cut short, empty or
  with a part missing. A save from a newer version is not damaged and is left
  alone. The title offers it with its own day, and the damaged bytes are set
  aside, not deleted. It is not an undo.
- `wipe()` (death, win, delete) and `wipeAll()` remove it, and a tombstone
  refuses it even if the bytes are still there. A new run removes other runs'
  spares.
- A copy standing in for a save that cannot be read is not a spare: it is all
  that is left of that run. Neither a new run nor a full store removes it.
- The current save and the index come first. With storage full the spares are
  given up, other runs' first; if the save still does not fit they are put back
  and `save` returns `false` as before.

Where there is IndexedDB the copy lies there (`src/js/engine/farCopy.js`), because
a phone gives it far more room than `localStorage`, and the key above holds only a
ticket for it. The save itself has not moved.

- The copy is asked for after the save and the index have been written, in one
  transaction. Closing the app part-way leaves the older whole copy. The ticket
  replaces a copy in the small store only once the far one has committed.
- No ticket, no copy. The end of a run drops the ticket in the same moment as the
  save, so a later run cannot see the copy even if its bytes are still being
  removed; a copy still being written when its run ends is removed when it lands.
- No IndexedDB, a refusal, no room there, or no answer in 10 seconds: the copy is
  kept in the small store as before, and it is not tried again until the game is
  next opened.
- It is read on the title screen only, and only when a save cannot be read. Until
  it has answered, neither a new run nor a full store removes the ticket.

- A save is written in plain letters: anything past Latin-1 as a `\u` code. It
  reads back the same and is about 1% longer. Some browsers may then hold it at
  one byte a letter; no real iPhone has shown that yet.

The copy fails by itself (the lead, 2026-12-27). Once the save and its index
are written `save()` is true, whatever becomes of the copy, and the player is not
told that a save failed when it did not. A `farCopy.js` that is missing or
throws falls back to the small store. Every failure goes through `GP.warn` and is
counted in `Scattering.state.copyFailures()` (`failed`: no copy was kept;
`fellBack`: the small store took it; `faults`: any other call), for this sitting
only and never in the save. `wipe()` and `wipeAll()` leave their tombstones all
the same.

Do not read the copy anywhere else, and do not write to it except from `save`.
Proof: `test-earlier-save.js` and `test-far-copy.js`, a fresh process for each
reload; the `save-damaged`, `save-lost`, `far-copy` and `far-copy-refused` scenes
of `screen-truth-check.js` use a real browser's stores and press Continue.

## A save that fails

`Game.save` tells the screen the result of every attempt (`Game.onSave`), and
`state.noteSave` writes a failed one down under `scattering-unsaved`: which run,
the day really saved and the day reached.

- Each good save keeps 240 characters under that key, so a store with no room
  left can still hold the note.
- Storage that cannot even be read (switched off, blocked, not there) is `blocked`,
  not `room`: the line says the browser won't let the game save, never that the
  phone is full. Nothing can be written down there for the title.
- The line above the game (`#unsaved` in app.js) appears at the first failure
  and goes only when a save succeeds. It makes its own room (`--unsaved-h`,
  `--full` in main.css): use `var(--full)`, never `100dvh`, for a screen that
  fills the phone, and check it with `screen-truth-check.js --unsaved`.
- The title says it again on that run, until the run saves well or is deleted.
- `deferred` is not a failure: the save at the end of the night follows it.
- The play loop makes no save of its own, so app.js saves shortly after a press
  that moved the clock, food, health or pack, besides every 30 seconds. It waits
  twenty times what the last save cost, so a late run never stutters for it. It is a timer,
  so it cannot run inside a night, which settles in one go, and it does not save
  on the enemy's turn of a fight.

Proof: `test-unsaved-note.js`, a fresh process for the reload; the `unsaved-*`
scenes of `screen-truth-check.js` with a full store, and
`saved-between-turns` for the fight.

## A save during a fight

The 30-second save and the save on leaving can land between any two moves of an
enemy phase. Continue restarts the turns where they stopped: a turn that was
said and not done is done by that same enemy, and one that was done is not
repeated. `tbSignatureState` keeps everything the fight object holds, so a new
field on it needs no naming in the save; leave out only what has its own place
there or says that a timer or a call is running now. Keep such fields plain:
a `Set` or a `Map` comes back empty. The test below fails when a
field holds one, or a function, a loop or a live object of the game's. A fight
saved before 2026-12-25 has its once-a-fight things taken as used
(`tbMarksUnknown`).

Proof: `test-continue-enemy-turn.js` closes the game at every timer step of 13
kinds of fight and compares with the same phase left alone; the
`left-on-enemy-turn-*` scenes do it in a real browser.

The shared-kit tests run automatically in quick/full:

- `test-time-save-settlement.js`: real pre/post-core writes, direct/part/clock/
  Sleep entry, completed recovery and Continue.
- `test-time-save-crashes.js`: five actual child-process exits, separate fresh
  recovery processes, before/after commit and before index update.
- `test-time-save-failures.js`: reported throw before/after core, refused partial
  retry, quota, stale tab, tombstone, index failure and reload/new-run recovery.
- `test-cell-action-handoff.js`: actual native thief withdrawal and food
  counterplay persist the lost/returned weapon and exact consumed portion
  before unload, with no checkpoint from a repeated no-op fight ending.

See `evidence/2026-10-20/overnight-save-audit-r1.md` for natural/prepared mobile
scope, unchanged all23 metrics, source identities and publication gates.
Persistence changes can alter a human Continue even when no numeric lever
changes; bot campaigns without reload cannot establish that boundary.
