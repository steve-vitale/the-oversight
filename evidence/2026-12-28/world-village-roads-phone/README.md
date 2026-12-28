# A feud or a burned village, said at its fire (world lane, 2026-12-28)

The lead asked for one phrase on the village card. It reads from roads.js `villageFeuding` and `ov.disarray`, and shows only when the bearer knows it.

**What changed:** playloop.js, a hook in the village block. At another village's fire, under the place name, the screen shows one of two phrases:
- "At feud with <other>: they raid each other", from `villageFeuding`. It names the other side of the feud, whichever side this village is on.
- "Burned and in disarray: nobody holds them together", from `ov.disarray`, while it lasts. Haven's plunder or a titan led through their land sets it.

It is said only where the village card shows (a fire the bearer has seen, which is the card's own fog gate). It is never a button. The classic showed feuds only in the fire's sow-feud picker; this is the first place a player sees one standing at the village.

**Proof:**
- `scripts/test-village-roads-playloop.js` (quick) passes 10/10 on seeds 7, 3 and 42. Its controls cover:
  - a village at peace;
  - a feud between two other villages;
  - a feud or disarray that has run out;
  - a fire the bearer has not seen.
- Mutants killed:
  - village-roads-feud-unsaid;
  - village-roads-unseen-said;
  - village-roads-wrong-neighbour (survived at first; the test then gained the other-side check);
  - village-roads-disarray-forever.
- Browser, trusted touch: `scripts/screen-truth/world-village-roads.js` passes 5/5 at 390x844 and 5/5 at 390x736. A touch on Sit & talk keeps the phrase, and the screen fits.
  - Shots: world-village-roads.png, world-village-roads-talked.png and the 736-* pair.
  - PREPARED: the bearer is placed at the first village's fire, and the feud is set as sowFeud records it.
