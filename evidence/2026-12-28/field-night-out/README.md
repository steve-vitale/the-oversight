# A night out in the play loop (field lane, C4, 2026-12-28)

**Gap.** The engine always let the bearer sleep rough anywhere (game.js
sleep / sleepPreview: the cold ground, a fireside, a tent), and the classic
view had Sleep on its lower menu wherever you stood. The play loop's place
screen had no night: a bearer out after dark could only walk home through it.
Set up camp went to a browser `confirm()` (app.js doContextAction), and Pitch
tent was offered on the bearer's own square, where pitchTent refuses every
press ("on top of yourself").

**Port.** journeys `nightOutRead` / `nightOutDo`: past dusk, out, not in a
fight, the place offers Sleep here / Sleep by the fire / Sleep in the tent,
the bed read through sleepPreview at the bed (a tent standing here; the bearer
steps to it), the warnings in a few words (the whole line is said by sleep).
At night it leads; at dusk it follows the place's first choice. Never forced:
Head home stays. Set up camp asks on the play loop's own card with the classic
confirm's words and campAbandonLoss; Not now cancels. areaActions never puts
Pitch tent on the bearer's square.

**Proof.**
- `node scripts/test-night-out.js`: 19 passed (seed 777), quick list.
- Mutants killed: nightout-never-offered, nightout-tent-ignored,
  nightout-promise-from-where-you-stand, nightout-no-step-to-tent,
  nightout-too-late-slept, nightout-tent-on-yourself, nightout-warn-unsaid.
- Browser, trusted CDP touch, 390x736 and 390x844:
  `PLAYWRIGHT=<pkg> CHROME=<chromium> node evidence/2026-12-28/field-night-out/touch-recipe.js <out>`.
  Prepared (labelled in the trace): new run, the bearer on the nearest wild
  ground at dusk, a packed tent, four branches and a lighter in the pack. By
  touch: Sleep here offered; Pitch tent; the row turns to Sleep in the tent;
  Start a fire; Set up camp asks on the screen; Not now; Make camp; Sleep in
  the tent; the next morning out on the same ground.
- Failed pilots kept in mind and superseded: (1) the swipe helper waited on a
  missing row for minutes (stopped); (2) Pitch tent did nothing: it was offered
  on the bearer's own square (the areaActions fix above); (3) a swipe's
  momentum moved the list under the tap (Pitch tent pressed Start a fire), and
  the row's warning ran five lines at 844 (warnShort fix). The helper now
  waits for the list to stop before tapping; (4) after a swipe in the list
  the next tap was eaten by the glide (no click fired, the camp card never
  opened): the helper now taps the place title first to stop the glide, then
  the row. Final run: 32 passed, 0 failed (both heights).
- Screens looked at: `shots/nightout-dusk-offer-*.png` (the offer at dusk),
  `shots/nightout-camp-ask-*.png` (the card fits 736), `shots/nightout-camped-*.png`,
  `shots/nightout-morning-*.png` ("Dawn. You wake rested.", out on the ground).
- `touch-trace.json.gz`: every touch, tap target and click.
