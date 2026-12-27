# Freeze-read on the bots it reaches: registered 16 (w9, 2026-12-27)

The lead's order (an agent decision): freeze-read passed for capable
(evidence/2026-12-27/freeze-read-16) but reaches maker, merchant and
caregiver too (livelihood.js runs capable.daily), and is held until they are
measured.

## Terms (registered before any run)

- Base: d0dfbfb9a7 (cold with the floor kept and honest naming).
  Candidate: 1d5624c7d0 (the same plus policies/freezing-read.js called
  from capable.daily; no other change; 680ec6fb96 adds only evidence).
- Policies: maker, merchant, caregiver (scripts/policies/livelihood.js, as
  sweep-compare registers them). Seeds 93701-93716 (not goal seeds
  5001-5016 or confirm seeds 50101-50164), 130 days, landing 'varied', git
  archive copies of both commits, at most 3 processes. The freeze-read 16
  runner (run.js, loading livelihood.js for these ids).
- Measures per policy and arm, as cold 16 and freeze-read 16: deaths named
  'cold' (each one's health at dusk and other conditions), deaths by every
  cause, Havens lost, won, shared-window resident-days, fireless Haven
  nights, freezing dawns, the bearer's cold bites, cold lines and floor
  saves, by region; the freezeRead counters.
- Reading, read once: no pass mark. Paired 95% intervals (the repo's
  bootstrap) on shared-window resident-days and Havens lost, per policy.
  Wins, losses or resident-days moving either way prompt investigation. A
  death from cold of someone above 15 HP at dusk, or a rise in Havens lost,
  is a defect to trace before any verdict. No thresholds change.

## Results, read once (96 runs, no failures; runs.json.gz, ci.json.gz, runner.tgz)

| 93701-93716 | maker A / B | merchant A / B | caregiver A / B |
|---|---|---|---|
| Havens lost | 3 / 2 (93714 kept in B) | 1 / 1 (93706) | 2 / 2 (93701, 93711) |
| won | 5 / 4 | 4 / 4 | 3 / 3 |
| resident-days (total) | 18,012 / 17,758 | 20,153 / 19,736 | 21,505 / 21,705 |
| deaths named 'cold' | 0 / 0 | 0 / 0 | 0 / 0 |
| bearer cold bites | 35 / 10 | 52 / 39 | 34 / 25 |
| floor saves (bearer / residents) | 0 / 0 both arms | 0 / 0 | 0 / 0 |
| fireless Haven nights that hurt | 6 / 3 | 49 / 38 | 24 / 24 |

Paired 95% intervals (B minus A, the repo's bootstrap):

| | shared-window resident-days | Havens lost |
|---|---|---|
| maker | -0.8, [-3.9, +2.3] | -0.0625, [-0.1875, 0] |
| merchant | -0.25, [-0.6, 0] | 0, [0, 0] |
| caregiver | +0.5, [-0.9, +2.4] | 0, [0, 0] |

The bot's answers (freezeRead, B): maker 18 warned evenings (home 3, one
fire made and one failed, exposed 15, 13 of them for want of fuel, nearly
all on 93714); merchant 4 (home 4); caregiver 4 (home 3, exposed 1 for want
of fuel).

- No death named cold, no floor save, no rise in Havens lost (maker one
  fewer): none of the defects the terms name. No interval lies wholly on the
  bad side; merchant's resident-days interval ends at 0.
- Endings moved: maker 93710 (A won, B did not), maker 93714 (A lost Haven,
  B kept it), maker 93707, merchant 93714 and caregiver 93714 (lengths
  only). Moving wins prompt investigation; not traced here.
- Deaths by cause are unchanged but for combat (maker 106/109, merchant
  131/105, caregiver 106/120) and expedition (caregiver 48/46).
