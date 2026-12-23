# Rivals: daily knowledge, contested ground, courting (w8, 2026-12-22)

Branch `agent/w8-rivals-2` (merge commit 98c3842eb). It builds on part B (`evidence/2026-12-21/rivals`).
Steve, 2026-12-18 (docs/godpath/STEVE-ANSWERS.md): "Same XP rules as Haven (parity) ... Ground is contested."

**Parity is XP, not diet.** That is the lead's reading (2026-12-22), not Steve's words.
Food parity was an over-reading. The build that tried it (c8) is below.

## What the branch does

**Daily knowledge.** Each of a rival's foraging or discovery deeds is a look at a plant they don't know.
The plant must grow on the tile types within 2 of their fire.
- Three looks learn the plant at level 1, which is Haven's field-notes rule. The plant already under observation is looked at first.
- The plant goes into their knowledge profile and codex, and the rival ladder's Explore breadth counts it.
- On a day their people worked, the catch-up sim rolls no random lesson.

**Ground.** The village food sim (`simVillageDay`: turf plus ranging) stays the only thing that feeds a rival, with its formula unchanged.
The amount it takes from the ground is also unchanged: ceil(visible kcal / 200), with commons deals applied.
What changes is where it lands, through `rivalStrip`:
- their own ground first: within 2 of their fire and nearer it than Haven, the fullest tile first, with no random draw;
- shared ground, within 4, only when their own is bare;
- a split deal keeps them off Haven's side;
- each take on ground Haven also uses is commons strain, so it reaches the player through the existing commonsTick line and the deals.

**Unapproached fires.** With `stripUnapproached` on (the default), a fire Haven hasn't approached takes 4.7 stock a day.
- That is the mean of the food sim's visible take (1-2 hands, 400-800 kcal each).
- The fraction carries from day to day, with no draw.
- The catch-up never takes those days again, and the daily take stops once Haven approaches.
- At the tip, such a fire took nothing until approached.

**Game.** Rivals take no game from the land. Their abstract ranging already covers traps and hunts. Taking real animals as well would take food the sim never pays for, so it would be counted twice.

**Courting.** A cooperative rival ranked above Haven takes Haven's ally when it knows that ally and the ally's opinion of Haven is under 20. The ally leaves Haven, and Haven hears it as news. No new card.

## Proof

- `scripts/godpath/test-rivals-ground.js`: 33 checks, each part with a failing control. Section 6 is a prepared scene: a real alliance, real lore and opinion 5. One real endDay then courts the ally away, and Haven hears it.
- test-rivals: 41 checks.
- 22 ground mutants, all killed.
- check-wired shows 0 unwired; the ontology and census are regenerated.

## Measurements

All runs are playloop, 120 days, varied landing, goals-probe ARM=none or the tracer copy of it.
The tracer (`D:/owtmp/w8/gp/tracer.js`, not in the repo) only counts and never draws. No goal or confirm seeds were used.

The arms:

| Arm | What it is |
|---|---|
| b2 | The tip, ea1cb57d6 |
| n0 | Null: the tip with rival profiles made early and unused. Only the random draws shift. |
| c2 | First build, 70ed40934 |
| c8 | Food-parity build, 72dbb43fe |
| c9 | This branch, stripUnapproached on |
| c9off | This branch, stripUnapproached off |

### Failed builds, kept on record

**c2: a daily strip and a daily hunt added on top of the food sim.**
Each forager took 3 stock a day and each hunter took a whole animal a day, while the sim's own food stood untouched. That took food twice.

On 64201-64264, famine losses out of 64 were b2 15, n0 14, c2 29.
- c2 vs b2: 18 seeds lost only on c2, 4 only on b2, p = 0.0043, +21.9 points (95% interval 8.4 to 35.3).
- c2 vs n0: p = 0.0015.
- n0 vs b2: p = 1.0, so shifted draws don't explain it.

Traces of 5 seeds lost only on c2 show the same first difference in all 5:
- From day 2, rival strips ran 300-460 by day 20, many within 2 of Haven. The old catch-up took 56-204 over the same days.
- On 64209, Haven's day-7 pantry was 634 kcal on c2 against 84,572 on n0. The gap was mostly one event: a 72,000 kcal game-meat haul on day 6 that c2 never got, after rival hunters had taken game near Haven.
- The 16 seeds that first raised the question (64101-64116) gave b2 1, n0 4, c2 7, c3 6, c4 7, c5 1. The null alone moved 1 to 4, so that attribution was weak.

**c8: food parity.**
A rival forager got a Haven forager's haul, or scraps from bare ground, and a hunter got Haven's stalked hunt. That was a rival's only food.
On 64401-64408 the neighbourhood starved within 30 days: 277 people fell to 150, against 244 on n0.
Fires in famine sent everyone foraging and stripped Haven's ground harder: 2,194 takes within 2 of Haven, against 455.
Haven itself lives mostly on game meat, fish and the garden, so a rival held to forager and hunter rules can't feed itself. That build is removed.

### Diagnostic gate, 64401-64408, 30 days

Neighbours' people at day 30, counting every fire, splits included: c9 is within 10% of n0 on all 8 seeds.
- Per-seed ratios: 0.956 to 1.318.
- Totals: 274 vs 269.
- On 64405, counting only the original fires, c9 read 0.844. One fire in famine split into a new fire of 5 people. That is a split, not deaths.

### Confirm panel, 64301-64364 (plan written beforehand, b2 / n0 / c9)

Famine losses out of 64, the primary measure:

| Comparison | Losses | Seeds lost on one side only | Exact paired p | Difference, 95% interval |
|---|---|---|---|---|
| c9 vs b2 | 11 vs 18 | 4 / 11 | 0.12 | -10.9 points, -22.6 to +0.7 |
| c9 vs n0 | 11 vs 12 | 5 / 6 | 1.0 | -1.6 points, -11.8 to +8.7 |
| n0 vs b2 | 12 vs 18 | — | 0.18 | -9.4 points |

**Reading:** no sign of harm. Against the null, harm of more than about 9 points is unlikely; a smaller harm can't be ruled out at 64 seeds.
This is not evidence that rivals reduce famine: the null alone moved b2 by 9 points.

Secondary measures:

| Measure | b2 | n0 | c9 |
|---|---|---|---|
| Neighbours' people at day 30 | 2,180 | 2,176 | 2,219 |
| Rival takes within 2 of Haven, days 1-30 | 3,321 | 2,931 | 1,847 |
| Rival takes within 2 of Haven, whole run | 5,891 | 5,254 | 3,304 |
| All rival takes, whole run | 34,662 | 30,804 | 50,449 |
| Runs where the commons line was ever said | 64 | 64 | 49 |
| Median first day of the commons line | 4 | 4 | 14 |
| Wins | 31 | 29 | 34 |
| Hungry share | 0.278 | 0.219 | 0.238 |
| Courting fired | 0 | 0 | 0 |

All rival takes rise on c9 because unapproached fires now take their ground every day, mostly on their own ground.

**Contested ground now shows later and in fewer runs.** The player hears the commons line in 49 of 64 runs, against 64. The median first day is 14 instead of 4. Their own ground absorbs the take first.

**Courting never fired on the panel.** The scene proves the mechanism works, but no player has met it yet. A read-only count of which condition blocks it is in the w8 report.

## Raw

Raw files are on D:, not in the repo:
- `D:/owtmp/w8/gp/tr/p-*.json(.trace)`: the confirm panel.
- `gp/out/`: the 64101 and 64201 panels.
- `gp/tr/d30-*`: the 30-day diagnostic.
- `gp/PLAN-*.txt`: the plans, each written before its runs.
- `gp/panel.js`, `gp/paired.js`, `gp/d30.js`: the analysis scripts.

`summary.json.gz` holds the panel tables above.

## After the panel: rival profiles no longer shift the game's draws

On the merged tip, quick failed one pinned test: test-person-trust, seed
84101, FORAGE 9 against the pin of 13 ±25%.

The null control shows the cause. The null is the tip plus rival profiles
made early and never used. On that seed it gives a byte-identical panel to
this branch (FORAGE 9), so the failure came from the shifted random draws
alone.

The fix: a rival's knowledge profile, when it is made early, now draws from
a stream seeded by the world seed and the village. Tile wildlife is seeded
the same way. The game's own stream is untouched, so the test's panel is
again byte-identical to the tip's (FORAGE 15). Test and mutant:
`rivals-profile-shifts-stream`.

This changes the branch's draws after the confirm panel above was run. The
same 64 seeds are being rerun as arm c10 (this commit), with output in
`D:/owtmp/w8/gp/tr/p-c10-*`.

Quick after the fix: 594 passed, 4 failed. All four are the allowed stale
proofs: controller-census, measurement-proof-update, measurement-workflow
and phone-frame-proof.

## Lead's check on the final code before merging (c10, 8148d0986, 64301-64364)

The profile-stream fix moved the branch's draws after the c9 panel, so the
same 64 seeds were run again on the final code.

- Famine losses: c10 12, tip 18, null 12. c10 vs null: 0.0 points, 95%
  -12.3 to +12.3. c10 vs tip: -9.4, -20.7 to +1.9. No sign of harm; harm
  under about 12 points against the null is not ruled out.
- Neighbours' people at day 30: 2,207 (tip 2,180, null 2,176).
- The commons line is said in 48 of 64 runs, median first day 14.
- Residents per day: -0.5 vs the tip (95% -1.4 to +0.4), -0.8 vs the null
  (-1.5 to -0.2). Small and borderline, not explained; watch it in the next
  goals-eval.
- Courting: 0 of 64. Reworked separately on agent/w8-rivals-3.
