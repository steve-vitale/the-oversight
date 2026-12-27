# Close reactions from causes: trusted-touch receipt

Agent tool run, w13 2026-12-26, on agent/w13-close-read (2850ab89cf). Recipe:
`../close-touch-r1.js`. Run it like this:

    PLAYWRIGHT=<playwright pkg> CHROME=<chromium binary> node evidence/2026-12-26/close-react/close-touch-r1.js <outDir>

## The setup

- **Browser:** headless Chromium phone at 390x736 and 390x844, touch on,
  service workers blocked. A disposable loopback server sends this checkout
  with no cache.
- **Prepared scene (labelled; Game API):**
  - a seeded Math.random;
  - a new village, the bearer departed, the play loop on, saved;
  - reload, then Continue and Set out by touch.
  - At the first stop the ground near you is made open grass. An animal is
    set down two paces off; at its last turn it saw you where you stand.
- **Touch:** every game input after the prepared scene is
  `page.touchscreen.tap` at the control's centre. Each tap is refused if the
  control is off screen, covered, or lands on anything but the control
  meant.
- **Rows under "More here":** these are reached by a slow, trusted touch
  swipe of the list, which then settles before the tap.

## Results

The results were the same at both heights. Every touch was trusted and
`servedMatchesDisk` is true. The page never scrolled.

| Step (by touch) | Chip | What happened |
|---|---|---|
| hissing snapping turtle, 2 paces | "Knows you are there · hissing: stay beside it and it snaps · 2 paces" | |
| Walk straight in | same, 1 pace | no snap: you just arrived |
| Hold still | same | "It snaps!": 12 damage at 736, 8 at 844 |
| Back off | 2 paces | |
| rattling rattlesnake, 2 paces | "Knows you are there · rattling: step closer and it strikes · 2 paces" | |
| Hold still | same | no strike |
| Walk straight in | 1 pace | "It strikes": 9 or 10 damage, poisoned |

The pictures are `touch-03-snaps-when-you-stay-*.png` and
`touch-07-strikes-when-you-step-*.png`.

## The 736 pad touch, and the pilots kept

At 736 the Walk row sits low in the opened list. Tapping it while the
swiped list was still moving put the touch on the movement pad
(`DIV.pl-pad`) instead.

- **pilot3-736**, `touch-pilot3-736.unchecked-landing.json`: an earlier
  recipe that did not yet check where a touch landed. Frame 2's touch has no
  control, so the walk never happened.
- **pilot4-736, pilot5-736, pilot6-736** (`.failed.json`): stopped by the new
  landing check, with "Touch for walk landed on null" and the rects before
  and after.
- **pilot4-844**: a page.goto timeout at 6 s on a slow disk. The navigation
  timeout is now 60 s.

The fix is in the recipe, not the game. After each swipe the list settles for
1 s, and the row is swiped until its bottom is no lower than three quarters
of the screen height. Then the tap lands on the row.

A player's finger meets the same list. Whether a moving list ought to take a
tap is a question for the phone frame, not for this change.

## Rerun on the venom and closeDefense fix (2026-12-27)

After w9's closeDefense data fix (44cc36e715) and the venom-from-data change
(3c2bbac14a), the same recipe ran again at 390x736 and 390x844. Both runs
passed: 7 frames, every touch trusted, no page errors, and the served
encounters.js matched disk (sha256 199e38ca...). `touch-receipt-736.json`,
`touch-receipt-844.json` and the frame 03 and 07 pictures are replaced with
this run's. The rattlesnake's strike now names its venom from data:
"(poisoned — rattlesnake venom. Find an antidote.)". Frame 07 at 736 is
readable on one screen.
