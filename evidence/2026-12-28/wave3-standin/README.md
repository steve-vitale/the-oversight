# C46: wave 3 at the lesser seat gets the same stand-in as waves 1 and 2, the 64-seed holdout (world lane, 2026-12-28)

Steve's pick in the question UI, 2026-12-28 (STEVE-ANSWERS, lead
dc5f3199cb), of the lead's option that wave 3 gets the same kind of stand-in
as waves 1 and 2. The change is commit 245ea67058: table.js lesserWaveGaps
counts wave 3's bar among the first waves, so a kind of wave 3 or higher faced
beyond its own bar stands in for one missing kind of wave 1, 2 or 3. The
wave-4 and wave-5 bars never ease. Its proof (test-lesser-standin.js,
mutants, w-table-wave3 at 390x844 and 390x736) is in that commit. The case
was seed 27105 (knowing lane, evidence/2026-12-28/knowing-table-losses).

## The holdout

- Seeds 62101-62164 (the world lane's range), playloop, varied landing,
  150 days, under the lead's SIM-QUEUE (line 7, slot SIM-LOCK-3, 6 processes).
- Base ab13f3300e (C30), candidate 245ea67058 (C46), each in its own frozen
  worktree. They differ only in C46.
- Measure: D:/owtmp/goal/world-out/c46/measure-seat.js (read only). Each day
  it records the Table seat, the lesser terms still short and the kinds faced;
  for the run, the first lesser-seat day, whether the Table was sat, the win
  and the run's end.
- Analysis: analyze.js; summary.json.gz is its output. Raw runs are in
  D:/owtmp/goal/world-out/c46/h.

## What it shows

| Measure | Base | C46 |
|---|---|---|
| Runs that reached the lesser seat | 60 | 61 |
| Median first lesser-seat day | 99 | 99 |
| Runs that sat the Table | 60 | 61 |
| Runs won | 59 | 60 |
| Runs over | 62 | 63 |
| Median last day | 101 | 101 |
| Runs whose seat waited on wave 3 alone, and the days of it | 5, 166 days | 5, 45 days |
| Runs ending with wave 3 named short | 3 | 0 |

Paired: the seat came earlier in 4 runs, later in 1, was gained in 1 and lost
in none. Wins: 1 gained, none lost.

| Seed | First lesser seat | Won | Kinds faced when C46 seated |
|---|---|---|---|
| 62104 | 130 -> 110 | yes, yes | 9/3/2/2/3 |
| 62107 | 175 -> 154 | yes, yes | 17/6/2/3/2 |
| 62125 | 199 -> 129 | yes, yes | 9/4/1/4/1 |
| 62141 | 97 -> 95 | yes, yes | 5/3/3/5/1 |
| 62146 | never -> 130 | no -> yes | 11/3/2/3/2 |
| 62129 | 107 -> 151 | yes, yes | 6/5/2/6/1 |

In 62129 the run diverged before its seat. The night's talk reads the same
rule, so what is said and drawn differs once wave 3 is covered. Base 62129
seated on day 107 and C46 on day 151.

## Reading

Wave 3 no longer holds a run back from the lesser seat when later kinds
stand in. Runs that waited on it sit 2 to 70 days sooner (62125: 70) and one
more run sits and wins. The late-war bars still hold: no run sat short of a
wave-4 or wave-5 kind. Wins moved by one (59 to 60). No slip.
