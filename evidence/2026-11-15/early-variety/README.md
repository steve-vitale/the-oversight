# Early variety: random people, random places, a varied calendar (2026-11-15)

Steve, verbatim (chat, 2026-11-15): "Early survival should be easier, but due
to difficulty of the game we need to keep the early game from feeling boring
and repetitive. Random people and random locations should help this."

Commits: `30ab546ee` (game: wayfarers.js, landmarks.js, events.json
dayWindow/chance, UI hooks, test) and `e216dfacb` (tooling: panel, reference
R43/R44, coverage rows). Base: `56792af23` (claude/phase0-truth-20261114).

## What changed

- **Wayfarers** (`src/js/wayfarers.js`, data in `src/data/early-variety.json`):
  named background survivors arrive at Haven from day 2, every 3-5 days
  (8-13 after day 40), on a world-seeded schedule. Six kinds: hungry
  stranger, refugee pair, wounded hunter, pack trader, smooth talker, news
  runner. Each is a decision with the cost on the button. Take-in needs roof
  (growthStatus room minus pending arrivals) and walks in through
  membership's own `arrivalTick`. Meals and tending carry news (landmarks
  marked on the map). A smooth talker let in for the night is a thief 60% of
  the time and takes real pantry food; the tell shows only to a bearer who
  reads lies. Ignored wayfarers move on. The day's `stranger` event leaves a
  real person waiting.
- **Landmarks** (`src/js/landmarks.js`): 4-5 per world, 2-4 tiles from
  Haven, never on Haven, the ruin, a creek or another village: always a den
  (wave 1-2 guardian, fixed hoard, 3+ tiles out) plus a draw of wreck,
  buried cache, hidden spring, hermit (a real person), fire tower. Found by
  arriving or told of; shown on the map once known (`?` heard of, glyph
  found, `✓` done). The guardian exists only after the bearer chooses
  Rouse and keeps to its den; the hoard opens once it is gone.
- **Calendar**: the 11 events of days 8-30 carry `dayWindow` (and three a
  `chance` of 0.65-0.75). System arrival is unchanged (day 7); beats after
  day 30 keep their fixed days.
- Every roll is `varietyRand(key)`: a pure function of the world seed. No
  Math.random draws, so one shareable seed is one road, one map, one calendar.

## Early-game variety, days 1-30 (16 seeds 190423-190438)

`node scripts/early-variety-panel.js`, DAYS=30, same panel script on both
roots (base = git archive of 56792af23). Raw: `panel-before.json`,
`panel-after.json`.

| | reference before | reference after | capable before | capable after |
|---|---|---|---|---|
| distinct 30-day event calendars (of 16) | 1 | 16 | 2 | 16 |
| distinct first-14-day calendars | 1 | 16 | 1 | 16 |
| strangers at Haven per run | 3.1 | 11.9 | 9.3 | 17.3 |
| wayfarers per run | 0 | 8.5 | 0 | 8.4 |
| distinct named strangers across runs | 6 | 86 | 54 | 126 |
| people joined per run | 12.0 | 13.2 | 0.4 | 0 |
| landmarks found by walking per run | 0 | 0.8 | 0 | 0.8 |
| landmarks heard of per run | 0 | 3.2 | 0 | 0 |
| tiles walked per run | 11.6 | 13.7 | 11.1 | 11.7 |
| bearer deaths per run (all days run) | 0.25 | 0.31 | 0.19 | 0.19 |
| villager deaths per run | 1.13 | 1.31 | 1.19 | 0.94 |

Reference's wayfarer answers (16 runs): takein 36, meal 44, trade 25, tend
14, feed-and-send-on 14, away 2, ignored 9. Capable never answers (it has no
rule), so every wayfarer moved on; this is its blind spot, not the game's.

Landmark use stays low (reference used 0 found landmarks in 30 days): bots
walk on and off a tile inside one policy call. A human sees the button.

## Scorecard, 150 days

16 seeds 190423-190438 (the requested panel):

| | reference before | reference after | capable before | capable after |
|---|---|---|---|---|
| won | 15/16 | 16/16 | 16/16 | 13/16 |
| villages lost | 0 | 0 | 0 | 2 |
| bearer deaths per run | 1.94 | 1.75 | 0.50 | 1.63 |
| first bearer alive at day 60 | 44% | 50% | 63% | 44% |

Capable moved, so it was investigated. Capable never touches wayfarers or
landmarks; the change it sees is the calendar and the divergence of every
later draw. Both of its village losses (190436 day 67, 190429 day 60) are
wave-4/5 raid cascades after day 50 ending in "the phoenix link" mass deaths
(probe of 190436: The Network Note raid at Haven, day 66-67). No den was
roused and no wayfarer was involved.

64-seed capable holdout (190439-190502), same roots:

| | before | after |
|---|---|---|
| won | 51/64 | 49/64 |
| villages lost | 3 | 6 |
| bearer deaths per run | 1.67 | 1.61 |
| first bearer alive at day 60 | 36% | 39% |
| first bearer dead by day 30 | 13 | 16 |

All nine village losses (both arms) are wave 4, days 38-91, each with 5-11
"phoenix link" deaths: the same pre-existing failure mode in both arms. The
3 -> 6 difference is inside noise for 64 runs; flagged for lane A (raids,
difficulty), not attributed to this lane. Early lethality: no new damage
source exists unless the bearer rouses a den.

## Not done / open

- Browser proof: the landmark flow was driven in a 390x844 browser through
  real controls (Head east -> arrival discovered the cache -> tap yourself
  -> "Search a buried cache (a day-part)" -> 1,200 kcal + snare wire in the
  pack, day-part spent). The scene was prepared (debug deer scenario,
  position set beside the cache tile by script). The Haven-panel wayfarer
  block and the map badges were not reached in the browser (the debug float
  covers the Menu button at phone width); they are covered by node only.
- Phone-frame receipts, measurement neutrality proof and the measurement
  proof-update check are stale after these src changes (expected); they need
  the shared refresh scripts.
- `test-boot-data-version` count is now 48; any other lane adding a boot JSON
  must bump it again on merge.
