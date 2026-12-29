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

## Per-seed traces (SIM-QUEUE lines 19 and 21)

The traces cover seeds 27505, 27550, 27559 and 27562 on both roots, and a
Table-seat trace of 27505, 27550, 27562 and 27564. They use trace-hook.js,
which is read-only; trace-analyze.js reads its output. The trace runs
reproduce every panel outcome (won, bearer deaths, Haven lost, days, village
deaths). Their state hashes differ from the panel's, because the hook adds
read-time state. The raw traces are in traces.tar.gz.

The lead's guess was that seekers go out before they are ready. The traces
do not show that: **no extra Producer meeting ended in a death.**

- Every errand meeting with a Producer ended in flight or evasion. Parties
  were 2-3 people at 70-100+ HP. The worst case was Moss, at hp 4 after the
  27505 rerun fights on days 101-103; he lived.
- The one Producer kill in these seeds is not an errand fight. Bill died to
  a spoiler in a field fight at Haven in 27559 on day 101.
- Under the old sign, most of these launches would have gone anyway, aimed
  blind. The aim under field accounts only was null for the 27505 day
  100-102 launches, most 27550 launches and all 27559 launches. Launches are
  not gated on sign.

The slips come through the Table. With known sign, the Producer leg (w5) is
met earlier or at the same time. The run is then left short of a different
lesser-seat leg, and nothing seeks that leg:

| seed | BASE | KNOWN |
| --- | --- | --- |
| 27505 | w5 met d130; sits d130 | w5 met d100; short [crises] d100-d165; sits d165 |
| 27550 | sits d114 | short [w3] (2 of 3 wave-3 kinds) from d121; famine scatters Haven d177 |
| 27562 | w5 d106, w4 2nd kind d172; sits d172 | w5 d95; short [w4] (1 of 2) to d240; never sits |
| 27564 | w5 d133, w3 d159; sits d159 | short [w3, w5] to d219, then [w3]; never sits |

In BASE, people with a wave-5 plan made many blind ranging trips: 17 in
27505, 26 in 27562 and 12 in 27564, against 6, 8 and 0 in KNOWN. Those trips
met the missing wave-3 and wave-4 kinds along the way. A walk aimed at a
known den meets only that Producer, and often meets the same one again. In
27505 the party met the rerun 7 times in 4 days, and in 27550 8 times. Once
w5 is faced, the plans stand down, and nothing goes out for a missing wave-3
or wave-4 kind.

**Bearer deaths.** All the extra bearer deaths come in the longer runs, to
ordinary animals:

- 27505: three bearers killed by lions, on days 124, 137 and 166, after day
  132, when BASE had already won.
- 27559: one bearer killed by a Bengal tiger on day 99.

**Havens lost.** In 27550, the village sat 56 days short of a third wave-3
kind, then the pantry ran empty and the village scattered on day 177.

**Why 27559 gets raids.**

- The run lasts to day 238. BASE won at day 142.
- A network_tower headliner (wave 6) was cast on day 147 and not killed by
  its deadline (day 157). It claimed ground at (5,5), next to Haven (4,4).
- Its den drew a brood that included a spoiler and a cancellation, both
  Producers.
- The den raided Haven on days 179 and 197. The tower was slain on day 215.
- The change does not send raids. The raids come from the run outliving
  BASE's win, until a late headliner claimed ground by Haven.

**Hearth-cold.** The extra hearth-cold nights (537 to 577) are all the muster
cause. They do not come in every seed: many seeds have fewer cold nights,
because they end sooner. The rise comes from a few longer runs: 27506 (35 to
88, the run 120 to 186 days), 27509 (0 to 45, 121 to 180 days) and 27559 (3
to 16).

**Across the holdout.** Of the 55 seeds won on both roots, KNOWN sits
earlier in 27, later in 16 and on the same day in 12. The median sitting day
is 101 on BASE and 98 on KNOWN. The losses are the tail where meeting the
Producer early leaves another leg unfilled.

## Open

- What this points to, not yet done: aiming at the freshest sign of a kind
  already faced adds nothing to the ledger, and the runs do not seek the
  lesser seat's other missing legs (a wave-3 or wave-4 kind not yet faced).
  The lead decides the fix; no gate has been added.
