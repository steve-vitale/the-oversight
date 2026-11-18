# The war comes home: the rout (2026-11-17)

Steve 2026-11-17 picked "Both, war first" (STEVE-ANSWERS): make the war
dangerous, measure it, then rework what the Table prices.

## What the raids did before

Probe (`probe-raid.js`, 4 seeds, the migration build `3a83ab41c`,
`probe-raids-4seeds.jsonl`; each raid as raiders still standing / Haven
roster): many raid nights ended with 3-7 monsters still standing in Haven
and Haven lost 0-3 people. Raiders left standing only linger and eat the
pantry (design call #8: "Endure it" is the honest default, a played
sortie the other answer). That rule is unchanged.

Correction: the "raids kill fewer than one villager a run" figure given to
Steve came from the build before people became finite (0.77/run). On the
migration build raids kill 3.2 and break into the houses 6.7 times a run.

## What changed

`havenGrowth.js havenRout`, data `migration.json rout`: after a raid
night's fights, if 2+ raiders still stand in Haven and they outnumber the
able defenders at home (healthy, not sheltered, not away), Haven breaks:
each unsheltered home villager but the bearer runs with 0.4 and lands in
another village (`removeVillager 'fled'`), and the raiders take 30% of the
stores. The Table's sanctity guard still stops raids while it sits.
Proof `scripts/godpath/test-haven-rout.js` (14, failing controls: enough
defenders, one raider, raiders killed, everyone sheltered, and a real raid
night with `havenRout` removed breaks nothing).

## Measured (reference, 64 matched seeds, `scorecard-war64.json.gz`)

| | migration (`3a83ab41c`) | + rout |
|---|---|---|
| won /64 | 56 | 56 |
| villages lost | 2 | 2 |
| doors lost | 4 | 0 |
| mean ended run (days) | 87 | 87 |
| Haven at run end | 20.4 | 19.5 |
| routs per run | - | 5.3 (63 of 64 runs) |
| people scattered per run | - | 0.9 |
| kcal sacked per run | - | 65,800 |

## Findings

1. Routs happen in nearly every run, but scatter under one person a run: at
   night the bot's people are sheltered or away. The rout is a real danger
   to an unprepared Haven; this bot prepares.
2. The sacked food (66k kcal a run) does not move the outcome.
3. Wins did not move (56 -> 56; ±4 is the noise of a 64-seed round).
4. At the Table door (`probe-price.js`, 12 seeds, `probe-price-12seeds.jsonl`)
   nearly every ability is still level 1 (6-9 levels across 6 abilities),
   no run had an evolution, keepsakes are all level 3; what differs is
   wave-4/5 kills (2-5 / 0-3) and synergies discovered (7-18). That is the
   input to the price rework, the second half of Steve's pick.
