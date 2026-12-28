# A landmark named where you stand, in the play loop (field lane, C10, 2026-12-28)

**Gap.** The classic cell named a landmark (landmarks.js landmarkCardText:
"A den. Something big sleeps there.", "A den. X guards it.", "A den. Its
guardian is gone; the hoard is there for the taking.", "A wreck: done.").
The play loop's place screen offered only a landmark's choices
(landmarkHereActions), so a den whose guardian was out, a worked place or a
visited hut stood unnamed. Steve: "Why are monster dens a thing if they can't
be entered". What the original has for a den is rouse, its guardian and its
hoard; all three were already offered. Nothing invented: no interiors.

**Port.** journeys `landmarkHereLine()`: a landmark the bearer has found,
on the bearer's tile, in landmarkCardText's words; heard of only, it says
nothing there. playloop.js puts it first in the lesson's line (the place's
lessons follow it), gives way to a body line, a gift's sense line, and to the
standoff while the den's guardian faces you (the standoff names it).

**Proof.**
- `node scripts/test-landmark-playloop.js`: 15 passed (seed 777), quick list.
- Mutants killed: landmark-line-unsaid, landmark-line-heard-said,
  landmark-line-anywhere.
- Browser, trusted CDP touch, 390x736 and 390x844:
  `PLAYWRIGHT=<pkg> CHROME=<chromium> node evidence/2026-12-28/field-landmark/touch-recipe.js <out>`.
  Prepared (labelled in the trace): a new run, the bearer on this world's
  den, found; later, its guardian gone from the world (as if killed). By
  touch: the den is named beside Rouse; Rouse wakes its guardian (the line
  gives way to the standoff); the hoard line beside Take the hoard; Take the
  hoard; "A den: done." 28 passed, 0 failed.
- Failed pilots kept: (1) the scene was set before early-variety.json had
  loaded (it loads on its own after the title shows), so there was no den;
  the recipe now waits for it. (2) While the guardian stood in the standoff
  the line repeated its long descriptor under the standoff's own; the line now
  gives way to the standoff.
- Screens looked at: `shots/den-den-found-736.png`, `shots/den-den-roused-736.png`
  (the standoff, no den line), `shots/den-den-hoard-844.png`,
  `shots/den-den-done-736.png`.

**Follow-up (rouse wording, same day).** The rouse line put the guardian's raw
descriptor mid-sentence ("Then a single eye in the dark. it has been
watching for a while. comes out of the den"); the guarded den's line and the
den's dawn row did the same ("something huge, rooting in the underbrush was
at its mouth"). landmarks.js `_lmGuardName` composes the guardian as a noun
(monsterNoun + articlePhrase, the game's sentence-safe pair): "Then
something comes out of the den", "A den. The toad like a war drum guards
it." test-landmark-playloop (17) and test-den-row (19) assert it (the den-row
assertion changed on purpose: it compared to the raw descriptor); mutants
den-rouse-raw-descriptor, den-card-raw-descriptor, den-row-raw-descriptor
killed. Re-run by touch: 30 passed; `shots/den-den-roused-736.png` is the
re-run ("Then something comes out of the den").

**Left.** The dawn map does not mark landmarks (the classic map's
landmarkBadgeHTML); a mark needs a legend that works on touch.
