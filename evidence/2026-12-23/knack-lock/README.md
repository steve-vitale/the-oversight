# The first-knack lock, and five small display checks (w11, 2026-12-23)

Branch `agent/w11-knack-lock`, cut from b13e89485e.

## Can a real player reach the lock?

Not through normal play in the current build. I found no route.

- **Night 1.** The first-knack sheet opens on the first render of a new
  run. It is modal, cannot be dismissed, and has priority 90 (`app.js`
  `processPendingSheets`). A new run starts with one slot and no abilities.
- **Every other route to a player ability is itself a sheet.**
  - `chooseAbility` is reached through the offer sheet or the level-up sheet.
  - The pact gift arrives only through an ability that is already held.
  - A successor's abilities come with `knackChosen` already set
    (`villager-build.js`).

  Those sheets queue behind the knack sheet. No day can pass while a modal
  sheet is open.
- **Reload or Continue** redraws and reopens the knack sheet, with the slot
  still empty.
- **Older saves** from before the knack (2026-10-11) carry no `knackChoices`.
  Saves from before the lanes change only had skill ids refilled.

**Where the lock does come from:**
- saves built without `app.js`: the playloop sims, where the bot never
  answers the sheet and other grants fill all six slots (seeds 63301 and
  63302, days 54 and 161);
- `debug-scenarios.js` and the debug panel's grant, which push abilities
  directly.

Any future grant that bypasses a sheet would reach the lock too. The base
control below shows that on such a save the lock was real: the sheet opened
on every Continue, and every pick failed.

## Fix (`spawn-knack.js` and `app.js`)

- `Game.knackDue()` is now the sheet's gate. It needs a choice to make and a
  free slot.
  - While every slot is full, the choice waits whole. The game's own line is
    said once per wait: "No free ability slots. (It waits. It will come back
    when a slot opens.)"
  - When a slot opens, by integration or by letting an ability go, the sheet
    comes back.
- `liveKnackChoices` drops any ability already held (an evolved ability
  counts as its root). It refills to three by the existing draw rules
  (`knackChoicesFor` with an exclude list). No content, slot counts or
  balance change.
- `knackChoicesFor(char, rng, exclude)`: when exclude is omitted, the draw is
  unchanged, including villager draws.

## Proof

- **`scripts/godpath/test-knack-wait.js`**, through the real game: 17/17,
  added to quick.
  - Setup: a new run, then the System's offer fills the only slot
    (`chooseAbility`).
  - Control: the old gate opens the sheet while full, and the pick fails.
  - Checks:
    - The new gate does not open the sheet, and the wait is said once.
    - Night Eyes is held, so it is dropped and refilled.
    - Continue keeps the choice whole.
    - Integration to 20 opens a slot, and the sheet is due again.
    - The pick lands as the latent first knack.
- **Mutants:**
  - `knack-wait-opens-full` (the sheet opens while full) is killed.
  - `knack-offers-held` (a held ability is offered) is killed.
- **Phone check (`knack.js`)**, trusted CDP touch at 390x736 and 390x844.
  The save is the seed 63301 sim, written through `Scattering.state.save`,
  with the knack never answered and 6/6 slots full.
  - On the fixed tree, at both sizes:
    1. Continue: no knack sheet, the choice pending, the wait said once.
    2. Its other pending sheet and "Stay and tend Haven" answer touch:
       dawn to evening.
    3. A second Continue: still no sheet, nothing lost.
    4. PREPARED: one held ability is let go (`s.abilities.pop()`), giving a
       free slot.
    5. The sheet comes back, offering Green Whisper, The Touch and Iron Gut.
       Night Eyes is held and is no longer offered.
    6. Picked by touch.
    7. Continue: the knack is held, and no sheet opens.
  - Control on the base tree (b13e89485e, from `git archive`): the sheet
    opens on Continue while full and offers the held Night Eyes. Each pick
    fails, and the "It waits" line piles up. See
    `control-base-sheet-while-full-736.png` and `knack-report.json`
    (`control_base`).

## Display bugs

| Bug | Cause | Fix |
|---|---|---|
| "(1)" in "12 steps more to reach it (1)" | The bare weapon range was appended to the promise. "Close in" did the same ("within your reach of it (1)"). | Dropped from both. Checked in test-stuck-fight-way-round; mutant `way-round-bare-range` killed. `way-round-736.png` |
| "Stonebridge" clipped on the dawn map | A village name sits above its ring. On the map frame's top row that is outside the viewBox. | On the top row the name sits below the ring. `map-label-736.png` |
| Stale travel line on the evening screen | The evening showed the walk's last step ("Travel 1 tile to grove. — Nut trees — ..."), which describes the ground underfoot. | The evening drops "Travel N tile(s) to" lines and shows the lines before them. `evening-line-736.png` |
| Deer "white tail raised in alarm" beside "Hasn't seen you" | The label is the species' static sight line. The mood comes from modelled awareness, so the mood is true. | While the animal is calm (aware < 0.5 and not bolting, hiding and so on), the label drops its alarm clause. It returns once the animal notices you or runs. Checked in test-calm-prey-words (6/6, quick); mutant `calm-deer-alarm` killed. `calm-deer-736.png` |
| Chat header "day 1 · dawn" in the "evening" | **Not changed.** The header is true to the clock: `dayPart` is still 0 when the player comes home from a two-leg day (ticks 112), and the play loop's Haven screen claims no time of day. Only my recipe label called it "evening". The real mismatch is that the plan promises "back by midday" while the part clock does not advance until "Go to the fire". | That is a time-model question, not a plain display bug. |

Phone receipts were not refreshed, as asked.
