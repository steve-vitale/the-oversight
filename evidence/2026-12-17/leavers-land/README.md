# Leavers land somewhere (sense review 2026-12-17, item 1)

Commit 38ce1bd1e. A villager whose own goal is escape used to walk out on a
999-part trip that never ended. They stayed on the roster, drank Haven's
water, drew packs and died as Haven's. The walk-out now ends through the
membership leave rule (`membership.js leaverLands`):

- home first, if their home village stands;
- otherwise the nearest village Haven knows that would have them;
- otherwise the road, by name (`state.roads.wanderers`), the way scatter.js
  sends people.

The escape goal and its departure line are kept.

## Measurement

Seeds: playloop 7101-7116, 90 days, using the reviewer's villager probe on
the same seeds. Before is 302942de7; the reviewer's raw is c4b3667b8, which
has the same src. After is the item-1 tree.

| measure | before | after |
|---|---|---|
| villager-days spent on a 'leave' trip | 1133 | 20 |
| deaths while away on 'leave' | 18 | 1 |
| villager deaths (non-bearer) | 220 | 136 |
| bearer deaths | 28 | 37 |
| removals | left 7, fled 11, scattered 35, exiled 2 | left 29, fled 3, scattered 27 |
| village scatters | 4 | 1 |
| tables won | 6 | 5 |
| end day (median) | 93 | 96 |
| villager-days | 23532 | 26176 |

villagers-own-paths (goals-eval, playloop seeds 9101-9116, not goal seeds):

| measure | before | after |
|---|---|---|
| grewShare | 0.642 | 0.680 |
| grewShare, ages 30-49 | 0.500 | 0.597 |
| grewShare, ages 50+ | 0.728 | 0.752 |

The goal is still not met.

## Honest notes

- Bearer deaths rose from 28 to 37. Most of the rise is dehydration and "a
  stranger". More people now stay alive at Haven (26k villager-days against
  23.5k), so there are more mouths at the cistern. Six villager thirst
  deaths appear that the baseline did not have.
- One table win fewer is inside the noise of a 16-run panel. goals-eval
  carries the confirm.

Raw per-seed output stays on D:. The summary is in `summary.json.gz`, which
holds both aggregates and both goal lines.
