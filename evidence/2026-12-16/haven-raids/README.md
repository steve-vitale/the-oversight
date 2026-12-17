# Haven fights made rare; a raid that breaks Haven scatters it (2026-12-16)

Steve (2026-12-16): "Haven fights should be rare, but yes if there's a
monster or human raid, we should give people a chance to basically scatter
with a couple villagers, get auto added to a party and hope they can find a
New Haven that will adopt them before they die to monsters or starve."

Tools: `scripts/haven-fights-probe.js` (one run; every fight the bearer
starts on the Haven node, by cause, only fights that really start; refused
calls counted apart), `scripts/haven-fights-measure.js` (panel, one child per
seed, par 2), `scripts/haven-raid-calibrate.js` (panels per scale; writes
`havenRaidRare.chanceScale` into difficulty-curve.json). Screening seeds
61001-61016 (never the goal seeds), 90 days, bots capable and playloop.

## Census: why Haven fights were common

Before: source at commit 0839ff1f43 (`git archive` to a scratch root on D:,
the same probe): `before-head.json`.

| per 30 days | capable | playloop |
|---|---|---|
| Haven-node fights, all | 4.36 | 2.24 |
| forced (raider on the tile, raid night, pending) | 2.69 | 2.24 |
| raids | 2.67 | 2.74 |
| refused startCombat calls (not fights), whole panel | 225 | 61 |

Causes found:
1. A raider the door met that still stood stayed on Haven's own tile as an
   ordinary wanderer and walked onto the bearer (105 capable, 34 playloop
   "raider" fights). Lingerers that drifted off, were sortied or "moved on"
   did the same.
2. Every raider still standing could reach a sleeping bearer, not only the
   ones nobody met.
3. The raid draft took the nearest monsters, titans and campaign pieces
   included (a Herald walked onto Haven as a raider and was refused at every
   face); and a feast's draw could cast a titan campaign piece (the finale's
   crew), refused at every face for the rest of the run (most of the refused
   calls).
4. Raid frequency itself: about 2.7 raids every 30 days.

Fixes (havenGrowth.js, comms.js, game.js castMonster): a raider met at the
door and still standing goes back into the dark (`raiderWithdraw`, also on
drift, sortie and the moved-on valve); only lingerers can reach the sleeper;
the draft never takes a titan, campaign or network piece; the wandering cast
never draws a campaign piece; and the day's raid roll is scaled by
`havenRaidRare.chanceScale`.

## Calibration (the number)

Target (agent decision, our reading of "rare"): at most 0.34 forced Haven
fights in 30 days for each bot, about one in a 90-day run. Fights the bearer
chooses (facing a feast's draw, a sortie) are not forced and are reported.

| chanceScale | capable forced / all | playloop forced / all | raids capable / playloop |
|---|---|---|---|
| 1 | 0.39 / 2.22 | 0.84 / 0.84 | 2.58 / 2.92 |
| 0.6 | 0.35 / 2.10 | 0.56 / 0.56 | 2.20 / 2.30 |
| 0.4 | 0.15 / 2.26 | 0.40 / 0.40 | 1.61 / 1.79 |
| **0.25** | **0.02 / 2.09** | **0.25 / 0.25** | **0.89 / 1.35** |

Chosen: 0.25 (`calibration/calibration.json`, the panels beside it). The
capable bot's remaining Haven fights are feast draws it chose to face (86 of
87). Runs with any Haven-node fight: capable 16 -> 15 of 16, playloop 16 -> 7.

## Scattering

A rout (raiders still standing outnumber the able at home) with someone
caught unsheltered breaks Haven: the stores are sacked, the bearer and the
two most trusting at home run as a party with what they can carry (1,200
kcal each, migration.json scatter), the rest go to neighbours or become named
adult wanderers. With everyone sheltered, Haven holds and the stores are
sacked. A human raid at over twice the able at home does the same
(villageAgency.js). Haven is a ruin (oldhaven); the run goes on as a party.

At 0.25: capable scattered by raid in 3 of 16 runs (2 taken in, 1 still on
the road at day 90), playloop 5 of 16 (4 taken in, 1 starved on the road).

Decision (agent, recorded): famine does not take the raid path. Famine
already has its own canon fold-in adoption (betrayal.js); a party scattered
by a raid still ends on the famine clock if its food runs out.

## Warnings (not resolved here)

- Capable villages alive at day 90: 7/16 before, 4/16 at scale 1 with the
  fixes, 2/16 at 0.25. Famine ends without any raid scatter: 9 -> 9 -> 12 of
  16. Mean end day 80.9 -> 78.0. Rarer raids did not save capable villages;
  the candidate cause is food the capable bot used to take from raiders it
  killed at Haven (105 fights before), not measured here. Playloop: 0/16
  alive both, mean end day 71.9 -> 76.4.
- A party taken in usually starves with its new haven: 13 to 24 days later
  at 0.25 (5 to 32 across every panel): the adopting haven's stores (its far record) are small
  and the famine clock is the same one that ends most runs on this branch.
- 16 seeds: survival counts this small are noisy.
- Goals eval (evidence/2026-12-16/goals-eval): against the before root this
  change slips skills-make-or-break, abilities-make-or-break and
  villagers-own-paths for capable (all from capable villages lost 7 -> 13 of
  16) and mends food-limits. Ablation (`ablation/`, capable, screening
  seeds): at 0.25 the withdrawal, the scatter break and the sleeper rule
  each change nothing alone (1-2 alive); at scale 1, putting back the Haven
  fights of before (raiders stay on the tile, every raider reaches the
  sleeper) gives 6 alive, 9 famine ends. The fights at Haven fed the capable
  bot (their kills leave carcasses) and thinned the monsters near Haven.

## Round 2: the coordinator's decisions (2026-12-16)

Recorded as the coordinator's decisions, settled from canon:

1. Keep chanceScale 0.25. No carcass hand-back: food comes from survival,
   loot and foraging. The fall in foraged food is explained in
   `../forage-raids` (same yield per trip, fewer trips: villagers forage
   only when the stores are nearly gone, and raids used to empty them
   sooner).
2. About one forced Haven fight a season is "rare"; 0.34 per 30 days stands.
3. "A single unsheltered person caught in a rout should NOT break a Haven.
   Haven breaks when the raid overwhelms it: most people unsheltered, or the
   defenders fall. Human raid at 2:1 stays." Built (havenGrowth.js havenRout,
   migration.json scatter.breakShare 0.5).
4. "Adoption goes through people, not a flat rule": built (scatter.js
   scatterJudge; `../scatter-phone/people`).
5. Famine keeps its existing ending.

On the round-2 code, capable, seeds 61001-61016, 90 days
(`../forage-raids/summary.json.gz`): scale 1 vs 0.25, alive at day 90 4 vs
1, mean end day 76.2 vs 77.7, raids 103 vs 42, scattered 3 vs 2, taken in
3 of 3 vs 0 of 2 (one party still on the road at day 92, one bearer died).
