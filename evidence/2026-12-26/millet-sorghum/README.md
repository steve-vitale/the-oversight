# Pearl millet and Sorghum: the 16 (terms: terms.md)

64 runs, 0 crashes, probe errors 0, all landed in africa_sahel_savanna.
O = f68a0f3f3b, M = f64a3774b4, both with the bot e46042fc01 (the
item-by-item eater with Cook). Read-out: readout-millet.txt (readoutM.py);
per-run summary: summary.json.gz (raw runs kept outside the repository).

## Exposure

Someone ate either grain in 16 of 16 capable pairs and 14 of 16 playloop
pairs (O 27 runs, M 28 of 32): above the terms' 10.

## By grain (totals over 16 seeds)

| | capable O | capable M | playloop O | playloop M |
|---|---|---|---|---|
| Millet: village raw meals / cooked meals | 114 / 0 | 3 / 107 | 95 / 0 | 4 / 79 |
| Millet: villagers ill after a meal that dosed them with it | 22 | 0 | 16 | 0 |
| Millet: bearer units eaten (O: as is, uncookable; M: cooked) | 187 | 175 | 0 | 0 |
| Millet: bearer harmed eating it | 36 | 0 | 0 | 0 |
| Sorghum: village raw meals / cooked meals | 100 / 0 | 6 / 154 | 210 / 0 | 178 / 104 |
| Sorghum: villagers ill with it | 10 | 0 | 6 | 0 |
| Sorghum: bearer units eaten (O as is; M cooked) | 0 | 4 | 51 | 78 |

In O no fire could make either grain safe, so every village meal of it
dosed its eaters, and the bearer ate millet as it was (it could not be
cooked) and was harmed 36 times. In M the village cooks them; the raw
meals left are raw rations (cook:false), as for rice. "Ill with it"
counts a villager made ill by a meal that dosed them with either grain;
the same meal may have dosed them with something else too.

## Guards (matched 95% intervals, M minus O)

- capable, 16 pairs: resident-days +58.25 [-23.22, +139.72]; lost Havens
  -0.06 [-0.30, +0.17]; bearer deaths -0.12 [-0.45, +0.20]. None fails.
- playloop, 16 pairs: resident-days -3.38 [-151.72, +144.97]; lost Havens
  +0.00 [-0.19, +0.19]; bearer deaths -0.12 [-0.55, +0.30]. None fails.
  Exposed 14: -15.50 [-183.88, +152.88]; +0.00; -0.14. None fails.

## Wins and the rest (no verdict)

- capable: wins 4 -> 3; hunger per resident-day 0.1262 -> 0.1388; kcal
  per head per day 2249 -> 2224; human deaths 21 -> 21; lost Havens 4 -> 3.
  M has starvation 3 and thirst or dehydration 2 where O has none: all in
  two seeds, 727109 (resident-days 1340 -> 1307) and 727114, where O's run
  was lost by day 5 (66 resident-days) and M's lived to day 125 (1123).
- playloop: wins 14 -> 10; hunger per resident-day 0.1910 -> 0.2370; kcal
  per head per day 3054 -> 2817; human deaths 66 -> 75; lost Havens 1 -> 1.
  The four seeds that lost a win (727101, 727105, 727107, 727111) each
  lived much longer in M (813 -> 1772, 511 -> 1318, 588 -> 1765,
  1094 -> 1634 resident-days): the run went on instead of ending in a
  win. Not investigated further here; reported as found.
