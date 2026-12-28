# The phone-frame proof plays the play loop (ledger C16, 2026-12-16)

The standing proof drove the old field screen; since the play loop took the
phone screen (2026-12-14) its recipe failed at the first frame. This folder
holds the play-loop recipe and its receipts.

- `replay-r1.js`: the recipe (node + Playwright, disposable loopback server,
  headless Chromium phone, CDP touch only, controls chosen by data attributes).
  Its prepared scene is labelled in each receipt; after Continue it only taps.
- `receipt-736-r1.json`, `receipt-844-r1.json`: the receipts, 16 stages each,
  retained in `scripts/phone-frame-proof.json` (214 source inputs).
- `shots/`: five of the 32 stage screenshots (all 32 were inspected).

Run: `PLAYWRIGHT=<playwright package> node evidence/2026-12-16/phone-frame-playloop/replay-r1.js`
then `node scripts/phone-frame-proof-update.js evidence/2026-12-16/phone-frame-playloop/receipt-736-r1.json evidence/2026-12-16/phone-frame-playloop/receipt-844-r1.json`.
Runs after the fixes below gave the same 16 stages at both heights. Earlier
runs failed at 736 on the place overflow (stage 3, then stage 4) and once at
844 on finding nobody outside at dusk (the recipe now walks into the hall
when nobody is out); those two failed traces were deleted from scratch to
free disk, not retained.

## What the 16 stages show (both heights)

| Stage | Screen | What the receipt holds |
|---|---|---|
| dawn map, dawn choice | dawn | the map, the hunt kind picked, its second route |
| travel, place action | place | Creek meadow reached (8 ticks), Forage taken (17 more ticks, a new line) |
| pack open, pack worn | classic field, pack sheet | one slow swipe inside the pack list, Wear: worn accessories 3 -> 4 ("You wear the Seed packet close.") |
| monster met | place | the deer drawn in the scene ("Can't see you · 7 paces"), its choices first |
| zero moves one action, Wait resolved | classic field, fight | moved 3 of 3, Wait, the turn back with 3 moves |
| edge escape | place | "Run for it", back in the play loop one tile over |
| evening at Haven | evening | home, the counter card up |
| conversation choices, paged choices, real reply | classic field, chat | 6 pages of replies browsed, kcal/ticks/message/buttons unchanged; a reply answered |
| night | night | felt line, told at the fire, the map learned |
| Continue after reload | dawn | a fresh page, day 2, kcal and ticks equal to the saved run |

## Found by the proof, fixed

At 390x736 the place screen overran the phone: by 70px with a "Smoke on the
horizon" news card (shot `03-travel-736.png` is after the fix) and by 6px
with three choices. `src/css/playloop.css`: on screens up to 760px tall a
place's scene is 190px (150px under a news card) and the message under a
news card clamps to two lines (a tap still opens it). 844 is unchanged.

## Seen, not fixed (not this task)

- Night, "Told at the fire": "You told a person, maybe 60s,, a person, maybe
  30s, ..." has a doubled comma.
- The People menu at Haven on day 1 opens the office roster, which is empty:
  it is not a way to find someone to talk to; the recipe walks to a person
  in the classic field instead.
- The other village's fire card (data-pl-vc) is in the ledger's done-when but
  not in the 16 stages the lead set; C16 stays in progress for it.

## Validator and mutants

`scripts/phone-frame-proof-update.js` checks each stage's screen and regions,
touch, scroll, the day's semantics and the receipt bytes.
`scripts/godpath/test-phone-frame-proof.js`: 18/18. Rejected: the old
field-screen receipt, a tampered receipt, a missing stage, a scrolling page,
a scene clipped behind the message, stale playloop.js bytes, paging that
costs kcal, a Wait that never hands the turn back, Continue not fresh or not
the saved dawn, an untrusted touch, a pack that wore nothing. Mutants
`phone-proof-missing-stage` and `phone-proof-tampered-receipt` (area
instruments, which now names the validator and its test) are killed.

## Refresh 2026-12-28 (lane long, C16)

The retained receipts were stale after the goal lanes' merges. Re-recorded
through the real recipe (replay-r1.js, seed in the receipts) on the merged
checkout. The first run passed 17 stages at 844 and failed at 736 at the
escape stage: the place after Run (a four-line escape message, the quiet
noticed line "Saw the thing with headlights for eyes", three rows and Go on)
ran the page to 775 of 736. Fixed in src/css/playloop.css's short-phone
block the same way the field lane fixed the sense line (dc95849999): with a
noticed line (.pl-taught) the message clamps to two lines, its more tap still
opens it whole (one line, 752 of 736, was not enough). Re-run: 17 stages at
both heights; refreshed with scripts/phone-frame-proof-update.js; shots/ holds
six of the new stages (11-escape-736 is the fixed screen). The failing 736
receipts are kept outside the repo (D:/owtmp/goal/long-out/pf, pf2).
