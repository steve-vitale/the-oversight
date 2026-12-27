# Villagers' cold_blooded follows the air: the 16 (w12, 2026-12-27)

The terms are in TERMS.txt, committed before any run (5aae837901).
- A = fc78cc5b48 and B = be2e67e026. The bots, goals-probe and harness are the same.
- Seeds 95301-95316, 130 days, each run one runDays call, varied landing, at most 3 processes.
  Read once.
- Tools: cold-probe3.js (read only), ../w12-coming-day/run-16.sh (AA=vA BB=vB LO=95301
  HI=95316) and sum16v.py. The summary is in summary.json.gz.

**Neutrality:** on seed 95301, obs0 and obs1 are byte-identical for both arms and both policies.

## Harm rule

| | capable | playloop |
|---|---|---|
| B-A resident-days, paired 95% CI | +0.2 [-10.3, +10.8] | -0.1 [-0.4, +0.1] |
| guard 1 | pass | pass |
| stand->fall / fall->stand | 0 / 0 (guard 2 pass) | 0 / 0 (guard 2 pass) |
| Havens lost in B, not in A | none | none |
| won (A, B) | 12, 12 | 15, 15 |
| human deaths (A, B) | 22, 22 | 30, 28 |

Moved seeds, diverged after the first changed saving:
- capable 95302: +49 resident-days. B won on day 96 against A's day 119.
- capable 95310: -58 resident-days. B won on day 95 against day 116.
- capable 95312: +13 resident-days. Neither run won.
- playloop 95302: -2 resident-days. B won on day 70 against day 74.

## What it was read for

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| Villager cold savings | 59 | 153 | 49 | 114 |
| of them before a dawn at or above 0 C | 16 | 0 | 12 | 0 |
| of them on a clear-roll day | 0 | 112 | 0 | 77 |

- **No saving before a warm dawn.** None in B. In A there were 28, mostly in
  na_eastern_woodlands' spring and one in south_asia's hot season.
- **Clear freezing days now save.** In eu_temperate, na_eastern_woodlands and east_asia, savings
  rose from 108 to 267 across both policies.
- **The kcal column is not comparable between seeds.** A saving is the fifth of that villager's
  need for the day, and some are near zero. The counts are the reading.
- No harm by either guard. Wins are level, and deaths are level or lower.
