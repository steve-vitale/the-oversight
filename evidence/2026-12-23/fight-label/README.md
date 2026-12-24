# The fight's labels cleared of the creature (w14, 2026-12-23)

At 390x736 the "Your turn" label covered the creature's head. The label row
sat 52px down the scene to leave room for a menu button the fight screen does
not have. It now sits at the scene's top edge, and the creature's head stays
below it: a tall one stands lower, and only if that is not enough is it drawn
smaller. Nothing else in the fight form changed.

`scripts/fight-label-browser.js` measures the drawn boxes in the page for
three sizes at seven positions, at 736 and 844: 42 of 42 clear. Control: the
fight screen before this change fails 26 of 42. The scenes are prepared (a
monster is set on a square); the art's size is stood in for the big ones.
