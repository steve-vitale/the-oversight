# C44: the stranger's beam on a standoff leave (lane fights, 2026-12-28)

Read-only. No game or policy change. The holdout deaths at 27123 (day 41, root 2e85f961f6 tip) and
27117 (day 49, tip plus the bot fix 020fbba76e) were traced again with a read-only beam hook
(apBeamHit before and after). The traces and say logs are outside the repo (D:/owtmp/goal/fights-out/hold/b27123, b27117).

## What the hook saw

| seed | day | who | HP before | max | beam-resist pieces | dealt | after |
|---|---|---|---|---|---|---|---|
| 27123 | 41 | bearer | 113 | 130 | 0 | 122 | dead |
| 27123 | 55 | villager | 90 | 110 | 0 | 99 | dead |
| 27117 | 49 | bearer | 134 | 160 | 0 | 153 | dead |
| 27117 | 71 | bearer (the next one) | 130 | 130 | 0 | 117 | 13 (the floor) |

## The lead's three questions

1. **Is the raised beam shown before the choice to leave?** Yes, on the standoff screen, not on the fight card.
   - Before the leave: standoff.js leaveOf, "Armed, and you in their sight: they raise it as you turn".
   - After a raise: "Their weapon is raised at you. Break their line first".
   - The raise line itself: alienPlayers.js strangerRaise, "(It fires on their next turn: get out of their line, behind something solid.)".
   - The sequence at 27123, day 41: they raise; cover breaks the line ("They lower the weapon"); the cover still leaves you seen; the journey walk turns to go (journeys.js standoffTryLeave, kind raise) and they raise again; the bot's next press leaves it in the line; it fires (strangerTurn), and the fight opens on that beam (strangerFight).
   - The fight card gets no turn before that beam. The press that would have broken the line was on the map.
2. **Does that hit go through wornDamage, armor and body guard?**
   - wornDamage: yes, with the body passed (alienPlayers.js apBeamHit).
   - Body guard: yes, inside wornDamage.
   - Normal armor: no, by design ("The beam doesn't care about your armor"). Only beam-resist pieces count, x0.7 each (apBeamResistPieces).
   - Size: 0.9 to 1.1 of the target's whole health.
3. **Is a one-shot from full health on a leave intended anywhere in canon?** No, and it does not happen. BEAM_FLOOR (0.1) holds anyone at 90% or more on 10% of their health. 27117, day 71 shows it: 130 of 130 left 13. Both bearer deaths started under 90% (87% and 84%), where one beam kills.

## Verdict

No game defect: the warning is shown before the choice, the hit is routed as written, and the floor holds as written.
What remains is a design question, put in docs/OPEN-QUESTIONS.md: should a beam that leaves 10% at 90% health kill outright at 87%?
The bot turned to go after the screen warned it; that is how it plays, and it was not changed.
