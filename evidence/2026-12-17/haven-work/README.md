# Haven's water and upkeep are people's work (2026-12-17, agent/w11)

Steve 2026-12-17, verbatim: "yeah upkeep houldnt be numbers ut a refletion of
villagers simply doiung real work. everything has a ost. dont just fake it,,
flesh out ontent depth ut dont introduue eaningless work just for the sake of
it. go for realism without eing annoying." and "ver few things in this should
be 'dice3 driven". Later the same day, on the grind audit: "We want the player
making decisions, not just grinding out resources constantly."

Review items (evidence/2026-12-17/sense-review): #5 water hauling eats
villagers' days; #18 population upkeep is a silent flat food tax. Plus w13's
grind audit (evidence/2026-12-17/decisions-not-grind on agent/w13, row 4): at
Haven the bearer drinks from their own bottles as a separate press.

Code: src/js/havenWork.js, src/data/haven-work.json; game.js (assigned water
run, villagerMealDay, villageMeal and hallCup); villager-objectives.js (own
water run, WATER candidate); villagePressure.js (pressureDaily); playloop.js
(evening header). Levers: docs/SURVIVAL-LEVERS.md, top section.

## What changed

- **Water.** A creek run brings what one person carries in what Haven has:
  two buckets, then a shoulder yoke (8+ people), then a barrel cart (18+),
  scaled by the body and the season. Own and assigned runs use one rule and
  both arrive as creek water for the hearth to boil. Nobody picks a water run
  with the cistern full. Villagers whose own road keeps Haven lean to water.
  People dig the cistern deeper and build the carriers, with days, wood and
  stone. No roll decides a load.
- **Upkeep.** The flat kcal draw in pressureDaily is gone. Each day Haven's
  wear and fire need firewood cut and gear mended, done by villagers at Haven
  (free hands first, then those on a duty; never more than half). A worker
  makes no food that day and still eats. An empty woodpile on a cold night
  costs 3 HP a head; unmended wear slows everyone's work by the wear each
  person carries. A hungry Haven puts the cistern and the carriers off; wood
  and mending go on. Under a muster the sheltered only mend and build inside.
  The evening names who did what; the header shows `Water Nd · Wood Nd`.
- **The hall's cup.** At the hall meal the bearer drinks clean cistern water,
  a litre (+50) for each 50 they are short, none at 95 or more, never more than
  the cistern holds, no tick and no roll. The meal no longer hands over a 1L
  bottle; bottles are for the road. A dry cistern says so.

## Measured: the reviewers' seeds

Same probe both roots (`hwprobe.js`, its records are in the summary), base
302942de7 against 2efb04f2d (the water and upkeep change before the cup), one
seed per process:

- villagers panel: playloop and capable, seeds 7101-7116, 90 days;
- arc panel: playloop 71001-71024 and capable 71001-71012, 100 days.

| Panel | Runs | Water share of departures | Villager-days on water runs | Water-run deaths | Thirst deaths | Rationed days | Villager deeds per villager-day | Deeds per run | Villages lost | Bearer wins | Mean last day | Upkeep, kcal per villager-day |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| arc/capable before | 12 | 59.7% | 25.8% | 4 | 1 | 432 | 1.619 | 1383.4 | 10/12 | 0/12 | 81.5 | 32 |
| arc/capable after | 12 | 25.7% | 5.5% | 0 | 0 | 12 | 1.947 | 1786 | 7/12 | 0/12 | 93.3 | 37 |
| arc/playloop before | 24 | 78.2% | 40.1% | 40 | 6 | 592 | 1.348 | 2534.8 | 8/24 | 6/24 | 108.6 | 170 |
| arc/playloop after | 24 | 23.4% | 5.3% | 9 | 0 | 6 | 1.773 | 2846.7 | 7/24 | 5/24 | 103.5 | 131 |
| vill/capable before | 16 | 60.5% | 26.3% | 8 | 3 | 689 | 1.536 | 1432.6 | 4/16 | 1/16 | 85.4 | 41 |
| vill/capable after | 16 | 25.1% | 5.6% | 0 | 1 | 54 | 1.874 | 1648.8 | 8/16 | 1/16 | 87.6 | 38 |
| vill/playloop before | 16 | 79.7% | 38.5% | 32 | 6 | 315 | 1.44 | 2236.6 | 6/16 | 7/16 | 91.4 | 127 |
| vill/playloop after | 16 | 18.8% | 4.7% | 0 | 0 | 8 | 1.575 | 3009.9 | 4/16 | 6/16 | 108.5 | 144 |

The upkeep column is, before, the flat draw; after, the food workers did not
make plus the food lost to slowed hands. Share of villager-days spent on
upkeep after: arc/capable 1.7%, arc/playloop 10.7%, vill/capable 2.0%,
vill/playloop 11.3%. Cold nights per run after: 7.8, 5.3, 13.5, 4.9.

## Reading

- Water runs are no longer most of what villagers do: departures for water
  fell from 60-80% to 19-26%, villager-days on the road for water from 26-40%
  to 5-6%. Water-run deaths fell from 84 to 9 across the four panels, thirst
  deaths from 16 to 1, rationed days from 2028 to 80. Deeds per villager-day
  rose in every panel (+9% to +32%).
- Villages lost, pooled: play loop 14/40 to 11/40; capable 14/28 to 15/28.
  The villagers capable panel alone went 4/16 to 8/16 (Fisher p about 0.27).
  Its losses came late (days 83-92) and three were "last bearer" ends. One
  cause found (below); the rest is unexplained.
- Bearer wins: play loop 13/40 to 11/40, capable 1/28 both. Play-loop wins
  churned both ways (6 runs gained a win, 8 lost one). Of the lost wins, four
  were Table downgrades ("feared" or "beloved" doors), three ended with no
  seat and wave 5 never faced (w5 = 0), and one never reached the Table. The
  w5 = 0 cases match the earlier partial panel: fewer creek runs mean fewer
  villager fights to count toward the Table's waves.
- Haven-break raids: 0 runs before, 5 after (the probe reads the break lines).
  Raids are still a roll (havenRaidTick; Steve's raid redesign is another
  lane); with fewer people on the road, more are at home when one lands.

### The cold muster (found, not fixed)

Trace of vill/capable 7112 after (`diaghands`-style wrap of havenUpkeepDay):
from day 49 to day 91 every villager at Haven was sheltered under a muster
(the capable bot's own), the woodpile was 0 and nobody cut wood, because the
rule sends nobody out under a muster. The village sat about 40 cold nights at
3 HP a head (floored at 1). Before this change a long muster cost only
production. Candidate fixes, each a taste call and a re-measure: the barred
hall burns only its own hearth; or a muster keeps a few days of wood for the
hall; or the bot's musters stand down sooner (raids lane).

## The hall's cup

**Presses**, w13's fun-probe press ledger overlaid on both roots (5109186ef
before, f08c37f32 after), seeds 33001-33008, fixed landing, 150 game days,
presses per game day:

| Policy | Drink at Haven, before | after | Eat at Haven, before | after | Drink away, before | after | All presses, before | after | Havens kept |
|---|---|---|---|---|---|---|---|---|---|
| playloop | 1.021 | 0.017 | 0.759 | 0.359 | 0.024 | 0.000 | 37.8 | 34.8 | 6/8 to 7/8 |
| capable | 0.891 | 0.117 | 2.536 | 2.099 | 0.201 | 0.216 | 48.0 | 49.6 | 2/8 to 4/8 |
| naive | 0.808 | 0.034 | 0.710 | 0.414 | 0.006 | 0.027 | 18.4 | 17.4 | 0/8 to 0/8 |

**Browser**, both sizes (`hall-cup-browser.js`, receipts in the summary).
Prepared scene, labelled: a new village, departed, play loop on, the bearer's
water set to 70 and their bottles emptied, the cistern's clean side set to
40 L; saved, reloaded, entered by Continue. Then trusted touch only: Stay and
tend Haven, Go to the fire, Sleep. Observers wrap `say` and `drinkWater`.

| Tree | Size | Night: water, bottles, cistern | Next dawn: water, bottles, cistern | Drink presses |
|---|---|---|---|---|
| after | 390x736 | 70, 0, 40 | 100, 0, 16 | 0 |
| after | 390x844 | 70, 0, 40 | 100, 0, 16 | 0 |
| before | 390x736 | 70, 0, 40 | 12, 1, 17 | 0 |
| before | 390x844 | 70, 0, 40 | 6, 1, 17 | 0 |

The after night says "Village meal: +1200 kcal from the communal pantry. You
drink 2L from the cistern with it. (Half ration ...)". Screenshots of the
next dawn are in `shots/`: the Water bar is full after, nearly empty before.
No page errors; every touch trusted; the page never scrolled. The meal line
is not on the dawn screen itself (it never was): it is in the log.

Prepared-scene artifact: villagers who had picked water runs before the
cistern was filled came back to "the cistern takes 0L more".

## Done-when

- Wired: check-wired shows nothing unwired in havenWork.js; hallCup is called
  from villageMeal.
- Tests: scripts/godpath/test-haven-work.js (43 checks, sections 1-7, with
  failing controls), test-village-pressure.js, re-pinned with dated comments:
  test-person-trust-20261108.js, test-survivalist-honesty-20261007.js.
- Mutants killed: hw-own-water-clean, hw-carry-rolled, hw-full-cistern-walks,
  hw-water-lean-ignored, hw-worker-still-produces, hw-cold-no-cost,
  hw-all-hands, hw-upkeep-from-stores, hw-sheltered-walk-out,
  hw-hungry-still-builds, hw-duty-never-mends, hw-slow-ignores-size,
  hw-mend-waits-full-day, hw-hall-cup-dry, hw-hall-cup-free.
- Quick: green apart from the three stale proofs (measurement-workflow,
  measurement-proof-update, phone-frame-proof); five scripts that timed out
  under load passed alone.
- goals-eval: see the handback; the run on f08c37f32 is recorded there.

## Files

- `summary.json.gz`: per panel before/after aggregates and every run's probe
  record (departures and villager-days away by purpose, deaths with cause and
  errand, deeds by kind, water in, rationing, the upkeep ledger, raid breaks,
  the Table seat); the press ledger tallies by policy; the four browser
  receipts.
- `hall-cup-browser.js`: the browser recipe (needs playwright).
- `shots/`: the next dawn after (736, 844) and before (844).
