# The coming day follows the air: the 16 (w12, 2026-12-27)

The terms are in TERMS.txt, committed before any run (3bfe9719ad).
- A = 04b50a239e and B = a8fed11f31. The bots, goals-probe and harness are the same.
- Seeds 95201-95216, 130 days, each run one runDays call, varied landing, at most 3 processes.
  Read once.
- Tools: cold-probe2.js (read only), run-16.sh (AA=cdA BB=cdB LO=95201 HI=95216) and sum16.py.
  The summary is in summary.json.gz.

**Neutrality:** on seed 95201, obs0 and obs1 are byte-identical for both arms and both policies.

## Harm rule

| | capable | playloop |
|---|---|---|
| B-A resident-days, paired 95% CI | -9.1 [-25.7, +7.5] | +6.4 [-7.3, +20.2] |
| guard 1 | pass | pass |
| stand->fall / fall->stand | 0 / 1 (guard 2 pass) | 0 / 0 (guard 2 pass) |
| Havens lost in B, not in A | none | none |
| won (A, B) | 11, 12 | 16, 16 |
| human deaths (A, B) | 15, 15 | 62, 58 |

The arms part ways where a refund or a dropped cold-snap line changes the seeded stream, so the
moved seeds mix cause with divergence.
- capable 95203: -124 resident-days. Both arms won, B two days sooner (98 against 100), with
  fewer residents.
- capable 95206: fall->stand. A fell on day 130; B won on day 94.
- playloop 95205: +103 resident-days. The bearer held cold_blooded, and refunds went from 19 to 97.
  B won on day 66 against A's day 57: later, but with more residents.

## What it was read for

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| "A cold snap." said | 115 | 70 | 123 | 80 |
| of them before a dawn at or above 0 C | 35 | 0 | 43 | 0 |
| Cold-blooded refunds paid | 3 | 7 | 24 | 106 |
| of them before a warm dawn | 0 | 0 | 4 | 0 |
| of them on a clear-roll day | 0 | 4 | 0 | 86 |
| Runs whose bearer held cold_blooded at the end | 0 | 0 | 3 | 3 |
| Bearer shiver kcal | 708 | 636 | 1136 | 1136 |

- **No more warm cold snaps.** No cold snap in B came before a dawn at or above 0 C. In A, 78 did,
  mostly in na_eastern_woodlands' spring: 31 of 44 on capable and 35 of 56 on playloop.
- **The refund follows the air.**
  - 86 of playloop's 106 refunds came on clear-roll days whose dawn froze. 78 of those were
    east_asia (95205, a cold_blooded bearer).
  - The 4 refunds A paid before warm dawns are gone.
  - On capable, refunds are 3 and 7 with no bearer holding the card at the end. body.cold_need
    is read through modTarget, so another source can also lower it.
- No harm by either guard. Wins and deaths are level or better.
