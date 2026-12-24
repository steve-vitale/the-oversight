# Goal scoring: pairs read over the same days, and power among those who stayed (w9, 2026-12-23)

Steve, 2026-12-23, verbatim: "Change scoring when justified like this." The
proposal he answered: compare each pair only up to the day the first run
ends, keep the same pass mark, and redo the baseline openly with both
scores shown. The coordinator agreed the refined rule below and approved
the food-solution-power correction found by w8, under the same rule.

Branch: agent/w9-goal-scoring, from lead/live-merge 6c6b6140e3.

## The fault

A run stops when the game is over, whether it was won or lost. Several
goals summed resident-days over whole runs. A Haven that won early
therefore counted the days it never played as resident-days lost.

w6's example is playloop seed 80001:
- With abilities, Haven won on game day 111 (sampled day 72) with 38 people
  and 2 deaths.
- Stripped of abilities, it was still going at the end with 27 people and 15
  deaths.
- The goal scored abilities as 17% worse.

## The rule chosen: a win ends the window, a fall counts nobody left

`goals-probe.js` now records `residentsByDay`, one resident count (not the
player) for each sampled day. It is read-only, and it sums to residentDays.
One sampled day can cover more than one game day.

`goals-eval.js` (`pairWindow`, `pairRd`) reads each pair over one window:
- **A won run is cut at its win.** The window ends at the first win in the
  pair, whichever side won.
- **A fallen run is not cut.** A fallen run is one that is over and not won.
  It counts zero people after its fall, because losing the Haven early is
  exactly what these goals measure.
- **With no win in the pair, the window is the whole run.**

Every report prints the old whole-run figure beside the new one:
residentDaysLossOld, residentDaysGainOld, runShareOld and spearmanOld. A
run recorded before 2026-12-23 has no daily counts, so the goal is unknown
on it, never judged.

What this cannot see:
- A run that wins early gets no credit for winning, only for the people it
  kept up to that day. The lost-run count does not count wins either.
- Nothing either twin did after the window is read.

## Both options on real pairs

"Cut at the earlier end" is the first proposal: every pair cut at the
earlier of its two ends.

| pairs | runs | old (whole runs) | win ends, fall counts (chosen) | cut at the earlier end | pairs windowed |
|---|---|---|---|---|---|
| abilities, capable 80001-80016 | w6 base, e15d4c270 | 0.072 | 0.079 | 0.013 | 1 |
| abilities, capable 80001-80016 | w6 n1, newer | 0.102 | 0.102 | -0.006 | 0 |
| abilities, playloop 80001-80016 | w6 n1, newer | 0.081 | 0.172 | 0.008 | 6 |
| abilities, capable, screen 5001-5016 | tip, this branch | 0.085 | 0.085 | 0.021 | 0 |
| abilities, playloop, screen 5001-5016 | tip, this branch | 0.114 | 0.135 | 0.053 | 6 |
| skills, playloop, screen | tip | 0.008 | 0.033 | -0.027 | 6 |
| fed against none (a loss of resident-days), playloop, screen | tip | -0.180 | -0.224 | -0.163 | 11 |

Cutting at the earlier end hides exactly the effect the goal is about:
- capable 80002 (w6 base): the stripped Haven scattered on sampled day 8.
  The pair reads 1,020 against 88 resident-days with the chosen rule, and 88
  against 88 when cut.
- playloop n1 80003, 80012, 80013 and 80016: the stripped run falls early in
  each.

On the reference game it would also have moved every baseline:
- fixed screen abilities, playloop: 0.112 becomes 0.051;
- varied confirm skills, capable: 0.174 becomes 0.061.

The chosen rule moves only pairs with a win in them, and in those it
removes the unplayed days.

(Seeds 80001-80016 are w6's development seeds. The screen rows are the
standard eval on the goal seeds: measured, never tuned on.)

## Audit: which goals share the fault

| goal | how it reads days | verdict |
|---|---|---|
| abilities-make-or-break | sums whole-run resident-days of the pair | **same fault, fixed** (3935be85d8) |
| skills-make-or-break | the same `strip()` | **same fault, fixed** (41f0cb9b8a) |
| food-limits | residentDaysGain sums whole runs of fed and none | **same fault, fixed** (1f4b97ace8); hungryShare is a ratio within one arm, unchanged |
| info-both-ways | heard and told per 10 days of the 90-day horizon | **same fault in averaging form, fixed** (79d4011223): now per 10 days played (sampleDays) |
| food-solution-power | power averaged over everyone ever present | **a different fault, fixed** (00604eb75a, coordinator-approved, found by w8): averaged over villagers present 30 days or more |
| food-solution-power intake, selfishness-by-personality, gardens-worth-it | per resident-day, per day present, per work-day | not affected: each rate is over its own days |
| food-decisions-matter | hungry share (a ratio) and runs lost | not affected |
| dark-side-tempts, rivals-matter | share of runs where something happened | not affected by sums over days; an early win shortens exposure, noted only |
| aliveLoss and aliveGain | people alive at each run's own end | informational, not in any rule; they compare end states on different days, noted only |
| run-length, pressure-rises, waves-on-calendar | `r.over ? r.day : r.days` | a different fault, see below |

**run-length: game day against loop day.** A run that ended reads its game
day (`day`). A run still going at the cap reads the loop count (`days`).

On the tip's long panel (capable, 200-day cap, varied landing, the goal
eval's own runs):
- seven runs ended on game day 125;
- the eighth was capped at loop day 200, on game day 203;
- the capped run therefore reads 3 days short, and that moves the mean by
  0.4 days.

Steve's goal counts days as the player does. At under half a day this is
written down and left, as the coordinator asked.

For playloop a sampled day covers more game days: 72 samples for 111 game
days on 80001, and a mean last day near 122 against 90 loop days on the
screen. pressure-rises and waves-on-calendar mix the two units in the same
way. They are pending bands and not judged now, so this is noted, not fixed.

## Baselines: re-measured on the same reference

The reference was rerun with residentsByDay. It is game 3766f83883 with
the a5ba54c3b eval scripts (sim-harness, policies, goals-probe and
goals-eval) and the old 2,000 kcal fed floor, as when the baselines were
measured. The rerun covered:
- 1,280 runs;
- arms none, abilities, skills and fed;
- both policies;
- seeds 5001-5016 and 50101-50164;
- fixed and varied landing.

The old arithmetic on these runs reproduces all 148 stored metric fields of
the changed goals in the four baseline files exactly. Every rewritten entry
keeps its old self as `beforeRescore`, and every other goal is
byte-identical.

**No reference run was won,** so a win never ended a window there. For the
four pair and rate goals the new figures equal the old ones (cd19df2a61):

| baseline | goal | capable old / new | playloop old / new |
|---|---|---|---|
| fixed screen | abilities | 0.042 / 0.042 | 0.112 / 0.112 |
| fixed screen | skills | 0.183 / 0.183 | 0.138 / 0.138 |
| fixed screen | food-limits gain | 0.116 / 0.116 | 0.026 / 0.026 |
| fixed screen | info runShare | | 1 / 1 |
| fixed confirm | abilities | -0.046 / -0.046 | 0.014 / 0.014 |
| fixed confirm | skills | 0.116 / 0.116 | 0.176 / 0.176 |
| fixed confirm | food-limits gain | 0.084 / 0.084 | 0.090 / 0.090 |
| fixed confirm | info runShare | | 0.984 / 0.984 |
| varied screen | abilities | 0.022 / 0.022 | -0.077 / -0.077 |
| varied screen | skills | 0.116 / 0.116 | 0.273 / 0.273 |
| varied screen | food-limits gain | 0.088 / 0.088 | 0.263 / 0.263 |
| varied screen | info runShare | | 1 / 1 |
| varied confirm | abilities | 0.045 / 0.045 | 0.023 / 0.023 |
| varied confirm | skills | 0.174 / 0.174 | 0.250 / 0.250 |
| varied confirm | food-limits gain | 0.026 / 0.026 | 0.174 / 0.174 |
| varied confirm | info runShare | | 0.984 / 0.984 |

food-solution-power, Spearman old / new (564c5bb419):

| baseline | capable | playloop |
|---|---|---|
| fixed screen | 0.279 / 0.426 (now met) | 0.545 / 0.606 |
| fixed confirm | 0.465 / 0.469 | 0.292 / 0.338 (now met) |
| varied screen | -0.250 / -0.193 | 0.500 / 0.550 |
| varied confirm | -0.236 / 0.044 | 0.255 / 0.230 |

## Current: the tip, goal screen 5001-5016, varied landing, 90 days

These are the standard goals eval on this branch, limited to the five
changed goals. Seven of the 16 playloop runs in the none arm were won.

| goal | capable old / new | playloop old / new | met now |
|---|---|---|---|
| abilities-make-or-break (loss) | 0.085 / 0.085, lostMore 1 | 0.114 / 0.135, lostMore 4 | capable no, playloop yes: goal **missed** |
| skills-make-or-break (loss) | 0.055 / 0.055, lostMore 2 | 0.008 / 0.033, lostMore 3 | capable no, playloop yes: missed |
| food-limits (gain) | 0.026 / 0.026, lostSaved 0 | 0.180 / 0.224 | capable no: missed |
| info-both-ways (runShare) | | 1 / 1; heard per 10 days 25.8 / 29.9 | met |
| food-solution-power (Spearman) | -0.468 / -0.459 | -0.318 / -0.166 | missed |

The ability goal still fails under the right arithmetic, on capable: losing
abilities costs capable 8.5% of resident-days and one Haven, against a mark
of 10% or three Havens. For playloop the correction moves the loss from
11.4% to 13.5%; that side was already met.

## Proof

- **Test.** `scripts/test-goals-pair-window.js` (quick, 16 checks).
  - Failing control: the old arithmetic on the same made-up pairs reads an
    early win as abilities worse and misses the goal.
  - A second control: cutting at the earlier end reads 0 for a Haven lost on
    day 9.
  - Each of skills, food-limits and info-both-ways has the same win case.
  - Runs without daily counts are unknown.
  - One real probe run checks that residentsByDay sums to residentDays.
- `scripts/test-goals.js` (223 checks): a turnover case for
  food-solution-power. Its fixtures now carry daily counts and one fixture
  villager has days present; no assertion changed.
- **Mutants, all killed:**
  - instruments-goals-pair-window-win-not-cut
  - instruments-goals-pair-window-fall-cut
  - instruments-goals-pair-judged-whole-runs
  - instruments-goals-skills-whole-runs
  - instruments-goals-food-limits-whole-runs
  - instruments-goals-info-per-horizon
  - instruments-goals-fsp-everyone-present

## Files

- `reference-runs.jsonl.gz`: one row for each of the 1,280 reference runs.
  Each row has the end, sampleDays, residentDays, residentsByDay, hungry,
  heard, told, and each villager's [days, levels and abilities gained].
- `current-screen-runs.jsonl.gz`: the tip's 128 screen runs, in the same
  shape.
- Raw runs: D:/owtmp/w9/gsref/out (reference) and D:/owtmp/w9/gs-cur (tip).

## Prepared, not landed

w6 points out that once w6's branch merges, villagers eat for the magic
they hold. FED.floor (the sum of kcalPerDay) then falls short of one
night's real need. The patch that adds each resident's `Game.magicPrice` is
ready, and it lands only after w6 merges.
