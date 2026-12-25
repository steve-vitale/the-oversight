# Stranded on a creek tile: the way home over what hands can cross

w13, 2026-12-24. Agent decision, not Steve's call. Branch agent/w13-stranded, from 492ed13d6d.

## The case: AB3 playloop 75903

The bearer was Zoe Adams. On day 56 she walked onto creek tile 8,5. She came in from 7,5 across a washed-out bank that guards only 7,5's east side, so it blocks the way back but not the way in. 8,4 and 8,6 are fast creeks, and x=9 is off the board.

She never left 8,5 again:

- Every day from day 56 to day 72 the bot logged `plStuckBlocked_creek`.
- She drank from the creek twice a day, so hydration stayed at 76-100 and her 6 L of bottles were never touched.
- She foraged 0-497 kcal a day and starved on day 72.
- Haven held 536k kcal and a 220 L cistern the whole time.

What went wrong in the code:

- journeys.js `route()` treated every known block as a wall, so `journeyHomePlan()` returned null.
- `journeyHeadHome()` then returned null without saying anything, and the outward journey stayed in place.
- So "Turn for home" walked the outward step into the creek at 8,6 again, every day.
- Yet game.js `clearBlockage` lets hands scramble a washed-out gap.

Probes (scratch, not in the repo): held75903.js (daily position, drinking and bot counters), held2.js (the journey held and a fresh home plan on day 58), held3.js (the tiles and their blocks).

## The fix

1. **game.js `blockCrossing`** is now the one reader of what a block takes: `can`, `how`, `ticks`, `kcal`, `wood`, `why`.
   - A fallen tree, rubble or a washed-out bank can always be crossed by hand. A washed-out bank is bridged when 4 wood are in the pack.
   - A fast creek is bridged with 4 wood. Without wood or a swimmer it is a wall, and the reader says so in words.
   - `clearBlockage` acts on the reader. As a result, the play screen's "Bridge it" on a fast creek now builds the bridge. Before, the button called `clearBlockage`, which answered that the creek can't be cleared by hand.
2. **journeys.js `route`** picks the cheapest route. A crossable block counts as road, at its real time cost: its ticks become legs (`LEG_STEPS` = 8), so a fallen tree costs 4 legs and a bridge 12.
   - A short way around therefore still wins over clearing.
   - Only what the reader calls a wall is treated as one.
   - Blocks count only on ground the bearer has seen.
   - The journey still stops at the block, and the player chooses to cross. Nothing is crossed or charged unseen.
3. **No way home.** `journeyHeadHome` ends the outward journey and says what stands in the way. `journeyNoWayHome` builds that line from the walls at the edge of the ground the bearer can reach. `journeyWalk(home)` answers `'nohome'`.
4. **src/js/playloop.js**: the block card's button and its cost line come from the reader. A `'nohome'` answer shows the line.
5. **The plan shows the crossing before setting out** (third commit). `plan()` lists the seen blocks on its path in `crossings`, and adds their ticks and kcal to the plan's ticks, kcal and back-by time. The dawn route line names each one: "Crosses a fallen tree to clear", "rubble to clear", "a washed-out bank to scramble" or "a gap to bridge (4 wood)". A block the bearer has not seen is not on the plan. It is learned on arrival, when the card stops the walk and gives its cost.
6. **Villagers**: no villager code reads tile blocks; villagers travel by nodes. They cannot be stranded this way.
7. **Bot** (second commit, scripts/policies/playloop.js):
   - `blockOffered` uses the reader.
   - On `'nohome'` the bot stops pressing and stays put. It no longer takes "no journey" for being home while away.
   - `strandWatch` counts a stranding day: a day that ends with the bearer away from Haven, on the same tile as the two day-ends before, and hungry (Food under 60%). Counters `plStrandedDays`, `plStrandings` and `plStrandLog` appear in every panel.
   - `PL_NOWAYHOME=0` gives the old reading, for an A/B arm. This is a policy revision, recorded in scripts/policies/README.md: playloop panels from before and after it are not compared.

## Proof

**scripts/test-stranded.js** (quick, 34 checks) uses the 75903 layout:

- the reader's verdict and prices for each block;
- the plan home over the bank, avoiding the creeks;
- the journey stops at the bank and charges nothing before the choice;
- the scramble costs 80 kcal, and the bearer gets home;
- the walled-in control (7,5 is also a fast creek, no wood): no plan, the creek is named, the outward journey is ended, the line is said, `'nohome'`, and the bearer walks nowhere;
- with 4 wood: one bridge at 96 ticks, 60 kcal and 4 wood, and `clearBlockage` builds it;
- a short way around beats clearing a tree, and with the way around walled the plan crosses the tree;
- planner and reader agree for every block type, with 0 and 4 wood;
- an unseen creek is not planned for, and is met as a block when walked;
- the plan home lists the bank in `crossings`, with its ticks and kcal in the plan's totals; with the way around walled, the plan names the tree's cut at 60 kcal; the way around has no crossing.

Failing control: on 492ed13d6d the first 30 checks fail 16 of 30, with "turn for home" blocked at creek 8,6, exactly as in the run.

**scripts/test-playloop-stranded.js** (quick, 11 checks):

- the bot crosses the bank and gets home, with no stuck-blocked day;
- walled in, it reads `'nohome'`, stays where it is, and does not take "no journey" for home the next day;
- `strandWatch` counts one stranding with its tile and day, and does not count a fed bearer.

Failing control: `PL_NOWAYHOME=0` fails 2 of 11.

**Mutants**: 9 in a new `journeys` area (taken off the unmeasured list), including `stranded-plan-hides-crossing`, and 4 in `instruments`. All 13 are killed. `journey-route-end-open-ignored` was moved to its new call site and is still killed.

**Phone scene**: scene.js in this folder, at 390x736 and 390x844.

- It is a prepared scene, labelled as such: the 75903 tiles, no monsters, encounters off, then Continue.
- After that it uses only trusted touch: Head home, the card's "Scramble across", then Head home until Haven.
- A walled-in copy shows the no-way-home line.
- A third copy starts at Haven's dawn with the ground round Haven ringed one step out (Haven's own steps are never blocked): rockfall that no hands clear, except a fallen tree on 6,4. Every kind is tapped. Visit's route line reads "4 legs · back by midday · Crosses a fallen tree to clear" before Set out. Forage and hunt stay inside the ring, with no crossing.
- All six runs pass, with no page errors and no page scroll. Receipts (receipt-*.json) and six screenshots are in this folder.
- Limit: the board drawing does not mark the block. Only the route line names it.

The phone scene does not replace the phone-frame proof, and does not refresh it.

## Replay of 75903

Root: the AB3 scratch tree 724ec654f3 with both commits added. Playloop, 120 days, landing varied.

| | Before | After |
|---|---|---|
| Day 56 | stuck at 8,5 | met the creek once (no offer), turned, met the bank, scrambled across, home that day |
| Zoe Adams | starved on day 72 | lived; sat and won on day 92 |
| Bearers lost | 2 | 1 (day 28, arena) |
| Run end | won on day 163, price 10 | won on day 92, price 8 |

## How many past deaths this explains

No finished panel I hold records the bearer's position or the bot's counters day by day, so a count of 5+ day strandings can't be read from them. The proxies I do have:

- **16-seed lineage runs (32: B3 and AB3)**: 3 bearer deaths from starvation or thirst.
  - One was away from Haven: 75903, this case.
  - Two were at Haven: 75901 (stores full, w8's case) and 75912 (the cistern was empty).
- **127 screen runs (scr2, w14b, w14c and the first of the 64)**: 13 deaths from starvation or thirst. None was flagged as away on a villager trip. The bearer's position isn't recorded.

From now on, `plStrandings` in every playloop panel counts this directly.
