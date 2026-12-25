# A begun march on the Network ends honestly (w14)

Nobody new may join the march once it has begun. Before this, a march sent home
by the bearer was left with no people, never marked lost, and the screen said
"Sound the call again when the coalition is real." That call is always refused.

Now the row says it ends the march and there won't be another, asks twice, and
ends it as any lost march ends (networkLose). Other ways into the same hole:

| How the march runs out | Before | Now |
|---|---|---|
| Sent home by the bearer | stood unmarked for the rest of the run | ends on the second tap |
| People leave hungry, or die at home, until under 5 are left | the same | that dawn says it can't go on; the next ends it |
| Under 10 left for the heart, which asks 10 | the same | ends when the heart is next: after the last limb falls, after a failed try, or the dawn after it is told |
| Under 10 left with other pieces still to fight | not said | goes on; camp and council say the heart is out of reach |
| Most are too hurt to go in | rest mends them | unchanged: not an end |
| An older save already sent home | silent | told at its next dawn |

**The count can't come back up**, so ending it takes no win that was still
possible. Two places in the game add people to a muster, the call and Haven's
commit, and both refuse a begun march. People badly hurt, or away, still count.
Somebody who has left Haven is struck off for good at each dawn, which the game
already did, so coming back changes nothing. test-network-end shows each.

**The player sees it coming.** First light says so when the number falls within
two of what the next piece needs, or under the heart's ten ("down to 6"), while
the camp can still be fed. The first morning there are too few says "The march on
the Network can't go on with this few", and that they go home tomorrow; the
council says the same that day. A piece fought and lost, or won, with too few left
still ends it on the spot, as it did (`warned-736.png`).

A muster that has not begun its march, and every other titan's, works as before.

Proof: scripts/godpath/test-network-end.js, 40 checks on seeds 7, 11 and 42;
9 mutants, all killed; full screens 267 of 267. Phone: scripts/screen-truth/k-network-end.js at 390x844
and 390x736; the pictures are of a prepared march, not one reached in play. The
sentence "they bled for a fight that never came" in over-844.png has since been
taken out for a begun march, since they did fight.
How often a run falls into this has not been measured.
