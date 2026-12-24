# Loot has a source and a use (w14, 2026-12-23)

Bots found no ammunition on 93% of low-ammo checks, and an empty bow does not
shoot. Nine things in the catalog had no way into play.

## What changed

- **Ammunition.** Whoever at Haven has made good arrows before, or knows
  woodcraft, makes arrows and bolts from Haven's pile. Whoever comes back from the
  creek, the forage ground or the diggings brings sling stones. They give them to
  the person they like best of those at home who are nearly out, the bearer
  included. Same recipe, cooldown and bench rule as an archer arming himself.
- **Six foods.** The wreck holds trail mix and peanut butter; the buried cache
  holds canned beans and venison jerky; the pack trader carries hardtack and
  dried apples (and arrows).
- **Spare armor.** Haven has a row to give the armor in your pack to someone.
- **Taking up a fallen friend's gun, showing how a bow is strung.** Both worked
  but sat behind flags no browser sets. They are on; `=0` still turns them off.

## Panel

64 pairs, seeds 82001-82064 (no goal or confirm seed), 60 days, the playloop bot,
varied landing, no errors. Before: lead/next 89b30c10da. After: dc775a8487. The
first 16 pairs were looked at for faults before the rest ran; nothing was changed
after the look. Mean per run, with two standard errors.

| | Before | After | Difference |
|---|---|---|---|
| Bearer: share of armed days with nothing to shoot (44 pairs) | 86% | 54% | -32 [-43, -21] |
| Villagers: the same (63 pairs) | 71% | 60% | -11 [-16, -6] |
| Sling stones carried a day | 0.5 | 1.3 | +0.9 [+0.5, +1.3] |
| Shots the bearer spent | 0.16 | 0.81 | +0.66 [+0.09, +1.23] |
| Fights won | 10.5 | 10.3 | -0.2 [-1.5, +1.1] |
| Share of days hungry | 19.4% | 18.7% | -0.7 [-2.5, +1.2] |
| Human deaths | 2.7 | 3.1 | +0.4 [-0.2, +1.0] |
| Villages lost | 6 of 64 | 5 of 64 | spans zero |

**Reading.** Fewer empty bows, clearly. No sign that it makes the game easier or
harder: fights, hunger, deaths and lost villages do not move past the noise. Human
deaths lean up, so a harm of up to one death a run is not ruled out. Still more
than half of the bearer's armed days are dry, and the bots shoot under once a run.

**Seen in play** (of 64 runs): arrows, bolts or stones shared in 61, a bow
taught in 47, canned beans in 4, jerky in 3. **Not seen**: the wreck's two foods,
the trader's two, spare armor given, cells taken from the fallen. The test drives
each of those; no bot meets or presses them.

`run.js` is the runner, `panel.json.gz` one row per run.

## After the panel

The panel ran before one repair. When a neighbour or one of Haven's own
reached a buried cache first, only its loose food went home with them, and
the cache's food is now tins and jerky, so it vanished. They now carry all of
it (1150 kcal, against 1200 before this branch). The panel has not been run
again: its food lines may read slightly low on the new side.
