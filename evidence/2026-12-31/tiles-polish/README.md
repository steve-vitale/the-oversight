# Tile polish (build/tile-polish, 2026-12-31)

Fixes the nine UI/feel problems in the annotated tile-day reshoot
(evidence/2026-12-31/tiles/README.md), smallest change in place.

| # | Problem | Fix | Proof |
|---|---|---|---|
| 1 | home line "out and back: 40+ tiles" | "go up to N tiles out and be home by dark" (tripReach byDark; "food to go N tiles out and back" when food is the limit); world map head "food for N out and back" | rules: home by dark (4 checks), mutant tileday-home-by-dark; driver dawn check |
| 2 | everyone out "past your map" | chip says the trip kind Haven heard at the door and the place when it is ground you know (fireScene doing/went) | rules: 2 checks, mutant tileday-out-place-in-fog; driver homecoming check |
| 3 | fire does not come back after a person | tapping a person no longer closes the fire; it draws again once the card or talk closes | driver: closing the card brings the fire back |
| 4 | raw haul low in the pack | today's haul first under its label, water after the list (packOrder, indices kept) | rules: 4 checks, mutant tileday-haul-not-first; driver |
| 5 | card title cut, stay small line clips, night stay unwarned | title wraps to 2 lines; stay picks wide with a 3-line small line; homeDark shows a moon and "Home in the dark." | rules: 3 checks, mutant tileday-stay-dark-unwarned; driver clip and dark checks (seed 4242 shows the warning) |
| 6 | "Travel 1 tile to trail edge" | screenWords: "You reach the trail edge." (log unchanged) | rules: 3 checks, mutant tileday-travel-wording; seed 42 arrival |
| 7 | far walk 3 taps from a place | band opens the world board with the first named place picked and its walk and price in the thumb row: band, walk | driver: 2-tap check |
| 8 | route over tiles drawn as fog | worldInset reads groundKnown (journeys' own known: mapSeen or revealed); revealed-unseen ground is "glimpsed": not fog, type not shown | rules: 3 checks, mutants tileday-board-fog-only-seen, tileday-board-glimpse-shows-type; driver route check |
| 9 | passed beaver only a message | notePassed/passedOn: outlined on its square with its name, a paw on its world tile, for the day | rules: 3 checks, mutant tileday-passed-forgotten; driver arrival check |

Browser: scripts/tile-day-browser.js by CDP trusted touch, all pass:
seed 7 at 390x844 39/39 and 390x736 39/39, seed 4242 844 39/39, seed 42 844
34/34 (no sighting that day). Annotated reshoot (decision / now / depth /
problem) outside the repo in D:/owtmp/tiles-polish/*-annotated.png; raw runs
in D:/owtmp/tiles-polish/final-*.

Phone-frame witness refreshed from fresh 17-stage receipts (phone-frame/).
Balance proof not refreshed here (greenField.js and systemFeed.js are Game
inputs): the lead runs balance-proof-update at ship; quick's three
measurement tests fail until then.

Goals: not run. The changed engine functions are display reads called only
from app.js (no policy, harness or sim path calls stayChoices, tripReach,
worldInset, fireScene, packOrder, notePassed or screenWords' new branch);
they draw no RNG and write no state on the sims' paths.

## Still weak

- 23 tiles by dark on day 1 is true by clock and food, but far past the
  ground anyone knows; the line does not say so.
- The pre-picked lead is whatever journeyKinds offers first; on seed 7 it is
  1 tile away, so the "far walk" in the reshoot is short. A tile of your own
  choosing is still 3 taps (band, tile, walk).
- Open question for Steve: the board now draws revealed-unseen ground apart
  from fog (glimpsed, no type), as the far walk plans over it. Steve
  2026-10-06: "only tiles you've WALKED IN reveal". journeys.js already names
  such tiles in its plans ("Walk 1 tile to Forest floor"); the other way to
  one truth is journeys planning over seen ground only (a sim change). The
  world map overlay still draws only seenTiles.
- Where a person went: the door lines name the kind, not the place; naming
  the target on known ground is the lead's reading of "Haven knows it".
- The dark warning reads the night part's tick, not the light level (night
  eyes, weather not read).
- Sort the haul: each row still has 3-4 full-width buttons, so a long scroll.
- The beaver has no sprite; headless Chromium shows its emoji as a box.
- scripts/green-game-browser.js reach scene: its world-map step already failed
  before this branch (the band opens the board, not the overlay).
