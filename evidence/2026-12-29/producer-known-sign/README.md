# What the village knows about a Producer is sign: 64-seed holdout

Change: fa9df70f4a (lane fights, ledger C49). The lead's rule (2026-12-28): what the
village already knows about a Producer counts as sign for the win-plan
errand. That means announced dens, "at Haven's door", and "within reach of
the woodlot/yard". They use the same winPlanNoteSighting/meetSignNote path.
Sign is as old as the sighting, and a den holds while the den exists.

## Run

- BASE d87b5c7861 vs KNOWN fa9df70f4a: 64 fresh seeds (27501-27564), 150
  days, playloop.
- One collector (BASE's scripts). The observer and contract digests match.
- A read-only counter hook (hook.js) counted hearth-cold nights, Producer
  raids and Producer sign notes.
- Run by run.sh under SIM-QUEUE line 16.
- summary.json.gz holds the panel comparison and the per-case counters.

Process fault: the runner was started twice (a detached first attempt
survived). For part of the run two copies ran side by side: up to 12 node
processes, holding two lock slots. Both released their locks. Cases are
deterministic per process, so the results are not affected, but the queue's
process cap was broken.

## Panel (BASE -> KNOWN)

- Table wins 59 -> 57 of 64. Seeds 27527, 27550, 27562 and 27564 lost a win;
  27532 and 27552 gained one.
- Bearer deaths 8 -> 11. Seed 27505 went 0 -> 3, 27559 2 -> 3, 27562 1 -> 0.
- Havens lost 2 -> 3 (seed 27550, village-lost).
- Table entry 61 -> 59.
- National access 43 -> 46.
- Hunger, hydration, gear and class access: no signal.

## Producer meetings (hook)

- Producer contacts noted by the people who had them: met 165 -> 313, evaded
  18 -> 26, gave room 10 -> 35.
- Runs with any Producer contact: 44 -> 51. Days with one: 122 -> 184.
- w5seek contacts 35 -> 138.
- Errand launches aimed at sign: 46 -> 114. Stale-sign voices 18 -> 0.
- Known sign noted: near-haven 1016, den 1484, door 3. These are noted
  sightings; one sign is refreshed per place.

## Hearth and raids

- Hearth-cold nights 537 -> 577 (+7%). Almost all are the muster cause
  (536 -> 576).
- Producer raids (a den raid with a wave-5 raider): 0 -> 2, both in seed 27559.

## Seed 27106 re-trace

- On the KNOWN root, 27106 takes the lesser seat on day 99-100. That seat
  needs a Producer faced.
- The C45 run on the old root never faced one in 155 days.
- The KNOWN root also carries C37 (strength 3), and the run's story differs
  from day 15 onward. So the re-trace shows the seat is reached, but not by
  this change alone.

## Open

- The wins, bearer-death and Havens-lost slips are not yet explained. On
  three of the four lost-win seeds and on 27505, Producer contacts rose.
  Whether the meetings caused the deaths is not shown; it needs per-seed
  traces.
