# food-limits: a win holds (2026-12-28, the lead's call, decided before the re-read)

food-limits compares fed with none over each pair's resident-days, so the same fault applied:
a Table won fed counted for nothing. It now uses pairRdHeld, as the make-or-break goals do.
The mark (residentDaysGainMin 0.1, hungryShareMin 0.05, lostSavedMin 2) and the seeds are unchanged.

Re-read of field's cached runs (D:/owtmp/goal/field-out, playloop, 71001-71016; field's C14 bisect points),
`goals-eval --goal food-limits --from`:

| runs | old cut | new (win holds) | whole-run | wins none / fed | met old / new |
|---|---|---|---|---|---|
| goals-c14 | 0.095 | 0.091 | 0.142 | 15 / 14 | no / no |
| b03ee266ee | 0.173 | 0.203 | 0.150 | 9 / 12 | yes / yes |
| 28b16cb0dd | 0.077 | 0.090 | -0.009 | 11 / 13 | no / no |
| 811b28782d | -0.008 | 0.029 | -0.106 | 12 / 15 | no / no |
| acd137fa65 | 0.199 | 0.230 | 0.051 | 6 / 13 | yes / yes |
| c37d8cabd3 | 0.199 | 0.227 | 0.048 | 6 / 13 | yes / yes |
| eed0731feb | 0.199 | 0.227 | 0.048 | 6 / 13 | yes / yes |
| ca3b3e9b76 | -0.008 | 0.029 | -0.106 | 12 / 15 | no / no |

No verdict changes. Where fed wins more often, the gain rises by 0.01-0.04. goals-c14, where none won more, falls by 0.004.

info-both-ways is unchanged. It has no pair and no window: it reads heard and told per 10 days each run played.
A won run is neither cut short nor credited, so the fault does not exist there.

Proof: test-goals-win-holds.js case 1b (control: the old cut reads a fed Table win as no gain);
mutant goals-food-limits-win-cut killed.
