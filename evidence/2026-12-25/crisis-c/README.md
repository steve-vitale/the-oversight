# C: count help to a neighbour as a crisis weathered? One page, not built

w13, 2026-12-25. A design page asked for by the lead. Nothing in it is built. Everything here is an agent reading, not Steve's call.

## The question

**The bar is not lowered from 3 to 2.** That was a mistake in how this question was first put. On ae55464812, before agent/w5-pressure, the lesser seat already asks 2 crises and the full seat 3, and w5-pressure keeps both.

The seat asks for crises weathered:
- the lesser seat asks two;
- the full seat asks three (table.js, on ae55464812).

Some runs stall waiting for the next crisis. Two ways to help them were on the table:

- **w5 (agent/w5-pressure, 227c913ef4).** It does not lower the bar: its commit says "The bar is unchanged". Instead it adds two crisis kinds, each once per run:
  - **the-turned-spears**: a band that came for the stores goes home without blood (villageAgency.bandTurned);
  - **the-other-fire**: another village's crisis that Haven answered in person, once that crisis ends (comms.foreignHelped). In person means one of two things: what stood at its door was killed there (a monster crisis), or its speaker was fed or taught at Haven's fire (a hunger crisis).
  - Human raiders beaten back also now count as the-siege, as beasts already did.
- **C (mine).** Count each kind of neighbour crisis Haven answered once, not once per run.

Steve's bar for this (STEVE-ANSWERS.md, 2026-11-15): "progressively more difficult to survive. Winning should be tough".

## What was measured

There were 8 crisis-last runs, where crises were the last bar missing and no new crisis came for 7 to 51 days:
- B5 (775709b1d2): capable 77009 and 77014, playloop 77024 and 77040;
- L5 (492ed13d6d): capable 77006, 77015 and 77036, playloop 77040.

**Probe.** `cprobe.js` is read-only. It records:
- each crisis Haven held and its first day;
- the seat each day;
- every neighbour crisis: its kind, start, end and distance from Haven;
- the parts any Haven person stood on that village's tile while the crisis was on;
- the highest crisis pressure among neighbours (a crisis starts at 1.0).

The same 7 distinct seed-and-bot pairs were also run on the agent/w5-pressure tip, b55fede638. Its merge base with ae55464812 is e15d4c270f.

**Both roots were built** with the lean recipe (git archive of src, scripts, index.html and sw.js, leaving out test, analyze, journey, probe, diag and visual baselines). Runs were 120 days, mode screen, landing varied. Raw output is outside the repo; `summary.json.gz` holds every run.

## What it shows

**1. Neighbour crises almost never happen in these runs.**

| Run | Table set (day) | Haven's crises (first day) | Neighbour crises | Highest neighbour pressure |
|---|---|---|---|---|
| B5 capable 77009 | 102 | breach 9, the-siege 102 | none | 0.77 |
| B5 capable 77014 | never | breach 11 | none | 0.60 |
| B5 playloop 77024 | 117 | breach 29, hunger-winter 117 | 3 hunger (from 114, 138, 174; none ended in the run) | 2.78 |
| B5 playloop 77040 | never | breach 16 | none | 0.26 |
| L5 capable 77006 | never | breach 18 | none | 0.22 |
| L5 capable 77015 | never | breach 11 | none | 0.85 |
| L5 capable 77036 | 88 | breach 14, first-grave 88, ... | 2 hunger (days 14-29), Haven never there | 2.38 |
| L5 playloop 77040 | 93 | breach 16, first-grave 93 | none | 0.26 |

- 6 of the 8 runs had no neighbour crisis in 120 days.
- In the other 2, every neighbour crisis was hunger.
  - In 77036 the crises ended on day 29, long before the run waited on a crisis.
  - In 77024 the crises began at day 114, which is after Haven's own second crisis on day 117 had already set the Table. None of them ended within the run.
- None of the 4 runs that never set the Table had any neighbour crisis to answer.

**2. So neither form frees any of the 8.** Not once per run and not once per kind: in these runs there was nothing to answer at the time it was needed. This is an observation on 8 runs, not a claim.

**3. What did change on w5's tip was the siege.** The same seeds on b55fede638:

| Seed and bot | Table set (day) | Crises |
|---|---|---|
| capable 77009 | 116 | breach, first-grave 30, the-siege 37, schism |
| capable 77014 | 98 | breach, the-siege 78 |
| capable 77015 | 97 | breach, the-siege 46 |
| capable 77006 | 99 | breach, first-grave 35, the-siege 47 |
| capable 77036 | 87 | first-grave, breach, the-siege 69 |
| playloop 77040 | 84 | breach, first-grave 15, schism |
| playloop 77024 | never | breach |

- 6 of 7 set the Table.
- the-siege came in 5 of them.
- Neither the-other-fire nor the-turned-spears fired in any.
- One neighbour crisis was seen (hunger, days 27 to 33), and Haven was never there.
- w5's branch differs in more than the crises (its dens, and no truce while the seat waits). These are different games on the same seeds, so this is not a paired result and claims nothing about cause or size.

## The two forms side by side

| | Once per run (w5, the-other-fire) | Once per kind (C) |
|---|---|---|
| Stuck runs freed of the 8 | 0 | 0 |
| Most extra crises it can give | 1 | 2 today: only monster and hunger crises have a way to answer them (a kill at their door, or their speaker fed at Haven's fire). Raid and grief crises have none. |
| Farming risk | One answer per run, so there is little to farm. | Each new answerable kind is a new prize. Pushing a neighbour into crisis to then help is open: their pressure comes from real causes, including raids Haven strikes. Today a raid crisis can't be answered, so that loop is shut, but any later route that answers raid or grief crises would open it. |
| Difficulty | Small: neighbour crises are rare. | Small now, and growing with every route added. It cuts against Steve's "Winning should be tough". |
| Branch that carries it | agent/w5-pressure (227c913ef4), already built and tested (test-crises-faced.js). | None. It would be a change on top of w5's. |

## My reading (agent decision, for the lead)

- **Keep w5's once per run and don't build C.** Counting an answered neighbour crisis is a good thing to go and do, and w5's form already carries the idea, on w5's branch.
- **Once per kind frees nothing more on these runs** and adds a prize that grows whenever a new way to answer is added.
- **What stalls these runs is that Haven's own second or third crisis doesn't come.** Neighbour crises are too rare to fill that gap, at about 5% of village-days by the migration.json note, and at reach 0 none at all in 6 of these 8 runs.
- **If neighbour help is ever meant to matter, the lever is how often neighbours really get into trouble**, through causes Haven can see, not how many times it counts.

## What this does not show

- No bot goes to answer a neighbour's crisis on purpose, so "would have freed" means only that there was something to answer at the time.
- 8 runs is a handful. Nothing here is a balance claim.
