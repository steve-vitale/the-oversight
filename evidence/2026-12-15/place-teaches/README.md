# What a place teaches (ledger C3)

Steve 2026-12-15: "A place should teach other stuff, again see the original
built game."

## What changed

- `journeys.js` credits each codex gain to the place where it happened. It
  reads the codex's own stores (plants, animals, trees, monsters and their
  strikes and counters, recipes, techniques, people) before and after the
  time spent at a place. Nothing new is stored about knowledge; the place
  record keeps a short list of what it taught (`learned`, last 16).
  - Settled before each walk (credits the place left), after each arrival
    (what the walk met belongs where it arrived), and after every place action.
  - Not credited: level-0 entries (bookkeeping, the Codex's K0 rule), lessons
    at Haven (the fire, the counter), and gains across a move that was not a
    walk (a flee, a fall, a new bearer). Those cannot be placed honestly.
  - Words come from the codex: `plantCalledName`, `monsterNoun` (the
    descriptor before the System), the animal as the encounter describes it,
    and `displayName` for people.
- **Place screen:** a quiet one-line row under the message, in the classic
  perception line's manner (docs/PERCEPTION.md).
- **Night, "The map learned":** each place's row leads with what it taught
  today. A monster seen is said as the danger, as before.

## Proof

- `scripts/test-place-teaches.js` (seeds 7, 42, 99: 11 passed each) proves:
  - lessons are credited to the place where they were learned;
  - the place left keeps them;
  - no other place is credited;
  - level-0 entries are not lessons;
  - the monster shows its descriptor, never its true name;
  - Haven's lessons go to no place;
  - the bot's own 20 days earn worded lessons.
- Browser, by touch, at 390x736 and 390x844. This was a prepared scene: two
  lessons were granted at Creekside grove by script.
  - The place row read "Saw Bulldozer · Loquat, better known". The System had
    arrived in that save, so the true name is allowed.
  - The night row read "Loquat, better known · Chinese Chestnut · About 730
    kcal".
  - Both screens fit.
- A trace on seed 8 found Old pasture credited with three plants on one day.
  These were real: one forage there deepened blackberry, cattail and sumac.

## Sweep (`driver.js`, playloop, 8 seeds × 30 days, `sweep-30d-playloop.json`)

All 8 survived 30 days. Per run:

| | per run |
|---|---|
| lessons credited to places | 18.1 (0.48 a day) |
| places that taught something | 9.5 |
| monsters seen | 8.7 |
| plants named or deepened | 3.6 |
| strikes learned | 3.0 |
| counters found | 2.2 |
| people met | 1.5 |
| animals | 1.2 |
| recipes | 1.0 |
| techniques | 1.0 |
| knowledge gained at Haven | 62 |

Before this change, none of these lessons were credited to a place or shown.

## Still open

- These remain classic-only: examine and the journal's deeper reading,
  perception hints, and the ground reading as its own line.
- Water has no per-place knowledge store in the engine. What is learned
  about water arrives through sickness and its lines.
