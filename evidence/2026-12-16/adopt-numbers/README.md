# The adoption numbers, set by simulation (2026-12-16)

Coordinator (2026-12-16): "Set the adoption numbers by sim, on non-goal
seeds." Adoption goes through people (coordinator decision 2026-12-16): a
hungry haven takes a scattered party in only if it brings food or a skill
the haven lacks; a generous, well-fed haven takes it in; otherwise the
petition's roll with their temper weighed. Commit b6ed18251.

## What was measured (neighbours-parties.json.gz)

`node scripts/adopt-numbers-probe.js --panel --from 61001 --n 16 --par 2`
(capable, screening seeds 61001-61016, 90 days, never the goal seeds; raw
runs on D:/owtmp/w8/num-raw). The probe runs the far sim (catchUpSim) on
every neighbour each day to watch it. That draws the shared RNG in a
different order than play does, so it measures neighbours, not the home
run.

Neighbours' food (4,188 neighbour-days). Days of food = stores /
(population x 2,000). "Starve" = a far-sim day ending with an empty pot.

| days of food | samples | starve within 7 days | within 30 days |
|---|---|---|---|
| under 0.25 | 29 | 0.76 | 0.76 |
| 0.25-0.5 | 38 | 0.03 | 0.13 |
| 0.5-0.75 | 78 | 0.01 | 0.04 |
| 0.75-3.75 | 805 | 0 | 0 |
| 3.75-4 (the full store) | 3,318 | 0 | 0 |

Neighbours' character (minds.js vaCharacter giving, 53 neighbours): mean
0.578, quartiles 0.539 / 0.575 / 0.609, 90th percentile 0.637.

Parties a rout would make (the bearer and scatterCompanions(), every 15
days): the best level any of them holds in combat, craft, social or
strange work has a median of 1 at days 15-30, 2 at 45, 3 at 60-75 and 4 at 90. The
party carries 3,600 kcal (carryKcal x 3) at the median to day 60. The
bearer's pack is usually empty (median 0-260 kcal).

## The numbers (migration.json scatter)

| number | before | now | why |
|---|---|---|---|
| hungryDays | 1 | 0.25 | Under 0.25 days of food, a neighbour starves within a week 76% of the time. Above that line, 0-3%. Between 0.25 and 1 day nobody was hungry in fact. |
| wellFedDays | 3 | 3.75 | "Food to spare" is a full store. A neighbour keeps at most four days (catchUpSim) and shares the rest, and it sits there 79% of the time. |
| bringDays | 3 | 0.25 | Equal to the hungry line. A party that brings at least that for each bed does not thin a hungry pot below it. Three days a bed (18,000 kcal for three) was out of reach: a party carries 3,600. |
| generousAt | 0.62 | 0.61 | Set at the top quarter of neighbours by giving (0.609). |
| givingMean | 0.58 | 0.58 | The measured mean (0.578). |
| skillLevel | 2 | 1 (floor) | "A skill they lack" now follows the far record (below). |

The skill bar is as good as their best hands are at the land. That is the
field level of the far record's experts after the days the village lived
(`betrayal.js farRecordKnows`, the measured adoptKnow curve, see
`../adopt-knowledge`). It is 1 at two weeks lived, 2 by a month, and 3 from
about seven weeks. The parties a rout makes stand at the same levels (above). A
level-2 maker therefore counts at a young haven but not at an old one.
`test-haven-scatter.js` checks this, and mutant adopt-skill-bar-flat is
killed.

These are agent decisions on measured data: each number says what is true
of the havens and parties the game makes. Steve has not chosen a target
adoption rate.

## What they do (forced-scatter.json.gz)

A raid's rout was stood in on day 45 (forage-raid-probe FORCE_SCATTER_DAY)
on every seed, at the shipped raid scale, and the capable bot's road
(scatter-seek) played on. newF = these numbers. oldF = the same tree with
the round-2 numbers and the fixed skill level put back
(`oldnum.mutant.json`, SIM_MUTANT). Raw runs are on D:/owtmp/w8/num2-raw.

| arm | parties on the road | taken in | refused | alive at day 90 | mean end day |
|---|---|---|---|---|---|
| newF | 16 | 14 | 0 | 1 | 71.1 |
| oldF | 16 | 13 | 0 | 1 | 70.3 |

- Most parties are taken in at the first fire they reach, on the day they
  scatter. At day 45 the receiving havens held 2.8-3.7 days of food for the
  merged village. None was hungry under either set of numbers, and none was
  at a full store, so the petition's roll decided.
- The one difference in adoption is seed 61004. Under the old numbers the
  bot never asked anywhere (the probe does not record the words it read),
  and the run ended on day 76. Under the new numbers it was taken in on
  day 45 and the run ended on day 71. Two other seeds ended later under the
  new numbers, from the same adoption: 61001 (day 67 against 60) and 61016
  (day 73 against 61).
- Of 61011's and 61015's parties, one bearer died on day 48 and one party
  never reached a fire it would ask.
- The adopted havens lived 14-47 days after adoption. 13 of 14 ended in
  the existing famine ending ("village-lost: scattered", coordinator
  decision 5). The new people know their land (`../adopt-knowledge`), but
  10-14 mouths still eat their 3-4 days of stores faster than they forage.
  That is the food question that w9 holds.

## Phone (phone/)

`scripts/scatter-browser-proof.js` was re-run. The warm haven's prep is now
a full store (4 days), over the new well-fed line. It passed at 390x844 and
390x736 by trusted touch. The card reads "Will take you in: they have food
to spare, no room to spare, they think well of Haven". Screenshots and the
trace are in `phone/`. The prepared scene is labelled in the trace.
