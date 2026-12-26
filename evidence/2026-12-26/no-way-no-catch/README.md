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
flank is 2 off reads as 3. **16 of the 82 rest on that and will change when w15's reach
from the nearest part joins:** there it will reach the bearer, and the run will say so. The test
stands an animal at every place around the bearer and wants the button and a real blow to agree,
whatever measures it.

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
