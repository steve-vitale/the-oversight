# The real ability draft: before / after (2026-11-14)

Lane: Phase 2 item 3 of the approved plan ("Real draft"). Steve's ruling: offers
come from the whole eligible pool with rarity weights and a bias toward what you
already hold, with limited rerolls and banishes paid in food.

- Before: `dcae77800` (the branch base), exported with `git archive` to a scratch
  directory outside the repo and run from there.
- After: branch `worktree-agent-a91a46ce12687b617` at `409ec0be8` (rarity data
  `d11b445ca`, generator + reroll/banish `dd1f88327`, thresholds `e66a37b17`,
  sheet UI `df2947962`, bots `409ec0be8`).
- Runner: `scripts/godpath/sim-real-draft.js`, one seed per node process
  (`SEED=<n> DAYS=150 POLICY=capable OUT=<path outside the repo>`). It only
  observes: it wraps `Game.trackStat` and `Game.tele` to count and reads end
  state. The same runner file was used on both trees. Raw rows stayed in the
  scratch directory; the tables below are the whole content.
- "150 days" is the cap. Every capable run here ends at the Table near day 90.

## What changed

| | Before | After |
|---|---|---|
| Where a sheet's 3 offers come from | the next 6 unheld entries of the levelling track's kit, fixed weakest-first order, weight 0.7^i | every track's kit (unheld, un-banished, magic lane), weighted |
| Weight | position in the window | rarity 10 / 5 / 2 (common / uncommon / rare; uncommon x1.1 and rare x1.2 per track level earned, capped at 10 levels) x3 own track x(1 + 0.6 per held ability on the path, cap 3) x1.5 job path before a class is named x3 completes a synergy (x1.5 shares one) x2.5 completes a path payoff |
| Stream | private hash, holder/track/level | the same private hash, holder/track/level/reroll count, salted with the world seed (two runs differ); never `Math.random` |
| Lean | >=1 on-path when the kit had one; job lean when the window had one | >=1 on-path once a class is forming (2+ of one path) or named; before a class is named every sheet carries a job-path offer; distinct roles |
| Reroll / banish | none | `rerollOffers()` 150 kcal +50 per use, 4 per run; `banishOffer(id)` 100 kcal +50 per use, 4 per run; both refuse when they would leave under 500 kcal; banished ids persist in `scholar.draft` |
| Thresholds (`tracks.json`) | 18, 48, 96, 192, 384 | 18, 32, 50, 72, 98, 130, 168, 215 |
| Slots | 6 | 6 |
| Villagers | same sheet function | same sheet function, never reroll |

Every number above is data: `src/data/godpaths.json` `rules.offers.draft`,
`.reroll`, `.banish`; `src/data/tracks.json` `thresholds`; `rarity` on each magic
ability in `src/data/abilities.json` (39 common, 33 uncommon, 22 rare, from kit
position). `rules.offers.draft.enabled: false` restores the old window.

## Measured: capable bot, 150-day cap

Columns: *synergies (magic)* = active synergies at the end, and in brackets
those with at least one magic-ability leg (the rest are skill synergies);
*payoffs held* = subclass payoff abilities held at the end; *most on one path* =
the largest number of held abilities sharing one god path; *bearer deaths* =
player deaths during the run (the office passes on).

### BEFORE (dcae77800), 4 seeds
| seed | days | won | sheets | held | ever granted | synergies (magic) | payoffs held | most on one path | rares held | rerolls | banishes | bearer deaths | class |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 89 | 1 | 13 | 6 | 12 | 8 (1) | 1 | 4 | 0 | 0 | 0 | 6 | explorer/cartographer |
| 42 | 90 | 1 | 10 | 6 | 10 | 1 (0) | 1 | 4 | 0 | 0 | 0 | 1 | explorer/cartographer |
| 99 | 90 | 1 | 8 | 6 | 9 | 5 (1) | 0 | 2 | 1 | 0 | 0 | 1 | - |
| 123 | 92 | 1 | 8 | 6 | 10 | 7 (1) | 1 | 3 | 0 | 0 | 0 | 0 | drifter/trickster |
| **mean** | 90.25 | 4/4 | 9.75 | 6.00 | 10.25 | 5.25 (0.75) | 0.75 | 3.25 | 0.25 | 0.00 | 0.00 | 2.00 | 3 distinct |
distinct abilities held at the end across these runs: 16

### AFTER (branch), 4 seeds
| seed | days | won | sheets | held | ever granted | synergies (magic) | payoffs held | most on one path | rares held | rerolls | banishes | bearer deaths | class |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 91 | 1 | 16 | 6 | 12 | 6 (0) | 2 | 4 | 1 | 4 | 1 | 2 | brawler/juggernaut |
| 42 | 90 | 1 | 13 | 6 | 11 | 5 (2) | 1 | 5 | 1 | 4 | 3 | 1 | hunter/beastmaster |
| 99 | 90 | 1 | 15 | 6 | 14 | 7 (0) | 1 | 5 | 1 | 3 | 1 | 4 | survivalist/furnace |
| 123 | 90 | 1 | 11 | 6 | 11 | 6 (1) | 2 | 6 | 1 | 1 | 1 | 0 | hunter/stalker |
| **mean** | 90.25 | 4/4 | 13.75 | 6.00 | 12.00 | 6.00 (0.75) | 1.50 | 5.00 | 1.00 | 3.00 | 1.50 | 1.75 | 4 distinct |
distinct abilities held at the end across these runs: 20

### BEFORE (dcae77800), 12 seeds
| seed | days | won | sheets | held | ever granted | synergies (magic) | payoffs held | most on one path | rares held | rerolls | banishes | bearer deaths | class |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 89 | 1 | 13 | 6 | 12 | 8 (1) | 1 | 4 | 0 | 0 | 0 | 6 | explorer/cartographer |
| 42 | 90 | 1 | 10 | 6 | 10 | 1 (0) | 1 | 4 | 0 | 0 | 0 | 1 | explorer/cartographer |
| 99 | 90 | 1 | 8 | 6 | 9 | 5 (1) | 0 | 2 | 1 | 0 | 0 | 1 | - |
| 123 | 92 | 1 | 8 | 6 | 10 | 7 (1) | 1 | 3 | 0 | 0 | 0 | 0 | drifter/trickster |
| 1 | 95 | 1 | 10 | 6 | 8 | 8 (3) | 0 | 2 | 0 | 0 | 0 | 1 | socialite/demagogue |
| 2 | 89 | 1 | 10 | 6 | 9 | 4 (0) | 2 | 5 | 1 | 0 | 0 | 1 | hunter/beastmaster |
| 3 | 89 | 1 | 9 | 6 | 7 | 3 (1) | 1 | 5 | 1 | 0 | 0 | 2 | forager/feaster |
| 4 | 92 | 1 | 10 | 6 | 10 | 4 (0) | 0 | 2 | 0 | 0 | 0 | 2 | forager/feaster |
| 5 | 90 | 1 | 9 | 6 | 8 | 5 (0) | 1 | 5 | 0 | 0 | 0 | 2 | survivalist/furnace |
| 6 | 90 | 1 | 9 | 4 | 9 | 5 (1) | 0 | 3 | 0 | 0 | 0 | 3 | socialite/demagogue |
| 8 | 91 | 1 | 10 | 6 | 7 | 1 (1) | 1 | 4 | 0 | 0 | 0 | 0 | forager/gardener |
| 9 | 89 | 1 | 9 | 6 | 9 | 7 (1) | 0 | 2 | 0 | 0 | 0 | 1 | caregiver/healer |
| **mean** | 90.50 | 12/12 | 9.58 | 5.83 | 9.00 | 4.83 (0.83) | 0.67 | 3.42 | 0.25 | 0.00 | 0.00 | 1.67 | 9 distinct |
distinct abilities held at the end across these runs: 36

### AFTER (branch), 12 seeds
| seed | days | won | sheets | held | ever granted | synergies (magic) | payoffs held | most on one path | rares held | rerolls | banishes | bearer deaths | class |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 91 | 1 | 16 | 6 | 12 | 6 (0) | 2 | 4 | 1 | 4 | 1 | 2 | brawler/juggernaut |
| 42 | 90 | 1 | 13 | 6 | 11 | 5 (2) | 1 | 5 | 1 | 4 | 3 | 1 | hunter/beastmaster |
| 99 | 90 | 1 | 15 | 6 | 14 | 7 (0) | 1 | 5 | 1 | 3 | 1 | 4 | survivalist/furnace |
| 123 | 90 | 1 | 11 | 6 | 11 | 6 (1) | 2 | 6 | 1 | 1 | 1 | 0 | hunter/stalker |
| 1 | 90 | 1 | 14 | 6 | 10 | 7 (1) | 2 | 5 | 1 | 4 | 2 | 0 | socialite/showrunner |
| 2 | 90 | 1 | 12 | 6 | 7 | 6 (1) | 2 | 6 | 1 | 1 | 1 | 2 | hunter/stalker |
| 3 | 90 | 1 | 15 | 6 | 8 | 3 (1) | 2 | 6 | 1 | 4 | 3 | 1 | hunter/stalker |
| 4 | 90 | 1 | 12 | 6 | 10 | 2 (1) | 1 | 5 | 1 | 4 | 4 | 1 | brawler/juggernaut |
| 5 | 90 | 1 | 13 | 6 | 8 | 7 (2) | 1 | 5 | 0 | 4 | 4 | 1 | explorer/cartographer |
| 6 | 91 | 1 | 12 | 2 | 10 | 6 (0) | 0 | 1 | 0 | 2 | 1 | 6 | caregiver/healer |
| 8 | 94 | 1 | 15 | 6 | 14 | 3 (1) | 1 | 6 | 0 | 3 | 3 | 3 | forager/gardener |
| 9 | 89 | 1 | 17 | 6 | 9 | 6 (1) | 1 | 5 | 0 | 4 | 4 | 2 | forager/gardener |
| **mean** | 90.42 | 12/12 | 13.75 | 5.67 | 10.33 | 5.33 (0.92) | 1.33 | 4.92 | 0.67 | 3.17 | 2.33 | 1.92 | 8 distinct |
distinct abilities held at the end across these runs: 43

## What the four requested seeds held

Before:

| seed | held at the end | banished |
|---|---|---|
| 7 | bloodhound, echo_location, third_eye, dowsing, cartographers_eye, rage | - |
| 42 | beast_calm, echo_location, turncoat, dowsing, water_breathing, cartographers_eye | - |
| 99 | beast_calm, rage, echo_location, turncoat, lucky_rock, fusion_reactor | - |
| 123 | translator, turncoat, pocket_sand, leech, static_toss, misdirection | - |

After:

| seed | held at the end | banished |
|---|---|---|
| 7 | the_touch, rage, landslide, unbreakable, trade_of_blows, blood_magic | trophy_room |
| 42 | beast_calm, echo_location, night_eyes, bird_whisperer, pack_hunt, bird_strike | retribution, trade_of_blows, ember_heart |
| 99 | iron_stomach, extra_stomach, feast_engine, ember_heart, echo_location, deep_reserves | photosynthesis |
| 123 | night_eyes, bird_strike, static_toss, trophy_room, pack_hunt, lucky_rock | cornucopia |

## Reading it

- **Sheets per run: 9.75 -> 13.75 on the 4 seeds; 9.58 -> 13.75 on 12 seeds**
  (range 8-13 before, 11-17 after). Target was about 12-14.
- **Distinct abilities held at the end: 6.0 -> 6.0 per run (4 seeds)**; the slots
  were already full. Across the four runs the union went 16 -> 20 abilities
  (36 -> 43 across twelve). Ever granted to the player in a run: 10.25 -> 12.0
  (9.0 -> 10.3 on twelve).
- **Builds cohere more.** Abilities on one god path: 3.25 -> 5.0 (3.42 -> 4.92
  on twelve). Subclass payoffs held: 0.75 -> 1.5 (0.67 -> 1.33). A class was
  named in 11/12 runs before and 12/12 after. Rares held: 0.25 -> 0.67 per run
  on twelve (0.25 -> 1.0 on the four).
- **Synergies active barely moved**: 5.25 -> 6.0 on the 4 seeds, 4.83 -> 5.33 on
  twelve; with a magic leg 0.75 -> 0.75 and 0.83 -> 0.92. Most active synergies
  are skill synergies the draft does not touch, and a synergy also has to be
  discovered before it counts. The synergy-completion weight is proven to act
  (test) but did not show up as more active synergies. Not fixed here.
- **Wins: 4/4 -> 4/4, and 12/12 -> 12/12.** Bearer deaths per run 1.67 -> 1.92 on
  twelve seeds (2.0 -> 1.75 on the four). Twelve seeds cannot separate that
  from noise.
- **The bot used the draft**: 3.2 rerolls and 2.3 banishes per run, of the 4 + 4
  allowed.
- **Hunter shows up more**: 4 of 12 runs ended hunter (stalker x3, beastmaster
  x1) against 1 of 12 before; named classes 9 distinct -> 8 distinct. Watch for
  one path becoming the default answer.

## Two intermediate configurations lost a run

Same four seeds, same draft, before the final thresholds:

| thresholds | wins | sheets (7 / 42 / 99 / 123) | note |
|---|---|---|---|
| 18, 48, 96, 192, 384 (old) | 3/4 | 11 / 3 / 9 / 9 | seed 42 lost the village on day 34 |
| 18, 40, 66, 96, 132, 176, 230, 300 | 3/4 | 14 / 9 / 10 / 10 | seed 99 lost the village on day 62 |
| 18, 32, 50, 72, 98, 130, 168, 215 (kept) | 4/4 | 16 / 13 / 15 / 11 | 12/12 on the wider panel |

A different seed lost each time and none lost in the kept configuration, so
this reads as run-to-run chaos (any change to the sheets changes the whole
run), not a threshold effect. It is still the reason the win column above
should not be read as "no survival cost": the early sheets no longer hand
everyone the kit's first, life-keeping entries. The 16 matched seeds and the
64-seed holdout in `docs/MEASUREMENT-PLAN.md` are owed before this is called
safe.

## competent bot (4 seeds, not a headline)

`competent` now answers the full-slot replace prompt instead of leaving the
sheet open for the rest of the run. It loses every run on both sides (it never
takes the seat, a known bot artifact). By seed 7 / 42 / 99 / 123: days survived
99 / 150 / 58 / 66 before and 98 / 95 / 43 / 108 after; sheets 8 / 9 / 4 / 4
before and 10 / 8 / 6 / 8 after. Seed 42 survived to day 150 before and lost
the village on day 95 after. Four seeds; unknown whether that is the draft or
noise.

## Checks

- `node scripts/check.js --quick` on `409ec0be8`: 341 scripts, 338 passed,
  3 failed. The three are the known proof-freshness failures
  (`scripts/godpath/test-measurement-proof-update.js`,
  `test-measurement-workflow.js`, `test-phone-frame-proof.js`); they need the
  real proof refreshes listed below.
- `node scripts/check-wired.js src/js/tracks.js`: 0 unwired.
  `src/js/godpath.js`: 0 unwired. `src/js/app.js`: 6 unwired, all older than
  this change; `draftButtons` and `banishSheet` are called.
- New test `scripts/godpath/test-real-draft.js`: 65 checks, with failing
  controls (draft off; bias numbers at 1; banish record removed; a sheet with
  a real upgrade is not rerolled).

## Owed (not done in this lane)

- **Phone receipts.** The sheet UI was not run in a browser. The
  `docs/PHONE-FRAME.md` receipts at 390x736 and 390x844 with trusted touch, and
  the `docs/BROWSER-PLAYTESTING.md` flow for the reroll, banish and Back paths,
  are owed, including whether three answer buttons still fit on one screen.
- **Balance proof.** Game, controller and data inputs changed, so the
  observer-neutral maintenance proof (`scripts/balance-proof-update.js`) and
  the 16-seed matched screen + 64-seed holdout across capable / maker /
  merchant / caregiver are owed. Only capable (12 seeds) and competent (4) were
  run here.
- **Villagers.** They use the same generator and thresholds; NPC class rate,
  villager deaths and villager ascensions were not measured.
- **Other offer paths.** A banished ability is filtered from level-up sheets
  and from gift sheets shaped by `shapeOffers`. The arrival gift and the aid,
  poison and pellet offers in `game.js` build their own lists and were not
  touched; reroll and banish apply to level-up sheets only.
- **Contest and event offers** (the plan's "plus contest and event offers")
  were not added.
- **Full check** (`node scripts/check.js`) was not run; only `--quick`.
