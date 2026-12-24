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

## Did the chance come up? (2026-12-24)

The panel never saw six things taken. A read-only count of 34 more play-loop runs
of 60 days (seeds 82001-82034, stopped early at 34 of a planned 64 because every
answer was already clear) says which had a chance (`chances.json.gz`):

| Thing | Did the chance come up? | Verdict |
|---|---|---|
| Trail mix, peanut butter (the wreck) | A wreck was on the map in 24 runs and found in 12. Someone else emptied it first in 23, the bearer in 1. | In reach. A race the bot does not run. |
| Hardtack, dried apples (the pack trader) | He carried them in 7 and 9 runs, always affordable. | **Out of a play-loop player's reach**: only the classic screen shows him. |
| Spare armor given | Spare armor in the pack in 29 runs and the row offered in 28, on 630 days. | In reach. The bot never presses it. |
| Cells from the fallen | Never. No fallen person had cells and nobody at Haven held the gun that takes them within 60 days. | Not reached this early. Later runs not counted. |

The trader is older work: `systems.wayfarers` is "classic-only" in the ledger (C7).
Until he is brought into the play loop, his arrows, hatchet and snare wire are out
of reach with him. The ledger's notes on the four foods said bots seldom meet the
place; two of those were wrong and are corrected.

## Give armor, on a phone

`node scripts/world-truth-browser.js --scene armor`: 18 of 18 with trusted touch at
390x736 and 390x844, prepared pack. The row is on the card without scrolling
(`give-armor-736.png`, `give-armor-844.png`: the card, the choice, after). Two
things were wrong and are fixed: the line after a gift began a sentence in lower
case and had boots pulled on "over their clothes"; and nothing said when the
person already wore better, so a good piece could go to waste. The choice now says
so, by the same fitting the gift runs.
