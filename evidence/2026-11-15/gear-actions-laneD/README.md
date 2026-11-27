# Gear grants actions; conversations read the build (lane D, 2026-11-15)

Base: claude/phase0-truth-20261114 @ 56792af23. Seeds 190423-190438, 150 days, JOBS=16, scripts/scorecard.js.

| panel | game | reference policy | reference won | ref bearer deaths/run | capable won | capable bearer deaths/run |
|---|---|---|---|---|---|---|
| base | 56792af23 | old | 15/16 | 1.94 | 16/16 | 0.50 |
| new game, old policy | b8dadfd74 | old | 14/16 | 1.19 | — | — |
| candidate v2 | b8dadfd74 + locked-menu filter | R43/R44 first cut | 13/16 (2 doors lost at the Table) | 1.81 | 16/16 | 0.63 |
| candidate final | + reference subject pivot/backoff | R43/R44 final | 14/16 (1 village lost) | 1.56 | (v2) | |

Every seed's trajectory diverges between panels (an extra rule in a contest
phase, a menu entry, a trigger check changes what later code draws). The two
v2 losses (190432, 190437) used none of the new options or triggers
(per-seed usage run: nothing fired); they are door downgrades at the Table.
Capable (unchanged policy, game change only) is 16/16 both ways.
Verdict: no survival or win movement attributable to the new gear at 16
seeds; one village loss in the final reference panel is not explained and is
left as a watch item (64-seed holdout not run).

Usage (usage2-*.json, same seeds, final code):
- reference: convo replies 352 (mend 163, patch 144, tell 35, keepsake 9,
  drill 1) in 16/16 runs; gear options taken: menders apron (mend) 5,
  causality lens (chance contest) 1, anchor's locket (lost child) 1;
  gear triggers fired: conqueror's plate 3, ironfist wraps 1, skull helm 1.
- capable: gear triggers conqueror's plate 9; no convo replies (it never
  pivots to the subject menu), no gear options.
- Tier-3+ alien gear is rare in a run (see `carried`), so most gear
  options never meet their scenario in 16 runs. Coverage is real but thin.
