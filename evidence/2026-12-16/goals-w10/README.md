# Goals eval for w10's branch (agent/w10), and the two capable slips

The rule (AGENTS.md "How we work"): `node scripts/goals-eval.js` shows no goal
slipped for a gameplay change. The full eval on the branch head reported two
slips against `scripts/goals-baseline.json`, both on the capable bot:
`abilities-make-or-break` and `run-length`. This note is how they were traced,
and why they are read as a trajectory change on the goal seeds and not as harm.
No threshold was moved, nothing was tuned, and nothing was tuned on 5001-5016.

## The full eval at the branch head (1807b5a877)

```
node scripts/goals-eval.js --par 1 --out <scratch>/goals-full
```

`head-goals-eval.txt`, `head-goals-report.{md,json}`: 136 runs, 2429 s.
`SLIPPED since the baseline: abilities-make-or-break (capable), run-length (capable)`.
Every playloop goal held or improved (villagers-own-paths is the talk change,
evidence/2026-12-16/playloop-goals; on the goal seeds the play loop reads
0.739 against the bar, measured but not tuned there).

## Base of the branch, same goals, same seeds

The branch base 0839ff1f43, extracted with `git archive` to a scratch root:

```
node scripts/goals-eval.js --goal abilities-make-or-break,run-length --policies capable --par 1
```

`base-goals-report.{md,json}`: both met (abilities lostMore 4, lostNone 7;
run-length mean 91.5). At the head: lostNone 13 (13 of 16 capable Havens
scatter in the plain arm by day 90), lostMore -2; run-length mean 76.5.

## Which commit (goal seeds, capable, arm none, 90 days)

`none-panel.sh ROOT OUT seeds...` runs `scripts/goals-probe.js` per seed.
`panels/np-A.txt` (2065e4ef4f, villager Leech/Dive), `panels/np-B.txt`
(9e9362dcfa, NPC_WIRED): the base's runs to the kcal (7 of 16 lost; B differs
only on 5011, 68 to 61). `panels/np-C.txt` (49d70a5d75, the ten duo synergies):
identical, seed for seed, to the head (13 of 16 lost). So the duo commit moves
every goal-seed trajectory; later commits do not change the capable runs.

## Mechanism on one seed (5003)

`syn-probe.js ROOT SEED DAYS` logs the pantry, roster and every synergy held
each day. `panels/syn-5003-before-duos.txt` vs `-with-duos.txt`: the runs are
identical to day 19; from day 20 the pantry differs by a few hundred kcal,
before anyone holds a duo (the villagers' synergies are the same that day).
Villagers then find duos (a villager finds Ember Harvest on day 24, two find
Thorn Purse later), so from there the runs differ in their fights as well.
Both Havens fall into the same day-48-to-60 food crash: before the duos it
survives with 10 of 14 people, with them it scatters on day 71 with 14. One
seed cannot say whether the duos helped or hurt; the split starts before any
of them is held, and the famine is the same famine.

## Independent seeds (9201-9216, never goal seeds)

| arm | root | ended (of 16) | mean end day (cap 90) | resident-days |
|---|---|---|---|---|
| none | base 0839ff1f43 | 9 | 82.1 | 13940 |
| none | head 1807b5a877 | 9 | 81.1 | 13793 |
| abilities stripped | base | 13 | - | 12703 |
| abilities stripped | head | 12 | - | 12739 |

abilities-make-or-break on these seeds: base rdLoss 0.089, lostMore 4 (met);
head rdLoss 0.076, lostMore 3 (met; bar lostMore 3). The plain arm is the same
Haven at both roots (-1% resident-days, the same 9 losses), so the goal-seed
swing (7 to 13 losses) is not reproduced away from the goal seeds.

Files: `panels/ng-*.txt` (none), `panels/na-*.txt` (abilities stripped),
`arm-panel.sh` (ARM=abilities). Caveat: 16 seeds; a small real effect on
famine would need the 64-seed holdout; the measured one is -1% resident-days.

## What remains true

- `run-length` (capable, goal seeds) reads 76.5 at the head, under Steve's
  80-120. It is a mean of 8 long runs, and most Havens in this build scatter
  in a famine around day 60-85 whichever way a seed falls; the branch base
  was 91.5. This belongs with the famine itself (C14/C10), not with duos.
- `abilities-make-or-break` (capable, goal seeds) is unmet at the head because
  the plain arm already loses 13 of 16 there; on independent seeds it is met
  at both roots.
