# One screen with a card up: the mustered evening and the person card (w12)

Branch agent/w12-fit, from the lead tip ae4c4ad5d4.

The request (lead, 2026-12-21): two cards ran past one phone screen at
390x736. The mustered evening card measured 803 px and the person card
743-762 px. Steve's rule: "One mobile screen". Only explicitly opened lists
scroll.

## What changed

- **The evening holds to the screen** (`src/css/playloop.css`, "ONE SCREEN
  WITH A CARD UP"). This applies when a card with its own choices is up.
  - The scene gives way first, down to 88 px.
  - Then the card's choices scroll inside the card, keeping at least two
    rows.
  - The card's words, the title, the evening line and "Go to the fire" never
    shrink. No content is cut.
  - If even that is not enough, the pad scrolls, so nothing is ever out of
    reach.
- **The person card puts what is happening now first** (`havenLife.js`
  `havenPersonActs`). "Stand up to X" comes first and Confront (the story
  they carry about you) second. Every other verb keeps its order, so both
  are on screen at 736 without hunting.
- **The muster card's neighbours at the door read in words**: "a party" or
  "2 parties". Before, it read "2 party".

## Receipts (trusted touch, prepared scenes; recipe `fit-phone.js`)

Two trees, each at 390x736 and 390x844:

- `lead/`: this branch.
- `with-w13-r4/`: a `git merge-tree` of this branch with agent/w13-r4
  92f8ed9ee9. That merge conflicts with the lead tip in playloop.css,
  havenLife.js and playloop-haven.js:
  - playloop.css: both sides kept;
  - the two JS files: w13's side taken.
  - The same change was applied on top. w13's Confront row is the long
    "Confront what they have been saying" with its causes line.

Scenes:

- **M, mustered evening (prepared).** A wave-4 monster one tile out (at the
  fence), and two neighbour parties at the door.
  - The page is 736 tall and "Go to the fire" ends at 714.
  - The first two choices are whole.
  - "Stand down" tapped by touch releases the muster.
- **M long (stress).** A longer noun and feel injected through musterKnown.
  This is a six-line body, longer than the 803 px case. It still fits:
  - the scene gives way;
  - the first two choices are whole;
  - the third scrolls in the card.
- **P, person card (prepared).** A hold the lead knows of, and a story
  about the lead that the payer carries.
  - At both sizes, Stand up and Confront are whole on screen as the first
    two rows, and the card fits.
  - Stand up tapped by touch ends the hold.
- **Regression.** The dark-pulls recipe (people sheet, card, fewer-mouths
  ask, merit ask) passes 9/9 at both sizes on this branch, and every screen
  fits.

## Tests

- `scripts/godpath/test-person-card-now.js` (quick). Stand up first,
  Confront second, the rest in order with none lost; controls for a card
  with neither; the muster's party count in words.
- Mutants `person-card-now-unsorted` and `muster-help-party-count` are
  killed.
- The layout itself is a browser property, so the receipts above are its
  proof. Node does not render CSS.
- w11's blocked-choice style (`.pl-choice:disabled` / `.dim`) is left to
  agent/w11-fire.
