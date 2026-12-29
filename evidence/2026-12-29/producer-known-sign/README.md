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

## The seat errand (lead's call 2026-12-29; 25a46abb52, narrowed in 29d037534e)

One errand rule reads the seat's missing list (table.js lesserShort):
seatErrand, seatNeedWaves and seatLacksKind in win-plan.js. Sign is kept and
walked to only for a kind the seat still lacks (the kind's wave leg is short
and the kind is not in wavesFaced). Once the Producer leg is met, a plan
whose seat is short only of w3/w4 keeps seeking those waves (plan.seekWaves),
through the same sign path: known sign first, otherwise ranging, and the
sign ground picks from the sign's own wave. A lesser seat seeks a second
Producer; with no seat and only w5 short, FIRST PRODUCER as before.

The first form (25a46abb52) armed whenever every lacked term was a wave leg,
before any Producer was met. A plan trace of 63104 (queue line 25) showed it
turned ordinary hunt plans into errands from about day 77 (errand departures
14 to 3; the run sat at [w5] to day 201). Its holdout (line 22) was stopped;
its BASE panel is reused. The narrowed form (29d037534e) leaves plans alone
until the Producer leg is met.

### Holdout (queue line 27)

64 fresh seeds 27601-27664, 150 days, playloop, d87b5c7861 vs 29d037534e,
one collector (the same BASE checkout runs both). Script seat-run3.sh;
summary seat-summary.json.gz (panel rows, compare, hook counts). Decision
review_required.

| Measure | BASE | SEAT2 | Status |
|---|---:|---:|---|
| Table win rate | 0.8906 | 0.9688 | change_watch (57 to 62 wins) |
| Table entry | 0.9375 | 0.9844 | no signal |
| National scale access | 0.7813 | 0.7188 | regression_signal |
| First bearer survives d30 / d60 | 0.9688 | 0.9688 | no signal |
| Player deaths per run | 0.1094 | 0.1094 | no signal |
| Community loss | 0.0156 | 0 | no signal |
| Hungry NPCs | 0.1202 | 0.1116 | no signal |
| Mean game days | 115.0 | 109.0 | |

Every other panel row shows no material signal. Wins: 6 gained (27617, which
lost its Haven on BASE; 27619 and 27658, table-downgraded on BASE; 27624,
27632 and 27664, which never sat on BASE), 1 lost (27606, below). Of the 56
seeds won on both, SEAT2 sits earlier in 29, later in 11 and on the same day
in 16; median sitting day 103 to 99. First-bearer deaths 4 to 5 (27619's
bearer died on day 104 and the run still won).

**National access.** The four lost national-rank seeds (27601, 27623, 27650,
27655) all won on both roots and won 16 to 30 days earlier on SEAT2 (106 to
90, 155 to 126, 112 to 92, 123 to 93). They end at regional rank because the
run ends before the rank rises. The panel reads rank at the end of the run,
so an earlier win lowers it. No seed lost national rank and also took longer.

**Hook counts** (read-only hook, all 64 seeds): Producer contacts 193 to 155,
muster hearth-cold nights 358 to 380, Producer raids 2 to 0, party
departures 815 to 633. 96 of the 380 cold nights are 27606's.

### 27606, the lost win (queue line 30)

A day-by-day plan trace (seat-plan-hook.js, seat-27606-plans-*.jsonl.gz) on
both roots. The runs match to day 87, when both sit short of [w5, crises].
On BASE a crisis is met on day 92, then the Producer on day 95, and it sits
on day 100. On SEAT2 the Producer is met on day 99 first. The plan stands
down on day 118 with the seat short only of crises. Nothing seeks crises,
so the run reaches the 272-day observation cap without sitting. It musters
against the Producers it already knows (30 contacts, 96 cold nights) and
does not travel to them: errand departures 9.

### Re-traces (seat-retraces.txt.gz; BASE sitting day to SEAT2)

| Seed | BASE | SEAT2 | Where SEAT2 waits |
|---|---|---|---|
| 27505 | 132 | 111 | |
| 27550 | 116 | 273 | [w3, crises] d95-152, then [w3] d152-271 |
| 27562 | 174 | 88 | |
| 27564 | 161 | none by d235 | [w3, w5] d90-219, then [w3] |
| 63104 | 126 | 188 | [w4, w5] d128-185 (the first form: 202) |
| 63111 | 116 (full) | 119 (lesser) | |
| 63120 | 120 | none by d263 | [crises] from d107 |
| 63129 | 130 | 98 | |
| 63146 | 141 | 93 | |
| 63157 | 107 | 95, table-downgraded | |

In 63120 the repeated "cancellation vDie" fights after day 127 are another
village's unarmed aid party (aid:village_1), not Haven's people.

### Which crises the seat counts (queue line 31; the world lane's question)

The lesser seat needs 2 crises weathered (table.js: the keys of
progState().crises; fireCrisis fires each kind once per run). A read-only
hook (seat-crisis-hook.js) logs each noteCrisis by kind and day. It ran on
the 11 re-trace seeds on both roots (seat-crises.txt).

- Only four kinds ever fire: schism (an exile from Haven, betrayal.js), breach
  (a fight inside Haven or at its gate), first-grave (the first burial) and
  hunger-winter. The siege and blood-on-air never fire in 22 runs.
- Schism fires in 20 of 22 runs; only 63120 has none, on either root. It
  falls on the same day on both roots in every seed but 63111 (98 on BASE,
  92 on SEAT2), between days 18 and 98. It is the first or second crisis in most runs. Breach is
  the other early one. This trace does not record whom Haven exiled or why,
  so it cannot say whether these schisms are the refugee vote-outs the world
  lane found.
- The two stalls on the crisis leg (27606 and 63120 on SEAT2) each have one
  crisis. On BASE the second was first-grave: Haven's first burial, on day 92
  and day 119. SEAT2 had no early death, so it waits for one. So for the
  crisis leg the seat leans on an accident, as the world lane suspected:
  someone in Haven dying, or someone exiled. It is the same as the blind
  ranging that used to find wave kinds. No bar has been changed.

## Open

- **Crises.** The stalls left are the crises leg (27606, 63120, 27550's
  first wait), which the errand does not read: the rule covers wave legs
  only, as asked.
- **Slow wave-3 legs.** 27550 and 27564 wait 70 to 120 days at a lone [w3]
  with the w3 errand armed. Not yet traced: either few unfaced wave-3 kinds
  are left to meet, or no sign of one is heard.
- **27564's [w3, w5].** With w5 short and another term also short, no errand
  arms, by the narrowing. BASE met a Producer there by ordinary ranging.

## goals-eval on 29d037534e (queue line 30)

`node scripts/goals-eval.js --par 6` on the frozen SEAT2 root, with the
default screen and confirmation seeds. It missed four goals on the screen
that the baseline met. On confirmation, three of them are met: food-limits
(capable), food-solution-power (playloop) and skills-make-or-break
(capable). food-limits (playloop) misses on the confirmation seeds too
(residentDaysGain -0.042; met in 27.9% of resamples; the interval reaches
the threshold). The knowing lane's tip (residentDaysGain -0.029) and
field/feed (-0.086) get the same verdict, and the long and field r11 trees
meet it. There is no goals run of d87b5c7861 itself, so this is recorded as
not attributed rather than as clear of this change.
