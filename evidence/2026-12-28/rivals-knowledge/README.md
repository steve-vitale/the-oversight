# C24: rivals' knowledge grows daily on its own (world lane, 2026-12-28)

Steve's pick in the question UI, 2026-12-28, of the lead's option that rivals'
knowledge grows daily on its own, not only when Haven approaches them
(OPEN-QUESTIONS row "w8 rivals rarely beat Haven up the rungs").

## What was found first

The row's note was stale. Since the w8 work of 2026-12-22 a rival's foragers
and discoverers already look at the plants of their own ground every day, and
three looks learn one (rivals.js _rivalGround). On seed 61001 a rival knew
every plant of its land by about day 78. Two things were still missing:

- Animals were learned only from the village catch-up's random lesson. That
  lesson is skipped on any day their people worked.
- Explore counted only the plants in their knowledge profile. Haven's Explore
  counts its whole codex (progression.js codexBreadth).

## The change

- rivals.js _rivalGround: every hunting deed is a look at one animal of this
  land (regionAnimalPool). The animal must live on their ground (its biomes
  among the tile types within groundReach) and be one they do not know.
  The animal already under observation comes first. Three looks
  (looksToLearn) learn it at level 1 in their codex. Nothing is taken from
  the land, and nothing is drawn.
- rivals.js rivalLadder: Explore breadth now also counts the codex's animals
  and recipes at level 1 or more, and its techniques, as Haven's codex is
  counted.
- migration.json _rivals says both.

## Proof

- scripts/godpath/test-rivals-knowledge.js: 20 of 20 pass. Its failing
  control: cooks learn no animal.
- Five mutants, all killed:
  - rivals-hunters-learn-nothing
  - rivals-hunt-learn-foreign
  - rivals-hunt-learn-at-once
  - rivals-breadth-no-animals
  - rivals-breadth-no-techniques
- test-rivals.js passes 43/43, and test-rivals-ground.js passes 40/40.
- check-wired: 0 unwired.

## How far rivals now come up the rungs (64-seed holdout)

The holdout ran under SIM-LOCK:

- seeds 62101-62164 (the world lane's range);
- playloop, varied landing, 120 days;
- base 945a9125a0 against the C24 candidate.

The measurer is D:/owtmp/goal/world-out/rivals/measure-rivals.js, and the
pairing is analyze.js. Per-seed sums are in summary.json.gz.

| | base | C24 |
|---|---|---|
| runs where a rival is first at anything | 48/64 | 52/64 |
| of which a rung first | 0 | 1 |
| of which a Table seat first | 48 | 52 |
| best rival at rung 1: runs, median day | 62, 23 | 62, 21 |
| rung 2 | 62, 49 | 62, 46 |
| rung 3 | 59, 71 | 60, 70 |
| Haven at rung 1 / 2 / 3, median day | 12 / 27 / 41 | 12 / 27 / 41 |
| median best rival breadth | 183 | 199 |
| tribute asks (runs) | 0 | 0 |

- The paired any-first difference: only the candidate in 4 runs, only base in
  0 (exact sign test p = 0.125).
- Haven's own peak rung is the same in all 64 pairs.

Rivals now come two or three days sooner to each rung. They still trail Haven
by about four weeks. The extra firsts are almost all Table seats, because the
play-loop bot rarely sits.

Watch: the goals' rivals-matter band is a rivalFirstRunShare of 0.4-0.8. On
this range it moved from 0.75 to 0.81. goals-eval at the end of the round
reads it on the goal seeds. Nothing was tuned on those seeds.
