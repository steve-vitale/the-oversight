# The pantry and the whole counter, in the play loop (field lane, C14, 2026-12-28)

**Gap.** The classic view's "Pantry: pack for the day" (app.js
renderPantryInline) was how the bearer took food and water for the road:
what Haven holds that you know, how much fits, what the take leaves Haven
(foodStore pantryTakeNote) and, with light fingers, who in the hall watches
(lightFingersWatch). The play loop had no way to it. Its counter card showed
only the most urgent haul ("· 3 more" could not be reached) and the Pack sent
the rest to "The whole counter (classic pack)".

**Port.**
- journeys `pantryTakeRead` / `pantryTakeWords` / `pantryTakeDo`: the Pack's
  **The pantry** line at Haven (or anywhere by the System's requisition,
  havenStoresAccess 'remote'). Each known row with how many fit; clean water;
  the heft of unfamiliar provisions (never their names); a press opens a
  how-many stepper that says what the take leaves Haven, and marks a take
  past the day's share, before Take. The take is the classic
  takeFromPantryBulk, through the hall's real door first. A row that moved
  under the stepper is refused, never another taken; an exile is refused.
- journeys `counterOptions(pick)` and playloop.js counterCard: More at the
  counter lists everything else on it ("Something else on the counter"); a
  chosen haul is worked with its own choices; a chosen finished batch offers
  Pack it for the road, which packs that batch. The pick follows the thing,
  not its index. The classic-pack link is gone from the Pack.

**Proof.**
- `node scripts/test-pantry-counter-playloop.js`: 21 passed (seed 777), quick list.
- Mutants killed: pantry-take-not-offered, pantry-unknown-named,
  pantry-take-stale-row, pantry-take-no-door, pantry-fit-ignored,
  counter-pick-ignored, counter-ready-pick-ignored, counter-items-unlisted.
- Existing counter tests still pass: test-counter-hands 25,
  test-counter-pantry-room 9, test-counter-pack-hauls 11, test-playloop-policy 29.
- Browser, trusted CDP touch, 390x736 and 390x844:
  `PLAYWRIGHT=<pkg> CHROME=<chromium> node evidence/2026-12-28/field-pantry/touch-recipe.js <out>`.
  Prepared (labelled in the trace): a new run at Haven, the pantry and the
  counter set as named in the recipe. 38 passed, 0 failed.
- Failed pilot kept: the swipe helper from the night-out recipe scrolled only
  the place screen's list, so it could not reach a row inside the Pack's
  opened counter list; the helper now scrolls the row's own scroll box. The
  first run's check expected "Cooked nettle" by name; the bearer does not
  know nettle, so the list shows its descriptor, and the check reads the rows.
- Follow-up the same day: test-beat-pump caught two presses that read the
  engine in their handler without settling (What fits, a counter pick). Both
  now read only what was drawn (the stepper's fit on its button; the list's
  things as drawn), so nothing engine-side runs unsettled. Re-run by touch:
  38 passed (the trace here is the re-run).
- Screens looked at: `shots/pantry-pantry-open-844.png`,
  `shots/pantry-pantry-stepper-736.png`, `shots/pantry-pantry-taken-736.png`,
  `shots/counter-counter-list-736.png`, `shots/counter-counter-picked-736.png`,
  `shots/counter-counter-packed-844.png`.
