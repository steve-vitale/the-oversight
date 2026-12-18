# Depth audit: fights, food and water, 58d8ab256 against 18abe05c3

w7, 2026-12-18. Measurement only: no game number, policy or observer was
changed, and nothing here was tuned. The question: did the conversion week
(2026-12-14 to 2026-12-18) take away the depth that earlier rounds balanced
into fights, food and water?

Summary file: `depth-audit.json.gz` holds every summary below, plus compact
per-run records (daily rows, fights, kills, food sources, counters) for all
screening, holdout, scan and extension runs. Raw output is in
`D:/owtmp/w7/depth` (not committed).

## Method

- **Two frozen roots, same observer, same policy.**
  - **old** = the game tree of 58d8ab256 (src, index.html, manifest, sw.js,
    docs) with `scripts/` from 18abe05c3.
  - **new** = 18abe05c3 itself.
  - Both roots use the same harness, the same `capable.js` and
    `passive.js`, and the same observer. The observer is `dprobe.js`, which
    is 18abe05c3's `fun-probe.js` plus `depth-hook.js`. Copies of both are
    in this folder under `probe/`.
  - So between the two roots only the game changes.
- **The current play-loop bot cannot drive the old game.**
  - On the old tree it throws `upkeep: Cannot read properties of undefined
    (reading 'stop')` 16 times in 4 days, because `playloop.js` is game
    code that did not exist yet.
  - So every before/after comparison uses the oldest bot that runs on both
    trees: the current `capable`, which runs cleanly on the old game.
  - The fight-averse arm is `passive`, the do-nothing policy. It is
    byte-identical in both trees.
  - `playloop` and `playloop` with `NO_FOOD_DAYS=1` run on **new only**.
    They are reported as "new, play-loop" and are never set against old.
- **Native pairing sanity check.**
  - old's own harness and old `capable` on the old game: 16/16 villages
    lost, median day 74.
  - The hybrid (new scripts on the old game): 16/16 lost, median day 69.
  - New native and the new root are the same tree: 113 against 114 days,
    5 survived on both.
- **Seeds.**
  - Screening: 73001-73016.
  - Holdout: 73101-73164.
  - These are non-goal seeds, away from 5001-5016, 50101-50164 and w13's
    35001-35032.
- **Runs.** 120 days, fixed landing (varied landing is not the default
  yet).
  - Every run landed in `na_eastern_woodlands`, so **no split by region is
    possible**. That has to wait for w5's varied landing.
- **Fight lab.** `scripts/fight-parity.js --arm grid` from 18abe05c3,
  16 seeds, run on both roots: solo against waves 1-5, party against
  waves 3-5.
  - The `choices` arm needs `fightChoices`, which the old game lacks.
- **Bisect.** Each merge on garden-revamp-goals from 58d8ab256 to
  18abe05c3 was run with the game at that revision and scripts from
  18abe05c3: capable, seeds 73001-73006, 60 days.
  - Four of those merges were rerun for 120 days to follow late-run
    water.
- **Who brought the food.** Pantry gains are split by who was acting.
  - A gain inside sleep, endDay, worldTick, advancePart,
    resolveAssignments or npcNodeTravel counts as world, meaning
    villagers.
  - A gain inside a policy's press, outside those ticks, counts as the
    player.


## Short answer

The depth did not vanish, but it moved, and some of it moved off the
player. Across the week:

- Haven feeds itself about four times better.
- Haven's water is solved by people's work.
- Fights cost about the same blow for blow.

What is weaker is the player's own leverage over food and water. Capable
bot runs (S, screening seeds 73001-73016) and holdout runs (H, 73101-73164):

- **Food.**
  - The player brings 3-4% of Haven's food, down from 12%.
  - The pantry still runs down to under 2 days of cover in every capable
    run (H: 64 of 64), by about day 44-52.
  - It runs down on the same day whether the player does a lot
    (capable) or nothing (passive). Their median low days are 44 and 43
    (S).
  - The decisions that move it are at home: whom to send to work, and
    rationing. With those, the play-loop bot reaches day 71-73.
- **Water.**
  - In the field, water stopped forcing choices: the heed rule drinks
    32 times in 60 days before a396043d0 and 2 after.
  - The new water pressure is wood at Haven.
- **Fights.**
  - Fights cost the same as before, in the lab and in runs (H).
  - Avoiding fights does not freeze the world. Villagers' kills carry
    the wave ledger to wave 3 by days 50-75 even for a do-nothing player.
  - It does freeze waves 4-5, which need standing.
  - A player can skip waves 4-5 entirely and still win, but rarely:
    3 of 160 play-loop runs, all in the arm with no food days.

The tables follow. Every "per run" figure is a mean over the runs of its
group. Runs end early when the village is lost, so rates per run-day are
given where run lengths differ.

## 1. Fights by wave

### Fight lab (16 seeds, a fresh bearer, the grid arm)

| cohort, wave | old HP lost / win% / died | new HP lost / win% / died |
|---|---|---|
| solo w1 (400 fights) | 8.4 / 91 / 13 | 8.7 / 91 / 15 |
| solo w2 (240) | 9.0 / 96 / 4 | 8.9 / 97 / 3 |
| solo w3 (144) | 14.9 / 16 / 7 | 14.5 / 17 / 8 |
| solo w4 (144) | 17.0 / 13 / 17 | 18.3 / 13 / 16 |
| solo w5 (96) | 18.7 / 8 / 10 | 14.0 / 10 / 5 |
| party w3 (144) | 10.6 / 17 / 5 | 12.0 / 17 / 7 |
| party w4 (144) | 17.9 / 12 / 24 | 18.8 / 10 / 25 |
| party w5 (96) | 16.8 / 7 / 11 | 11.0 / 7 / 5 |

- **Blow for blow, nothing changed** inside the noise, except that wave 5
  hurts less: solo 18.7 to 14.0 HP, deaths 10 to 5.
- **Lab win rates are low from wave 3** because a fresh lone bearer is
  the hard case the lab is built to show. Most of those fights end in
  flight, not death.

### In runs (capable, S)

| wave | old fights/run | old HP alone / party | old win% / deaths | new fights/run | new HP alone / party | new win% / deaths |
|---|---|---|---|---|---|---|
| w1 | 3.3 | 3.2 / 4.9 | 94 / 0 | 4.0 | 5.8 / 6.9 | 98 / 0 |
| w2 | 5.3 | 2.9 / 1.1 | 94 / 2 | 6.3 | 1.2 / 0.7 | 100 / 0 |
| w3 | 4.5 | 9.0 / 12.6 | 72 / 2 | 5.3 | 7.2 / 6.4 | 68 / 1 |
| w4 | 6.6 | 12.2 / 18.1 | 74 / 12 | 9.4 | 6.8 / 12.2 | 67 / 12 |
| w5 | 0.2 | - / 50 | 67 / 1 | 0.6 | 10 / 26.7 | 80 / 1 |

- **The screening seeds suggested that fights in runs hurt less in new
  at waves 3-4.** A wave 4 fight with a party cost 18.1 HP in old and
  12.2 in new.
- **The holdout reverses that.** On 64 seeds a wave 4 fight costs:
  - alone: 8.3 HP in old, 8.6 in new;
  - with a party: 12.2 in old, 14.9 in new.
  - Wave 4 wins are 78% in old and 72% in new, with deaths 42 and 40.
- **So there is no consistent change in what a fight costs in a run**,
  as in the lab.
- **New runs meet more wave 4 fights per run** (9.4 against 6.6),
  because they last longer: median end day 114 against 69.

### How often each wave is met, and the wave reached by day

Wave reached by day, as the number of runs (S). "ended" means the run had
already ended.

| arm | day 25 | day 50 | day 75 | day 100 | day 120 |
|---|---|---|---|---|---|
| old capable | w3 15, w4 1 | w4 13, w5 1, ended 2 | w4 5, w5 2, ended 9 | w5 2, ended 14 | ended 16 |
| new capable | w3 11, w4 5 | w4 15, w5 1 | w4 8, w5 3, ended 5 | w4 6, w5 3, ended 7 | w4 3, w5 3, ended 10 |
| old passive | w1 10, w2 5, w3 1 | w2 7, w3 6, ended 3 | ended 16 | ended 16 | ended 16 |
| new passive | w1 14, w2 2 | w1 4, w2 10, w3 2 | w2 2, w3 9, ended 5 | w3 3, ended 13 | w3 1, ended 15 |
| new playloop | w2 12, w3 4 | w3 11, w4 5 | w3 5, w4 9, w5 2 | w3 2, w4 4, w5 2, ended 8 | w3 2, w5 2, ended 12 |
| new playloop, no food days | w2 6, w3 10 | w3 5, w4 11 | w3 4, w4 5, w5 4, ended 3 | w3 3, w4 3, w5 5, ended 5 | w3 2, w4 2, w5 6, w6 1, ended 5 |

Kills per run, bearer against villagers (S):

| arm | old bearer | old villagers | new bearer | new villagers |
|---|---|---|---|---|
| capable | 3.2 | 58.9 | 4.9 | 33.8 |
| passive | 0.3 | 14.0 | 0.3 | 15.8 |
| playloop (new only) | - | - | 5.4 | 53.9 |
| playloop, no food days | - | - | 6.3 | 43.8 |

### Does avoiding fights freeze the world?

**No for waves 2-3. Yes for waves 4-5.**

- **Waves 2-3.** The wave ledger counts villagers' kills as well as the
  bearer's (waveLedger.js recordWaveKill, identical in both trees).
  Villagers make 87-98% of the kills in every arm.
  - The passive bearer kills 0.3 monsters a run, yet the world reaches
    wave 2 by about day 50 and wave 3 by about day 75.
  - That is about 25 days later than the capable arm, but it moves.
- **Waves 4-5** need standing (100, then 200). The passive player never
  earns it, so a fight-averse player never sees waves 4-5.
- **Passive runs that stayed at waves 1-2 for the whole run:** 6 of 16 in
  old and 5 of 16 in new. Not one kept Haven or won.
  - They stayed low because they ended early (village lost), not because
    the world held still.
  - So avoiding fights leaves the pressure clock to the villagers, and
    the do-nothing Haven still loses on food.

### Can the player avoid waves 4-5 entirely and still win?

| arm | runs with no w4-5 fight | of those, kept | of those, won | runs with a w4-5 fight | of those, kept | of those, won |
|---|---|---|---|---|---|---|
| capable (old and new) | 0 | - | - | 16 | old 0, new 5 | 0 |
| new playloop | 3 | 2 | 0 | 13 | 1 | 1 |
| new playloop, no food days | 5 | 3 | 2 | 11 | 5 | 2 |

So yes: two of the 16 no-food-day runs won without ever fighting
waves 4 or 5. The holdout adds one more, for 3 of 160 play-loop runs in
all (see the holdout section). The capable bot always fights them; the old tree's player
cannot be measured with the play-loop bot.

## 2. Food

Capable, S, old against new:

| measure | old | new |
|---|---|---|
| Haven food from villagers and the world, kcal/day | 5,890 | 25,526 |
| from the player, kcal/day | 735 | 794 |
| player's share | 12% | 3% |
| pantry days of cover, median at day 25 / 50 / 75 / 100 | 2.9 / 0.2 / 0 / 0 | 3.9 / 3.8 / 0 / 0 |
| runs whose pantry fell under 2 days of cover | 16 | 15 |
| median day it first fell under 2 days | 11 | 44 |
| starvation deaths (per 1000 run-days) | 7 (6.0) | 14 (9.1) |
| hungry days per run, bearer / villagers | 1.2 / 7.8 | 3.8 / 3.5 |
| rationed days per run | 0 | 0 (capable never rations) |
| Haven kept to day 120 / village lost | 0 / 16 | 5 / 10 |

- **Where Haven's food comes from (new capable):**
  - "Foraged food" by villagers: 1.31M kcal over 16 runs;
  - Hoarder's interest: 0.84M, the miser ability's nightly 5-10% of
    stock, which grows with the pantry;
  - the player's own deposits: 77k.
- **The old pantry** was fed mostly by stockSurplus, with villagers
  eating mostly off the pantry.
- **The player puts in about the same kcal in both trees** (735 against
  794 a day). Their share fell because Haven's own intake quadrupled.
  This matches w13's 1.6% on 35001 (playloop, about 500 a day).

### Is the pantry run-down driven by anything the player decided?

Mostly not. Medians over runs (S), from `pantry.js`:

| arm | day under 2 days of cover | intake days 5-30 | intake in the 10 days before | outflow days 5-30 | outflow in the 10 days before |
|---|---|---|---|---|---|
| new capable | 44 | 29,052 | 23,568 | 24,251 | 32,385 |
| new passive (does nothing) | 43 | 22,533 | 15,342 | 20,538 | 21,673 |
| new playloop | 62 | 38,468 | 21,497 | 33,290 | 32,157 |
| new playloop, no food days | 61 | 36,566 | 26,793 | 32,753 | 35,001 |
| old capable | 11 | 7,137 | 4,562 | 5,968 | 5,653 |

Figures are kcal per day; "before" means the 10 days before the pantry
fell under 2 days of cover.

- **The run-down is season and appetite, not the player.**
  - Intake falls by a fifth to a half as the season turns.
  - Outflow rises as the roster eats and spoils more.
  - Example, seed 73003, new capable:
    - intake is about 35k a day until day 44, then about 18k;
    - on day 49, 95k goes at once as the roster drops from 14 to 12;
    - the pantry is empty by day 58.
- **Capable and passive run down on the same day** (44 and 43). The
  capable bot's own field work does not move it.
- **What does move it is the play-loop's people decisions.** It sends
  villagers to work, which w13's ledger counts as staff asks: 327 asks
  on 73001, with 123 fishing and 120 cooking staffed.
  - That raises intake to 38k a day against 29k for capable.
  - It delays the run-down by about 18 days.
  - That is the player's food leverage now. It runs through people, not
    through the player's own gathering.
- **Rationing is reachable but rare.**
  - The relief question is answered "rations" 20 times in 16 playloop
    runs and dismissed 107 times.
  - Only 1 of 13 runs rationed before its pantry ran low.
- **Trade and moving Haven were not seen** as food decisions in these
  arms.

### With and without player food days (new, playloop)

| arm | won | survived to 120 | village lost | not lost | ration days per run | player's share of food |
|---|---|---|---|---|---|---|
| normal | 1 | 3 | 9 | 7/16 | 3.4 | 3% |
| no food days (`NO_FOOD_DAYS=1`) | 4 | 8 | 3 | 13/16 | 9.1 | 5% |

w13 saw 88% kept with no food days on 8 seeds; here it is 81% on 16.

- **Taking away the player's forage and hunt days keeps Haven alive more
  often, and does no harm.** On the holdout: 70% not lost against 59%,
  and 8 wins against 10, so wins are the same over 80 seeds.
- The bot then spends those days at Haven: 38 "stay" days of 59 on
  seed 73001. There it asks villagers to work and rations more often
  (9.1 days against 3.4).
- The player's food share even rises, from 3% to 5%, through emergency
  hunts and deposits.
- In the no-food-day arm, 11 of 14 runs whose pantry ran low still kept
  Haven, against 4 of 13 normally.
- So player food days are, at best, neutral to Haven. The food decisions
  that matter are at home.

## 3. Water

Capable, S, old against new, per run:

| measure | old | new |
|---|---|---|
| bearer days below 50 hydration | 4.4 | 23.5 |
| of those, at Haven | 59 of 70 | 375 of 376 |
| bearer days at 0 hydration | 1.9 | 20.5 |
| Haven days with the cistern's clean side empty | 5.1 | 31.5 |
| ... with dirty water still held | 0 | 330 of 349 |
| Haven days short (under 1 L a head) | 30.6 | 2.9 |
| Haven days dry (nothing at all) | 5.0 | 1.3 |
| cistern capacity at day 30, L | 40 | 160 |
| field drinks forced by thirst (heed rule) | 39.9 | 9.4 |
| trips cut short by thirst, median | about 1 | about 1 |
| thirst deaths, bearer + villagers (per 1000 run-days) | 9 (7.7) | 9 (5.8) |

The old mean of trips cut short is 92.7, but one seed, 73015, looped
1,392 home detours, so the median is the honest figure.

- **Haven's water shortage is gone.** The cistern went from 40 L to
  160 L and became villagers' work at a396043d0 (w11, "Haven water as
  work"). Short days in the first 60 days fell from 10-20 to about 1.5 (scan).
- **Field thirst stopped constraining trips.** At a396043d0 the hall
  meal waters the bearer from the cistern (f08c37f32, "the hall's cup").
  The heed rule's forced drinks fell from about 32 to 2 in 60 days
  (scan, table 5).
- **A new pressure took its place: wood.** The hearth boils dirty water
  at 6 L per wood (hearthBoil). When the woodpile runs out, clean water
  runs out with dirty water still in the cistern. The hall's cup pours
  only clean water (havenWork.js hall_cup).
  - The capable bot never boils its own water or fetches more, so its
    bearer sits at 0 hydration at Haven for 20 days a run.
  - The play-loop bot meets this far less: 4.3 days below 50 and
    4.8 clean-dry days a run.
  - So this is a bot gap meeting a real new dependency (wood, then
    water). It is not a water shortage.
  - Extension runs locate where it begins (section 5).
- **Region:** every run landed in na_eastern_woodlands (fixed landing),
  so no split by region is possible yet.

## 4. Decisions against chores, and the causes of death

The decision ledger is w13's fun-probe ledger (scripts/lib/fun-laws.js
dayBudget), the same in both roots.

| arm | decisions/day | chores/day | chore share | live-day share |
|---|---|---|---|---|
| old capable | 18.1 | 38.0 | 0.68 | 0.93 |
| new capable | 17.4 | 34.2 | 0.66 | 0.97 |
| old passive | 0.33 | 18.0 | 0.98 | 0.03 |
| new passive | 0.13 | 16.0 | 0.99 | 0.01 |
| new playloop | 20.0 | 12.0 | 0.37 | 1.00 |
| new playloop, no food days | 19.5 | 9.8 | 0.34 | 1.00 |

- **Under the same policy, the decision mix barely moved.** The top
  chore in both trees is takeFromPantry, 9.3 then 11.5 a day.
- **The play-loop bot's day has half the chores of the capable bot's.**
  That is the play loop, not the game, and it cannot be measured on the
  old tree.

Deaths per 1000 run-days (S):

| arm | run-days | starvation | thirst | villagers to monsters | bearer, any cause | all |
|---|---|---|---|---|---|---|
| old capable | 1,173 | 6.0 | 7.7 | 17.1 | 17.1 | 66.5 |
| new capable | 1,544 | 9.1 | 5.8 | 29.8 | 16.2 | 64.1 |
| old passive | 939 | 5.3 | 7.5 | 6.4 | 19.2 | 46.9 |
| new passive | 1,373 | 5.8 | 2.2 | 5.8 | 5.8 | 19.7 |
| new playloop | 1,576 | 3.2 | 1.9 | 139 | 12.7 | 185 |
| new playloop, no food days | 1,680 | 2.4 | 1.2 | 107 | 7.1 | 132 |

The raw counts by cause are in the summary file (`deathrate`).

- **The play-loop's Haven loses villagers to monsters at 107-139 per
  1000 days.** That is 4-5 times the capable bot's rate, and it is the
  biggest death cause in the game as it plays now.
- **Bearer deaths fell for the passive player** (19.2 to 5.8). The old
  passive bearer died of dehydration and the wild.

## Holdout: 64 seeds (73101-73164), same roots, policies and observer

Where the holdout and the screen disagree, the holdout is the reading to
trust.

| measure | old capable | new capable | new playloop | new playloop, no food days |
|---|---|---|---|---|
| won / kept to 120 / village lost | 0 / 10 / 53 | 0 / 22 / 42 | 10 / 19 / 26 | 8 / 30 / 19 |
| median end day | 75 | 90 | 104 | 131 |
| Haven food from villagers and the world, kcal/day | 6,489 | 19,352 | 30,905 | 29,730 |
| from the player, kcal/day; share | 795; 12% | 704; 4% | 2,711; 9% (median run 5%) | 1,451; 5% (median 3%) |
| pantry cover, median at day 25 / 50 / 75 | 3.2 / 0.3 / 0 | 4.3 / 3.8 / 0 | 3.6 / 7.9 / 3.3 | 3.7 / 8.3 / 4.1 |
| runs whose pantry fell under 2 days; median day | 64; 11 | 64; 52 | 49; 71 | 52; 73 |
| intake at days 5-30, then in the 10 days before (kcal/day) | 8,228, then 4,753 | 27,149, then 19,204 | 35,375, then 21,347 | 36,964, then 20,664 |
| runs that rationed before the pantry ran low | 0 | 0 | 9 of 49 | 5 of 52 |
| relief answers: rations / dismiss | - | - | 90 / 382 | 130 / 427 |
| starvation deaths per 1000 run-days | 4.1 | 13.2 | 2.0 | 1.3 |
| bearer days below 50 hydration | 6.4 | 19.6 | 3.1 | 1.7 |
| Haven clean-dry / short / dry days | 8.3 / 34.7 / 8.2 | 24.2 / 5.8 / 3.6 | 4.1 / 2.1 / 1.6 | 3.0 / 1.8 / 1.2 |
| field heed drinks per run | 43.6 | 6.4 | - | - |
| thirst deaths per 1000 run-days | 3.9 | 4.0 | 1.2 | 0.9 |
| villagers to monsters per 1000 run-days | 20.2 | 26.2 | 129.5 | 106.0 |
| bearer deaths, any cause, per 1000 run-days | 16.5 | 13.2 | 9.5 | 4.0 |
| kills per run, bearer / villagers | 4.1 / 53.9 | 5.4 / 33.6 | 4.8 / 50.2 | 5.6 / 48.1 |
| decisions / chores per day (chore share) | 18.2 / 34.1 (0.65) | 18.0 / 31.0 (0.63) | 20.3 / 11.6 (0.36) | 22.2 / 9.7 (0.31) |

Wave reached by day, as the number of runs:

| arm | day 25 | day 50 | day 75 | day 100 | day 120 |
|---|---|---|---|---|---|
| old capable | w2 2, w3 59, w4 3 | w4 58, w5 5, w6 1 | w4 29, w5 3, ended 32 | w4 11, w5 1, ended 52 | w4 9, w5 2, ended 53 |
| new capable | w2 1, w3 49, w4 14 | w4 57, w5 4, w6 1, ended 2 | w4 34, w5 8, w6 2, ended 20 | w4 18, w5 9, w6 2, ended 35 | w4 13, w5 8, w6 2, ended 41 |
| new playloop | w1 1, w2 48, w3 15 | w3 34, w4 30 | w3 21, w4 30, w5 7, ended 6 | w3 17, w4 9, w5 8, w6 1, ended 29 | w3 13, w4 5, w5 8, w6 2, ended 36 |
| new playloop, no food days | w2 44, w3 20 | w3 40, w4 24 | w3 26, w4 20, w5 14, ended 4 | w3 24, w4 8, w5 11, ended 21 | w3 20, w4 4, w5 13, w6 1, ended 26 |

Fights by wave in runs (holdout). Each cell is fights per run, then HP
lost alone / with a party, then win% / deaths:

| wave | old capable | new capable | new playloop | new playloop, no food days |
|---|---|---|---|---|
| w1 | 4.5; 3.2 / 4.0; 97 / 2 | 5.0; 5.7 / 2.2; 98 / 3 | 6.2; 7.6 / 6.6; 93 / 7 | 7.2; 8.1 / 2.5; 91 / 8 |
| w2 | 4.4; 1.3 / 1.4; 99 / 1 | 5.9; 0.9 / 0.7; 99 / 1 | 4.8; 1.7 / 0.7; 96 / 0 | 4.1; 2.8 / 0.8; 95 / 2 |
| w3 | 4.9; 6.2 / 8.9; 78 / 7 | 5.0; 8.0 / 5.7; 72 / 6 | 7.4; 4.0 / 5.1; 82 / 3 | 6.5; 4.6 / 4.1; 86 / 2 |
| w4 | 8.6; 8.3 / 12.2; 78 / 42 | 8.3; 8.6 / 14.9; 72 / 40 | 4.6; 5.8 / 9.6; 70 / 9 | 2.6; 5.1 / 15.9; 72 / 2 |
| w5 | 0.2; 6.0 / 12.7; 79 / 1 | 0.8; 1.6 / 14.7; 80 / 5 | 0.5; 5.8 / 3.2; 87 / 0 | 0.5; 6.6 / 19.4; 91 / 2 |

Avoiding waves 4-5 (holdout):

| arm | runs with no w4-5 fight | of those, kept | of those, won | runs with a w4-5 fight | of those, kept | of those, won |
|---|---|---|---|---|---|---|
| old capable | 0 | - | - | 64 | 10 | 0 |
| new capable | 1 | 0 | 0 | 63 | 22 | 0 |
| new playloop | 16 | 12 | 0 | 48 | 7 | 10 |
| new playloop, no food days | 25 | 18 | 1 | 39 | 12 | 7 |

### What the holdout changes in the screening reads

- **Fights in runs.** The new tree's lower cost at waves 3-4 does not
  hold, as described in section 1. Fight cost is unchanged, blow for
  blow and in runs.
- **Wins without a wave 4-5 fight.** Of 160 play-loop runs (screen plus
  holdout), 3 won without one: 0 normally and 3 with no food days.
  - So it is possible but rare.
  - Wins almost always go through wave 4-5 fights: 20 of 23 play-loop
    wins.
  - Avoiding waves 4-5 does go with keeping Haven: 12 of 16 and 18 of 25
    kept, against 7 of 48 and 12 of 39 for those who met them.
- **No player food days.**
  - It again keeps more Havens: 70% not lost, against 59%. On the screen
    it was 81% against 44%.
  - It does not win more: 8 wins against 10. On the screen it was 4
    against 1.
  - Over 80 seeds the two arms win the same (12 and 11), and not playing
    food days keeps Haven alive more often.
- **The pantry still runs down in every capable run.**
  - The median day is 52 in new and 11 in old.
  - Playing the play loop's home decisions moves it to day 71-73.
  - Rationing before the run-down is still rare: 9 of 49 runs.
- **Player share.** In the play loop it varies widely from run to run
  (mean 9%, median 5%). A few runs deposit a lot.
  - Capable's share fell from 12% to 4%, the same as on the screen.

In one holdout run (new playloop, seed 73158), the log shows a non-fatal
`[held] actions TypeError: Cannot read properties of null (reading 'p')`
from heldPlaces. The run completed. This is a game warning on 18abe05c3,
for whoever owns held places.

## 5. What got weaker, what got stronger, and the change that did it

### Bisect by merge

Each merge on garden-revamp-goals from 58d8ab256 to 18abe05c3 was run with
its own game and scripts from 18abe05c3: capable, seeds 73001-73006, the
first 60 days. Each value is a mean per run over 60 days.

- The endpoint rows come from the 120-day runs, cut at day 60.
- Their heed drinks (in parentheses) are 120-day counts.
- Identical rows mean the merge changed nothing these measures see.

| merge | world kcal/day | player kcal/day | cover d50 | lost by d60 | short-water days | field heed drinks | clean-dry days | cistern L | villager kills | bearer kills | HP/fight |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 58d8ab256 | 6,361 | 668 | 0.1 | 3 | 16.7 | (36.2) | 2.5 | 40 | 49.8 | 1.2 | 9.2 |
| 84fb382e9 | 6,361 | 668 | 0.1 | 3 | 16.7 | 30.8 | 2.5 | 40 | 49.8 | 1.2 | 9.2 |
| 726a00615 | 14,021 | 325 | 1 | 3 | 15 | 32 | 5.3 | 40 | 54.3 | 2.8 | 8.5 |
| fe3ce9a3d | 15,126 | 213 | 0.9 | 1 | 16.7 | 33.8 | 2.8 | 40 | 57.2 | 4.5 | 11.5 |
| 0839ff1f4 | 15,126 | 213 | 0.9 | 1 | 16.7 | 33.8 | 2.8 | 40 | 57.2 | 4.5 | 11.5 |
| 9dc188a5c | 16,287 | 1,054 | 2.1 | 1 | 16 | 32.5 | 2.3 | 40 | 44.7 | 4.3 | 7.1 |
| 7715e1773 | 15,177 | 757 | 1.9 | 0 | 20 | 34.7 | 5 | 40 | 48 | 2 | 11 |
| 390eaa055 | 13,549 | 552 | 3.8 | 0 | 10.3 | 32.2 | 2.5 | 40 | 31.5 | 2.7 | 7.2 |
| 0d9e4bf7b | 13,549 | 552 | 3.8 | 0 | 10.3 | 32.2 | 2.5 | 40 | 31.5 | 2.7 | 7.2 |
| a396043d0 | 13,363 | 265 | 5.2 | 0 | 1.5 | 2.3 | 7.7 | 160 | 27 | 2.2 | 5.6 |
| d62f27ecb | 13,281 | 256 | 3.6 | 0 | 1 | 2.2 | 3 | 160 | 26.5 | 5.5 | 4.4 |
| b3b164196 | 14,049 | 260 | 3.5 | 0 | 1 | 2.2 | 3 | 160 | 25.3 | 5.3 | 5.1 |
| 8ce002014 | 24,369 | 361 | 4.8 | 2 | 0.5 | 2.3 | 4.2 | 163.3 | 30.3 | 4.3 | 9.7 |
| 18abe05c3 | 24,369 | 361 | 4.8 | 2 | 0.5 | (4.3) | 4.2 | 163.3 | 30.3 | 4.3 | 9.7 |

Merges named below:

| merge | subject |
|---|---|
| 726a00615 | Everyone eats from the pot: sharing villagers carry their catch home and eat from the pantry |
| 9dc188a5c | Merge garden-revamp-goals a fifth time (sim-value evals, naive player) |
| 7715e1773 | Merge garden-revamp-goals (w9 food: own stores, Feed it, winter put-by, garden keeper) |
| 390eaa055 | Merge agent/w7: stranger beam telegraph and standoff, roaming, party noise |
| a396043d0 | Merge agent/w11: Haven water and upkeep as real work, the hall's cup |
| 8ce002014 | Merge agent/w9: garden from real rates (beds grow with Haven, real yields, seasons, labour) |

### Weaker pressures

1. **Haven's hunger.**
   - Villagers bring about 4 times the food. Over 120 days in the
     capable runs that is 5.9-6.5k a day in old, against 19-26k in new.
   - The steps:
     - **726a00615**, everyone eats from the pot: 6.4k to 14.0k a day in
       60 days;
     - **8ce002014**, w9's garden from real rates: 14k to 24.4k. This
       merge also relabels villagers' stockSurplus as "Foraged food".
   - Pantry cover at day 50 rose from 0.1 to 3.8 days. It rose in steps
     at 726a00615 / 9dc188a5c, 390eaa055 and a396043d0.
   - The first run-down below 2 days moved from day 11 to day 44-52.
   - Even so, the pantry still runs down in every capable run, and
     starvation deaths per 1000 run-days rose (4-6 to 9-13), because
     Havens now live long enough to starve: median end day 69-75 to
     90-114.
2. **The player's share of food:** 12% to 3-4% under the same policy.
   - The player brings the same kcal as before (about 700-800 a day).
     Haven's own intake grew around it.
   - Player food days can be dropped without loss: with no food days,
     Havens are kept more often and win as often.
3. **Haven's water shortage.**
   - **a396043d0** (w11): the cistern went from 40 L to 160 L, and
     carrying water became villagers' work.
   - Short-water days in 60 days fell from 10-20 to 1.5. Over 120 days
     they fell from 31-35 to 3-6.
4. **Field thirst as a constraint on trips.**
   - **a396043d0**, the hall's cup (f08c37f32): the hall meal waters the
     bearer from the cistern.
   - The heed rule's forced field drinks fell from about 32 to 2 in
     60 days, and over 120 days from 40-44 to 6-9.
5. **Villagers' monster kills:** about 48 to 31.5 at **390eaa055** (the
   round-6 encounter conversion, roaming). The wave ledger's timing did
   not move: wave 3 by day 25, wave 4 by day 50 under capable, in both
   trees.
6. **Wave 5 fights in the lab** hurt less: solo 18.7 to 14.0 HP, deaths
   10 to 5 of 96 fights. In runs the cost is unchanged.

### Stronger pressures

1. **The bearer's thirst at Haven.** Under capable: 4-6 to 20-24 days
   below 50 hydration, almost all of them at Haven.
   - The cistern's clean side runs dry while dirty water is held. The
     hearth boils at 6 L per wood, and the hall's cup pours only clean
     water.
   - So wood became a water pressure, and the capable bot does not
     answer it (it never boils or fetches). The play-loop bot mostly
     does (2-4 days).
   - **Where it begins** (extension: capable, 120 days, seeds 73001-73006,
     per run):

     | game at | days the clean side is dry with dirty water held | bearer days at 0 hydration at Haven with the clean side dry | field heed drinks | cistern L |
     |---|---|---|---|---|
     | 58d8ab256 | 0 | 0.2 | 36.2 | 40 |
     | 390eaa055 | 0 | 2.5 | 38.5 | 40 |
     | a396043d0 | 12.2 | 9.8 | 3.2 | 160 |
     | d62f27ecb | 17.3 | 13.2 | 9.0 | 160 |
     | 8ce002014 = 18abe05c3 | 7.5 | 3.8 | 4.3 | 180 |

     - It begins at **a396043d0** (w11: Haven water as work, the hall's
       cup), with d62f27ecb next to it. w9's garden at 8ce002014 eases it.
     - On these 6 seeds the endpoint is milder than the 16-seed screen
       (20.5 days at 0 hydration), because a few seeds carry most of it:
       seed 73008 has 59 days below 50.
2. **Starvation deaths per run-day** rose (see weaker item 1). The cause
   is the length of the run, not leaner food.
3. **Villagers lost to monsters** under the play-loop bot: 106-139 per
   1000 run-days. That is the biggest death cause in the game as it
   plays. It is new-only, so there is no old reading under that bot.
   Under capable it rose a little: 17-20 to 26-30.

### Unchanged

- **Fight cost per wave**, in the lab and in runs (holdout).
- **The wave schedule.** The wave ledger is identical in both trees.
  Villagers drive waves 2-3; standing gates waves 4-5.
- **The decision and chore mix under the same policy:** about 18
  decisions and 31-38 chores a day.

## Method notes and limits

- **Policies.**
  - No before/after figure compares a changed policy. Old and new
    capable and passive are the same scripts.
  - The play-loop arms are new-only, because the current play-loop bot
    cannot drive the old game.
  - That means the old game's play-loop experience (decisions a day,
    food decisions at home, avoiding waves 4-5) is not measured. It
    would need a bot that existed on 58d8ab256, and none plays the play
    loop there.
- **One landing.** Fixed landing put every run in na_eastern_woodlands,
  so there is no split by region. The pending re-run under w5's varied
  landing should add it.
- **Who brought the food.** The split between player and world is by
  call stack, so gains inside a player press that a tick produced count
  as the world. Villager work done during a player's action
  (advancePart) is world. Outflow is intake minus the change in the
  pantry, so spoilage and theft count as outflow.
- **Hungry days.** "Hungry/rationed days" counts rationing from relief
  answers (safetynets answerRelief('rations'), v.rationing). Capable
  never answers relief, so it shows 0 rationed days by construction.
- **Death rates** are per 1000 run-days, capped at 120 days a run.
- **Seeds.** Seeds are non-goal: 73001-73016, 73101-73164, and
  73001-73006 for the scan and extension. Nothing here was tuned, and
  no number was changed.
- **The decision ledger** is w13's fun-probe ledger. Its
  decision/chore classes are the same in both roots, but the old tree
  has fewer verbs to classify.
- **Concurrency.** At most 3 sim processes ran at once. The holdout was
  paused for the titan pin fix (agent/w7-titanpin) and resumed from
  where it stopped; finished seeds are skipped.

## Files

- `depth-audit.json.gz`, which holds:
  - all summaries: screen, holdout, pantry anatomy, death rates, scan
    rows, extension, native sanity check and the fight lab;
  - compact per-run records for all runs.
- `probe/dprobe.js`, `probe/depth-hook.js`: the observer.
- `probe/dsum.js`, `probe/pantry.js`, `probe/scansum.js`,
  `probe/extsum.js`, `probe/deathrate.js`, `probe/labsum.js`, `probe/final.js`: the
  summarizers.
- `probe/run-depth.sh`, `probe/run-hold.sh`, `probe/run-scan.sh`,
  `probe/run-ext.sh`, with `probe/jobs*.txt`: the runners. They name the raw folder D:/owtmp/w7/depth and its trees as they ran.
