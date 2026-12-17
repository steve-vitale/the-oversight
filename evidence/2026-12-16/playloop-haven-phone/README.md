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
