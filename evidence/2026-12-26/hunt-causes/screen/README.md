# The hunt strike from causes: trusted-touch receipt

Agent tool run, w13 2026-12-26, on agent/w13-hunt-read (80ae6c7d9e and the
recipe's scene fix). Recipe: `../hunt-touch-r1.js`. Run it like this:

    PLAYWRIGHT=<playwright pkg> CHROME=<chromium binary> node evidence/2026-12-26/hunt-causes/hunt-touch-r1.js <outDir>

## The setup

- **Browser:** headless Chromium phone at 390x736 and 390x844, touch on,
  service workers blocked. A disposable loopback server sends this checkout
  with no cache.
- **Prepared scene (labelled; Game API):**
  - a seeded Math.random;
  - a new village, the bearer departed, the play loop on, saved;
  - reload, then Continue and Set out by touch.
  - At the first stop the ground near you is made open grass. One animal at a
    time is set down one pace off.
- **Touch:** every game input after the prepared scene is
  `page.touchscreen.tap` at the control's centre. Each tap is refused if the
  control is off screen or covered, and it must land on the control meant.
- **What each frame records:** the chip words, and the band from the game's
  own dry read, `encStrikeBand(encStrikeRead())`, as an observation only.
  After Strike is tapped, the frame records whether a kill landed, seen
  through an observing wrap of landKill.

## Results

The results were the same at both heights. Every touch was trusted and
`servedMatchesDisk` is true (sha256 of encounters.js, fieldChoices.js and
playloop-field.js as served).

| Scene | Chip shows | Band | After Strike by touch |
|---|---|---|---|
| calm box turtle | "Hasn't seen you · a clean shot · 1 pace" | clean | killed |
| calm cottontail | "Hasn't seen you · a hard shot · 1 pace" | hard | missed (tally) |
| wide-awake deer | "Knows you are there · teeth bared · it will bolt at your move · 1 pace" | miss | it bolts |
| calm deer | "Hasn't seen you · too big for bare hands · 1 pace" | miss | "You can't take a deer with your hands." |

The recipe checks four things:
- each chip shows its band's word;
- a clean shot kills;
- a sure miss never kills;
- the run holds at least one clean shot and one sure miss.

The pictures are `touch-01-clean-shot-*.png` and
`touch-05-bolt-at-your-move-*.png`. The page did not scroll in any frame.

## The pilot (kept)

`touch-pilot1-*.no-clean-scene.json` comes from the first run, which had no
failure. Its scenes were the cottontail and the two deer, so it never showed
a clean shot. The box turtle scene and the clean/miss check were added after
it.

## Seen, not changed

- The wide-awake deer's chip also says "teeth bared". That comes from the
  close-reaction read (close-read): an animal that is not a biter still bites
  when it is at least 0.9 alert or cornered. A biting deer may read oddly.
  It is left as it is for Steve's eyes.
- On that deer, the Grab row says "Too much animal for bare hands", while
  the chip says "it will bolt at your move". Both are true. The chip names
  the first cause that ends the strike (the flinch comes before the size
  check).
