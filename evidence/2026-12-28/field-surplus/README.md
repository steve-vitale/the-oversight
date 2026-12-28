# What a food surplus buys (field lane, 2026-12-28, C14 round 9)

Read-only observers on a snapshot of 3bab4815bd. The runs: 16 non-goal seeds
(71001-71016), the playloop policy, arm none, 90 days, SIM_LANDING=varied, all
under the SIM-LOCK. Arm A is the game as it is. Arm B is a counterfactual
measured in a snapshot copy outside the repo: tracks.json feed.pantryPerNight is
99 instead of 1. Raw output is in D:/owtmp/goal/field-out/surplus/out6 and out6b.

The files in this folder:
- `surplus-obs.js` is the observer. It wraps the candidate sinks and counts their
  calls and the pantry and pack kcal each moved. Each day it samples the gates a
  surplus could open. It changes no game state; the one exception is that
  feedGate initialises an empty fedDay object.
- `surplus-sum.js` and `compare.js` are the summarizers.
- `surplus-sum-A.txt`, `surplus-sum-B.txt` and `compare.txt` are their outputs.
- `surplus-runs.json.gz` holds the per-run samples for both arms.

## 1. What a surplus can be spent on in the game (file:line at 3bab4815bd)

| Sink | Code | What food buys | Reached by the play loop / bot |
|---|---|---|---|
| Notability: "food to trade" | betrayal.js:4533 (considerStrangers 4538) | +25 notability when the pantry holds over 15,000 kcal; this draws visitors | Yes. considerStrangers returned a result on 907 of its 1,678 daily calls |
| Applications | membership.js:310 foodSupports, 369 hard-season rule | Admits one more person if daily food covers them, or the stores hold 20 nights for everyone; with a hard season ahead, the stores must hold 20 nights | Yes. The bot follows the card: 61 accepted, 77 refused |
| Housing | membership.js:253 housingCap | Not food: tiers plus shelters | Room was 0 or less on only 28 of 1,012 run-days |
| Haven tiers | havenGrowth.js:76 HAVEN_TIERS | Food bars of 8,000 / 14,000 / 20,000 kcal, alongside wood, stone and preserved food | Tier 1 in all 16 runs. Tier 2 needs 60 stone (the best run had 53) and 350 wood; food is never the bar |
| Pantry cap / storage | food.js:2227 cap, 2244 expandStorage, 3432 pantryAdd | Room on the shelves | expandStorage is classic only (app.js:18040); the play loop has no button. Its counter still says "Expand storage to take more" (food.js:3286). stockPantry (game.js:9888) ignores the cap, so the bins run to 5x it (170 of 1,012 days over the cap). The cap refuses only counter shelving: 1,836 tries for 4.15M kcal, mostly the same items retried |
| Feed it (food into growth) | foodStore.js:523 headroom, 700 gate, 743 feedIt, 792 villageFeedTick, 813 the per-night cap | A step of an ability, skill or track: 1,500-3,000 kcal a step | Yes, but see section 3 |
| Feasts | game.js:36337 hostFeast; 36151 feastBundleBuyOut | Trust +2-4 per guest, bonds, a feast buff | Yes: 98 hosted (570k kcal), 23 bundles (186k) |
| Food to other villages | ledger.js:615 fedVillage, membership.js:579 applicantDeed('fed') | Their opinion, and each adult's resolve to come to Haven | Yes: 585 deliveries (1.9M kcal counted, including tribute), moving resolve 5,153 times |
| Understanding sealed with a feast | membership.js:1422/1436 | An alliance for 1,500 kcal | Yes: 7 calls, 5 sealed |
| Aid, begs, favours, tribute, links | villageAgency.js:1311 aidVillage, 1411 answerBeg; hierarchy.js:1330 payTribute, 1483 tendLink | Regard, standing, a kept link | Yes: tendLink 454 (531k kcal), aid 32 (64k), begs given 23, favours 45 (57k), wayfarer pay 100 (52k) |
| Barter for food | nomad-wild.js:221 tradeWith | Trading pack food on the road | Nomad mode only. There is no Haven market for food |
| Production easing | game.js:18333 prodThrottleEngaged, 34946 PLENTYDEPRI | Hands freed to wood, water and stone | Yes: 653 duties redirected |
| Raids | havenGrowth.js:28; raidCheck | Wealth draws teeth (a cost, not a power) | 119 raids took 1,062k kcal |

## 2. What it moved (arm A, 16 runs)

- **In:** 74.6M kcal came into the pantry.
- **Out:**

  | Outflow | kcal |
  |---|---|
  | Eaten by residents | 41.0M |
  | Packed | 8.7M |
  | **Spoiled** | **7.1M** |
  | Bearer's meals | 4.1M |
  | Raids | 1.06M |
  | Feed it (all) | 0.84M |
  | Feasts | 0.76M |
  | Link tending | 0.53M |
  | Visitors | 0.18M |
  | Bonds | 0.15M |
  | Aid and begs | about 0.1M |

- The bins reached 100k kcal or more on 806 of 1,012 run-days. Eleven runs ended
  above 490k.
- **People:** 237 joined and 73 left.
  - On 522 of the 806 big-pantry days, foodSupports said Haven could not feed one
    more. On 295 of those, a hard season was ahead: everyone needs 20 nights of
    stores, newcomer included, and 700k kcal is about 16 nights for 21 people.
  - On the other 227, daily food fell short and the stores held under 20 nights
    (median 11).
  - So the surplus does admit people, but the gate counts people-nights, and a
    Haven of 20 eats about 42k kcal a day.

## 3. The gap: Feed it is a trickle

Feed it is the engine's own channel from "a great food solution" to power. Its
data doc in tracks.json quotes Steve. Three locks hold it shut:

1. **One resident a night.** The pantry feeds at most pantryPerNight = 1 resident
   a night (foodStore.js:813), a flat count. On 770 resident-days a resident
   was at Haven, not hungry, sharing the pot and under the plenty line. Only 244
   resident feedings happened (plus 161 for the bearer).
2. **The plenty line reads fresh food only.** Headroom is fresh kcal above
   8 days of eating. It was 0 on 847 of 1,012 run-days, and on 641 of the 806
   big-pantry days. The bins are mostly preserved food (300-640k at the end).
3. **A hard season ahead needs the put-by alone at 20 days.** Preserved food has
   to cover 20 days of eating, which never happened on any sampled day. A hard
   season is ahead on 44% of days.

Meanwhile 7.1M kcal spoiled: 8 times what Feed it spent.

## 4. The counterfactual (arm B: no flat per-night count)

This is the same Game, policy and observer, with pantryPerNight 99. Each resident's
own gate then limits it: at Haven, not hungry, shares the pot, once a night, and
only while the plenty line still holds. The gate re-reads the headroom after each
feeding.

| | A (1 a night) | B (no count) |
|---|---|---|
| Feedings | 414 | 2,206 |
| Kcal into growth | 862k | 4,573k |
| Resident feedings | 253 | 2,028 |
| Levels gained per villager | 3.99 | 4.65 |
| Abilities gained per villager | 2.96 | 3.15 |
| Spoiled | 7,164k | 5,981k |
| Hungry resident-days | 2,018 / 16,468 (12.3%) | 2,107 / 16,922 (12.5%) |
| Human deaths | 52 | 55 |
| Wins | 11 / 16 | 11 / 16 |
| Median days to a win | 61 | 61 |
| Applications accepted / refused | 61 / 77 | 59 / 78 |
| Joins | 237 | 242 |

Per seed, A then B:
- 71007 L90 then W74.
- 71009 W72 then L90.
- 71016 W44 then W83.
- 71011 W61 then W49.
- The rest are within 4 days of each other or unchanged.

At 16 seeds the outcome changes are within noise. The growth and the drop in
spoilage are not.
