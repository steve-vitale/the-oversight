# The waking cold reads the air: the 16 (w12, 2026-12-27)

The terms are in TERMS.txt, committed before any run (37c9543d28).
- A = 894eb2ff51 and B = 1730e431c3.
- capable and playloop do not load winsupport.js, the only bot file that differs, so the bots
  that ran are the same in both arms.
- Seeds 95001-95016, 130 days, varied landing, ARM=none, at most 3 processes.
- Tools: cold-probe.js (a read-only observer), run-wc16.sh and wc16sum.py. The summary is in
  summary.json.gz. Read once.

**Neutrality:** on seed 95001, obs0 and obs1 are byte-identical for both arms and both policies.

## Harm rule

| | capable | playloop |
|---|---|---|
| B-A resident-days, paired 95% CI | -0.5 [-1.6, +0.6] | +0.6 [-0.6, +1.8] |
| guard 1 | pass | pass |
| stand->fall / fall->stand | 0 / 0 (guard 2 pass) | 0 / 0 (guard 2 pass) |
| Havens lost in B, not in A | none | none |
| won (A, B) | 6, 6 | 16, 16 |
| human deaths (A, B) | 17, 16 (the thirst death is gone) | 50, 49 |

14 of 16 capable seeds and 15 of 16 playloop seeds are identical in resident-days.
- capable 95008: -8 resident-days. This is eu_temperate; two more freezing day parts were charged in B.
- playloop 95009: +9 resident-days. B's run went 6 days longer.

## What it was read for

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| The bearer's shiver kcal | 244 | 224 | 660 | 932 |
| Day shivers (20 kcal) | 11 | 10 | 24 | 46 |
| of them with the air at or above 0 C | 5 | 0 | 9 | 0 |
| The 12 kcal shiver | 2 | 2 | 15 | 1 |
| Rests in the field, and rests the cold kept | 0, 0 | 0, 0 | 0, 0 | 0, 0 |
| "A cold snap." said | 50 | 50 | 75 | 76 |
| of them with the air at or above 0 C | 35 | 35 | 41 | 42 |

By region:

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| eu_temperate (3 runs) | 124 kcal | 204 kcal | 460 kcal | 672 kcal |
| na_eastern_woodlands (3 runs) | 120 kcal | 20 kcal | 160 kcal | 260 kcal |
| south_asia (2 runs) | 0 | 0 | 40 kcal (two 20s at 27 C or warmer) | 0 |
| sa_amazon, africa_sahel_savanna, east_asia | 0 | 0 | 0 | 0 |

- **Warm shivers are gone.** No day shiver in B was charged at or above 0 C. In A, 14 were,
  including two in south_asia's hot season.
- **Freezing clear parts now cost 20.** On playloop, eu_temperate and na_eastern_woodlands paid
  more: 95008 went from 380 to 560 kcal and 95015 from 80 to 260. Spread over a run, that is a
  few hundred kcal.
- **Failed rests can't be measured here.** Neither bot rests in the field: no rest line in 64
  runs, in either arm. The rest change has no opportunity in this panel. The test and the scenes
  prove it.
- **There was no winter start.** Every run opened in spring, wet, dry or hot, because the sim
  clock starts runs there. A player who starts in a December browser starts in winter (see
  w9-freezing-night), and that start is not measured here. In test-survivalist-fixes, the
  Columbus start opens on a -1 C winter midday, where resting out in the open now shivers.
- **Most cold-snap announcements were not cold.** "A cold snap." came on days whose air was at or
  above 0 C in 35 of 50 (capable) and 41 to 42 of 75 to 76 (playloop) announcements. That is the
  next fix on this branch.
