# The counter over an empty counter (w11, 2026-12-23)

Seen in blind-play debug play: on day 1, Haven's counter card read "On the
counter: Food, ready to eat." with no buttons and empty space below.

## Can a player meet it in real play? Yes, on day 1

Real route: Day 1, "Stay and tend Haven", "Step outside", "Forage". Foraging
at Haven puts the unknown plants in the pack; only a walk home
(the return in game.js) moves unprocessed hauls onto the counter. With
nothing raw on the counter and the hauls in the pack, `counterOptions()`
returns a card with no item (its only real choice, "Unpack hauls onto the
counter", sits in the batch list), and playloop.js's `counterCard` printed
its fallback head, "Food, ready to eat.", over a counter with no food, and
no button up front (the batch list sits under "More at the counter").

`before-forage-at-haven.png` is that screen on lead/live-merge 78d7f59af3
(seed 101, real browser 390x844, touch). The same holds for finished food
that Haven's hands will shelve: "Pack food for the road" was hidden under
More.

## What it offers now

- `counterOptions()` gives a `head` for a card with no item: the full-pantry
  line, else "Food, ready to eat." only when finished food is on the counter,
  else "In your pack: <haul>, not food yet." (or "N hauls").
- With nothing up front, the card brings the counter's own live choices up
  (at most two; Haven's standing hands choice stays under More), so
  "Unpack hauls onto the counter" is the press shown.

`after-forage-at-haven.png`: the same route on this branch.
`after-unpack.png`: one press later, the haul on the counter with its real
choices (Test cautiously, Nibble, more under More).

Not changed: foraging at Haven still leaves the hauls in the pack, and the
forage line still says "sort them at camp" while you stand in it. Unpacking
by itself on a forage at Haven would remove a chore; it changes the food
flow, so it is left for a decision.

## Proof

- `scripts/godpath/test-counter-pack-hauls.js` (quick, shared kit): the real
  route (areaActions, areaPrepare, cellInteract at Haven), the head names the
  pack, Unpack is live and works, and finished food still reads as food.
- Failing control (`control-on-base.txt`): the test against base journeys.js
  fails 3 checks.
- Mutants `counter-head-says-ready-over-pack`, `counter-no-head-field`:
  both killed; catalog check 0 problems.
- The card's up-front choice is drawn by playloop.js (not loaded in node);
  the phone screenshots prove it.
