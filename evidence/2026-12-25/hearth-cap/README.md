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

## Read-out (2026-12-25): the fault is gone, no harm shown

64 runs, none missing. read.js and read.txt in this folder; runs.jsonl.gz has one row a run.

1. **Exposure: 8 of 32 pairs, exactly the least the terms allow.** 15 results refused in those 8 runs, 399 health in all, the largest 127. All 15 had one cause: the keepsake had just cut that person to 100. In one of the 8 (capable 718004) both refused results were of 0 health, so by wounds alone it is 7 pairs. The cut also happened without a refusal: 16 of 32 runs had someone over 100 health wearing a hearth keepsake at a day's end.
2. **Refusals left in the after arm: 0 in 32 runs.** Nobody was cut.
3. **Harm: neither line is wholly on the bad side.**

| | before | after | change (95%) |
|---|---|---|---|
| Resident-days, shared window, both bots | 33,916 | 33,860 | -56 [-283, 154] |
| playloop alone | | | -20 [-42, 0] |
| capable alone | | | -36 [-284, 184] |
| Lost Havens | 2 | 3 | +1 [0, 3] |

4. For information: deaths 96 and 104, by monsters 18 and 20. Tables won 17 and 15.

The one more lost Haven is playloop 718001, the run with the most health refused before (194). The two runs part around day 75. In the after run five people die to monsters instead of two, the stores run out, and the people who are left scatter on day 100. One run cannot say whether the wounds led there.

What this does not show: 24 of the 32 pairs never met the fault in the before arm, so a small cost could go unseen. It says nothing about health gifts being too strong or too weak.
