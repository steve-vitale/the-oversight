# Haven's evening, the field stores and the Table on a phone (C8, C12, C13), 2026-12-16

Driver: `scripts/playloop-haven-phone.js PORT OUT_DIR WxH` (Playwright
Chromium, a disposable no-cache static server on a free port serving the
worktree, stopped after). Every press is a trusted CDP touch (touchStart,
70 ms, touchEnd); lists are moved by touch swipes inside the list; a control
is tapped only when it sits inside the screen and inside its list's window
and has stopped moving. No `.click()`, no scrollIntoView.

Result: 13/13 steps at 390x844 and 13/13 at 390x736, 0 page errors
(`receipt-*.json`, `run-*.log`, screenshots `NN-*-WxH.png`).

Steps (prepared = state set by the driver before the screen is drawn, named
as such in the receipt):
1. a new expedition through the real start screens (the "Something changed
   in you" sheet the game draws is answered with its first button);
2. prepared: evening at Haven with a beg at the gate; tap Refuse:
   `answerBeg` ran and the beg is gone; asks after it are put off with
   "Not now";
3. Haven's people list, a person's card, Talk, a reply (a real
   `convoTurn`), End it;
4. prepared: an adult who trusts you; "Can I call you something?", type a
   name, Bestow (adults only; the use-name is recorded);
5. prepared: a grave; "Say a few words" (respects paid);
6. prepared: a snare in the pack, the bearer on a wild tile next to Haven;
   "More here" then "Set a Snare": the snare is on the tile; "Bury a stash
   here", "Bury 4x Hazelnuts": the stash exists;
7. the map marks your snare and your stash (shown on the dawn map; the
   step's screenshot is that map, marks are small squares beside Haven);
8. prepared: the Table set (seat pinned full, the godpath fields set);
   the Table ask, "Take your seat", the seat-taker choice drawn in the play
   loop, "Sit yourself", a door, the first beat.

Retained failed pilot: `failed-pilot-flung-list-390x844.log` (and earlier
runs not kept for space). The "Set a Snare" tap gave pointerdown,
touchstart, pointerup, touchend and no click. Cause: the driver's swipe
lifted the finger while moving, so the list kept flinging below one pixel
per frame; Chrome treats a tap on a flinging list as "stop the list" and
sends no click (a second tap clicked and set the snare). The swipe now
drags and holds 300 ms before lifting, as a finger does when it means to
stop. Not a game defect.

Known issue (not fixed here): at 390x736 the evening ask card for a beg runs
91 px past the screen (page 827 px for 736); every control, including
"Not now", is on the screen, the card's lower padding is cut. The people
list (an opened list) scrolls by design. The field rows for snares and
stashes sit under "More here", after the place's own actions.

This does not clear physical iOS/Android or the installed-update gate.

Re-run after merging garden-revamp-goals (1626415d6: fights and field
choices in the place scene): 13/13 at 390x844 and 13/13 at 390x736, 0 page
errors (`receipt-after-merge-*.json`; screenshots kept on D:, not
committed). The snare and stash rows still sit under "More here", after
the place's own and the field's choices.

## Top rows and the beg card (2026-12-16, coordinator's calls)

- Snare and stash rows that are a decision here and now come to the top
  of the place (playloop-haven.js placeRowsSplit): setting a trap you hold
  and digging up the stash you stand on; making a snare, robbing a line and
  "Bury a stash here" stay under "More here". After the merge, the field's
  own choices (fieldChoices.js) offer "Set a snare here" for a held snare,
  so our duplicate "Set a Snare" row is dropped when theirs is offered
  (both call setTrap, and the wild-only rule applies to both).
- The beg card now fits one screen at 390x736: a Haven evening card gets
  the short scene and the two-line message, as the counter and garden
  cards do (playloop.js eveningScreen). The driver now fails the ask step
  if the page is taller than the screen.
- Result: 13/13 at 390x736 and 390x844, 0 page errors
  (`receipt-top-rows-*.json`, `top-rows-*.png`). Failing control
  (`failing-control-top-rows-390x736.log`): with both changes undone the
  beg step fails ("runs 91px past the screen") and the stash step fails
  ("Dig up your stash" is choice 8, not among the first three).

## Re-run after w9's food merge and the store reconciliation (2026-12-17)

The merge put Feed it (playloop-feed.js) on the evening's rows next to
Haven's people, so the same driver ran again on 9e95ffad2 (same disposable
server, stopped after): 13/13 at 390x844 and 13/13 at 390x736, 0 page
errors (`receipt-after-food-merge-*.json`; the screenshots are from this
run). The beg card still fits 390x736 with its answers, Not now and Go to
the fire on one screen. No proof file was refreshed.
