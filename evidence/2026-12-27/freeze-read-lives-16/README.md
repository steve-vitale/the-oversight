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
