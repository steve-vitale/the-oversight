# Three beasts that did not do what they say (w15, 2026-12-27) [needs-eyes]

The lead's order, not Steve's: build what the Influencer, the Audit and the Strike already
promise, and give the Timeslot's "slot" a meaning on the board, so that dodging it for 63 to 75
rounds at no cost is no longer the best way.

## The Timeslot: what the slot is

What the game says about it (monsters.json): "A giant TV guide — the highlighted slot shows where
you're going next ... Always readable, always in advance." "It moves the fight." Its weak points are
"own the venue" and "get bumped: be so boring the show moves you to a better slot", and what it fears
is boredom. Until now "where you're going" was only a line of text. You never went anywhere, and it
would move a dull act to the harmless daytime slot again and again, for as long as you liked.

So:

- **The slot is a place.** When the guide highlights, a round ahead, the squares its own blow covers
  light up. When the page turns, you are put down in them, wherever you had got to.
- **Own the venue and it cannot move you.** That costs the action, as before, and still ends at the
  next reschedule. Now it buys something you can see.
- **A show moves a dull act once.** Two still turns and you are bumped to the daytime slot, as before.
  Dull once more and it closes the guide and goes: a quiet way out with nothing won, the way the Focus
  Group walks out on you. It still waits for a blow already wound up.

So each time the page is about to turn you choose: hold the ground, go and fight from its face, or
bore it into leaving.

Drills, seed 5, the learned player's bot, 16 prepared fights each, the join before (b1df8ce10b) and after:

| Play | Before | After |
|---|---|---|
| You still, two friends striking | won 16 of 16 for no health, 30 rounds (most 64) | it leaves in 8 rounds, nothing won |
| Alone, still except in the daytime slot | 3 died, 13 not over in 80 rounds | it leaves in 12 rounds, nothing won |
| Head-on, alone | won 16, 28 health, 33 rounds | won 16, 28 health, 33 rounds; 10 steps out of its blow (none before) |
| Head-on, owning the venue | won 16, 29 health, 35 rounds | won 16, 30 health, 35 rounds; 9 steps |
| With two friends | won 16, 12 health, 16 rounds | won 16, 12 health, 16 rounds; 4 steps |

("You still" is a bearer with 100,000 health who only holds. The rest have 100, a machete and hide.) A learned
player still wins head-on for little: what changed is that the far side of it is no safe place, and
that doing nothing no longer wins.

## The Influencer

Its followers were a number. The spawn and drain calls had names that exist nowhere. They now come
onto the board as the Focus Group's eyes and the ad break's sponsor do, with the figures already in
the code (30 health, 5 to 10 a blow, four at most). What sharpens its blow is how many still stand, so
"kill the followers first" works. Favor goes out of the fan club that loves you most, one for each
follower each round, by the game's own favor field. Out-entertaining takes the nearest ones off the
board. When it falls or goes they wander off, as the union rep's picket line does.

## The Audit and the Strike

Both read `scholar.packKcal`, which nothing ever set. The Audit always took 20 health and never food;
the Strike never asked for food at all. The Audit now takes 500 kcal of the food you carry, or the 20
health if you have less. The Strike asks for 2,000 kcal only if you carry it, and for your tool only if
you hold one, and each demand has its own button. Three more things there were said and not done:
the stillness was never counted (one press ended the fight at once); the tool was looked for in a list
that does not exist; and what the Audit taxed was never taxed.

| Ten fights each, seed 5 | Before | After |
|---|---|---|
| Influencer, alone | won 1, died 9 | won 2, died 8 |
| Influencer, two friends | won 10, 9 rounds, 1 friend dead | won 9, died 1, 12 rounds, 2 friends dead |
| Audit, alone | got away 9, died 1 | the same |
| Audit, two friends | won 1, 15 friends dead | won 0, 13 friends dead |
| Strike, alone and with friends | won 10 | won 10 |

## Found on the way

- Your own strike reaches the damage rules with no name on it, only as "you". Every wave-5 rule about
  your strikes asked for the name and passed them by: tired, a dramatic entrance, the Rerun's messages
  to yourself, owning a venue. Fixed, in one place.
- **Not switched on:** the Reunion's "repeat a strike and it weakens" misses your strikes for the same
  reason. It has no floor and nothing in a fight resets it, so switching it on as written would leave the
  twentieth strike at a twentieth of its strength. That needs a decision first (docs/OPEN-QUESTIONS.md).

Proof: scripts/godpath/test-beast-faults.js (54 checks, eleven failing controls), eleven new mutants;
scripts/phone-slot-browser.js (trusted touch at 390x736 and 390x844, a Continue in the middle), shots in shots/.

Away from Haven a fight is played without squares on screen, so there the warning is a line under the
beast: "NEXT: LIVE STUDIO, and it sets you down right under it." On the board view the squares light up.
