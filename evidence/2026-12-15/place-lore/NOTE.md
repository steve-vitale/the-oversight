# Place lore: what a place gives is learned, like risk (2026-12-15)

Steve's words are in `docs/godpath/STEVE-ANSWERS.md` ("What a place gives is
learned, like risk"). Everything below is my build choice, not his law.

## His question: do different spots actually differ?

A census of the engine as it stood before this change:

**Monster encounters vary by tile type, and nothing else.**
- `checkEncounter` odds:
  - thicket 0.15;
  - ruin 0.12;
  - meadow 0.05;
  - every other type 0.08.
- Night multiplies the odds by 1.5.
- Each miss adds 25%, capped at 0.6.

**Roaming monsters (`pickWorldTile`) also vary by tile type only.**
- Weights: thicket 3, ruin 2, water tiles 2 for water monsters, others 1.
- The cap grows with the world: 3, then 5 after the System arrives, then 8 at integration 80+, plus 1 at night.

**Region and distance from Haven change nothing about monsters.**
- The `biomes` field in monsters.json is read in one place only: choosing a den's guardian.
- A den guardian appears only if you rouse it.

**Animals are local.**
- A tile's type (animal `biomes`) and the region's species pool decide what lives there.
- Each tile keeps its own counts:
  - +20% growth a day;
  - 5% deaths;
  - 10% migration;
  - 3% recolonization.

**Forage stock is the number of forageable cells on a tile:**
- thicket ~60%;
- grove ~55%;
- forest floor and wetland ~30%;
- meadow ~27%;
- trail ~20%;
- ruin ~13%;
- creek ~10%.

Species come from the region's forage table. Regrowth:
- a picked cell comes back in 3 days;
- a tile's stock rises by 1 every 2 days.

Two things written into the data do nothing:
- plant seasons;
- `tileAffinity`.

`bountyFor` richness was read only for route scoring, and it read the true stock (the leak described under "What was built").

**Loot is finite and never refills.**
- Places it comes from:
  - the one ruin: 3–5 items × lootMult;
  - the landmarks: wreck, cache, spring, tower, hermit, and the den hoard;
  - buildings and caches beyond the board, which journeys can't reach.
- Rubble cell loot is dead data: nothing reads it.

**So yes, spots differ, but only by tile type and by what has been taken.**
- There is no place that is simply better or worse than another of its type.
- Monster pressure has no geography beyond terrain.

## What was built

### `src/js/placeLore.js` (new)

**Accounts.**
- An account is what actually came in, measured by an inventory diff around the real verb.
- The verbs covered:
  - forage (cellInteract, doAction);
  - hunt, fish;
  - search (searchRoom);
  - landmark finds (landmarkAct);
  - water (fillWater);
  - wood (gatherFallen, pruneBranches, cutTree, clearBrush).
- Empty hands are filed too, and they pull a place down.
- Reading a place never writes into the save.

**Food you can't name yet.**
- It has no kcal you could know.
- Its account counts handfuls instead.

**The ground you saw.**
- It is kept as you saw it when you left, never updated from the world.
- It recovers in your planning over 3 days.

**Villagers' trips.**
- A villager's forage trip files at the ground they worked, through the real `npcNodeTravel` return.
- It is heard only at Haven's fire. A villager who doesn't come home tells nothing.
- Someone you can't name yet is said as you know them ("A person, maybe 20s,"), never cut to "A".

**How well known a place is** comes from accounts, never from visits:
- Heard of: only told.
- Known: you worked it.
- Well known: 3 of your own days, or 2 days with another person.

**Finds.**
- A one-time find that was taken (a cache, a wreck) is said as taken.
- It is never said to still give.

### `journeys.js`

**Forage and hunt routes rank on what is known, not on the truth.**
- `bountyFor` and the live `depletionLevel` are no longer read.
- That read was a leak: routes ranked on the world's real stock.

**Special spots.**
- A spot you found and haven't worked is offered first under Explore, described by what it is.
- A spot heard of by rumour can be reached when the last step is unseen.
- An unfound spot is never hinted at.
- A worked spot is not offered again.

### `playloop.js`

**Place screen.**
- The header reads, for example, "Known · Rich forage · Risk high".
- Each action row shows what it last gave ("18 handfuls, today").
- Landmark actions are on the place screen now. They were classic-only before.

**Night screen.**
- "Told at the fire" lists who came home and what the ground gave them.
- "The map learned" includes today's gains.

**Dawn routes** say what the target is known to give, or "A buried cache, not yet worked".

**Fixed: the day at Haven stalled.**
- Before: "Stay and tend Haven" opened the evening screen at dawn, so Sleep was refused ("barely dawn").
- Now "Go to the fire" runs the clock to dusk on the game's own day-parts first.
- People out working come home before the fire.

## Proof

**`scripts/test-place-lore.js`** (on the green list):
- Results: 28 checks on seed 7 (no cache or wreck); 31 on seeds 42, 101, 5 and 13.
- Earlier runs used `--seed N`. The script takes the seed as a plain argument, so those were all seed 7. Rerun positionally.

**Failing controls**, each restored afterwards:
- Haul hook in game.js disabled: 3 checks fail (filed, named, heard of).
- Reads made to write: "looking writes nothing" fails.
- cellInteract and doAction wrappers disabled: the forage account checks fail. The cellInteract wrapper alone is covered by doAction for plants.
- Spots removed from journeys: "offered first" fails.

**Other tests and checks:**
- test-journeys 25/25, test-place-risk 11/11 and test-standoff 38/38 on seeds 7, 42 and 101.
- Quick check: 430 passed, 5 failed (the same 5 as the baseline).
- Full check: 1175 passed, 8 failed (the same 8 as the baseline).

**Browser** (Playwright, 390×844, plus 390×736 for the night):
- the day 2 forage;
- the evening fire;
- dawn route lines;
- the cache route, the cache taken, and the "taken" header.

The two "Told at the fire" scenes are **prepared**: a villager's `away` record was set by hand and the real `npcNodeTravel` was then called.

Screenshots:
- `place-forage-known.png`;
- `dawn-cache-route.png`;
- `cache-taken.png` (after the fix: "Known · Risk low");
- `night-told-at-fire.png`;
- `night-told-at-fire-736.png`.

## Noticed, not fixed

- `journeyPlan` has no caller. It already had none before this change.
- A place line can open in lower case ("a thorny arching shrub ... country"). This is existing text.
- The button reads "Gather chinese chestnut" when what came in was "unknown shoots". The label and the item come from the existing forage path.
- Snares can't be set from the place screen.
- Monster biomes, rubble loot and plant seasons are unused data (see the census).

## Levers (Steve's calls)

**Yield thresholds:**
- one action: 60 / 200 / 500 kcal;
- one villager trip: 250 / 450 / 700 kcal;
- handfuls: 3 / 8 / 15.

**Weights:**
- age: ≤7 days ×1, ≤21 days ×0.6, older ×0.3;
- told rather than seen yourself: ×0.6.
