# Six more human skills reach work villagers already do (agent/w10-skills-2)

The lead's six (2026-12-23), from the skills table for Steve: scarecrow and
poisoner on the hunter's wire, Haven's pantry by the best preserver at home,
wound care and anatomy in the healer's patch, sewing in the mending, fishing /
woodcraft / stonework at the fish, wood and stone, mediation in Haven's
quarrels. No new press, card, resource, recipe, upkeep or dice; the person
doing the work (or the best one at home) counts, never everyone added; each
deepens by use (villager and bearer on the same 6 / 12) and spreads by need.

## Plan (written before any run)

- Arms: base cda8e6cb35 (agent/w10-hands + garden-revamp-goals 9cbb9242c3,
  before item 1); candidate e10a32342d (all six). Same probe on both.
- Seeds 9701-9764 (64, non-goal, not confirm seeds), playloop and capable,
  90 days, paired by seed.
- Read: villages lost (sign test on discordant pairs), hungry share (days with
  havenHungerLevel > 0 over days run), mean pantry, wins, presses a day, how
  often each skill changed an outcome (tele skill_changed), who holds each
  skill at the last snapshot.
- If hunger falls far enough that food stops limiting, name the item by its
  change counts (ablate it on 16 of these seeds if needed). Tune nothing.

## What happened

The first panel (base vs e10a32342d) showed a bug, not a balance result:
anatomy, fishing and mediation add nothing at their first levels, and a use
was counted only when the skill added, so those holders could never deepen.
1c0a72063a makes the work the use. Only the candidate arm was re-run
(1c0a72063a, the same probe plus a pure counter of duty days); the table is
base vs 1c0a72063a. The e10a32342d numbers are in summary.json.gz.

## Base cda8e6cb35 vs 1c0a72063a, 64 pairs

| | playloop | capable |
|---|---|---|
| villages lost | 19 -> 18 (8 better, 7 worse; sign p 1.0) | 2 -> 1 (2 / 1) |
| wins | 20 -> 18 (14 gained, 16 lost) | 0 -> 0 |
| hungry share | 15.4% -> 14.8% (paired diff -0.7 pp, se 2.0; 28 down, 27 up) | 7.0% -> 7.4% (+0.4 pp, se 1.2) |
| seeds never hungry | 13 -> 18 | 0 -> 0 |
| mean pantry kcal | 116,873 -> 133,120 (+14%) | 163,580 -> 175,726 (+7%) |
| presses a day | 34.1 -> 35.2 | 3.40 -> 3.67 |

Food still limits: the hungry share did not move beyond its noise on either
policy (capable a hair up, playloop a hair down). The pantry is larger, mostly
from the preserver keeping stores (item 2), but it does not reach the days
people are hungry. No item stopped food limiting, so there is none to name.
The wins move both ways on many seeds (14 / 16): run-to-run churn, not a
direction.

## How often each skill changed an outcome (candidate arm, per run)

| skill: what | playloop | capable |
|---|---|---|
| preserve_food: pantry items kept from rot (item-days) | 468 | 260 |
| fishing: fish takes raised | 17.9 | 15.8 |
| wound_care: patches raised | 31.6 | 5.4 |
| anatomy: patches raised | 5.1 | 0 |
| mediate: quarrel days cooled / quarrels ended | 10.2 / 0.03 | 8.7 / 0 |
| sewing: mending days it counted | 2.3 | 0.5 |
| woodcraft: wood days it lifted the hand | 1.2 | 0.2 |
| scarecrow / poisoner: hunt takes raised | 0.84 / 0.14 | 0.91 / 0.02 |
| stonework | 0 | 0 |

Stonework changed nothing: its holders are masons and builders whose trade
already makes them 1.4 at the stone, and none taught it on. The stone duty ran
(1,030 / 2,526 duty days). Bait is rare because few hunters hold scarecrow or
poisoner. Mediation cools often but ends a quarrel about once in 32 runs.

Holders at the last snapshot, summed over 64 runs (base -> candidate): anatomy
47 -> 66 / 53 -> 66, sewing 9 -> 31 / 8 -> 27, fishing 14 -> 25 / 17 -> 29,
mediate 205 -> 263 / 362 -> 443, woodcraft 7 -> 10 / 5 -> 12, scarecrow 8 -> 7 /
8 -> 19, stonework 10 -> 9 / 10 -> 10 (playloop / capable).

## Files

- summary.json.gz: both aggregates, per-seed rows for the three arms.
- Raw runs stay on D: (D:/owtmp/w10/sk64), probe D:/owtmp/w10/sk2probe.js.
