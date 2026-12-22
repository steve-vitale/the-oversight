# Known greens only: the stay's second choice, on a phone (w10, 2026-12-18)

Steve's call Q5 (c), accepted by him with this round's recommendations: a
stay gets a second card, "what to take", known foods only. The lead chose the
form (a): a second card per stay.

## What changed

- `doAction('forage', {cx, cy, knownOnly: true})` (game.js): the sweep takes
  only what you know is food and leaves the rest standing: a species you know,
  a bush you have recognized, nothing marked avoid, and no deadfall. Cells it
  skips are not picked and do not start to regrow.
- `fieldChoices` (fieldChoices.js): beside each "Work the ground until X"
  there is "Take only known greens until X" with the promise "Leaves the
  unfamiliar standing" and the same cost. It shows only where the safe ground
  holds both greens you know and greens you don't. Where the two cards would do
  the same thing, it is not shown. `fieldDo('known:N')` is the same stay as
  `work:N` with the knownOnly sweep. The account ends "The green you know here
  is worked." when it runs out.

## Proof

- `scripts/godpath/test-forage-work.js` section 7 (on quick): 34/0 on seeds
  9101, 7 and 42.
  - On mixed ground (a known patch, a half-known patch and an unknown patch)
    the card is offered for both lengths.
  - It takes every known cell and leaves all 16 unfamiliar cells standing,
    including the ones inside the half-known patch.
  - Nothing unnamed goes into the bag, and the account says why it stopped.
  - Control: `work:1` on the same ground takes everything.
  - Ground that is all known, or all unknown, gets no second card.
- Mutants, all killed: known-greens-takes-unknown, known-greens-route-ignored,
  known-greens-card-always and known-greens-card-never.

## Phone pass

Run at 390x736 and 390x844 with headless Chromium as a phone: touch, coarse
pointer, no hover, DPR 2. Every tap is a trusted CDP touch at the control's
centre, refused if the control is off screen or covered. Swipes are slow and
only inside the More here list.

- **Prepared scene (labelled):** a new village with the map marked known, and
  a plan whose first stop offers `known:N`. The stop was found by reading
  fieldChoices with the bearer set there, then put back. Monsters on that stop
  were cleared, the game was saved, and the pass entered by Continue.
- **Stages, 6 per height, 0 page errors:**
  1. dawn map
  2. dawn choice
  3. the place with the four stay cards (More here)
  4. the stay worked, with its account on the place line
  5. the pack
  6. back on the place
- **Taps:** 13 trusted touches at 736 (`known:1`, until midday) and 14 at 844
  (`known:2`, until dusk).
- **Page scroll:** none at any stage. The place stays inside the frame.
- **Card:** one line of label plus one line of promise, 52 px tall, the same
  as the work cards. All four stay cards are on screen once More here is open.
- **Account:** at both heights it read "You work 1 patch. Into the bag: 4
  Stinging Nettle. The green you know here is worked." That is two lines, with
  no clamp overflow.
- **The pack after the stay:** no unknown lumps.
- **Back on the place:** the unfamiliar patches are still standing ("Forage
  the green: 2 unfamiliar, a tree"). The known cards are gone, because the
  ground no longer holds both kinds.

`summary.json.gz` holds:

- the recipe source;
- both traces: frames, rects, controls, touches, and the sha256 of each loaded
  response;
- the screenshot hashes.

The raw shots are kept on D:.

Browser emulation is not a physical iOS or Android check.

## Taste question for Steve

The card shows wherever the ground is mixed, even when only one known patch is
left, as here. That makes the stay one sweep long. It could wait until the
known green fills two patches or more. It was left as is because the promise
does not claim more than that.
