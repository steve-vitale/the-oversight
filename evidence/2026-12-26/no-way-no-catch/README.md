# An animal with no way through to you cannot run you down

**Fault** (w5, missed-count at 736): a tiger two squares wide stood 2 paces off behind trees
for the rest of a 60-step run. The bearer pressed the run 8 times; each time it was refused,
"it never stops", and the tiger never touched them.

**Change** (`src/js/fightChoices.js`, `comesTo`): the run now asks whether the animal's whole body
can walk to where some blow of its reaches you. One search answers the button and what happens.
No way: it does not catch you, and the button says so. Caught: it stands only where it could
have walked. Before, it was put on the nearest free square beside you, through the trees.

On 200 wooded boards with a tiger and a bearer who waits: 88 stood off. The run now gets
clear on 82 of them, 66 with no way at all for its body and 16 where only its corner
measure keeps it from landing a blow. On the other 6 it reaches the bearer and the fight goes on.
The woods are thicker than most ground: this shows what happens, not how often.

**Not shared:** a villager who runs simply leaves (`tbVillagerTurn`); nothing chases them.
The classic grid's step off the board's edge has its own chase and is unchanged. Its "Run for it"
button does not show beside the choice card, even with the bearer on the edge.

**Cost:** 0.2 ms a search against about 10 ms for the whole card, on the machine this was made on, not a phone.

**What rests on today's reach.** The button asks the same function the blow does (`tbBlowGap`
in game.js). For an ordinary wide animal that measures from its top left square, so a tiger whose
flank is 2 off reads as 3. **On 629e334123, 16 of the 82 rest on that and will change when w15's reach
from the nearest part joins:** there it will reach the bearer, and the run will say so. The test
stands an animal at every place around the bearer and wants the button and a real blow to agree,
whatever measures it.

## The button said "safe" about animals that were not (found 2026-12-26, before any merge)

The first version (629e334123) knew one kind of reach. The sweep, now
`scripts/godpath/test-run-says-what-lands.js`, shuts every animal off with trees at every
place around the bearer and lets it act wherever the button says "no way through to you".
**16 of 64 ordinary animals hurt the bearer all the same.** Two causes: some blows mark your square
at any distance and were counted as three squares; others belong to the animal's own turn
(the Gavel's verdict, the audit's bill, the chorus line's kick) and are in no attack list.

- Reach is now asked of what the blow itself uses (`tbBlowGap`, `tbPatternCells`). Blows of
  an own turn are in `src/data/monsterBehaviors.json` as `ownReach`: nine animals, measured. The
  sweep reads its animals from the data, so a new one without it fails.
- 72 animals (titans and pieces too), 8,267 boards, 60 turns each where called safe: 2,894
  called safe, none touched, never a titan. The slowest first blow without `ownReach` came on turn 36.
- Shut off but able to hurt you: "It can't walk to you, but can still hurt you. You
  don't get clear", or only "It can't walk to you. You don't get clear" until you know it.
- **Spool** never walks and has no blow of its own. With no swing of yours on its tape the run
  gets clear and says nothing of catching you; with one, it can hurt you from where it stands.
- **The tiger: still 82 of 88** clear; it reaches the bearer on the other 6. An animal that hurts
  you from behind trees is no standoff: it wears you down, but tires, and of those tried
  (Reunion, chorus line; 27 boards) every second press got clear. Tigers and wolves never tire:
  shut off with a blow that still reaches, a bearer who only presses run dies there.
- Still cautious the other way: a few (the belltoad, the mirror stag, the mosquito) are said to
  catch you where trees would in fact have stopped them.
- Not covered: the sweep's bearer is alone and does nothing. Specials that need a party are untested.

## 16 seeds, terms set before they ran

- **Seeds 719301 to 719316**, the road bot of f68a0f3f3b, 180 days. Two arms, each its own frozen
  copy: f68a0f3f3b, and this branch. The game differs in `fightChoices.js` and in `game.js`,
  where the blow's measure became a function with the same answer.
- **Exposure first.** In the "after" arm: fights with ordinary animals in which the run was offered with "no
  way through" at the start of one of your turns, in how many seeds, and in how many of them it was
  taken. A bot that never needs to run says nothing about people. Under 10 taken: what it
  does to a run is reported as unable to say.
- **Apart from that:** how many fights ended by such a run; how runs pressed came out in both arms;
  fights of 20 rounds or more with nobody hurt.
- **In the shared window** (the days both arms of a seed lived): deaths among residents, food in the
  pantry, resident-days. And lost Havens, Tables won, bearers down in ordinary fights.
- Sixteen seeds cannot settle a rate. They are read for anything plainly wrong: a clear rise in
  lost Havens, deaths or bearers down, or long still fights that grow.

## What the 16 showed: unable to say

All 16 pairs were identical (11 Tables, 3 Havens lost, 34 deaths, 26,029 resident-days in both arms).
The road bot leaves a fight by the grid's edge and never presses the card's run: 0 presses in 337
fights. It could not have shown anything about the run. "No way through" was on offer in 6 fights, 4 of
them against the chorus line, where it may have been false.

## Does a bot press it at all? (throwaway seeds, before a second panel)

`playloop` plays fights from the card. On f68a0f3f3b, 719401 to 719408: 116 fights, 9 presses in
3 seeds, 8 of them against the Network's limbs. On c7e95cb256, 719501 to 719504: "no way" on
offer in 1 fight of 52, never pressed. Too few for a second 16 to say anything, so there is none. The
rule rests on prepared fights: the sweep, 300 mixed boards where the button and the outcome must agree,
the tiger's 200, and a real touch on a phone. **What it does to a whole run is not measured.**
