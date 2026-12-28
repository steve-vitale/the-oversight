# The Long Way Home in the play loop (world lane, goal C7, 2026-12-28)

Steve, 2026-12-28: "It's the new version, simpler than the original to access and play, but without losing and of the depth below the surface."

Before: leaving Haven was reachable from Around Haven on Haven's grounds (the classic `doContextAction` two-tap `leaveTap`), but once the party was on the road `playloop.js` bowed out to the classic map. Now `src/js/playloop-nomad.js` draws the road as one play-loop screen from the same state and taps: the leg's region, who each one seeks there (the leg's `kinNames`/`kinOwners`), the legs ahead, the party, the food and how long it lasts (`nomad.upkeep`), strangers' foraging in words (`nomadWild.strangerForageMult`), the road's decision as the card (havenLife `kin`, `roadvillage`), Move on and Settle (`moveOnTap`/`settleTap`, two taps each), Wait, and Make camp (the day run out on `endDayPart`, then `sleep`). A beat the game opens on the road stands alone, with no road verbs under it.

Found and fixed on the way: leaving called `tableFail('left')` on a Table never sat at, which opened the Table's rock-bottom sitting instead of the road (screenshot taken before the fix not kept; the node test and mutant `nomad-leave-fails-table` hold it). `nomad.start` now falters only a sitting in progress.

## Proof

- Node: `scripts/test-playloop-nomad.js` (23 checks, quick list). Mutants killed: `nomad-road-classic`, `nomad-road-found-still-sought`, `nomad-move-shut`, `nomad-leave-fails-table`.
- Phone, trusted touch: `PLAYWRIGHT=<pkg> CHROME=<exe> node scripts/phone-nomad-browser.js` 28 passed, 0 failed at 390x844 and 390x736 (`trace.json`). Prepared: the leave gate (`nomad.canLeave` stubbed ok); everything after is the game's own: leave (two taps), the road between legs, Move on into the first leg, the village of Plumgrove met and walked away from, a night (and the show's beat that opened overnight, answered), Settle (two taps), the road ended `settled`.
- Failing control `--control-classic` (the layer removed): leaving hands the road to the classic map, the road screen never shows (`control-classic-trace.json`).

## Seen, not changed

A Haven beat (the show's "audit of plates") opened while the party was on the road. That is the show's own scheduling (long lane), not the road's; the road screen gives it the room.
