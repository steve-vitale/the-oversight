# Journeys: what the change takes

*2026-12-14. A companion to `DEPTH-PLAN.md` §2.5. Built from three code
surveys of the world model, movement and encounters, and UI, art and tests,
plus a real seeded map exported with the sim harness.*

> "This shouldn't actually change all that much in the game, only how it is
> accessed. Ideally, we wouldn't even truly lose the open/generated world
> aspect. We just filter it for them using the journey types and options from
> there. Allows us to use more 2D imagery to set the scene on each activity.
> And then the world should be relatively static. Going the same direction
> should allow you to routinely forage from that area, sometimes you will
> encounter a monster there. We basically are just removing the clicking tile
> by tile feature, and each larger node on the map serves as an area to be
> encountered on a journey node. The node map is the same grid. Fog of war
> until explored. More explorations record what can be gotten there and
> estimated risk etc." (Steve, chat, 2026-12-14)

## The short version

**The change is to how you get around, not to the world.** The game already
has two layers:
- **World tiles** (the 9×9 home board, plus generated ground past its edge).
  The code already calls a tile a *node*.
- **A 9×9 detail grid of cells** inside each tile, which you walk cell by
  cell. The same grid is the combat board.

Journeys remove *walking the detail grid* and make each world tile an area
you travel to and act in. Two things don't change:
- **The world itself.** Generation, tiles, plants per cell, wildlife,
  regrowth, ruins and villages all stay.
- **The detail grid as data.** It still stores which plant grows where, and
  it is still the fight board.

All the content stays. What changes is the screen you play on, how travel
and encounters are timed, and the tests that walk.

Clickable mock-up on the real seeded map:
https://claude.ai/artifact/YQs4rP6vHv66asSoiG6MQC

## 1. What already exists and carries over as is

| Need | Already in the game |
|---|---|
| The node map | `Game.map.tiles` 9×9 with `type, revealed, visited, stock, maxStock, wildlife`, plus `beyondTile()` past the edge (deterministic from the world seed) |
| A static, persistent world | `genMap` runs once per run and is saved in `state.run.map`. Nothing regenerates daily |
| Fog of war | `tile.revealed` (movement) and `state.scholar.seenTiles` (display, with who shared it: villager, dowsing, fire tower). `renderMap` already draws the fogged map (view-only today) |
| Travel to a place in one action | `travelTo(x,y)` accepts any `travelTargets()` destination (revealed tiles within 3 steps, or fog next to explored ground). It checks blockages on the way, runs arrival hooks and rolls one encounter. The sim bots already travel this way |
| Blocked paths, bridges | `blockFrom` (washed out, rubble, fallen tree), `needsBridge`/`bridged`, `travelBlockage` and its card |
| Foraging the same place again | Per-tile `stock`, `vigor`, `foragePressure`; per-cell `detailRegrow` (about 3 days); `regrowTiles` (stock +1 every 2 days); `depletionLevel` words (lush / thinning / picked / barren) |
| What lives there | `tile.wildlife` counts with daily ecology (`simEcology`: growth, death, migration) |
| What grows there | Each tile's detail cells carry their plant species (`assignCellSpecies` from the biome forage table) |
| Place names and descriptions | `nodeEpithet` ("creek bend", "drowned grove", "the old place"), `nodeDetail` (a per-node card), `tileInfo`, `bountyFor`, and `arrivalText.json` (first-visit text per tile type) |
| What you've learned about a place | `visited`, `arrivalText`, `knownPlant`, `bountyKnown`, `speciesSeen`, `groundReadDay`, per-cell `secrets.known`, `codex.examined` |
| Landmarks and rumours | `landmarks.js` `state.pois` (den, wreck, cache, spring, hermit, fire tower) with `known`, `rumorDay`, `rumorBy` |
| Neighbours | `state.otherVillages` with positions, turf, smoke at 2 tiles |
| Salvage | `tile.loot[]` in ruins, buildings and caches |
| Scene art | `tile-scenes.js svgFor()` (a 64×64 scene per tile from its terrain and cells) and `sprites.js` (about 380 SVG sprites: plants, items, monsters, titans) |
| An encounter shown as a choice, then a fight | `pendingEncounter` "Face it" cards, which launch grid combat |
| A scene that replaces the grid | `tentRoomScreen` |
| Fights with no grid | `fieldFight` |
| Travelling between places as scenes | The nomad road (`nomad*.js`, about 2,400 lines: legs, "Move on", "Settle") |

The mock-up runs on one real seeded run (seed 7, Columbus, Ohio): its 81
tiles, names, blockages, bridges, wildlife, the plants each tile type holds
in fall, three neighbouring villages (Emberhold, Stonebridge, Thornfield),
four landmarks and the farmhouse ruin with its story and loot. Exported with
`scripts/sim-harness.js`; nothing was invented for the map.

## 2. What has to change

### 2.1 Travel (engine)
- **A journey call:** `Game.journeyTargets(kind)` and `Game.journey(kind, x, y)`,
  built on `travelTo`. The kinds are forage, hunt, explore, salvage, visit,
  stay. A target is a revealed tile that fits the kind, or fog next to known
  ground for explore.
- **Travel costs what walking cost.** Steve's 2026-10-05 ruling makes the
  tile boundary free because "crossing a node boundary is just walking. The
  steps to reach the edge already cost" (game.js, `travelTo` and
  `travelTimeStep`). With no cell walking, that walking cost moves onto the
  leg: charge per tile crossed what walking it costs now (1 tick and 2 kcal
  per cell, about 8 ticks and 16 kcal a tile), through `tickAction(n)`, which
  already settles as one save transaction. That is the same cost moved, not
  a new tax ("everything should either cost time, time and calories, or just
  calories", DIRECTIVES). Today the bots skip it, because `travelTo` charges
  nothing.
- **Two catches in `tickAction(n)` with a large n:**
  - The ticks are charged before the batch loop can start a fight partway,
    so the rest of the trip is already paid.
  - `endDay` drops ticks past midnight.

  Fix: settle the trip one leg (tile) at a time, stopping at the first
  interrupt.
- **Reach.** `travelTargets` stops at 3 steps. Journeys go further, up to
  about 6, as a long trip that gets you back after dark or means camping out.
- **"Head home"** reuses `walkHome`, which already walks tile by tile and
  stops on combat.

### 2.2 Encounters and the living world
Today almost everything fires on a cell step or a tile crossing. Under
journeys:

| Today | Under journeys |
|---|---|
| `checkEncounter` per crossing (8% base; thicket 15, ruin 12, meadow 5; night ×1.5; a pity counter) | Once on arriving at an area, plus once per leg travelled. Keep the per-type odds; retune the pity counter |
| `worldTick` (world monsters wander, villager-vs-monster fights) runs **only** inside `checkEncounter` | Move it to the 32-tick batch so the world keeps living while you aren't moving |
| Alien players: 8% per eligible crossing (15% when a rival is due), group 3% | Per area visited or leg travelled, under the same readiness gate |
| `checkAnimals` 30% per tile entry; prey notice and flee per cell (`ENC_PREY`) | Rolled on arrival. Stalking becomes a scene choice using the same notice and awareness numbers (see 2.3) |
| `monsterTurn`, `animalTurn`, `villagerTurn` per step | Per batch |
| Pit trap, arrival text, `landmarkArrive`, `reveal`, `markSeen`, discovery deeds | On arrival (they already are arrival hooks) |
| Footsteps, ambient music danger key | Travel sound per leg; ambient music set on arrival |

### 2.3 Acting in an area
Some actions already work for the whole tile and carry over as they are:
- cooking at a fire (`nearFire` scans the tile);
- scavenging (`t.loot`);
- resting, waiting, crafting, reading and eating;
- landmark actions.

Others need a specific cell today:
- **Foraging** picks the 3×3 patch around you. Change: forage the area. The
  game chooses picked cells from the tile's own plant cells, so species,
  depletion and regrowth are unchanged. Known plants are offered by name;
  unknown ones go in the bag to sort, or get tasted (`testCautiously`, as
  now).
- **Water:** draw from the tile's water cells (their flow, clarity and
  `secrets.safe`).
- **Hunting and fishing:** setting snares and fishing become scene choices
  against the tile's `wildlife`. Stalking big game can stay a short grid
  phase (stalking already works within 6 cells), or become a scene contest
  using `ENC_PREY` notice and awareness.
- **Trees, brush, fires and tents:** done "in this area". The engine places
  them on a sensible cell (`findWalkableEntry`).

### 2.4 Fights
**Keep the detail grid as the combat board.** `startCombat` only needs a
grid, your cell and the monster's cell. Spawning helpers (`placeSpawnMonster`,
`findWalkableEntry`) already exist.
- A fight starts from the area scene as a choice: back away, wait, or fight.
  The `pendingEncounter` pattern does this.
- Fleeing changes meaning. Today reaching the grid edge moves you to the
  neighbouring tile; under journeys it means backing out of the area.
- Titan boards, telegraphs and party placement are unchanged.

### 2.5 Knowing a place: the new piece
Most of it exists in the per-tile fields above. Two pieces are new:
- **A place record:** visits, last visit, plants found, game seen, what you
  met there and when.
- **An estimated risk**, worked out from the real `checkEncounter` odds for
  the tile type plus what's been seen there: dangerous animals,
  `worldMonsters` near it, sightings.

Villagers' maps (`compareMaps`, `villager-mapmem`) and the fire tower feed
the same record, so knowledge can come from people as well as from walking.

### 2.6 People on your tile
Villagers have cell positions on your tile today: talking means walking next
to someone, combat pulls in anyone within 4 cells, and the party stays
within 3. Under journeys:
- `ensureVillagerPositions` lays out positions when a scene opens.
- Talking is tapping the person in the scene.
- `villagerTurn` runs per batch instead of per step.

Off-tile villagers are already abstract (`npcNodeTravel`, expeditions,
nomads), so they don't change.

### 2.7 The screen (`app.js`)
- **The dawn screen is the map.** `renderMap` (about 250 lines, today a view-only
  overlay) is promoted to the main screen, with the journey picker and the
  place card.
- **The area screen is a scene.** A scaled-up `svgFor` composition with
  `sprites.js` on top, the arrival text, and the choices. `tentRoomScreen`
  is the precedent.
- **Removed:** the d-pad, hold-to-walk, arrow keys, tap-to-move,
  `walkCloser`, `nearbyActionItems` and "Walk here" (about 900–1,100 lines),
  plus `move-anim.js` (204 lines).
- **Re-anchored:** about 15 `drama.js` effects that look up `.cell[data-cx]`.
- **Kept:** `renderDetail` stays for fights.
- **Haven:** the grounds and the hall become scenes too.

### 2.8 Forced events
Nothing about scheduling changes: raids, contests, envoys, alien players,
waves, the lean season. They reach you as an interrupt on a journey leg, in
an area, or at night. Each answer comes from your path, as DEPTH-PLAN §2.5
describes.

## 3. Tests, proofs and balance

- **63 node tests** move the player outside combat, 23 use combat movement and
  5 use MoveAnim. The movement and travel suites get rewritten against the
  journey call.
  - Main ones: `test-movement*`, `test-continuous-travel`,
    `test-travel-r6…r13`, `test-explorer-*`, `test-worldedge-9x9`,
    `test-dpad-perf`, `test-blocked-travel-feedback`, `test-day-budget`.
- **The biggest hidden cost doesn't apply** if the detail grid stays as data.
  308 tests set `scholar.mx/my` and 141 call `genDetail` to put the player
  next to a tree, water or a person as setup. Those keep working because the
  cells still exist; only the player's walking goes.
- **Phone-frame proof** (16 stages at 390×736 and 390×844, hashed boot inputs):
  - Stage 6 ("movement closes tools") must be redefined.
  - Stages 14–16 (zero moves and one action, Wait, edge escape) survive
    because the combat grid stays.
  - It needs fresh real-browser receipts. That would happen anyway for any
    source change.
- **Mobile playtest recipes:** 9 Playwright recipes press the d-pad and get
  rewritten. `MOBILE-PLAYTEST.md` "scene boundaries" is redefined as journey
  and arrival.
- **Balance:**
  - The sim bots already travel tile to tile for free, so today's balance
    numbers partly reflect journeys already.
  - Charging travel will move food and survival results.
  - It needs a fresh neutral proof (`balance-proof-update.js`), the 33
    contract metrics re-observed on matched seeds (16 screening, 64 holdout),
    and the policies revised as a controller change.
  - Policy-per-playstyle bots (DEPTH-PLAN §4) fit naturally: each one is
    "picks this journey kind".

## 4. Canon this changes, which needs Steve's words recorded

Three rules forbid it as written:
- **"Nothing teleports"** and **"no travel from the map; travel happens by
  walking"** (`MAP.md` §0, §4, §6).
- **"No teleports, ever"** (`DECISIONS.md` 2026-10-04). It came from Steve's
  phone playtest: multi-tile moves made the screen skip ("headache-inducing"),
  and instant movement "feels unfair (no time cost, no readability)".
- **"The detail grid is the world … walking feels continuous"**
  (`DIRECTIVES.md`).

The free-boundary ruling (2026-10-05) is kept: crossing stays free, and the
leg carries the walking cost (2.1).

Journeys keep what those rules were protecting:
- **Time and calories are charged and shown** for every leg.
- **The screen doesn't jump:** you move from a map choice to a scene, not
  across a grid.
- **The world stays continuous and static:** the same grid, the same places,
  with nothing randomised on arrival.

Steve's 2026-12-14 message above is the overruling. It needs recording in
`STEVE-ANSWERS.md`, with the three rules marked superseded for exploration.
The grid stays for fights.

## 5. Gaps worth fixing on the way (found by the surveys)

- **Beyond tiles never regrow and have no ecology:** `regrowTiles` and
  `simEcology` only loop the home board, though MAP.md says otherwise.
  Foraging the same place again matters there too.
- **Detail layouts can repeat across runs:** `detailSeed` is seeded from the
  length of the typed origin text, not the world seed.
- **A nomad leg overwrites the home board,** so the static world is lost on
  the road.
- **No risk is stored per place.** That's new in 2.5.
- **Bug: wanderers spawn on the wrong tile.** In `checkEncounter`,
  `const px = scholar.mx` shadows the tile x, so the monster spawns on world
  tile (cell x, cell y) while the log says it's here.
- **Bug: the two step paths disagree.** `microMove` runs `villagerTurn` but
  never rolls the tick bite; `pathStep` does the opposite. Moot once walking
  goes, but it shows why one movement path is better.

## 6. Order of work

Each step ends green on `check.js` and keeps the game playable.

1. **Record the ruling.** Then fix the two bugs, the detail seed and beyond-tile
   regrowth; these are small and stand on their own.
2. **Engine, no UI change:**
   - `journeyTargets` and `journey` on top of `travelTo`, charged per leg;
   - per-area encounter rolls, with `worldTick` moved to the batch;
   - area-level forage, water, hunt and salvage over the tile's own cells;
   - the place record and its risk estimate.

   New tests through the shared kit. The current walking UI keeps working
   alongside.
3. **Bots on journeys:** one policy per playstyle. Re-observe the balance
   panel on matched seeds and decide the travel cost from evidence.
4. **The screen:**
   - the map as the dawn screen, the area scene, and fights launched from it;
   - Haven's grounds and hall as scenes;
   - remove the d-pad and `move-anim`;
   - re-record the phone-frame proof and the mobile recipes.
5. **Art:** scale `svgFor` into proper area scenes, one per tile type to
   start, then per landmark and per region, with sprites for what you found.

**Relative size:**
- Step 1: small.
- Step 2: medium. Most of it wraps existing functions.
- Step 3: medium. The work is in measurement more than code.
- Step 4: the largest. It touches `app.js` and the proofs.
- Step 5: open-ended, and grows with art ambition.

Nothing in the content files has to change for any step.
