# C15 re-screen after the two defect fixes (lane fights, 2026-12-28)

The fixes:
- a338506851: a villager's dodge raises onDodge, once.
- ea52c5660d: a level-up swap may name an evolved ability by the id it had before evolving.

Screen: abilities-, skills- and synergies-make-or-break, playloop, non-goal seeds 9501-9516, varied landing, all four arms, current scoring
(a win holds). Two snapshots with the same observer:
- before = 2e85f961f6, the merge just before the fixes;
- after = ea52c5660d.

The observer counted, per run, the bearer's sheets opened and any sheet answered 5 or more times without closing ("stuck").
The before runs match the earlier 01f011e167 screen exactly.

## Stuck level-up sheets

| arm | before: runs with a stuck sheet (max repeats) | after |
|---|---|---|
| none | 2 of 16 (284) | 0 |
| skills | 2 of 16 (284) | 0 |
| synergies | 3 of 16 (288) | 0 |
| abilities | 0 (nothing to swap) | 0 |

Level-up sheets opened per run: none 4.4 to 4.5, skills 4.4 to 4.5, synergies 4.6 to 4.7.

## Goals, old against new (pass mark 0.1 resident-days loss, or lostMore 3)

| goal | before | after | met |
|---|---|---|---|
| skills-make-or-break | 0.112 | 0.117 | yes / yes |
| abilities-make-or-break | 0.078 | 0.067 | no / no |
| synergies-make-or-break | -0.031 | -0.039 | no / no |

## Wins, deaths, hunger (16 runs each)

| arm | won before / after | deaths/run | hungry/run | alive at end |
|---|---|---|---|---|
| none | 11 / 12 | 1.7 / 1.8 | 181 / 166 | 25.6 / 25.1 |
| abilities | 1 / 1 | 3.9 / 3.9 | 364 / 364 | 22.6 / 22.6 |
| skills | 9 / 10 | 2.2 / 2.1 | 186 / 192 | 24.3 / 23.2 |
| synergies | 13 / 14 | 2.1 / 1.9 | 172 / 170 | 27.0 / 27.4 |

The abilities arm is unchanged: with no abilities there is nothing to swap or dodge with.
With abilities, one more Table win in the none arm and 15 fewer hungry person-days a run.
This lifts the baseline a little, but abilities-make-or-break moves 0.078 to 0.067 and stays under the mark.
No verdict changes. A one-win difference on 16 seeds is within noise.
