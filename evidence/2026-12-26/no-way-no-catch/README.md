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

## 16 seeds, terms set before they ran

- **Seeds 719301 to 719316**, the road bot of f68a0f3f3b, 180 days. Two arms, each its own frozen
  copy: f68a0f3f3b, and this branch. The only game difference is `fightChoices.js`.
- **Exposure first:** runs pressed, by outcome (clear, caught, clear because it had no way),
  and in how many seeds. If "no way" comes up in under 10 presses, what it does to a
  run is reported as unable to say.
- **Then:** fights with ordinary animals that ran 20 rounds or more with nobody hurt, how each ended,
  bearers down in ordinary fights, lost Havens, Tables won, resident-days.
- Sixteen seeds cannot settle a rate. They are read for anything plainly wrong: a clear rise in
  lost Havens or bearers down, or long still fights that grow.
