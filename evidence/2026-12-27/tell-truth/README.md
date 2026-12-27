# The fight card tells where a blow lands, and offers each choice once

On agent/w8-tell-truth from the joined close-reach head d93d170639 (the lead's order, step 3).

## (a) A blow re-aimed at the nearest, with you the nearest

The belltoad's Lunge (a `single` blow, re-aimed at whoever is nearest as it lands) with one
of Haven beside you read "winds up Lunge for whoever is closest: you, just now" and never
said it lands where you stand, then landed on you. `clearSquare` promises nothing for such
a blow when allies are near, because a step changes who is nearest. Where you stand now, the
nearest is known (`goesFor`, the engine's rule), so `fightChoices.js hereNow` reads the
blow's squares from that person. The line now says "at where you stand, for whoever is
closest: you, just now". The Herald's own words say "You are standing in it. It goes for
whoever is closest: you, just now."

## (b) Back off twice

`playloop-fight.js pickMain` puts what you know works up front, then added Back off again in
its own place. A choice already up front is no longer added twice.

## Proof

- Scenes `k-lunge-tell` and `k-card-once` (scripts/screen-truth/k-tell-truth.js): 6 of 0
  each at 844 and at 736. Controls on the old fightChoices.js and playloop-fight.js fail
  at both heights: the line read "It winds up its attack for whoever is closest: you, just
  now", and the card showed `move:back, move:back, ...`.
- `test-fight-tell-where.js` has a third meeting that replays the first one's draw with the
  party beside you. It passes 5/0; on the old fightChoices.js it fails "never silent about
  one that lands on you" (belltoad round 17).
- New `test-fight-card-once.js` passes 2/0 and fails on the old playloop-fight.js.
- Mutants `tell-closest-lands-unsaid` and `fight-card-back-twice`, both killed. Two catalog
  mutants whose code moved were rewritten at the real site, `fight-tell-where-backwards` and
  `herald-warning-hides-whom`, both killed.
- `test-fight-tell-whom` 8/0, `herald-omens` 17/0, scene `herald-omens` 8/0 at 844 and 736,
  `k-close-reach` 7/0 at 844 and 736.

## The Choir Toads that never came closer (dps-race-r1, quarantined)

The quarantine note for `scripts/test-dps-race-r1.js` says seed 46's three Choir Toads,
four squares off, sing and rest for ever and never come closer. Its child D was replayed
on the close-reach head and on the game.js from 60622525da, with an observer logging each
toad's gap after its turn:

| | 60622525da | close-reach head |
|---|---|---|
| D's ending | won, 28 rounds | fled, 42 rounds |
| the bearer's health at the end | 100 (no blow ever landed) | 31 |
| toads' gaps at the end | 5 (never in reach) | one at 1; one still at 4 |
| barrier push | 0 | 1 (map 4,4 to 5,4) |

- With the old rule the toads held at 5 and never struck. Now they close in and strike, the
  bearer runs through the barrier, and D's two checks hold: a barrier push and fled alive.
- One toad still stood at 4 at the end, using its croak. That is not explained here.
- The test's other prepared fight, A (seed 13), still can't happen: "A: lost-race assessment
  fires" fails first. So the test stays quarantined.
