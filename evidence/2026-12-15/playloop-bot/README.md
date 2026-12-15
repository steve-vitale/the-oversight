# A bot that plays the play loop (ledger C1, 2026-12-15)

Steve 2026-12-15: "Thresholds need to be determined by good simulation. Have
you ported over all our simulation work? Don't let that go to waste."

## What was built

- `scripts/policies/playloop.js` is registered in `sweep-compare.js` as
  `playloop`. It chooses only what the play loop's screens offer, through the
  engine calls those screens make:
  - what the day is for, by how long the pantry lasts;
  - walking legs, working the place, standoff moves when a monster is there;
  - the counter at home, eating and drinking (pack sheet), the fire.

  Fights and contest cards still open the classic view, so it plays those
  with capable's handlers.
- To make the screens and the bot share one path, the play loop's choices
  moved into the engine (`journeys.js`):
  - `areaDo` holds the place-action dispatch that used to live only in
    app.js. `doContextAction` now delegates to it, keeping only Talk, Garden,
    the camp confirm and Leave.
  - `counterOptions`/`counterDo` run the counter at home.
  - `journeyWalk` walks a leg, or legs home.
  - `fireEvening` runs the day to dusk and the fire.

## Bugs it found

1. **Lost forever** (seed 42, a softlock that real players could hit too).
   A flee that carried the bearer onto the end of their journey made every
   later leg report "lost".
2. **No way home from unknown ground.** A route home was planned over known
   tiles only. There is now a blind way home: you know which way home is,
   not what lies between.
3. **Wrong container at the counter.** The browser check found it in my
   own refactor: the counter verbs were given the status instead of the
   stash, so "Test cautiously" said "Nothing to test there".
   `test-playloop-policy.js` now fails when counter presses change nothing.
   The failing control (status passed again) gives 24 presses and 0 changed.

## The sweep

8 seeds × 60 days, playloop against capable (`driver.js`, run from this
folder's parent root). Raw data: `sweep-60d.json`, log `sweep-60d.log`.

| | survived 60 days | bearers used | roster at end | bearer health | pantry kcal at end |
|---|---|---|---|---|---|
| playloop | 5/8 | 3.6 | 5.6 | 80 | 798 |
| capable | 7/8 | 1.6 | 9.5 | 86 | 3157 |

The first run, before the bot drank, survived 1/8, with 19 bearer deaths
from dehydration (`sweep-60d-no-drinking.json`). In the play loop, drinking
is only a place's Drink action or the pack sheet's Drink; the self bar
offers neither.

## What it says (for the conversion)

- Food and water keep a play-loop haven alive only just. Per day the bot
  works about 1.4 places with the Forage action; about a third of tries come
  back empty.
- The gap to capable is mostly people. Capable uses Haven management that
  only the classic view offers (assignments, shelter, feasts, talks). The
  play loop's villagers die in fights more often, and the roster falls to
  about half. That is ledger items C12 (Haven's social life) and C6
  (villagers' own paths).
- How often a player meets each placeLore level, and the risk thresholds,
  can now be measured on play-loop play rather than engine play.
