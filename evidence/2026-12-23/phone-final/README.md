# Phone final: fresh receipts and the new screens at 390x736 and 390x844 (w11, 2026-12-23)

Branch `agent/w11-phone-final`, cut from e24a0e5ce6 ("Mutant for one best
preserver follows w10's new rule"). Headless Chromium (Playwright), 390 wide,
deviceScaleFactor 2, mobile and touch emulation. Every press is a trusted CDP
touch (`Input.dispatchTouchEvent`), and lists are scrolled by slow touch
swipes. Service workers are blocked. `Math.random` is seeded (4242).

## Receipts

- `evidence/2026-12-16/phone-frame-playloop/replay-r1.js` was re-run after
  the fixes below. It walked 17 stages at both heights with no page errors.
- The receipts replace those in `evidence/2026-12-16/phone-frame-playloop/`,
  and `scripts/phone-frame-proof.json` was refreshed with
  `scripts/phone-frame-proof-update.js` (237 inputs).
- `test-phone-frame-proof`: 22/22 passed.
- One recipe change: the evening shows "Everyone at Haven" only on the
  counter card. With no haul on the counter, the recipe now opens the same
  classic field from the menu (`data-pl-menu="classic"`).

## Screens (`screens.js`, report in `screens-report.json`)

Run: `node screens.js <root> <outDir> mid-63302.json mid-63301.json`.

The saves are real mid-run playloop sims made with `midrun.js`:
- seed 63302: day 161, two titans located, Stonebridge allied;
- seed 63301: an earlier run.

Neither is a goal or confirm seed. They are loaded through
`Scattering.state.save`, then the game's own Continue is pressed.

**PREPARED scenes** (each label is also written into the report):

- **Both saves:**
  - The bot never answers the first-knack sheet, so the sheet is marked as
    chosen (see "Confusing" below).
  - Evening asks are put off with a touch on "Not now".
  - The counter haul is cleared, or the garden card is put off by touch, so
    that the evening shows Haven's people.
- **Closed understanding and link suggestion:**
  - Every neighbour in both saves was linked to Haven, so one neighbour's
    links are set to `ended`.
  - Understanding: that neighbour's regard is set to 5.
  - Link suggestion: every resident gets a pending link raise toward that
    neighbour (`linkRaises` and `talkRequests`, with the line from
    `linkRaiseLine`).
- **Courting:** an ally's regard is set to 12, a cooperation-road neighbour
  is allied to it, and `_rivalCourts` is run.
- **The way round:** water is drawn down one column of the place's ground.
- **Ready the sling:** a deer is set 4 paces off, and a sling with no
  stones is put in the pack.
- **Hearth cold:** `v.hearth.cold` is set, there is no wood, and the counter
  holds only a cleaned deer haunch.

| Screen | 736 | 844 |
|---|---|---|
| Villager's link suggestion ("...once they're bound to us...") | link-raise-talk-736 | link-raise-talk-844 |
| "The way round" in a fight across water | field-the-way-round-736 | field-the-way-round-844 |
| Blocked "Ready the sling" ("No stone for it.") | field-sling-row-in-view-736 | field-hunt-rows-more-here-844 |
| Closed understanding row with its reason | understanding-closed-understanding-736 | understanding-closed-understanding-844 |
| Courting warning (evening line, then tapped open) | courting-evening-line-736, courting-line-opened-736 | courting-line-opened-844 |
| Mid-run fire, 36 rows (titan, people, fire, links) | fire-list-list-top-736 | fire-list-list-end-844 |
| Hearth when cold ("Cook it", greyed: "The hearth is cold") | hearth-cold-evening-cold-hearth-736 | hearth-cold-counter-opened-844 |
| A place on day 161 with two titans located | place-titans-place-736 | place-titans-place-844 |

All the target rows are on screen, not covered, and not clipped. No page
scrolls, with one exception: the day-161 place at 736 is 737 px, inside the
recipe's own 1 px tolerance. The opened lists (the fire, More here, the
counter) scroll inside their own boxes.

## Fixed (phone breakage only)

1. **Titan verbs in the play loop's self bar.** With two titans located, the
   bar drew 8 pill buttons:
   - On the evening, they lay over the pending ask "Coming for Haven", so
     its text could not be read and its choices could not be pressed
     (`before-evening-titan-bar-736.png`).
   - On a place, they ran the page to 1016 px at 736 and 1070 px at 844
     (`before-place-titan-bar-736.png`).

   Fix: `selfBarHTML(st, { noTitan: true })` from `playloop.js`. The same
   verbs remain in the evening's Haven's people under "The titan"
   (havenGatherings) and in the classic camp bar.
2. **The village card hint ended in a dangling dash** ("Link their knowledge
   to yours —"). The clause now loses the dash.
3. **A fight move's promise was cut off.** "Sideways, right" read "...between
   you and it, 5" and lost "squares away." (`before-sideways-promise-cut-736.png`).
   The clamp on fight-list promises is now 3 lines instead of 2.
4. **The evening line could not be opened.** With a card showing, it is
   clamped to 2 lines, so the courting warning lost "Gifts, aid or trade
   could keep them; they decide in 3 days." The place's line opens on a tap;
   the evening's now does the same (`data-pl="line"`).

## Confusing for a player (reported, not changed)

- The playloop sim saves never choose the first knack, and other grants
  fill all ability slots. The modal, non-dismissible knack sheet then
  reopens on every refresh, and each pick fails with "No free ability
  slots. (It waits...)". A real player meets the sheet on night 1 with empty
  slots, but any save that reaches this state is stuck behind the sheet.
  In 63301 the sheet also offers Night Eyes, which is already held.
- While the counter holds a haul (37 items on day 161), the evening hides
  Haven's people, and with it "The titan" verbs. They are reachable only
  through the counter's "Everyone at Haven" (the classic view).
- The way round reads "Then 12 steps more to reach it (1)." The "(1)" is
  unexplained.
- A deer shows "white tail raised in alarm" and also "Hasn't seen you".
- The dawn map clips the label "Stonebridge" at its top edge.
- The classic chat header said "day 1 · dawn" during the evening
  conversation.
- The evening line at Haven was a stale travel line ("Travel 1 tile to
  grove. — Nut trees — ...", stage 12).
- The courting warning shows on the evening only. The night screen does not
  repeat it.
