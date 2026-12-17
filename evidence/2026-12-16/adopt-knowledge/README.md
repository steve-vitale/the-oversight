# An adopted neighbour's people know what they lived (2026-12-16)

Coordinator (2026-12-16), through people: "Give an adopted neighbour's
people the field tracks and place knowledge their far record implies."

## What changed (commit cdf72bf43)

- `betrayal.js adoptedKnowFarRecord`: when a neighbour becomes the story
  (`adoptJoinedVillage`, every adoption: the vote, the fold-in, a scattered
  party taken in), each of its people comes to what a **home** villager
  knows after as many days as the village lived:
  - field-track XP, through the one track engine (`gainTrackXP`), so skills
    and sheets come as for anyone; the first `knowledgeProfile.experts`
    seats (two) at the curve of the two most practised home villagers;
  - practice in the village's focus duty (fisher: fish, forager: forage,
    farmer: garden);
  - the plants of its profile and codex (`v.familiar`);
  - as many tiles of its turf (ring 2, the ground `simVillageDay` forages)
    as walked ground, nearest the fire first, each person their own pick
    among tiles as near, with today's expected haul
    (`villager-brain.js vbrainKnowTurf`).
- `betrayal.js carryPersonKnowledge` (found on the way): the fold-in and a
  scattered party's adoption carried Haven's people with trust and health
  only. Tracks, skills, abilities, god paths, plants, map memory and walked
  ground live on the village record, so they arrived blank (in the
  before-panel, carried people had 0 plants the day after adoption). Every
  per-person store of what they know and can do now goes with them, as a
  copy: the archived village keeps its own record.

## The numbers (migration.json adoptKnow.byDay)

Measured on the home village, `scripts/forage-raid-measure.js` (`knowByDay`,
from `forage-raid-probe.js` knowledge snapshots every 15 days), capable
policy, screening seeds 61001-61016, 90 days, the shipped raid scale (0.25),
pre-change code. Only the days on which all 16 runs still had a Haven are
used (to day 60); later snapshots hold only the survivors. Straight lines
between points, held at the last.

| lived days | field (most) | field (experts) | practice | practice (experts) | places walked |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 |
| 15 | 9.1 | 24.5 | 0.3 | 0.5 | 5.7 |
| 30 | 14.8 | 41.3 | 0.5 | 0.7 | 8.2 |
| 45 | 18.5 | 49.3 | 0.6 | 0.9 | 9.5 |
| 60 | 22.2 | 58.3 | 0.9 | 1.3 | 10.2 |

Field XP includes the occupation lean (a person never ends below what
they have). Practice is small in the home village too (it counts resolved
assignments), so it rarely reaches a competence rung; it is given as
measured. Home villagers know far more plants (15 by day 15, 34 by day 60)
than a far profile holds (2-4 seeded, about one more every eight days):
the adopted get the profile's plants, which is what the far record says;
the gap is the player's teaching and Haven's fireside, which a far
village never had.

## Panel: before and after, same seeds (summary.json.gz)

Capable, 61001-61016, 90 days. `base` = before (c6d925f1c + the probe),
`know` = cdf72bf43. Raw runs: D:/owtmp/w8/know-raw (not committed).

| arm | raid scale | alive | mean end | raids | scatters | adopted | kcal / trip-day | trips / run-day |
|---|---|---|---|---|---|---|---|---|
| base | 1 | 4 | 76.2 | 103 | 3 | 3 | 799 | 1.139 |
| know | 1 | 4 | 76.1 | 102 | 3 | 3 | 808 | 1.174 |
| base | 0.25 (shipped) | 1 | 77.7 | 42 | 2 | 0 | 808 | 0.935 |
| know | 0.25 (shipped) | 1 | 77.7 | 42 | 2 | 0 | 808 | 0.935 |

At the shipped scale no party was adopted, and the runs are identical
(the change runs only at an adoption). At scale 1 (three adoptions, the
same seeds and days):

| seed, day adopted | their people: field / plants / places (before -> after) | carried: plants (before -> after) | kcal / trip-day after | days lived after | first 3-day hunger |
|---|---|---|---|---|---|
| 61002, 56 | 4.4 / 0 / 1.2 -> 27.9 / 4 / 10.1 | 0 -> 32 | 544 -> 759 | 4 -> 10 | day 60 -> none |
| 61003, 34 | 4.2 / 0.2 / 0.4 -> 21 / 6.1 / 8.1 | 0.5 -> 29 | 740 -> 863 | 32 -> 32 | day 60 -> day 63 |
| 61004, 51 | 3.9 / 0 / 1 -> 29.5 / 8.1 / 10 | 0 -> 41 | 832 -> 838 | 14 -> 6 | day 55 -> none |

The adopted people now forage like people who lived there (more per
trip-day, more trips), and the carried people arrive with what they knew.
The adopted haven still does not last: every one of the six ended as
"village-lost: scattered" (the existing famine ending, coordinator
decision 5) 6-32 days after adoption. It eats its 3-4 days of stores
(the far record's buffer) and its people cannot forage 2,000 kcal a mouth
a day for 10-14 mouths. On 61004 the before-run lived longer because three
people died early and left fewer mouths. Three adoptions are too few for a
verdict on survival either way; this is the food question w9 holds.

## Proof

- `scripts/godpath/test-adopt-knowledge.js` (25 checks): the far record's
  curves, experts ahead, skills through the engine, focus practice,
  plants, walked ground nearest first and each their own, they choose to
  forage known ground; contrast (adopted on day one: lean only, no ground);
  zero curves give nothing; the fold-in keeps field XP, skills, plants,
  walked ground, and the archived village keeps its own copy.
- `scripts/godpath/test-haven-scatter.js` section 4: a scattered party
  taken in keeps its field track, skills and plants.
- Mutants (all killed): adopt-know-nothing, adopt-know-no-experts,
  adopt-know-whole-turf, adopt-know-not-nearest, carry-forgets-knowledge,
  carry-shares-record.
- check-wired: 0 unwired in villager-brain.js; betrayal.js has one
  (recentTrauma), unchanged from before.
