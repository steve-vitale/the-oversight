# Leaving a titan ends the assault, and says so first (w14, 2026-12-24)

Before: "Run with what you carry" said only "You get clear." and the grid's edge
button "It may follow." In the 32 reach runs the bearer crossing the edge ended
21 assaults on a titan or a piece of its march.

Now one sentence is added, only where leaving really ends the fight:

| Fight | Line | What the code then does |
|---|---|---|
| march (Network piece, Finale crew or credits) | The assault ends here. It keeps its wounds; your blades fall back with you. | muster holds, wounds stay |
| Network march, fewer than 5 blades would be left | The march ends here for good: too few blades are left to go on. | the key is lost |
| any other mustered titan (Herald, Nielsen, the Finale itself) | The assault ends here. It keeps its wounds; the muster breaks up. | the muster is spent, wounds stay |
| titan not hurt | the same without the wounds | |
| no living blades with you, or an ordinary fight | nothing | |

It mends part of its wounds each dawn, as before; the line does not say so.
Titans do not wander: they are met through a muster, or alone when nobody in the
region is left to send (no blades, so no line).

An edge it would follow you over keeps "It may follow.": the fight goes on there.
On the phone the sentence was first cut to two lines ("The assault ends here. It…").
The way out is now read whole; that also uncuts the older "It stays at Haven" note.

Proof: `scripts/godpath/test-assault-leave-note.js` (each claim checked against the
real crossing; controls), mutants assault-note-*, and
`scripts/world-truth-browser.js --scene assault` at 390x736 and 390x844 (prepared scene).
The grid's edge button was read by drawing it into that page, not met in a grid fight.
