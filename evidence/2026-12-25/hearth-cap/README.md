# The hearth keepsake's cap: 16 seeds, terms

w14, 2026-12-25. Written and committed before the first run. The panel was ordered by the lead; the details below are agent decisions, not Steve's.

## What is compared

- before: 232dd1ed09. After a fight the hearth keepsake gives its wearer 3 health, capped at 100. Someone over 100 is cut back to 100, and the wound the fight dealt is then refused because their health no longer matches.
- after: 3195cc82d8. The cap is the person's own most, and the keepsake can only raise health.
- Bots capable and playloop, 120 days, landing varied, seeds 718001-718016: 32 pairs, 64 runs. The seeds were not used before in the notes I could search.
- Driver: scripts/goals-probe.js in each arm's own tree, with rec.js from this folder, which only reads.

## Read out in this order

1. Exposure. A pair is exposed when its before run has at least one refused fight result. Fewer than 8 exposed pairs of 32: stop here and say so. Shown per run: refusals, the health refused, the largest, people cut, and people who ended a day over 100 health wearing a hearth keepsake.
2. Refusals left in the after arm, each with its cause. There should be none.
3. Harm. Resident-days in the days both runs of a pair lived through (the shared window), and lost Havens. A 95% interval (bootstrap over seeds, 2,000 draws, fixed seed) wholly on the bad side of zero, in either one, goes to the lead. Nothing is tuned on it.
4. For information only: deaths by cause, and whether the bearer lived.

Strong villagers should be hurt more and some may die. That is the fix working, not harm in itself.

Both bots are pooled for the rule, with each shown alone. 16 seeds can show the fault is gone. They cannot rule out a small cost.

## Recorder corrected after the first runs, terms unchanged

The daily count of people over 100 health read zero wearers in every run: it hooked a function the game does not call each day, then read a list that does not exist. It now samples when the day changes, over the village roster. The affected before runs (718001 both bots, 718002 playloop) are rerun; nothing else in the recorder changed, and no after run had started.
