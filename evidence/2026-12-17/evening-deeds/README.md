# What Haven's evening took from villagers' own paths, the partial muster, and the review items (2026-12-17/18, w12)

**Question (coordinator).** w10 traced the play-loop villagers-own-paths
drop to the bot answering Haven's evening (evidence/2026-12-17/own-paths-drop).
Take a deed census per ask kind against the no-evening arm on 32+ non-goal
seeds. Find what the answers take from villagers' own deeds. Fix the game
if it takes their days wrongly, or the bot if it answers as a phone player
wouldn't. Then re-measure and run the goals screen.

**Tool.** `scripts/evening-deeds-census.js` (committed). For each run it
records:
- for every ask kind and choice, what the answer changed on the spot
  (people joined, sent away, put on duty, sheltered, left; pantry kcal);
- for every villager, deeds by source, daily commits, duty, and days away,
  sheltered, sick and hungry;
- deaths, by cause and by where the villager stood (inside a muster, under
  a stood-down threat, with a titan muster);
- how the run ended;
- growth by the probe's rule (end state) and as last seen at Haven.

Arms are bot knobs:
- `PL_ASKS=0`: no evening asks answered.
- `PL_ASK_SKIP=kind,...`: skip the listed kinds.
- `PL_APPS=refuse`: refuse every application.
- `PL_SHELTER=old`: the old muster answer.

Seeds 9117-9148, 90 days, play-loop bot. No goal or confirmation seeds were
used. Raw runs are on `D:\owtmp\w12\census*`. `summary.json.gz` holds each
arm's report and one row per run.

## What the answers took: lives

Tree 70a206cea, 32 seeds per arm:

| arm | villagers (30+ days) | grew (probe) | grew (last seen at Haven) | founders grew (probe / seen) | villager deaths per run | killed under a stood-down threat | Haven scattered by raid |
|---|---|---|---|---|---|---|---|
| answers every ask (as built) | 753 | 0.639 | 0.760 | 0.703 / 0.963 | 10.7 | 159 | 6 |
| answers none | 328 | 0.765 | 0.979 | 0.748 / 0.993 | 2.5 | 0 | 4 |
| every ask, applications refused | 337 | 0.582 | 0.973 | 0.531 / 0.975 | 7.6 | 160 | 14 |

1. **The muster card (the real cost).**
   - When a wave-4+ monster hunts near Haven, the game bars the hall door
     itself (shelter.js). The evening card then offers only "Stand down".
   - The bot pressed whatever a card offered, so it stood the village down
     into the monster most evenings and re-mustered it the next.
   - 588 stand-downs over 32 runs. 159 of 343 villager deaths were monster
     kills under the stood-down threat. With no answers there were none.
   - Deaths end villagers' paths, and lost villagers is how Havens fall to
     raids. Refusing applications made it worse: 14 raid scatters, fewer
     hands.
   - **Bot fix:** a player keeps the door barred until the game's own all
     clear, unless Haven has under a day of food. A stood-down threat is
     mustered back inside (`playloop.js shelterAnswer`).
2. **The game gap the bot fix exposed.**
   - Holding the muster, newcomers died instead. Of 59 deaths in the first
     6 runs, 31 were newcomers of a few days killed while Haven was
     mustered (shelDays 0).
   - The muster took in only those on the roster the day it barred the
     door. Anyone who joined Haven, or came home, while it held stayed
     outside, and the raid draft took them.
   - **Game fix (w12 agent decision):** the daily muster check brings
     anyone at Haven and not yet inside indoors. The away are brought in
     when they return (`shelter.js shelterMusterCheck`, rule
     `latecomers_brought_in`). The all clear and a player's own stand-down
     are unchanged.
3. **Not time, food, trust or chores.**
   - No ask sends villagers away or puts them on duty (census: 0 for every
     ask kind).
   - Food: stage choices, sorties, link gifts and tribute cost about 35k
     kcal a run, but relief's emergency hunt adds more (+72k a run).
   - Founders earn about the same XP per day in every arm (167 vs 179).
     Their commits shift toward WATER (see 5).
4. **Half of the "real" founder drop was the instrument.**
   - Under the probe's rule (levels and abilities read from the run's end
     state), founders in the refuse-applications arm grew 0.531.
   - As last seen at Haven, they grew 0.975. When Haven scatters or folds,
     its village record (npcXp) is replaced, so every earlier villager
     reads as never grown.
   - Answered asks scattered more Havens (6 and 14 against 4), so the
     probe counted more grown villagers as not grown. The eval is
     untouched; this is reported.
5. **The rest is the mix, and it is water.**
   - Accepted applications bring in newcomers. As built, 484 of 753
     counted villagers were joiners, mostly with 30-49 days at Haven.
   - Joiners earn about half the XP per day of founders (76 vs 145 per 100
     days after the fixes).
   - Their commits are WATER 51, EAT 25 and ASSIGN 8 per 100 days.
     Founders with no evening: WATER 26 and ASSIGN 25.
   - Haven's cistern is 40 L at every size (food.js waterCapL). Villagers
     drink 2 L a day, so a Haven of 30+ holds under a day of water. Thirst
     (weight 7+ below a day) then outranks every errand.
   - The classic verb that enlarges it (expandStorage, +20 L a tier, paid
     in branch/stone/vine from the pack) has no play-loop button, and the
     play-loop pack rarely holds those materials.
   - Newcomers also spend 75 of every 100 days inside musters (founders 50
     to 53, in every arm). Musters are long in this tree.

## After the fixes (bot + latecomers, 7e8e95e32)

Census, 32 seeds:

| arm | villagers | grew (probe) | founders grew (probe / seen) | joiners grew (probe / seen) | deaths per run | killed under a stood-down threat | raid scatters |
|---|---|---|---|---|---|---|---|
| answers every ask | 901 | 0.654 | **0.799** / 0.962 | 0.586 / 0.646 | 8.1 | 82 (Haven under a day of food) | 2 |
| answers none | 339 | 0.817 | 0.806 / 0.989 | 0.869 / 0.869 | 2.2 | 0 | 1 |

Founders now grow as they do with no evening answered (0.799 vs 0.806,
against 0.703 vs 0.748 before). The remaining gap in the all-villager share
is the mix, the newcomers of point 5. Ends also shifted:
- villages lost: 8 to 16;
- raid scatters: 6 to 2;
- Tables won: 9 to 8.

Long musters now starve some Havens (39 starvation deaths, against 7).
That is the muster's authored cost ("shelter trades production for lives").

**villagers-own-paths, the goals tool** (`goals-eval.js --goal
villagers-own-paths --policies playloop`, 90 days, the eval unchanged):

| seeds | 70a206cea | this branch |
|---|---|---|
| 9101-9116 | 0.542 (402 villagers) | **0.658** (480) |
| 9117-9148 | 0.639 (753) | **0.654** (901) |
| 9101-9148 | 0.605 (1155) | **0.655** (1381) |
| 30-49 days / 50+ days | 0.462 / 0.750 | 0.522 / 0.746 |
| human deaths per run | 15.8 | 11.3 |

Still under the 0.75 bar. The 50+ band sits at it; the 30-49 band (the
newcomers) holds it down.

## Not done, and why

- **The cistern and storage in the play loop.** This is food.js and the
  Haven build verbs, not the evening. Options are in the report.
- **The probe's end-state read.** It is the eval, which is not to be
  touched.
- **The bot's 50% acceptance of applications.** Kept. Refusing them all
  scattered 14/32 Havens against 6. A phone player who takes people in when
  the pantry can carry them is a real player.

## Round 2: the muster made partial (Task A, coordinator 2026-12-17)

The review found the muster stopped all of Haven's work. Changes
(shelter.js, migration.json `muster`, playloop.js `shelterAnswer`):
- **Work goes on in pairs.** The hall's work (cook, water, the garden on
  Haven's own tile) and the yard in pairs go on. Only work within the
  monster's reach stops.
- **Each villager decides by nerve, not a roll** (7ef426fa4, after Steve's
  dice rule). Nerve is temperament (`goOut`), plus hunger (pantry under 3
  days +0.15, under 1 day +0.3), minus a wound (under 70 HP -0.2), minus a
  monster within 2 tiles (-0.1), plus knowing what works on it (+0.1). They
  go out at 0.5 or more. The answer is the same every time it is asked that
  day.
- **The sheltered count as defenders** when a raid reaches the hall
  (havenRout).
- **The card has real answers.** A sortie is a played fieldFight. Asking a
  neighbour runs the comms aid chain with a runner. Stand-down is still
  there. The card shows what the village knows of the monster.

### Census, seeds 9117-9148, 90 days, each tree's own play-loop bot

| tree | arm | Havens lost | villager deaths per run | starvation | monster | under a stood-down threat | aid runner | all 30+ grew (probe / seen) | founders grew (probe / seen) |
|---|---|---|---|---|---|---|---|---|---|
| 7e8e95e32, before (round 1 "after") | every ask | 16 | 8.1 | 39 | | 82 | | 0.654 / | 0.799 / 0.962 |
| 41b4bfd5c, partial muster (will rolled) | every ask | 9 | 6.03 | 22 | 126 | 48 | 27 | 0.657 / 0.696 | 0.825 / 0.945 |
| 7ef426fa4, nerve (no roll) | every ask | 11 | 5.59 | 17 | 113 | 21 | 22 | 0.674 / 0.745 | 0.766 / 0.946 |
| 73d0fa19e, final (Task B too) | every ask | 11 | 4.94 | 21 | 90 | 23 | 7 | 0.664 / 0.727 | 0.795 / 0.962 |
| 41b4bfd5c | none | 22 | 2.44 | 6 | 54 | 0 | 0 | 0.816 / 0.944 | 0.814 / 0.975 |
| 7ef426fa4 | none | 17 | 2.16 | 2 | 54 | 0 | 0 | 0.837 / 0.956 | 0.824 / 0.975 |
| 73d0fa19e | none | 19 | 2.53 | 6 | 56 | 0 | 0 | 0.824 / 0.969 | 0.799 / 0.978 |

The "none" arm moves 17-22 lost Havens between trees with nothing
answered, so differences of about 3 lost Havens on 32 seeds are noise. The
7e8e95e32 row is from round 1, with that tree's own bot (blank cells were
not recorded then).

**What the redesign bought, from the before tree to the final one:**
- Starvation deaths fell from 39 to 21.
- Havens lost fell from 16 to 11.
- Deaths per run fell from 8.1 to 4.9.
- Founders grow as they do with no evening answered (0.795 against 0.799).
- The all-villager share stays below that, because of the mix of late joiners
  (round 1, point 5).

## Round 3: the whole-game review items (Task B) and the dice rule

Before is 7ef426fa4 (nerve) and after is 73d0fa19e, on the same 32 seeds
with the every-ask arm.

| item | before | after |
|---|---|---|
| 1. Table and titan asked every evening | 12 Table asks and 540 titan asks (17 a run) | 0 asks: the Table's seat and the titan's verbs are standing rows under "The Table" / "The titan" in Haven's people; Tables played 11 to 13, won 5 to 6 |
| 2. emergency hunt, free food | 41 answers, 4,871,371 kcal from nothing (119k an answer, 152k a run) | 39 answers, 0 kcal at the answer; three hunters asked onto the ordinary hunt duty, which brought 13.5k kcal of game a run (all hunt duty) |
| 3. aid runner hides its risk; deaths rolled | 22 runner deaths; card "Send a runner" | 7 runner deaths (296 calls); the runner walks the road clear of monsters, or meets the first one beside it in a played fight; the card says "slow, dangerous" or "past X" |
| 4. petitions expire before any vote | | done in 9ecdeff15 (one question, then the moot) |

**Relief per run** went from +148,542 kcal to -3,947 (triage's broth). The
cost of that honesty:
- the pantry at day 90 fell from 30.1k to 13.0k a run;
- hungry days per 100 rose from 13.5 to 20.9;
- starvation deaths rose from 17 to 21, and thirst from 8 to 18;
- Havens lost stayed at 11, and deaths per run fell from 5.59 to 4.94.

**The safety-net audit (coordinator 2026-12-17, after Steve: "Sound like
they aren't actually needed").** The package came from
evidence/2026-10-10/survival-nets.md, bots that could not feed themselves.

| net | verdict | evidence |
|---|---|---|
| emergency hunt | **no longer makes food**: asks the 3 best hunters (hunt-duty competence) onto the ordinary hunt duty, where each may refuse | it stocked roster x 4,000 kcal at once (hunt_scales, 2026-10-13); the 2026-12-17 expedition was a second hunt system, removed |
| rally | **kept, made real**: each food duty is worked twice while it holds | it added +50% of the catch from nothing ("Rally second shift" pantry line) |
| rationing | **kept, made real**: halves the draw, not the body's need | hunger eased against the halved need, so half a meal fed like a whole one |
| triage | kept | 800 or 1,200 kcal of broth, fevers shortened, three days of boiled water; its effect does not yet depend on who tends |
| aid quests | kept | the System's quests cost items, a real recovery or real learning; the cache is the alien's gift in canon (its size and kind are still rolled) |
| neighbour aid | kept | real food between pantries, trust both ways |

**Lab** (`node scripts/buildseek-labs.js emergency-hunt <arm> <seed>`, w14's
tool):

| seed | before (49fe8d447) | after (73d0fa19e) |
|---|---|---|
| 9501 | 49,272 kcal in 0 ticks | 0 kcal at the answer (6 ticks asking); 3 hunters on the duty bring 2,343 kcal of game in 2 days |
| 9502 | 37,547 kcal in 0 ticks | 0 at the answer; 5,544 kcal of game in 2 days |

The after arm stages trust at 60. On day 1 every hunter refuses a stranger's
order, which says nothing about the hunt. The exploit detector sees no gain
at any relief press: test-relief-hunt.js check 7 reads hunt 0, rations 0,
rally 0 and triage -800, with no flag.

## Goals (goals-eval, screen 16, confirm 64, on 73d0fa19e)

- **Met as in the baseline:** every goal except two. food-solution-power
  (playloop) missed the screen but was met on the 64 confirmation seeds, so
  it is not confirmed.
- **Confirmed slip: skills-make-or-break (playloop).** On the 64
  confirmation seeds, removing every human skill loses 20 Havens against 28
  with them (lostMore -8). resident-days loss is -0.165, and the goal is met
  in 4.3% of resamples.
  - The current base 49fe8d447 meets it on the same seeds: 23 against 27,
    lostMore +4, resident-days loss 0.016 (`goals-eval --confirm-baseline`
    on the base's runs).
  - This branch's morning screen (before the nerve) confirmed the same slip.
- **Bisect on non-goal seeds 9117-9148** (playloop, none vs skills; screen
  only):

| tree | lostMore | resident-days loss | none arm: lost / deaths per run / resident-days | skills arm: lost / deaths per run |
|---|---|---|---|---|
| base 49fe8d447 | -2 | -0.116 | 13 / 18.5 / 1723 | 11 / 17.6 |
| 7ef426fa4 (Task A) | -9 | -0.189 | 11 / 9.4 / 1923 | 2 / 10.8 |
| 73d0fa19e (final) | -4 | -0.117 | 11 / 8.9 / 1990 | 7 / 13.6 |

**Reading.**
- The base misses this goal on these seeds too.
- The muster work halves villager deaths in both arms (monster deaths 426 to
  91 in the none arm). The village without skills gains the most whole runs
  from that, which is what slips the goal.
- Task B moves it back toward the base, from -9 to -4.
- Nothing here was tuned on goal or confirmation seeds. The slip is
  reported, not fixed. The cause inside the muster (which part makes a
  skilled village scatter where a skill-less one holds) is not isolated.

## Phone (trusted touch, 390x844 and 390x736; scratch receipts)

These are prepared scenes. Each scene and its result:
- **Hunger relief** (trust staged).
  - At 844 the card fits, and the rally reads "Food duties worked twice".
  - Tapping "Send the hunters" puts them on the hunt duty, with no kcal at
    the tap.
  - At 736 the five-choice "More choices" view overruns by a few pixels.
    That layout is identical on the base screenshot.
- **The aid card:** it fits, and the runner says the risk.
- **The Table:** there is no ask. "The Table" heads Haven's people with the
  seat row.
  - At 736 the people list overruns 742 against 736, as on the base.
- **Rationing:** its sub was shortened to fit its button ("Half rations, 3
  days: hungry, mood strained").

## Note (w10, 2026-12-27): empty counters

The census read the play loop's counters (`pl`) from a ctx the harness never
used, so every per-run `pl` was empty and the summary's `table` row
(askSeen, rowSeen, seats) is 0 in every arm. Do not trust those zeros. The
Table numbers in this README come from the census's own samples and stand.
Fixed in scripts/evening-deeds-census.js; see evidence/2026-12-27/ctx-trap.
