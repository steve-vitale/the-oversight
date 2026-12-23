# Phone final 2: last receipts and screens on the frozen code (w11, 2026-12-23)

Code under test: garden-revamp-goals 2f9f491ddd (frozen). Branch agent/w11-phone-final-2.
No src/ change in this branch.

## 1. Receipts

`evidence/2026-12-16/phone-frame-playloop/replay-r1.js`, headless Chromium, CDP
touch only, 390x736 and 390x844. Both heights reached all 17 stages; 0 page errors.
At 736 there were 0 network failures. At 844 there were 2 "Network.getResponseBody:
No resource with given identifier found" entries (presentation.json, the audio
manifest). That is the recorder failing to read a body after the fact, not a failed
load; the same race showed once before on an earlier run (r5, 3 entries).
Receipts copied to `evidence/2026-12-16/phone-frame-playloop/receipt-{736,844}-r1.json`,
then `node scripts/phone-frame-proof-update.js ...` (`{"receipts":[736,844],"inputs":237}`).
`scripts/godpath/test-phone-frame-proof.js`: 22 passed, 0 failed. No hash was edited by hand.

## 2. Screens (screens2.js, trusted touch, both heights; report in screens-report.json)

PREPARED means Game state was set by script before the touch presses. Each row's
labels are in `screens-report.json` (`prepared`).

| Shot | What it shows | Verdict |
|---|---|---|
| 01 map top row (recipe stage 02) | Stonebridge sits on the top row with its name under its ring; Thornfield's name is above its row-2 ring | fits, both heights |
| 02 the way round (PREPARED: water column and a ford put on the place) | "3 steps. Then 12 steps more to reach it." with no "(1)" | fits, no clipping |
| 03 deer place (PREPARED: deer 4 paces off, sling with no stones) | the calm deer reads "Hasn't seen you · 4 paces" with no alarm clause | fits. The deer sprite at the top-right edge overlaps the Food/Water pill a little (cosmetic) |
| 04 evening after the deer place (reached by touch with Head home) | no "Travel N tiles to" line; the line is clamped with "..." | fits, both heights |
| 05 evening line opened (touch on the line) | the whole line unclamped | **BREAKS**: page 790/736 and 854/844, "Go to the fire" pushed below the screen |
| 06/07 pantry, granary pieces (PREPARED: pool 8,000 kcal, real `drawLeaguePool(4250)`, you put inside the hall) | Place, then "Take from pantry", by touch: "League granary draw ×8 items" at 500 kcal and ×1 at 250; + packs one piece (500 kcal) | layout fits at both heights. **Content is wrong** (below) |
| 08/09 uncleared board, night (PREPARED: real `scalePointerW4()` at the evening; waves 3 and 5 not mastered in this save) | "On the broadcast": "The next act is HERE, right on schedule! The board? NOT cleared..." | fits its box, both heights |
| 10 the same beat's second line opened at the evening | the producers' "But real talk?..." line, unclamped | **BREAKS** in the same way as 05 (813/736, 877/844) |

The System's version of the line (`_sdNextAct`) did not fire on this save: Haven is
already regional (`scaleAtLeast(...,'regional')` is true), so the beat correctly
stays silent. No phone screen of that line was taken.

## 3. Found, not fixed (each needs src/; the code is frozen)

1. **An opened `.pl-line` runs the page past one screen.** The tap toggles
   `.open` (playloop.js, since 95bf3ef643b, 2026-12-14) and
   `.pl-line.open { -webkit-line-clamp: unset; display: block }` (playloop.css)
   has no height cap, so a long line pushes the evening's foot off the screen.
   The page scrolls, so "Go to the fire" is still reachable. A likely fix is a
   max-height with its own scroll on `.pl-line.open`. That is a CSS change in src/.
2. **Bulk pantry pieces read "⚠ UNSAFE" and weigh nothing.** The granary draw,
   tariff, raid spoils, plunder, repaid favor and the agency tribute call
   `depositPantryPieces` without `safe: true` (tribute grain passes it) and
   without `kg`. The pantry list shows "⚠ UNSAFE" because it tests `p.safe ? '' :`.
   Eating tests `safe === false`, so meals are not affected. Each piece gets
   the 0.01 kg floor, which shows as "0.01 kg/item · 50000 kcal/kg"; packing
   4,000 kcal adds 0.08 kg. Both were already true of the old single slabs (no
   `safe`, no `kg`); the pieces only made them visible as rows.
3. Classic view on a playloop save that passed day 8 first plays the System
   arrival cinematic (the playloop never sets `systemAnimationShown`). It takes
   7 taps, and on beats 2, 3, 5 and 6 the button lands below the screen inside
   the overlay's own scroll; a swipe reaches it.
