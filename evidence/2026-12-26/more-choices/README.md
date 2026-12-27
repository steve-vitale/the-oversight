# More choices stays on one phone screen

Opening "More choices" in a fight ran the page past the screen: 168 to 181 px at 390x736
with six rows folded, 146 to 159 at 390x844, and about 900 in a full fight. Ending the turn
and running went off the bottom with it.

The opened list now takes the height the screen has left and moves inside it, as the list
of aims already did. The place name steps aside while it is open. "More further down." shows
until the end of the list does. A press that starts on one row and ends on another, because
the list moved, does nothing.

One thing beside it: with two beasts about to strike, the second warning was cut off at the
second line, on the front of the card too. Both are now read whole, and the last thing said
gives up a line for them.

Measured by touch in prepared fights, `scripts/fight-more-browser.js`, 78 of 78 at 390x736
and 390x844: the Algorithm, the Eater, and the fullest one we could make (the Eater, four
more like it with blows coming, three of yours, nine gifts, 16 to 18 rows). `--control`
gives the list all the room it wants, as before, and fails. The green list holds the same
rule in `test-fight-every-aim.js`; the mutant `fight-more-runs-off-the-screen` breaks it.
A headless phone browser, not a real phone.

The first row is whole in view before any scrolling in all six fights. "More further
down." and the fade at the foot show there is more below.

The check for the list of aims, `scripts/fight-aim-browser.js`, failed by chance here and
on the branch this was built on, always for want of a "Close in" to the west. In some runs
something on that ground blocks the way. The music drew from the same dice, so the ground
changed with how busy the machine was. The fights are now laid on open ground, on the
dice that `screen-truth-check.js` keeps for the run alone. The check itself is as strict as
it was. On open ground it passed six times in six on each of the two trees, and with the
run's own dice ten in ten at 390x736.
