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

**Dawn map marks (field round 3).** The classic map's landmark badges
(landmarkBadgeHTML, emoji glyphs with a title) had no play-loop form: the
dawn map marked no landmark. landmarks.js `landmarkMapMarks` gives the
landmarks the bearer knows of and has not finished (heard: told of, not yet
seen); playloop.js draws each as a small diamond in its square's top corner,
clear of a ring at the middle, filled once found and hollow while only heard
of, and frames the map to include them. The key under the map is drawn with
the marks' own shapes (no emoji, no title): "[diamond] a landmark [hollow]
only heard of"; with held rings on the map too, one key carries both
("[dashed ring] held [diamond] landmark [hollow] heard of"), since two key
lines spilled the dawn 22 px off a 736 and an 844 screen (failed pilot kept
in this note). The map gives the key's line back (--who), as it does for the
lines under the route; without that the den picked with a two-line route
spilled 14 px (second failed pilot). A touch on a marked square picks it as
before (Explore): the route says "A den, not yet worked".

- Recipe: `dawn-marks-recipe.js` (same command shape). Prepared (labelled):
  a new run at dawn; this world's den found (landmarkArrive, the squares
  walked to it lit) and a second landmark heard of from a wayfarer; in the
  "both" scene a held place told of. 38 passed, 0 failed at 390x736 and
  390x844; trace `dawn-marks-trace.json.gz`.
- Node: test-landmark-playloop (21): no mark for a landmark nobody knows of,
  hollow when heard of, filled when found, gone when finished.
- Mutants killed: landmark-mark-when-done, landmark-mark-heard-as-found,
  landmark-mark-unknown-shown (node); dawn-landmark-key-gone,
  dawn-landmark-marks-undrawn, dawn-landmark-key-no-room (this recipe). The
  rings' own key without landmarks is unchanged (dawn-ring-key-gone still
  killed by screen-truth x-ring-key).
- Screens looked at: `shots/marks-dawn-marks-736.png`,
  `shots/marks-dawn-den-picked-736.png` and `-844.png`,
  `shots/both-dawn-both-keys-736.png` (and the 844s).
