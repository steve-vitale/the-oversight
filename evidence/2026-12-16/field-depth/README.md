# Field depth: hunting, fishing and foraging in the place scene

Steve, 2026-12-16: "I like the place scene, but we need to find a way to give
that scene the same amount of character and strategy as the old grid fights
have. Same for all content, hunting, fishing, foraging etc."

Fights are worker w5's. This note covers hunting, fishing and foraging.

## 1. Audit: what the grid and classic screens offered

Read from code (encounters.js, food.js, game.js, journeys.js, placeLore.js),
not from prose.

**Hunting (grid).** An animal stood on a cell of the 9x9 tile, and every
step you took was answered by `animalTurn`:

- **Approach.** Its attention rises by `awareRate x noise x approach x tracker`:
  - noise by gait: stalk 0.35, still 0.55, walk 1, run 1.4;
  - approach: closing head-on x1.25, drifting x0.85;
  - the Tracker gift takes up to 45% off.
- **Choices on the grid:**
  - Stalk: `stalkAnimal`, one quiet step for 15 kcal and 1 tick.
  - Walk or run straight in.
  - Stand still.
  - Back off.
  - Come at it from the side.
  - Get between it and its way out: edges, water for water prey, trees for climbers.
  - Chase a bolting animal until it is winded.
  - Wait out a fish that dived (it resurfaces after 3 turns).
- **Behaviours.** Each animal behaves its own way:
  - a wary deer bolts at 0.7 attention;
  - a bobcat stalks you;
  - a boar charges;
  - a goose defends ground;
  - water prey hides.
- **Bolting.** A bolting animal spends stamina. A winded one is "spent" and
  cannot dodge. A cornered one turns. One that reaches the tile edge is gone.
- **The strike.** `huntAnimal`:
  - range gate by the readied weapon;
  - base chance by difficulty;
  - attention penalty, and x1.25 against a winded animal;
  - method and tool readiness: bow, spear, snare, net; unknown methods never count as ready;
  - bites and mauls; 100 kcal.
- **Dodging.** `preyReaction` sets the chance it dodges:
  - attention x0.9, and certain at 0.9 or above;
  - fleeDifficulty, tracker skill and `stealth.move_silent`;
  - night -0.08, point blank -0.1;
  - a dodge costs 50 kcal.
- **Readying a weapon.** Equip the bow or spear from the pack (reach and method).
- **Traps.** Snares (`setTrap`, checked at dawn, trap shyness) and the gill net (`setNet`).
- **After the kill:**
  - the carcass is real: `foodCarcass` has a weight (kg = kcal/1000) and spoils the day after tomorrow;
  - `cleanCarcass` guts it with a cutting tool (8 ticks).
- **Knowledge.** An unknown animal is read by its descriptor and its cue is
  only shown once known.
- **Time of day** (C4). Species by activity (`pickByActivity`), night
  bonuses and penalties.
- **Wind.** The engine had none. The only trace is the word "downwind" in the
  Lay in Wait ability text.

**Fishing (grid/classic).**

- `fish()` needs a fishing line, costs 60 kcal and takes 32 ticks.
- Still water (anything not creek or wetland) gives x0.6 chance and x0.6 yield.
- `fishKnown` reads the water.
- The tile's wildlife stock is fished down.
- Gill net (`setNet`).
- Water prey hide and resurface.

**Foraging (grid/classic).**

- `doAction('forage')` sweeps the 3x3 around the cell you choose:
  - known plants are named, with yield x1.5 at L2 and x2 at L4;
  - unknown plants come home as lumps;
  - picked cells regrow in 2-3 days;
  - trees give wood and nuts;
  - bush thorns cost 20 kcal.
- **Choice.** WHICH 3x3 you sweep: you walked to the green you knew.
- Examine a plant you do not know.
- Edibility (safe / cook / caution / avoid) is only known once learned.

**The play loop before this change.**

- `areaActions` + `areaPrepare` + `areaDo` drove the place scene.
- `areaPrepare` teleported the bearer within the tile for free (no animal
  turn) unless a monster was shown. So **Hunt** put you next to the animal
  for nothing: no approach, no reaction.
- Stalk never appeared: `cellActions` lists Hunt only at the animal's own cell.
- **Forage** took the nearest green, with no patch choice and no way to know
  what was in it.
- Missing altogether:
  - no hold or wait, cut-off, chase or wind;
  - no weapon readiness;
  - no snare or net;
  - no field dressing.

## 2. What was built

- **`src/js/fieldChoices.js`** (new engine module) gives the place scene the
  grid's decisions as honest choices from engine data. Each choice states its
  promise before you press it, and each runs the game's real function:

  | Choice | When offered | Engine call |
  |---|---|---|
  | Loose at it / Spear it / Strike at it / Grab it | Only in reach. The promise follows the animal's mood: hasn't seen you; watching, may dodge; knows you, likely dodges; spent, cannot dodge. It also says when it is too much animal for bare hands, or the wrong tool once known. | `huntAnimal` |
  | Creep closer | | `stalkAnimal` |
  | Walk straight in | | `microMove` |
  | Run it down | When it runs | `microMove` |
  | Circle downwind | Only to a bearer who knows the wind | real steps along a path that keeps the distance |
  | Cut off its way out / Get between it and the water / the trees | | real steps |
  | Hold still / Wait for it to surface / Hold your ground / Let it run | | `monsterTurn` + `animalTurn` + `tickAction(1)` |
  | Back off | | `microMove` |
  | Ready the bow / spear | When a weapon in the pack does better | `equip` |
  | Take the machete (blade, club) in hand | Bare-handed, only where it is surely better: big game, where it says "Bare hands cannot take it. A blade can, now and then.", or an animal known to be taken by hand | `equip` |
  | Set a snare | | `setTrap` |
  | Cast | Running or still water, said as such, and whether you read it | `fish` |
  | Set the net | | `setNet` |
  | Gather X / Forage the green | Up to three patches, named only as known; a known poison is warned and marked risky; regrowing cells don't count | `cellInteract` |
  | Look closely at the unfamiliar green | | `examineCell` |
  | Gut it here | | `cleanCarcass` |

  An arc is walked step by step. It stops if the animal starts to bolt or its
  attention crosses 0.5.

- **Wind** (`fieldWind`, `encWindRate`, read by `animalTurn`).
  - The day's wind is a deterministic hash of the day and region. It draws
    nothing from the RNG.
  - An animal downwind of you notices x1.25; with you downwind of it, x0.85.
  - The wind is only named to a bearer who could know it: hunt XP of 3 or
    more, the Tracker gift, ambush or stalk, or a hunter, trapper or guide
    past.
  - **This is my decision, recorded here.** Steve's canon asks for the grid's
    strategy and the grid had approach angle. Wind is the outdoor half of
    approach that the place scene can say in one line. The numbers are a
    fallback that mirrors the approach factor (closing 1.25, drifting 0.85),
    so the wind is never stronger than walking head-on. The trials below
    leave them as they are.
- **No free steps** (journeys.js). `areaPrepare` now walks real
  `microMove` steps when an animal is on the place, as it already did with a
  monster.
- **`src/js/playloop-field.js`** (new, DOM). It draws the animal's pill
  (name as known, mood, paces, wind when known) and sorts the hunt rows by the
  animal's state. Forage, fish and carry rows sit in the list. The old Hunt,
  Stalk, Forage and Fish rows are replaced, not duplicated. There are 5 hook
  lines in playloop.js and 2 CSS rules.
- **The bot** (`scripts/policies/playloop.js`) uses the field choices.
  `PL_NOFIELD=1` keeps the old rows for comparison.

## 3. Proof

**Promises: `scripts/test-hunt-fish-forage.js`.** 51 checks, all passing on
seeds 7, 42 and 99. They cover:

- the wind draws no RNG;
- downwind notices faster than upwind;
- the unknowing bearer is not told the wind;
- the downwind path keeps its distance and ends out of scent;
- creep is one step and quieter than walk;
- hold doesn't move you and is quieter than walking;
- cut-off nears the exit;
- "likely dodges" dodges at least 75% of the time;
- calm is hit more often than seen;
- spent never dodges;
- bare hands never kill a deer, and a machete taken in hand can (5 of 60);
- no strike out of reach;
- running offers chase;
- a hidden fish waits out and surfaces within 3 waits;
- areaPrepare with an animal present advances its turns;
- an unknown animal is read by its descriptor;
- patches are named only as known, the haul holds the name, a picked patch or bush is not offered again, and a known poison is warned;
- cast wording, 32 ticks and 60 kcal, and no line means no cast;
- the snare, bow readiness and gutting.

It is on the quick list and the green list. It belongs to the mutation
standard's prey and food areas by its name.

**Mutants: 11 appended to `scripts/mutants.json`, all killed** with
`node scripts/mutation.js --only <id>`:

| id | breaks |
|---|---|
| `prey-wind-not-read` | animalTurn ignores the wind |
| `prey-wind-backwards` | the wind is reversed |
| `prey-wind-told-unknowing` (mustKill) | the wind is told to a novice |
| `prey-hunt-walk-free` | the free walk is back |
| `prey-hold-skips-animal` | hold passes no animal turn |
| `prey-strike-promise-mood-wrong` | the strike promise tells calm as spent |
| `food-forage-names-unknown` (mustKill) | unknown plants are named |
| `food-poison-not-warned` | the poison warning is dropped |
| `food-picked-patch-reoffered` | a picked patch is offered again; this one survived at first, and the bush check was added to kill it |
| `food-cast-water-words-swapped` | running and still water are swapped |
| `prey-blade-in-hand-for-nothing` | "Take the machete in hand" readies the wrong item |

**Strategy parity: `scripts/field-depth-trial.js`.** 16 matched seeds
(101..1616) x 12 days. Every day the bearer arrives fed at one of three land
places or the nearest water and does a session of hunt, then forage, then
fish. The random stream is reseeded per day so every arm meets the same day.

The arms:

- **grid**: the engine verbs as the grid used them.
- **place**: only the new place choices, through the bot.
- **old**: the play loop's old rows, with the real-steps fix.

Natural spawn (`trial-natural.json`, `trial-natural-old.json`), per day:

| arm | food kcal | hp lost | ticks | kcal spent | kill rate | kinds | fish |
|---|---|---|---|---|---|---|---|
| grid | 3110 | 0.85 | 50.5 | 238 | 0.476 | 16.6 | 1.19 / 2.81 |
| place | 5220 | 1.17 | 61.7 | 266 | 0.524 | 21.6 | 1.06 / 2.81 |
| old | 3030 | 0.87 | 48.4 | 167 | 0.143 | 15.8 | 1.06 / 2.81 |

Hunt-focused, SPAWN_TRIES=8 (`trial-hunt.json`, `trial-hunt-old.json`):

| arm | food kcal | hp lost | ticks | kcal spent | encounters | kill rate | kinds | fish |
|---|---|---|---|---|---|---|---|---|
| grid | 3418 | 2.34 | 51.7 | 487 | 11 | 0.494 | 20.4 | 1.56 / 2.63 |
| place | 6689 | 2.83 | 60.6 | 377 | 11 | 0.540 | 23.8 | 1.13 / 2.75 |
| old | 2928 | 2.01 | 52.3 | 197 | 10.9 | 0.160 | 17.5 | 1.00 / 2.81 |

Paired, place minus grid, as mean (SE, how many of 16 seeds the place arm
did better on):

- Natural spawn:
  - food: +2110 (295, 15/16)
  - hp lost: +0.32 (0.61)
  - ticks: +11.2 (4.2)
  - kinds: +5.0 (0.8, 15/16)
- Hunt-focused:
  - food: +3271 (555, 15/16)
  - hp lost: +0.49 (0.62)
  - ticks: +8.9 (4.1)
  - kinds: +3.4 (0.8, 13/16)

The final numbers include "Take the blade in hand" (see 2). A first run
without it, on the same seeds, gave:

- kill rate 0.48 to 0.50;
- food +1934 and +2456;
- hp lost -0.21 and -0.21.

The blade lets the place arm take big game the grid arm (which never
equips) walks away from. That buys more food and a little more bitten, both
inside the noise for injuries.

**Reading.**

- **The hunt keeps the grid's strategy.** From the same encounters the
  place arm kills at 0.52 to 0.54, against the grid's 0.48 to 0.49. Injuries
  are within noise: +0.3 to +0.5 hp a day, SE 0.6.
- **The old play loop lost it:** kill rate 0.14 to 0.16, a third of the grid.
- **Foraging gains.** Choosing the patch, as the grid let you walk to the
  green you knew, brings more food and more kinds than "nearest green". It
  also spends about 11 more ticks a day. Per tick the place arm still gathers
  more: 82 against 62 kcal.
- **Fishing gap: noise.** The place arm caught fewer fish (16 against 25 in
  the hunt-focused run). With every cast meeting the same roll
  (`FISH_MATCH=1`, `trial-hunt-fishmatched.json`), the catches are identical
  on all 16 seeds (1.13 against 1.13 a day; rerun on the final code, same). `fish()` does not depend on
  where in the tile you cast, so the gap was the dice. Nothing was lost.
- **No loss left to close.**

**The playloop bot, whole game.** `driver.js`, 16 matched seeds
(101..1616) x 60 days, one process per arm:

- `sweep-60d-field.json`: the bot with the field choices, the default.
- `sweep-60d-nofield.json`: `PL_NOFIELD=1`, the old Hunt/Forage/Fish rows.

Both arms run the same engine (wind and real steps included).

| | field choices | old rows |
|---|---|---|
| Havens alive at day 60 | **9/16** | 1/16 |
| discordant seeds | 9 | 1 |
| pantry at the end (kcal) | 12698 | 8909 |
| bearer health at the end | 91.8 | 78.2 |
| roster | 8.2 | 7.6 |
| first-light hunts tried / landed | 7.6 / 2.9 | 5.6 / 1.1 |

With the old rows on an honest engine, a hunt is a walk the animal hears
and then a single strike, and the bot lands about one in five. With the
field choices it reads the animal and lands about two in five.

**What this does and does not show.** It is the playloop bot's own result,
on screening seeds, against the old rows. It is not a balance claim. The
goal seeds are untouched. goals-eval is below.

**Browser, by touch** (`browser-proof.js`, Playwright from node). The
setup:

- A disposable loopback server on a free port, stopped at the end.
- Viewports 390x844 and 390x736, isMobile and hasTouch, every press a
  `tap()` on the rendered button.
- A fresh game through the real onboarding: rural Vermont, a character, five
  things grabbed.
- A Hunt day, taking the route past water by "Another way".

**Prepared:** a fishing line put in the pack by script (`PREP_LINE=1`). The
onboarding offered none on these seeds; a trail-crew or fishing background
carries one naturally. Everything else is natural.

Screenshots and traces are in `browser/`. The final runs are on the final
code; the timers make a run's world differ, so a seed may meet a monster or
nothing:

- **`final-844-s5`: hunt** (a deer in a meadow, bare-handed).
  - Creep closer, from 5 paces to 1, at 15 kcal a step. The deer goes from
    calm to "Watching you".
  - "Grab it · Too much animal for bare hands": the deer bolts, a 50 kcal
    dodge.
  - "Run it down · After it. Running tires it": from running to "Spent,
    sides heaving".
  - Grab again: "You can't take a deer ... with your hands." The promise
    held: 4 grabs, no kill.
  - The forage that followed was "Gather dandelion · Dandelion, 3
    unfamiliar". The haul held Dandelion, named.
- **`final-736-h3`: hunt, forage, fish at 390x736** (a raccoon at a creek).
  - The bearer knows the wind (a hunter's past). The pill reads "Wind from
    the south-west · it can smell you" and "Circle downwind · Round, out of
    its nose, same distance · 1 step" is offered.
  - The curious raccoon walks up to you on its own.
  - Forage: "Forage the green · 3 unfamiliar", 1 unknown lump.
  - "Cast a line · Running water · an hour": 32 ticks, 60 kcal.
- **`final-844-s7`: forage and fish at 390x844** (creek, no animal).
- **`pilot-turtle/`: all three at both heights** (a snapping turtle in the
  shallows). Run before the strike wording changed from "likely bolts" to
  "likely dodges".
  - Creep is one step. "Walk straight in" closes when the turtle keeps its
    distance.
  - "Grab it · It knows you: likely bolts · wrong tool for it": 6 grabs, a
    bite, no catch.
- **One screen.** Board, pill, message and three or four choice rows fit
  both heights. Only the opened "More here" list scrolls.
- **Earlier pilots** (kept as traces):
  - A seed-5 deer run before the blade choice existed.
  - A 736 run met a monster on arrival. The field choices stayed hidden
    behind the standoff, as `busy()` says.
  - The first seed-3 run found the forage row behind "More here" on a hunt
    day with no animal (snare first).
- **Noticed, not fixed:** the animal pill can cover the animal's sprite when
  it stands low in the scene (the turtle in `pilot-turtle/736-forage-0-after.png`, the raccoon in `final-736-h3`). The
  pill and sprite placement are the place screen's own (the monster pill's
  spot).

**goals-eval** (`goals90/`, 16 goal seeds, 90 days, both bots, all arms):

- It reports two slips: **abilities-make-or-break** for capable and for
  playloop.
- The same eval on the branch head without this change (`goals-head90/`,
  an archive of HEAD run from D:) slips **abilities-make-or-break**
  (playloop) and **food-limits** (capable). So the playloop slip is
  already there.
- This change trades the head's food-limits slip for a capable
  abilities-make-or-break flip:
  - At the head, capable has residentDaysLoss 0.055 and lostMore 4. Here it
    has 0.012 and lostMore 1.
  - The ability-cut arm is identical between the two builds (791
    resident-days a run).
  - The uncut arm moves on 5 of 24 seeds: lost here only 2, at the head
    only 3.
- **The capable flip is noise.** The capable bot does not use the field
  choices; only the wind touches its hunts. To settle it, I ran a 32-seed
  holdout (7101..7132, not goal seeds) of that goal for capable, on both
  builds (`goals-holdout/`):
  - head: residentDaysLoss -0.006, lostMore -3;
  - this change: -0.004 and -4;
  - the uncut arm is identical (27 of 32 lost in both, 814 resident-days);
  - the ability-cut arm differs on 1 seed.
- The goal is unmet at the head on the holdout too. Nothing slipped because
  of this change. Paired comparison script: `goals-compare.js`.

**Checks.** `check.js --quick` gave 424 passed and 18 failed, on a machine
with C: full and many workers running:

- **Expected:** phone-frame-proof, repay-broken-live-need,
  feast-ritual-proof, and, after a game source change,
  measurement-proof-update and measurement-workflow.
- **Environmental, same on an archive of HEAD:** test-ability-evolution,
  test-evolution-needles, test-contest-prize-evolution, test-foodpower,
  test-table-ascension, test-table-trial-fire and test-util-synergy-gift.
  Their `execSync("grep ... | head")` gets no shell pipe in this
  environment ("grep: |: No such file").
- **Sparse checkout:** test-controller-census reads an evidence/2026-10-17
  file the coordinator's sparse checkout removed.
- **Load timeouts at 120 s, pass alone:** human-combat-parity (69/69 alone), and all four quick-check timeouts
  (living-garden-deed-attainment, measurement-cache-flags, occupation-panels,
  one-person-army-deed-attainment), all exit 0 alone; see
  `checks-alone.txt`.

Also, all passing:

- `test-water-prey.js` on default seed, 7 and 42;
- `test-playloop-policy.js` 13/13;
- `test-conversion-ledger.js`;
- `validate-ontology.js`;
- `check-wired.js` on both new files (0 unwired);
- `build-offline-assets.js`.

## 4. Not done / limits

- **The arms are bots.** The trial's grid arm is a scripted approximation of
  a grid player (stalk to reach, strike, follow a runner). It is not a human.
- **Wind numbers.** They are a fallback mirroring the approach factor, not
  calibrated against any target. Nothing in the trials needed them changed.
- **Trees.** Trees in a patch are named only once the tree is known
  (`mod.known`). After a first forage the journal can know a tree that the
  patch line still calls "a tree". That is the engine's tree knowledge, left
  as is.
