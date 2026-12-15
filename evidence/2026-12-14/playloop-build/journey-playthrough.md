# A full journey, played (2026-12-14)

Steve: "Is the gameplay consistent? What can you show me? Need to play a full
journey and show me what that looks like."

Played in a real browser at 390x844 (Playwright, mouse clicks on the real
buttons; not trusted touch), from New Expedition on a fresh save, seed
2090539977. Contact sheet: `journey-sheet.png` (20 screens in order).

## What happened

Day 1, Tiana Koehler:
1. Opening pack pick, wake, first ability pick (classic screens), then dawn.
2. Forage, one leg to Creekside grove: foraged (unknown shoots), examined,
   gathered fallen limbs, headed home at first light.
3. Set out again: Hunt, 4 legs (Creekmouth marsh, Open meadow, Drowned
   grove, Forest floor). Marsh: hunted a crucian carp (instant, no contest).
   Meadow: Risk high, a striped predator; another village (Stillpaddy) seen.
   Fought it on the tap-to-move board. Tiana died (100 HP to 0; the
   predator had 1 HP left). The mantle passed to Kazimierz Kwaśniewski.

Day 1, Kazimierz (a programmer, 1500 kcal):
4. Explore, 4 legs along the old trail. Walked past the predator at the
   grove, foraged twice, saw a second village (Cranehaven), reached Forest
   floor at midday. Heading home stopped at a line of ducks on the trail
   (a monster), walked on, reached Haven.
5. Haven: two lumps of unknown shoots on the counter. Sorting alone named
   nothing; Test cautiously identified Tea Bush; put 220 kcal in the pantry.
6. Go to the fire, Night 1, Sleep. Day 2 dawn: water 36%, pantry 5 days,
   a visit to Stillpaddy offered through the meadow, now marked Risk high.

## Fixed in this pass (with the live screens re-checked)

| Found | Fix |
|---|---|
| First arrival said "Second visit" | journeys.js opens the place record before travelTo marks the tile walked (test: first arrival = 1 visit; fails without the fix) |
| Examine showed only "(Studying this teaches you. Reading Tracks: 2/4)", a named skill with numbers | The place line is now the lines the action produced, minus bookkeeping (XP, System notes, journal resonance, "(x/y)", "(N ticks)", the "— MIDDAY —" banner, "Travel 1 tile to") |
| Long results cut mid-sentence | One more line, and a tap on the line reads it all |
| Day choices labelled "Field", "Combat · Field", "Social": track names | "What grows", "What runs", "What lies past", the village name |
| Two routes that read the same ("Another way" showed the same places) | Deduped by the names the player sees (test; fails without the fix) |
| Dawn overflowed when the route wrapped (878 px at 844) | Route on its own lines; map shrinks to fit; 844/844 and 736/736 |
| Place overflowed with a threat card | Two choices under a threat or news card; 844/844 |
| The bearer's death showed as a Haven morning with "MANTLE TRANSFER DETECTED" | A "who fell" card: place, day, the village's reaction, who you are now; Carry on (j18 is a prepared scene: lastFall set by hand from the real death, because the death happened before the fix) |
| The dead bearer's journey stayed saved | A death clears state.journey and records state.lastFall (test; fails without the fix) |
| Night compared the successor against the dead bearer's dawn | A mantle pass retakes the dawn snapshot (test; fails without the fix) |
| Another village sighted was a clause in the arrival text | Its own "Smoke on the horizon" card (j43 is a prepared render check with a test line, not a real sighting) |
| No counter at Haven: foraged food could not become food without the classic screen | "On the counter" card: the most urgent haul with its real choices (sort when you know something in it, ask a knower, test cautiously, clean, shell, cook, eat raw) and Into the pantry, which walks you in through the hall door first |
| Night overflowed (895 px) with three feelings and three places | Two places when three feelings show, dangers first; 844/844, 736/736 |
| A route through known danger showed no risk at dawn | "Risk high" / "Risk some" from placeRisk (knowledge-only) |

## Still inconsistent (not fixed here)

- Day 1 offers the same three one-leg routes under Forage, Hunt and
  Explore: the choice means nothing until the map grows.
- The intro (pack pick, wake, first ability) and the fight board are still
  the classic look.
- Coming home early lands on the "evening" screen at first light; Go to the
  fire at midday ends the day with half of it unused.
- The fight offers no way to use the bow picked at the start.
- Hunting a fish took no time and no contest; its text says both "about
  800 kcal" and "~240 kcal".
- Two neighbouring places share a name ("The old trail → The old trail").
- A tile described as hickories and oaks examines as a ginkgo; the
  meadow's predator comes "out of the bamboo".
- Four monsters within three tiles of Haven on day 1 (predator, heron,
  canopy shapes, ducks); nearly every place near home read Risk high.
- Water fell to 36% overnight with nothing but a short amber bar; no drink
  choice at dawn.
- Synergies found during sleep ("Airtight") are never felt: the night lines
  were chosen before them and the next day's snapshot starts after them.
- Conversations, the tent, villages (visiting one) are still classic.
- Keepsake intuition lines remain untested.

## Checks

- `node scripts/test-journeys.js` 7/42/101: 25 passed each. Failing
  control (journeys.js reverted): 4 fail.
- `node scripts/test-intuitions.js` 7/42/101: 23 passed each. Failing
  control (intuitions.js reverted): 2 fail.
- `node scripts/check.js --quick`: 430 passed, 5 failed (the same 5 that
  failed before this work: measurement-proof-update, measurement-workflow,
  phone-frame-proof, repay-broken-live-need, feast-ritual-proof).
- build-offline-assets and validate-ontology ran (152 systems OK).
- Not run: full check, phone-frame proof refresh, balance re-observation.
