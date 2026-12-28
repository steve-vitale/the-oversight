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
