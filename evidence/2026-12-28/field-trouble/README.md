# Trouble that will not go around, in the play loop (field lane, C4, 2026-12-28)

**Gap.** The classic panel (app.js renderPanel) met a pending encounter three
ways: a thing in the tent with you (faceTentIntruder: out through the flap,
the fight at arm's length), a scavenger drawn by the feast's smoke
(faceFeastDraw, or let the watch drive it off: driveOffFeastDraw), and one out
of the thicket (startCombat). The play loop's trouble card had one Face it, a
plain fight from across the clearing, for all three; the watch never drove a
feast's scavenger off. A night out in a tent (the commit before) now reaches
the tent case.

**Port.** journeys `troubleRead` / `troubleDo(id)` read the case and call the
engine's own function; playloop.js troubleCard draws its choices
(`data-pl-trouble`). No new rule: the words are the classic panel's.

**Proof.**
- `node scripts/test-trouble-playloop.js`: 16 passed, quick list.
- Mutants killed: trouble-tent-plain-fight, trouble-feast-no-driveoff,
  trouble-feast-face-unspent.
- Browser, trusted CDP touch, 390x736 and 390x844:
  `PLAYWRIGHT=<pkg> CHROME=<chromium> node evidence/2026-12-28/field-trouble/touch-recipe.js <out>`.
  Prepared (labelled in the trace): (1) out at night inside a pitched tent, a
  pending intruder set in the tent (pending encounters are not saved, so it is
  set after Continue); (2) at Haven, an armed feast (prog.feastSurge,
  grantFeastBuff) whose smoke draws a scavenger. By touch: Face it from the
  tent starts the fight out of the tent at arm's length; Let the watch drive it
  off ends it with no fight, nothing pending and the feast still in you.
  30 passed, 0 failed.
- Failed pilot kept: the first run overflowed the tent card by 1px at 736 (the
  choice's note wrapped to three lines); the note is now shorter ("Out through
  the flap, it close behind").
- Screens looked at: `shots/tent-tent-card-736.png`, `shots/tent-tent-fight-844.png`,
  `shots/feast-feast-card-736.png`, `shots/feast-feast-after-844.png`.
- `touch-trace.json.gz`: every touch and tap target.

**Hook edit outside the lane.** `scripts/scatter-browser-proof.js` presses the
trouble card's Face it by `[data-pl-trouble]` (was `[data-pl="face"]`).
