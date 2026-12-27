# Water runs from what is true: the verdict 16 (w12, 2026-12-27)

Terms: TERMS.txt (amendment 2, d5aac28579), written before any run.
A = 4ec5a03263 (lead/next 5566e632aa + the day creek-drink bot rule),
B = a1fa4ae052 (agent/w12-water joined + the same bot rule). Bot and harness
files byte-identical. Seeds 76801-76816, 90 days, SIM_LANDING=varied,
ARM=none, scripts/goals-probe.js, observer D:/owtmp/w12/obs/thirst-probe.js
(a preload; it only wraps and reads). Readout: summary.json.gz (per bot:
paired diff, guards, per-arm counts, per seed). Raw runs stay in
D:/owtmp/w12/w16.

## Neutrality

76801, both arms, both bots: obs0 and obs1 byte-identical. The observer's
own warn is 1 a run in both arms (one of its reads fails before the map
exists); the game's runs are untouched by it.

## Harm rule

| bot | B-A resident-days, paired mean [95%] | guard 1 | stand->fall / fall->stand | guard 2 | Havens lost in B only |
|---|---|---|---|---|---|
| capable | -42.2 [-105.2, +20.8] | pass | 0 / 1 | pass | none |
| playloop | -15.1 [-104.7, +74.5] | pass | 0 / 0 | pass | none |

Both bots pass. The means lean below zero; the intervals cross it.

## Watched (16 runs a bot, totals; not verdicts)

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| own water runs | 797 | 607 | 1658 | 1132 |
| of them to known water / searches | 797 / 0 | 520 / 87 | 1658 / 0 | 998 / 134 |
| run targets that are true water | 438 | 520 | 785 | 1000 |
| asked runs: carried from known / long trip out / away | 0 | 976 / 97 / 610 | 0 | 919 / 64 / 369 |
| returns wet / dry | 670 / 122 | 476 / 122 | 1480 / 171 | 914 / 205 |
| litres into the cistern (own runs) | 12872 | 9076 | 33890 | 20381 |
| dusks with the cistern dry (of ~1500 / ~1850) | 2 | 93 | 26 | 106 |
| "half rations" lines | 16 | 64 | 35 | 49 |
| parts the player sat at Water 0 | 198 | 267 | 31 | 100 |
| deaths by dehydration | 0 | 1 (76812) | 0 | 0 |
| wins | 0 | 1 | 12 | 13 |

What the numbers say: in A, every water run went to "the water they know",
and 45-53% of those went to ground that is not water, yet brought water
home (the old rule). In B the runs go to true water or search; water comes
only from water ground, so less of it comes in and the cistern runs dry at
dusk far more often (2 -> 93, 26 -> 106). One villager died of thirst in
B (capable 76812). Haven holds: no Haven lost, the guards pass.

Asked runs only appear in B because the probe wraps assignWaterRun, which
the branch added (2b5e519f95); A's asked carries are not counted here.
