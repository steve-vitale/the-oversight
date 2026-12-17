# goals-eval for C8, C9, C12, C13 (2026-12-16)

Candidate: agent/w12 at 0b2084c87e (before merging the moved base).
Base: garden-revamp-goals at 0839ff1f43 (this branch's fork point), a
`git archive` tree on D:.

## Goal seeds (5001-5016), `node scripts/goals-eval.js --par 2`

`head-goal-seeds.md`: against scripts/goals-baseline.json it reports
SLIPPED skills-make-or-break (capable, playloop) and
abilities-make-or-break (capable). The baseline file is the pre-revamp
game, so the fork point was run on the same two goals
(`base-goal-seeds-skills-abilities.md`): there both are met for capable,
skills is met for playloop, and abilities slips for playloop.

So on the goal seeds, against the fork point, this branch:
- skills-make-or-break capable: met -> not met. The normal arm lost 13 of
  16 runs (fork point 7); without skills 14 either way.
- skills-make-or-break playloop: met -> not met (every run lost in both
  arms both times; resident-days loss 0.25 -> -0.22).
- abilities-make-or-break capable: met -> not met (normal arm lost 13 vs 7).
- abilities-make-or-break playloop: not met -> met.
- run-length and food-limits (capable) are met here.

## Is it real? Holdouts (non-goal seeds, never tuned on)

The goal seeds' capable normal arm losing 6 more runs is the whole slip.
Two independent 16-seed holdouts say the opposite direction:

1. Seeds 31101-31116, capable, 90 days, runs lost (Haven fallen or the
   bearer dead), one harness per process
   (`capable-31101-31116-bisect.jsonl.gz`):
   fork point 15/16; this branch 10/16; this branch without fieldStores.js
   15/16; without lootClaims.js 11/16.
2. Seeds 31117-31132, the same two goals through goals-eval `--seeds`
   (`base-holdout-*.md`, `head-holdout-*.md`):
   - skills capable met both (fork point 4 more runs lost without skills,
     this branch 7; runs lost with skills 10 -> 8);
   - abilities capable not met -> met (resident-days loss -0.02 -> 0.14,
     5 more runs lost without abilities);
   - playloop not met on both trees for both goals (every Haven falls).

Reading: the goal-seed slip is the normal arm on those 16 seeds losing more
Havens; on 32 other seeds this branch loses fewer (15 -> 10, 10 -> 8), and
other havens' snares (fieldStores.js) are what changes the outcome. The
slip stays flagged; it is not re-baselined and no threshold moved. The
recipe for the bisect: archive a tree on D:, delete the module's line from
its index.html, run capable 90 days per seed with the shared harness.

## The 64-seed holdout on other havens' snares (coordinator's call 2, 2026-12-16)

Seeds 31301-31364 (non-goal), 90 days, one harness per process, capable
and playloop, fork point 0839ff1f43 against this branch before the merges
(06b70f63e), each tree with its own bots (`holdout64-31301-31364.jsonl.gz`;
fields: lost = Haven fallen or the bearer dead, played days, alive
residents at the end).

| policy | fork point lost | branch lost | discordant seeds (fork only / branch only) | days played | residents at the end |
|---|---|---|---|---|---|
| capable | 46/64 | 47/64 | 12 / 13 | 77.8 -> 76.5 | 8.44 -> 7.97 |
| playloop | 63/64 | 60/64 | 4 / 1 | 71.6 -> 75.9 | 4.97 -> 16.20 |

No survival effect for capable (one seed, inside 12 vs 13 discordant
pairs); the play-loop bot loses three fewer Havens and keeps far more
people (its evening accepts applicants with food to spare, so the bot
changed too: not a Game-only comparison). Together with the two 16-seed
holdouts above, the goal-seed slip on capable reads as those 16 seeds, not
an effect of other havens' snares. The snares stay as they are (call 2a).

## Goal seeds on the merged tip (coordinator's step 3, 2026-12-16)

`node scripts/goals-eval.js --par 2` on e24739575 (this branch with
garden-revamp-goals 53ba1db25 merged): `merged-tip-goal-seeds.md`.
goals-eval prints, against scripts/goals-baseline.json:

    SLIPPED since the baseline: food-solution-power (playloop),
    skills-make-or-break (playloop), abilities-make-or-break (capable)

These are reported raw: the 64-seed confirmation tool (Steve's "Screen 16,
confirm 64") is not on the base yet, so the coordinator confirms them.

- skills-make-or-break (playloop) and abilities-make-or-break (capable)
  were already slipped on this branch before the merge (`head-goal-seeds.md`)
  and went the other way on the holdouts above.
- food-solution-power (playloop) is new. The base alone meets it
  (`base-53ba1db25-food-solution.md`: Spearman 0.591, 16 runs); this branch
  met it before the merge (0.526); the merged tip gives -0.053. The
  measure ranks pantry intake per resident-day against levels and
  abilities gained per villager. Per seed (`food-solution-playloop-per-seed.jsonl.gz`):
  on the merged tip the play-loop Havens live far longer (resident-days
  1259 vs 574 a run on the base) and take in people from the evening's asks,
  so power is spread over more villagers (1.7 vs 4.0 a villager); and the
  relief ask (a classic beat this branch brings to the evening) lands an
  emergency hunt's meat in Havens that are in a crisis (221,770 kcal a run
  on average; 0 on the base, whose play loop never reached relief). Leaving
  the relief meat and returned rations out of the intake gives 0.212 on the
  merged tip and 0.732 before the merge: the relief food explains part of
  the drop, not all of it. Not tuned here: no measure or threshold moved.

## Goal seeds after w9's food merge and the store reconciliation (2026-12-17)

`node scripts/goals-eval.js --par 2` on 454d7d59b (base db9fe7140 with w9's
own stores merged, then one store per keeper); the later merge 67399832c
changes no game or bot file. `final-tip-goal-seeds.md`. Raw, for the
coordinator's 64-seed confirmation (no confirmation tool on the base yet):

    SLIPPED since the baseline: food-solution-power (playloop),
    skills-make-or-break (playloop), abilities-make-or-break (capable)

- food-solution-power: playloop -0.074, capable -0.121 (capable was not
  met in the baseline, so not counted as a slip). For comparison, w9's own
  screens on the base (evidence/2026-12-16/food/round3): playloop 0.177 on
  these 16 seeds (not met) and 0.413 on 64 (met), capable 0.421 and 0.354.
  The measure swings by more than 0.3 between seed sets on the same tree;
  the per-seed reading above (longer-lived, larger play-loop Havens; relief
  meat in crises) still applies.
- skills-make-or-break (playloop: lostMore 0, lostCut 8 of 8) and
  abilities-make-or-break (capable: lostMore 0) are the same two that
  slipped before the merges and went the other way on the 16-seed and
  64-seed holdouts above.

## Screen 16, confirm 64 with w11's tool (after merging 80b2cd16b)

The confirmation tool reached the base at 80b2cd16b; merged as 8c74ae0c5.
`node scripts/goals-eval.js --goal skills-make-or-break --policies playloop --par 2`
on 8c74ae0c5 (`confirm-skills-playloop.md`):

- skills-make-or-break (playloop): screen residentDaysLoss 0.032, lostMore
  -4; on the 64 confirmation seeds residentDaysLoss 0.039, lostMore 1, met
  in 45.8% of resamples, confirmation baseline met: **not confirmed**
  (the interval reaches the threshold).
- food-solution-power (playloop) and abilities-make-or-break (capable)
  cannot be confirmed: the confirmation baseline itself misses both on the
  64 seeds (scripts/goals-confirm-baseline.json: playloop Spearman 0.292;
  capable abilities lostMore -3), and the tool confirms a slip only when
  the baseline met the goal there. Their confirmation runs were not spent.
  The full 16-seed screen above is at 454d7d59b, before this last merge.
