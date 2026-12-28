# food-limits on the play loop: is the measure at fault, or the game? (field lane, 2026-12-28)

The lead asked to read w11's bisect (D:/owtmp/w11/bisect.log, bis-out/), which
put the first miss of food-limits at 79220c7506 (w11-pods: "a hungry Haven
can't pay the Table in food") and an unknown second cost in steps 92-123, and
to decide whether the measure or the game is at fault. Nothing was run on goal
seeds for this note. It re-reads w11's saved runs (goal seeds, playloop, 90
days, none and fed) and this lane's own screen (seeds 71001-71016). No number
was tuned.

## What the bisect judged

`bisjudge.py` scores every commit with the **old whole-run** arithmetic
(fed resident-days over none's, over whole runs). The goal has been read over
each pair's window since 2026-12-23: a won run is cut at its win, and so is its
twin. Re-read with the current rule (goals-eval `pairRd`), the same saved runs
give:

| Step | Commit | Old whole-run gain (bisect) | Current windowed gain | Carry-won gain (tried, below) | Won none/fed |
|---|---|---|---|---|---|
| 61 | 36e03e6f3a | 0.105 MET | **0.048** | 0.080 | 10/8 |
| 76 | fd9f77c027 | 0.240 MET | 0.150 | 0.178 | 13/12 |
| 84-89 | d687179eeb / e8b94fc349 / ae31b4575f | 0.105 MET | **0.094** | 0.095 | 13/11 |
| 90 | 79220c7506 (w11-pods) | 0.058 MISS | **0.104** | 0.084 | 8/10 |
| 92 | b03ee266ee | 0.048 MISS | 0.101 | 0.086 | 9/10 |
| 123 | 28b16cb0dd | -0.081 MISS | **-0.015** | 0.011 | 14/13 |
| screen (71001-71016) | 75a6399517 | | 0.095 | 0.095 | 15/14 |

Runs saved (lost without food, kept with it) is 0 or 1 at every step; hunger
share 0.15-0.20 everywhere (met).

## Decision: the measure is not shown to be at fault; the game is

1. The "first miss at w11-pods" is an artefact of the retired arithmetic.
   Under the current rule w11-pods **meets** the goal (0.104). Commits that do
   not touch food move the windowed gain between 0.048 and 0.150 (steps 61,
   76, 84), so on 16 seeds no single commit can be named as the first miss at
   0.10.
2. The blind spot is real and already written in goals-eval (pairRd): "a run
   that wins early gets no credit for winning". I tried the fix it suggests:
   a won Haven keeps its people, carried at its last count to the end of the
   pair's window. It does **not** change the verdict anywhere (0.084 at
   w11-pods, 0.011 at step 123, 0.095 on the screen), and at w11-pods it
   lowers the gain. So no scoring change is justified by this evidence. The
   pass mark, seeds and rule stay. (Per "change scoring when justified": no
   proven fault, no change.)
3. What moves the goal is the game. In the misses, a Haven with nobody kept
   from hunger wins the Table as often as one that went hungry (step 123:
   14 of 16 none against 13 fed; the screen: 15 against 14). Every won pair is
   cut at the first win, so food can only show in the days before it. Food
   does not limit reaching the Table. That is a game question (C14, the
   Table's price, TABLE.md "reachable by competent non-god play"), not a scoring
   fault.
4. The step 92-123 drop (0.101 to -0.015) comes with hungry Havens' wins
   rising from 9 to 14 of 16. Finding the commit needs old checkouts, which
   this lane does not make (its own worktree only). Recommendation: bisect
   92-123 on non-goal seeds with the current windowed rule, and read "won
   none/fed" beside the gain.

The analysis script is a temporary file outside the repo (it reads saved
runs.jsonl with goals-eval's own `pairRd`).

## Round 6: the bisect of steps 92-123, and why hunger does not bite

This round ran the bisect recommended above, on non-goal seeds 71001-71016
(play loop, 90 days, both arms). Each step is a `git archive` of the commit
with that commit's own goals-eval, one at a time under SIM-LOCK. Every step is
judged by the current windowed rule (goals-eval `pairRd`), and "won none/fed"
is read beside it. Log: `bisect-92-123.log`. A per-run summary for every step
run is in `bisect-runs.json.gz`.

| Step | Commit | Verdict | Gain | Saved | Won none/fed |
|---|---|---|---|---|---|
| 92 | b03ee266ee | MET | 0.173 | 1 | 9/12 |
| 99 | acd137fa65 | MET | 0.199 | 2 | 6/13 |
| 103 | c37d8cabd3 | MET | 0.199 | 2 | 6/13 |
| 105 | eed0731feb | MET | 0.199 | 2 | 6/13 |
| **106** | **ca3b3e9b76** | **MISS** | **-0.008** | 0 | **12/15** |
| 107 | 811b28782d | MISS | -0.008 | 0 | 12/15 |
| 123 | 28b16cb0dd | MISS | 0.077 | 1 | 11/13 |

**First miss: step 106, ca3b3e9b76, "Merge w8-bearer-meal-492: the bearer
eats from the night meal by need like anyone, with a newcomer's first 14 days
as they were".**

### The mechanism

**Code path.** `game.js villageMeal`, which runs in `endDay` before
`villageEats`.

**Before step 106:**
- The bearer's hall meal was a fixed share by trust.
- The original body had no lineage, so `bodyIsNew` was true for the whole run.
- At trust under 30 the bearer therefore ate 1,000 kcal a night, all run.
- The fed arm tops the bearer up to at least 2,000 kcal every day. So most of
  what separated the arms was a bearer half-starved by that lifetime half
  ration.

**Step 106:**
- The bearer is new for only 14 days (`bearerNewToHaven`).
- After that the bearer eats by need (`tableNeed`: the body's day plus the
  abilities' price) from a pantry that, in these runs, is never short.
- The none-arm bearer is now fed like the fed-arm bearer.
- Hungry Havens' wins go from 6 to 12 of 16.

**Why hunger does not bite (none arm, steps 105 and 106):**
- No run had a single low-pantry day (under 500 kcal) at either step.
- The pantry at the end had a median of 169k kcal at step 105 and 693k at
  step 106. Many runs ended at the pantry's cap, about 759k.
- Hoarder's interest, an ability, stocked 31-33% of all food entering Haven
  in the none arm (8-9 of 16 runs had a holder). It pays 5% of the opening
  pantry per holder per night, and holders stack.
- Runs with no holder were never short either.
- The residents' "hungry" count is the needs meter (`npcNeeds.hunger >= 80`).
  It climbs about 25-39 a day and eases with what each resident eats in
  `villagerMealDay`. It reads 0.16-0.21 of resident-days with full bins, so
  it is hunger by who eats what and where, not by empty bins.
- The bearer eats first (villageMeal before villageEats). The Table is won
  by the bearer's walk. Resident hunger never reaches the walk.

**In one line:** the only food limit on the win was the bearer's lifetime half
ration, a bug that step 106 rightly fixed. With it gone, food is abundant,
and what hunger is left falls on residents and never on the walk to the
Table.

### Why there is no fix in this round

Making food a limiter means making it scarce or making hunger reach the walk.
That is more than one lever:

- supply: forage yields, the roughly 759k pantry cap, and Hoarder's interest
  (an ability, so the fights lane's C15 abilities and builds work);
- the bearer eating first;
- how resident hunger feeds into the Haven's progress.

Reverting step 106 would bring back a bug (Steve 2026-10-23: the half ration
is for new villagers). Following the lead's instruction ("If the fix is a
balance call bigger than one lever, stop after step 1 and report"), this
round stops at the mechanism.
