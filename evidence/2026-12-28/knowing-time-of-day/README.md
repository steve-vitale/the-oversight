# C4 time of day: screening run on the current play loop (knowing lane)

Ledger C4 asks for this measurement: "Meetings by day part and kind, per
policy; hunt yield by day part." The last run was evidence/2026-12-15/time-of-day.
The field lane has added the night out and night trouble since then, so this
run measures the current code.

- Policy: playloop. 16 matched seeds, 9201-9216. 60 days.
- No goal seeds (5001-5016) and no confirm seeds (50101-50164).
- Code: commit aa7e4d1f66 on agent/goal-knowing. The run held D:/owtmp/goal/SIM-LOCK.
- Driver: `driver.js` in this folder. Run as
  `node driver.js <repo-root> <out.json>`.
- Raw output stayed in D:/owtmp/goal/knowing-out/c4sim.
- `summary.json.gz` holds each seed's day-part metrics and outcome.

No numbers were tuned. This is a measurement only.

## Results (mean over 16 runs)

Parts are 0 first light, 1 midday, 2 dusk, 3 night.

| per run | first light | midday | dusk | night |
|---|---|---|---|---|
| monsters met | 53.0 | 9.06 | 1.81 | 0 |
| animals seen at a place | 25.4 | 0.38 | 0.56 | 0 |
| hunt tries / landed | 6.63 / 2.88 (43%) | 0.06 / 0 | 0.56 / 0.19 (34%) | 0 / 0.06 |

- Dusk outings: 0.94 a run. 7 of 16 runs had any.
- Visits after dark: 16.75 a run.
- End roster: 16.9.
- Outcomes: 3 of 16 ended in a win (seeds 9201, 9207, 9209). The other 13 were still going at day 60.

## What this says

- The engine's hours reach the play loop: what is met falls away sharply
  after first light. Done-when 1 (animal presence follows activity by day
  part) is proven directly on a real tile entry in
  `scripts/test-day-part-animals-playloop.js`, with mutants killed.
- The bot barely uses the dark. It took 0.94 dusk outings a run here, against
  2.7 in the 2026-12-15 dusk arm (different seeds and a later bot). It met
  nothing at night. The night out and night trouble are proven by tests and
  by touch (test-night-out, test-trouble-playloop, field-night-out), but
  this sim policy does not play them. Night meetings stay unmeasured until
  the playloop policy goes out after dark. That is a bot gap, not a missing
  game path, and it is reported to the lead.
- Dusk hunts landed 34% of tries, against 43% at first light. That reverses
  the 2026-12-15 reading (53% against 31%), but the dusk sample is tiny
  (9 tries over 16 runs), so it is noise-level.
- The one night landing with no night try is most likely a dusk hunt that
  resolved after dark.
