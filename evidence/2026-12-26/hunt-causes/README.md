# Hunt causes: what should decide a kill and a meeting (design note, w13 2026-12-26)

Steve, 2026-12-17: "Very few things dice-driven." The lead (agent decision)
asked for this note before the hunt roll is built as caused. Every rule
below is an agent decision unless it is quoted.

## How a strike is decided now (encounters.js huntAnimal, food.js preyReaction)

A strike has two coins in a row:

1. **The flinch** (preyReaction). `fleeP` is the animal's alertness
   (`aware`, at 0.9 or above it always goes), adjusted by:
   - fleeDifficulty;
   - tracker level and move-silent;
   - a noisy gut, a hunter background, night, point blank;
   - Animal Behavior (prey_calm).

   Then `Math.random() < fleeP` and it bolts.
2. **The hit** (huntAnimal). `chance` starts from a base set by the animal's
   difficulty (easy 0.7, medium 0.4, hard 0.15). Then:
   - practice, the weapon, tracker level, relics, night skill, a lined-up
     clean shot and luck are added;
   - the result is scaled by `awarePen` (alertness, or winded);
   - it is cut by the wrong tool (x0.4), skunk spray (x0.35), quills (x0.5),
     armor (x0.6), a territorial advance (-0.25), a stalker (x0.6), the
     maul (x0.4 to x0.85).

   Then `Math.random() < chance` is a kill, and a band just above it is the
   near miss.

All of those inputs are real and most of them can be read. Only the coin at
the end is not.

## What should decide a kill

The inputs stay as they are. The coin goes:

- **Stealth and alertness:** how close it let you come unseen. The chip
  already reads Hasn't seen you, Watching you, Knows you are there, Running,
  or Spent.
- **Tool:** the right method for the animal (`method`), its reach, and
  whether it is silent.
- **The animal's state:** calm, watching, bolting or winded; cornered;
  hunkered in armor; up a tree; under water.
- **Wind:** whether it can smell you (fieldRead already says "it can smell
  you" or "you are downwind" when the wind is known).
- **Terrain:** cover between you (the stalk path), open ground or brush, and
  water.
- **The hunter:** practice (huntXP), tracker level, and a lined-up shot.
  Felt, not named.

**Rule (lead's decision, 2026-12-26: "more hard edges, less tally").** A
hidden tally still feels like a roll, so most strikes are decided outright by
causes you can read. Only a narrow middle uses a tally.

1. **The strike's odds are worked out as now, from causes only.** That is
   distance in paces, the animal's alertness, your tool's reach, noise and
   fit, its state (winded, cornered, armored, treed), spray and quills, the
   wind where the game knows it, and the hunter's practice, tracker level
   and a lined-up shot. One side-effect-free read (`encStrikeRead`) does
   this, both for the strike and for its chip word.
2. **A clean shot** is a sure hit when the causes clearly favour you (odds
   of 0.7 or more). The chip says "a clean shot".
3. **A sure miss** is when they clearly don't (odds of 0.1 or less). The
   chip names the main cause:
   - "it will hear you first" when its alertness is the reason;
   - "the wrong tool for it" when the tool is;
   - otherwise "beyond you yet".
4. **A hard shot** is the narrow middle (between 0.1 and 0.7), where the
   causes balance. The odds fill a per-species tally
   (`tallyCause('hunt', species, odds)`), and the strike lands when the
   tally reaches 1. The chip says "a hard shot".
5. **The flinch** no longer uses a coin. An animal bolts at your strike when
   its alertness, with the same adjustments as today, passes 0.5. Its chip
   mood word already shows this.
6. **The near miss** keeps its words. It is said on a hard shot that does
   not land when the tally reaches within the old band's width of 1.

**Kill rates.** Each build's long-run kill rate stays as near the old one as
the causes allow, but it is not tuned to match:
- strikes at 0.7 to 0.95 now always land;
- strikes at 0.1 or less never land;
- the middle keeps its rate.

The sure-miss line was first set at 0.2. It moved to 0.1 when building (agent
decision): at 0.2 a deer could never be killed in test-hunt-fish-forage, so a
whole species left the game. At 0.1 the deer stays a hard shot.

Before the 16, the old and new kill rates per species on non-goal seeds will
be reported here. Hunted kcal will also be split into the land's apex
predators (isRegionPredator) and other prey. (w5 found villagers eat about
16 big predators a run.)

## What should decide a meeting (checkAnimals)

Now:
- it is a coin whether anything shows (0.7 sign, else an animal);
- the species is drawn evenly from the local population's kinds;
- the spot is random;
- a tracker's sign is a 0.25 coin.

What should decide it:
- **Habitat:** the biome and the local census (`tile.wildlife`). Already
  used as the gate; it should also be the weight.
- **Tracks and sign:** fresh sign on the tile, and Read Sign or Track
  knowledge.
- **Time:** dawn and dusk for grazers, night for the night ones. animals.json
  carries activity where authored.
- **Season:** winter thins the small game; the rut, and young in spring.
- **Your noise:** running announces you, and a noisy gut is heard.

**Proposed rule.**
- **Which kind:** the one with the largest local share and the best fit for
  this time, with a per-tile tally so the census proportions hold over
  visits.
- **Whether it shows:** the same tally, filled by the tile's population
  density times your quietness.
- **Where it stands:** at its habitat cell (cover for skittish animals,
  water edges for wading and aquatic ones), not random.
- **The sign:** shows when sign exists and you know how to read it, never on
  a coin.

Spawning comes after the hunt roll, per the lead.

## Order and measures

1. The hunt roll and the flinch, as above, on their own branch
   (agent/w13-hunt-read) stacked on close-read. Each needs a test where the cause is absent and the outcome
   never happens, plus mutants, plus scenes at both heights with trusted
   touch.
2. The paired 16 runs after the lead's all-clear, on fresh non-goal seeds,
   with the same bot files in both arms:
   - capable and playloop, 125 days;
   - harm terms committed before the first run: hunts, kills, kcal from
     hunting (apex predators and other prey apart), hungry days, resident
     days, havens lost, deaths and wins (with the KNOWN FAULT note).
3. Spawning, then the village rumor.

## Terms for the paired 16 (committed before the first run)

- **Arms.**
  - Base: agent/w13-close-read at the commit named in run.sh.
  - Candidate: agent/w13-hunt-read.
  - Both are lean roots made by git archive, with the same bot files in both.
  - Only encounters.js, food.js, fieldChoices.js, playloop-field.js and tests
    differ.
  - The same read-only observer (`hk.js`) runs in both.
- **Seeds.** 93410 to 93425 (SIM_LANDING=varied).
  - None appears in lead/next's evidence, scripts or docs.
  - None is a goal seed (5001-5016), a confirm seed (50101-50164),
    76001-76064 or 81001-81016.
  - Neutrality runs on 93429; the per-species kill-rate report runs on
    93426 to 93428 before the panel.
- **Runs.** capable and playloop for 125 days: 64 runs, at most 3 processes.
  Neutrality first (plain against observed, on both roots). If either
  differs, the panel stops.
- **Exposure first.** For each run, by species:
  - strikes and kills;
  - hunted kcal, with the land's apex predators (isRegionPredator) and other
    prey apart;
  - every carcass by how it was taken (hunted, trapped, netted, fished).
- **Ending kind** (amended 2026-12-27 before any panel run, on the lead's
  caution; neutrality on 93429 re-run with it). The observer records how each
  run ended:
  - day cap;
  - Table won, downgraded or rock bottom;
  - lone death;
  - a failed mantle;
  - the road's end;
  - village lost, which is G.villageLost only, with its why.
  The harness label over-other is never used as an outcome. Havens lost is
  read from G.villageLost. Table wins and death endings are paired like the
  other outcomes. The tools are in panel-tools/: hko.js is the observer, mk.js
  builds the probe, run.sh runs the panel, an.js does the analysis.
- **Outcomes.** Paired by seed and policy, each with a bootstrap 95%
  interval: resident days, havens lost, human deaths, hungry days,
  low-pantry days, pantry at the end, and wins.
  - A trip is an interval wholly on the harmful side for resident days,
    havens lost or hungry days.
  - A trip is investigated, never tuned on these seeds.
  - Kill rates are reported old against new. They are not tuned to match.
  - Win counts carry the KNOWN FAULT note: the bots see a Table price no
    player sees.

## Tests changed on purpose (80ae6c7d9e), before and after

Four existing tests rigged the strike or the flinch with a forced roll. The
caused strike has no roll to force, so each one now sets the cause (the
tally, or the animal's alertness) instead. No assertion was dropped or made
looser. Each one still checks the same outcome, and two now check more.

1. **test-animals-js-gaps-20261008.js**
   - Before: a rabbit at fleeP 0.45 bolted when the roll was 0.4 and held
     when it was 0.5, which tested the coin.
   - After: at 0.45 it holds under both rolls, and an alert rabbit (fleeP
     0.63) bolts under a roll of 0.99. That is three checks instead of two,
     and the outcome must not depend on the dice either way.
   - The turtle-miss check ("no 'bolts' on a miss") is unchanged. The miss
     is now forced by an empty tally as well as the old roll.
2. **godpath/test-gift-roads-fight.js** (Night Eyes)
   - Before: each strike's roll was forced to `at`.
   - After: the deer's tally is set to 1 - `at`, which lands exactly when the
     old roll would. The landing assertions are unchanged.
3. **test-social-animals-20261008.js** (the slow animal's near and clean miss)
   - Before: a calm turtle was struck with the roll forced to 0.72 (near) or
     0.99 (clean).
   - After: a calm turtle in hand is a clean shot, which always lands. So
     the check uses a turtle that has half noticed you (aware 0.4, a hard
     shot), and the tally (0.35, or 0) puts the strike in the near-miss band
     or a clean miss.
   - Both text assertions are unchanged ("Not even close" is absent on the
     near miss; the slow-animal lines are present).
4. **test-hunter-stalk-nerf-20261008.js**
   - Before: A, B and B0 were measured at aware 0.6 as bolt rates under the
     coin (fleeP 0.42 / 0.27 / 0.12), with the assertion B < A.
   - After: the same assertions (nerf live, B < A, the full stack never
     bolts) at aware 0.8, where fleeP is 0.60 / 0.45 / 0.30.
   - Reason: with the flinch now a line, stealth is worth something only
     where it pulls an animal back under the line. The comparison has to
     start where the baseline animal is over the line. At 0.6 neither
     configuration can bolt, so B < A could never be tested there.

## Kill rates, old and new (before the 16)

Agent tool runs, w13 2026-12-27.
- **Old:** close-defense 4d5ee82651, the caused close reactions with the dice
  strike.
- **New:** hunt-read 59a25a63ce.

The two differ only in the strike, the flinch and the chip word. The raw data
is in `killrates.json.gz`.

**1. The strike grid** (`hgrid.js`, on new; old's odds are the same numbers).
- **Setup:** every land species, one pace off, tracker held at none. Three
  tools: bare hands, a fire-hardened spear, a bow with arrows. Alertness 0,
  0.3, 0.6 and 0.9.
- **Old long-run rate:** the odds before the flinch coin.
- **New long-run rate:** 1 for a clean shot, 0 for a sure miss, the same odds
  for a hard shot.
- Cells where the strike cannot be made (it bolts, or it is too big for the
  tool) are left out of both means.

| tool : difficulty | clean | hard | sure miss | old mean | new mean |
|---|---|---|---|---|---|
| hands : easy | 14 | 60 | 26 | 0.467 | 0.524 |
| hands : medium | 0 | 87 | 57 | 0.189 | 0.184 |
| hands : hard | 0 | 0 | 176 | 0.065 | 0.000 |
| spear : easy | 0 | 74 | 26 | 0.425 | 0.425 |
| spear : medium | 0 | 104 | 40 | 0.264 | 0.264 |
| spear : hard | 0 | 34 | 142 | 0.116 | 0.070 |
| spear : deadly | 0 | 4 | 8 | 0.187 | 0.159 |
| bow : easy | 0 | 74 | 26 | 0.460 | 0.460 |
| bow : medium | 0 | 104 | 40 | 0.392 | 0.392 |
| bow : hard | 0 | 65 | 111 | 0.218 | 0.186 |
| bow : deadly | 0 | 0 | 12 | 0.086 | 0.000 |

What the grid shows:
- Easy and medium game keeps its rate. Most of it is a hard shot, because a
  clean shot (0.7 or more) is reached only barehanded on easy game, calm, at
  hand (a box turtle or a hedgehog).
- The loss is in hard game. Barehanded it was a 6.5% gamble and is now a sure
  miss ("beyond you yet"). With a spear it falls from 0.116 to 0.070.
- The deer:
  - with a spear, its odds of 0.07-0.08 are now sure misses;
  - with a bow, calm, it is a hard shot at 0.32-0.37;
  - awake, it bolts.
- The deadly animals are now sure misses with a bow (they were an 8.6% gamble).

**2. The sims** (`hk.js`). Seeds 93426-93428, capable and playloop, 125 days.
- These are not tuned and not a gate.
- capable made no player strikes in any run, old or new.
- On playloop the runs diverge after the first strike that turns out
  differently, so the species mix differs:

| species | old kills/strikes | new kills/strikes |
|---|---|---|
| black_bear | 3/13 | 2/13 |
| white_tailed_deer | 1/1 | 2/4 |
| wild_turkey | 0/0 | 2/7 |
| snapping_turtle | 0/0 | 0/5 |
| timber_rattlesnake | 1/3 | 1/2 |
| gray_rat_snake, opossum | 3/3 | 3/3 |
| the rest | 3/4 | 4/7 |
| **all** | **10/24 (0.42)** | **14/41 (0.34)** |

Kcal hunted by the player:
- old: apex predators 90,000 (3 kills), other prey 29,550;
- new: apex predators 60,000 (2 kills), other prey 52,300.

Every carcass in the village, by how it was taken:

| how | old | new |
|---|---|---|
| hunted apex | 5, 104,872 kcal | 4, 74,872 kcal |
| hunted other | 7, 29,550 kcal | 22, 200,506 kcal |
| trapped | 56 | 34 |
| fished | 150 | 165 |

Most of the new "hunted other" comes from one seed (93427: 14 carcasses,
172,156 kcal).

**Seen, to be read in the 16:**
- The new playloop runs ended earlier on all three seeds (day 135, 110 and
  97, against 144, 138 and 100). hk.js does not record why.
- The 16's observer records resident days, deaths, havens lost and the end
  of each run.

## The paired 16, read once (2026-12-27)

Run under the terms above, read once with `panel-tools/an.js`. Summary with
every seed's ending, outcomes and carcasses: `panel16.json.gz`.

- **Roots.** Base was 4d5ee82651 (close-read plus the first closeDefense
  data), not plain close-read as the terms say; candidate 59a25a63ce.
  Both carry the same closeDefense data, so the arms still differ only in
  the hunt files. That data was later found shifted onto the wrong animals
  (w9; fixed in close-defense 44cc36e715). It is the same in both arms, so
  this panel does not measure it.
- **Neutrality** on 93429: base IDENTICAL, candidate IDENTICAL.
- **Exposure.**
  - capable: 0 player strikes in both arms. Every capable outcome is
    identical seed by seed, so its village hunting does not pass through
    the changed strike.
  - playloop: strikes 218 to 184, kills 99 to 88, apex kcal 432k to 284k,
    other prey kcal 1.03M to 1.20M.
  - Village carcasses, playloop: apex hunted 54 (1.26M kcal) to 168
    (5.18M). One seed carries it: 93424, 0 to 134 apex carcasses (4.71M).
    Without 93424 the apex totals are about level. It is not explained
    here: 134 apex animals in one run looks like a counting or repeat
    fault, not a hunt. It is to be looked at, not taken as a gain.
- **Endings** (counts are the same in both arms).
  - capable: 7 Table won, 7 downgraded, 2 village lost (scattered).
  - playloop: 14 Table won, 1 day cap, 1 village lost (scattered).
  - Seed by seed, 14 of 16 playloop seeds end the same kind. Two swap in
    opposite directions:
    - 93410: day cap at 197 to Table won at 115;
    - 93420: Table won at 95 to day cap at 186, with hungry days 116 to
      1141 and the pantry at the end 672k to 63k.
- **Paired outcomes, playloop** (base, candidate, 95% interval of the
  difference):

  | Measure | Base | Cand | Interval |
  |---|---|---|---|
  | Table won | 0.88 | 0.88 | -0.19 to 0.19 |
  | Death ending | 0.06 | 0.06 | 0 to 0 |
  | Resident days | 1036 | 1149 | -202 to 534 |
  | Havens lost | 0.06 | 0.06 | 0 to 0 |
  | Human deaths | 2.94 | 2.94 | -1 to 1.06 |
  | Hungry days | 191 | 229 | -84 to 191 |
  | Low-pantry days | 0 | 0 | 0 to 0 |
  | Pantry at the end | 583k | 495k | -190k to 13k |
  | End day | 117 | 120 | -17 to 21 |

- **Trips.** None. No interval for resident days, havens lost or hungry days
  lies wholly on the harmful side.
- **Watch.** Hungry days and the pantry at the end both lean the wrong way,
  and 93420 is one large harm (a lost Table win and seven times the hungry
  days). Sixteen seeds cannot tell that from noise. It is a reason to read
  93420 and 93424 before the hunt change is called neutral, not a verdict.
- **KNOWN FAULT.** The win counts above come from bots that see a Table
  price no player sees. They are not evidence about player wins.

## Two seeds traced before any verdict (2026-12-27)

Both were replayed from the panel roots with a trace copy of the probe
(`goals-probe-tr.js`, `hko-tr.js`, kept in the panel folder, not committed).
Each replay matched its panel run exactly.

- **93424, apex carcasses 0 to 134.** Not a counting fault: 134 real amur
  tigers.
  - 133 came from villagers' food trips (foodTripCatch, takeGameNear,
    leaveKill), two a day from day 20 to day 149, about 35k kcal each. One
    was the player's own, on day 57, after the villagers had started.
  - The cause is the world, not the strike change. simEcology bred every
    land animal alike, up to 8 a tile at 20% a day plus young, so a tiger
    tile regrew like a rabbit warren. The villager hunt code is identical in
    both arms. The hunt change only moved the run's dice, and this run's
    villagers happened onto tigers. Base seeds 93417 and 93421 show apex
    carcasses too (30 and 15).
  - A game fault, fixed on its own branch: agent/w13-apex-sparse 9129e98eaf
    (lead/next 2d937e6f3b). A regions.json apex predator is one to a tile;
    taken, its ground stays empty until another wanders in. Test
    test-apex-range.js (quick), 3 checks failing on the old code, mutants
    apex-range-cap and apex-range-who killed, 37 hunt/prey/bear/region
    tests pass. Big herbivores keep the old rule; that is a separate
    question.
- **93420, hungry days 116 to 1141.** Not the strike costing Haven its food.
  - The candidate's player hunted more, not less: 188k kcal of prey against
    33k, and its pantry stayed in the same range through day 95.
  - Through day 95 the candidate had 169 hungry resident-days against
    base's 116. Base sat the Table on day 95 (Table won), so its count stops
    there.
  - The candidate did not sit then. It ran on to the day cap at day 186,
    through a lean season from day 139 with about 41 residents (base had
    31). 972 of its 1141 hungry days came after day 95.
  - The cause is drift: a different run (more arrivals, the Table bought at
    another time), not a lost food source. Whether the bots sit the Table
    at all is the KNOWN FAULT (they see a price no player sees).
- **Reading.** Neither seed shows the strike change hurting Haven through
  its own path. The panel's lean on hungry days and pantry comes from those
  two runs drifting. One real game fault turned up (apex breeding); it is
  fixed separately and would move every arm alike.
