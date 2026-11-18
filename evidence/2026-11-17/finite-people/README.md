# People are finite (2026-11-17)

Superseded the same day (Steve: "It's not necessarily cooperative. I think you
built that mechanic wrong."); see
`../migration/README.md`. The floor of 6 described below is gone.

Steve 2026-11-17, rejecting a raise of the Table bar ("That sounds like a
cheap lever ... we are only treating a symptom"), then ruling: "Yes build as
you say. People are finite. They must come from another village."

## Why: the bar raise was a symptom

Before building anything, `price.barAdd` was raised in frozen copies of
`5ce0bfdc2` (reference bot, `SIM_LANDING=varied`, seeds 190423-190486, 150
days). Discarded, never committed:

| barAdd | won /64 |
|---|---|
| 5 (live) | 60 |
| 9 | 50 |
| 10 | 41 (holdout seeds 290423-290486: 34) |
| 11 | 19 |
| 12 | 13 |

At 11, 42 of 58 sittings came at the bot's day-125 give-up, not from play.

What the runs showed instead (8 seeds tracked with a read-only probe of
Haven's roster each dawn): Haven lost 10-97 people a run and took in 27-93
newcomers (applications from nowhere, wayfarers, invited visitors, and a
thin-village auto-recruit), ending at 21-38 from a start of 12. Deaths cost
the village nothing.

## What changed

- `membership.js` `migrantSources` / `migrantFrom` / `takeMigrant`: a
  newcomer leaves one of the other villages. Its population drops by one,
  their face leaves its roster, its news says so. A village keeps 6 people
  (`MIGRANT_KEEP`, the same floor a splitting village keeps).
- Applications always name a village that can spare them; none can, no
  applicant. An accepted arrival whose village can no longer spare them
  stays home, and Haven hears why (`arrivalTick`).
- Invited visitors (`betrayal.js`) and wayfarers (`wayfarers.js`, the
  take-in button says "only passing through") pass the same gate.
- Removed: the thin-village auto-recruit (`villageAutoRecruit`) and both
  0.08/day desperation floors (applications, strangers).
- Unchanged: petitioners already leave their village when it splits
  (`villageAgency.js fireSplinter`); births.

Proof: `scripts/godpath/test-finite-people.js` (17, with failing controls:
a takeMigrant that says yes without moving anyone leaves the region's
head-count unchanged; with every village at its keep, nobody comes).
`proof-armor-recruit-20261013.js` now proves the auto-recruit and floors are
gone (DESIGN CHANGE ON PURPOSE). `test-person-trust-20261108.js` re-pinned
(HAUL 1 -> 0; bisected to this change).

## Measured (same 64 seeds, reference bot; raw `scorecard-fp64.json.gz`)

| | before (`build-gate/`) | finite people |
|---|---|---|
| won | 60 (94%) | 56 (88%) |
| villages lost | 0 | 2 |
| mean ended run (days) | 77 | 88 |
| median winning day | 69 | 79 |
| Haven at run end (mean) | 31 | 17 |
| deaths per run, all villages | 110 | 84 |
| wave 5 reached | 61 | 57 |
| doors sat and lost | 0 | 0 |
| full-seat wins | 33 | 37 |

In 4 probed seeds Haven took in 11-20 people a run, every one from another
village, and the other villages ended at their keep of 6.

## Findings

1. Honest, and the game moved the right way (fewer wins, longer runs, two
   villages lost), but wins stay far above the 35-60% band.
2. Every door the bot sat was won, before and after. That is not because
   the door answers always pay: a probe (`door-random-probe.js`, prepared
   scene, opening price pinned) that answers every beat at random clears
   the door 0-2/60 times at an opening of +5, 4-22/60 at +8 and 25-35/60
   at +11 (`door-random-probe.txt`). The doors are a real test; the bot
   (mood words plus the "needs" reads it can see) passes it. The ease is in
   reaching the Table with a strong price, not in the door.
3. Other villages drain to 6 and stop giving. Whether 6 is the right floor
   is a default, not a ruling.
