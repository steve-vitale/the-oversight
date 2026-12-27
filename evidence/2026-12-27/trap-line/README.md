# The trap line, measured on its own (w5, 2026-12-27)

Agent decision on the lead's order; not Steve's words. What it does is in
docs/OPEN-QUESTIONS.md, row "w5 a real trap line, and traps that work on every
land". Two causes are measured together (the lead's decision, 2026-12-27), so
a difference here cannot be laid at either one's door by this 16 alone:

**Cause A, the residents' line.** A resident's trap food is what their own
standing wires held, off the land, and their trip is weighed by the meat it
should hold, not a fixed pull of 1.6. Only runs with a resident who knows the
wire can feel it.

**Cause B, traps that work on every land.** The snare and pit named eastern
woodland animals only, so elsewhere no trap could hold anything, whoever set
it. Now a trap takes that land's animals. This also changes the bearer's traps
and the neighbours', in runs with no trapper at Haven too.

The counts beside the rule keep them apart as far as counts can: trap trips and
what they brought are A (with B deciding what a wire can hold); the bearer's and
the neighbours' catches are B alone.

## What to expect (written before any run)

- It is not expected to fix hunger, and may bring less trap food than before.
  The old roll paid 100 to 400 kcal four trips in ten out of nothing. A line on
  squirrel ground holds about 60 kcal of meat a wire, and only from animals
  that were there.
- With 1.6 no longer fixed, trappers may go more often or less. In two short
  looks on seeds outside the 16 (86435 and 86452, 40 days, before the last
  changes) one trapper made 4 trips and brought 376 kcal in all; the other seed
  had no trapper.
- Neighbours' snares hold something in more regions, so they may eat a little
  better and small game near them may thin. In test-person-trust's one seed that
  alone moved residents' errands (hunts 11 to 16).
- If few runs have a trapper, the 16 says little about cause A. If so,
  that will be said.

## Terms of the 16, committed before the first run

- Base: 2d937e6f3b (lead/next), src/, index.html and sw.js, with scripts/ from the arm.
  Arm: d969edee9d, which has 2d937e6f3b merged in, so both carry the
  garden speed fix. The same bot, harness and reader files in both.
- Bots playloop and capable, seeds 91101-91116 (registered by the lead),
  125 days, varied landing: 64 runs. Not goal seeds (5001-5016), not confirm
  seeds (50101-50164). Nothing is tuned on them.
- These terms were first committed at 599ca93dbf against an older base; the base
  moved, on the lead's order, before any of the 64 runs.
- Read once, when all 64 are in. A run that crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is
  wholly below zero for resident-days, or wholly above zero for lost Havens.
- No harm at 16 is not proof of none. The interval is reported either way, with
  how large a loss it still allows. No gain is claimed on 16.
- Beside it, no verdict: days someone at Haven knows the wire; trap trips and
  how many brought food; snared and pit kcal a day; which animals; wires set and
  taken up; the neighbours' and the bearer's catches; small game within 2 tiles
  of Haven; all food into the stores; nights under 60% of need; deaths; days; wins.
- Tracers only read the game. By sha1: trace6.js 9bb72cd20b, t62.js c4a86520b4,
  run-tl.sh 39596f068e, read-tl.js fe84c54319. The reader refuses until all 64 are in.

## Result of the first 16 (read once, 2026-12-27): held

By the rule as written, no harm shown. It was not taken as safe, because all
four lost Havens in the arm starved out the same way and none in the base did.

| | capable | playloop |
|---|---|---|
| resident-days, arm minus base | -6 [-126, +85] | -180 [-443, +34] |
| lost Havens | 0 to 2 of 16, +0.13 [0.00, +0.31] | 0 to 2 of 16, +0.13 [0.00, +0.31] |
| deaths | -0.13 [-1.19, +0.94] | -0.63 [-2.75, +1.63] |
| nights under 60% of need, points | -0.5 [-4.2, +2.0] | -2.7 [-6.7, +0.1] |
| trap trips a run (that brought food) | 5.0 (0.9) | 13.3 (2.6) |
| neighbours' catches a run | 6.3 to 38.6 | 7.3 to 37.5 |
| bearer's catches a run | 0 to 8.8 | 1.6 to 10.7 |

Runs, one line each: runs-16.json.gz.

### The four losses, traced

Both arms were run again with the neighbours' snare night drawing from its own
stream, so that a catch there no longer moves everybody else's draws.

- **capable 91110, 91116 and playloop 91101:** nobody in the lost runs made a
  trap trip. With the separate stream none of the three is lost. On 91110, on
  one such stream the neighbours caught 7 animals and all 22 days of both arms
  read the same, line for line (3,487 lines); on five streams and nine nudged
  base runs it was never lost. So these three are not shown to come from the
  trap line. That is not proof that nothing does.
- **playloop 91107: a real fault, cause A.** Lost on day 78 again on the
  separate stream. Trappers made 214 trips; 19 brought food, 248 kcal a trip on
  average, where a foraging errand brought 573. In the last full week before it
  fell, 76 of 230 food trips went to the wires. A trapper learned how big a
  catch was, never how often the wire was empty, so each trip still promised
  about 1,640 kcal. The base was itself close to empty from day 58.

### The change

A trapper now remembers what share of a line's promise their walks have found,
their own first, else what Haven's trappers have found, by the same averaging
as every other food trip (foodStore.js noteFoodReturn). No new number.

## Terms of the second 16, committed before its first run

- The lead's order: "fix it and rerun the 16 on 91101-91116."
- These seeds found the fault, so this checks the fix; it is not an
  independent confirmation. That needs seeds of its own.
- Arm: e6d1cb2d88. Base: the 32 base runs above, not run again: the base's code,
  bot and harness have not changed, and 91110 was seen to repeat exactly.
- Same bots, days, tracers, reader and harm rule as the first. Read once, when
  all 32 new runs are in.
- Beside the rule, and named now: how many Havens are lost by three empty
  nights (4 in the first arm, 0 in the base). Two or more is reported as
  unresolved whatever the interval says, and each is traced.
- Kcal a trap trip and trips that brought food are read against the first arm.

## Result of the second 16 (read once, 2026-12-27): HARM. Not to be merged as it stands

| | capable | playloop |
|---|---|---|
| resident-days, arm minus base | +6 [-114, +95] | **-223 [-489, -8]: harm by the rule** |
| lost Havens | 0 to 2 of 16, +0.13 [0.00, +0.31] | 0 to 1 of 16, +0.06 [0.00, +0.19] |
| deaths | -0.44 [-1.50, +0.63] | -0.69 [-2.69, +1.00] |
| nights under 60% of need, points | -0.8 [-4.4, +1.7] | -5.1 [-10.9, 0.0] |
| won | -0.06 [-0.38, +0.25] | -0.19 [-0.44, +0.06] |

Three Havens still starve out (capable 91110 and 91116, playloop 91101), so that
count is unresolved too, by the line set beforehand. They are the three traced
above, with no trap trip in them. Playloop 91107 is no longer lost.

**The trappers' fault is mended:** 98 trap trips across the arm, not 293.

**What the harm is: fewer people come to live at Haven.** Hunger and deaths did
not rise. Looked at after the read, so a trace and not a test:

| playloop pairs | resident-days, arm minus base | people accepted at the gate, base to arm |
|---|---|---|
| 11 where the neighbours caught at least 5 more | -2,337 in all | 108 to 40 |
| 5 where they did not | +475 in all | 9 to 16 |

People ask to join when their own village starves or runs short (membership.js
applicantMotives). Neighbours whose snares now hold something run short less
often. That is cause B, and it fits; it was not switched off alone to prove it.

**And the neighbours' snare meat is counted twice.** simVillageDay already
covers "ranging, traps, and work the sim doesn't map" with up to 60% of a
village's need a day; the snare's catch (havenSnareDaily) comes on top. It
is also added as the whole animal, where Haven's own trappers count the meat
(workFood.hunt.meatShare, 0.6). In the eastern woodland it has been so all along
(46 to 66 catches a run in the base); elsewhere the snares held nothing, which hid it.

Runs: runs-16b.json.gz.

## The lead's choice, and the third 16: terms committed before its first run

The neighbours' snare catch now counts inside the food they already get; it
adds nothing to their stores (docs/OPEN-QUESTIONS.md, "w5 a neighbour's snare
catch is part of the food they already get"). Robbing the snare costs them its
meat (60%).

- What to expect: neighbours in the eastern woodland lose the extra they always
  had, so they run short more often and may send more people. Elsewhere they
  stand about where the base has them.
- Base: 0a90c60774 (lead/next), src/, index.html and sw.js, with scripts/ from
  the arm. Arm: 2465441c9b, which has 0a90c60774 merged in.
- Bots playloop and capable, seeds 92301-92316 (registered by the lead, never
  run before), 125 days, varied landing: 64 runs. Not goal or confirm seeds.
- Harm rule, reader and tracers as in the first 16. Read once, when all 64 are in.
- Two or more Havens starved out in the arm, by three empty nights, is
  unresolved whatever the interval says. The base's count stands beside it.
- Beside the rule, named now: people accepted at the gate in playloop, split by
  whether the neighbours caught 5 or more animals above the base's run.
- If it passes, the confirm is on 91901-91916, with terms of its own.

## Result of the third 16 (read once, 2026-12-27): no harm by the rule, but UNRESOLVED by the count of lost Havens

| | capable | playloop |
|---|---|---|
| resident-days in the shared window, arm minus base | -31 [-132, +54] | +32 [-144, +224] |
| lost Havens, base and arm | 2 and 2 of 16, 0.00 [0.00, 0.00] | 1 and 1 of 16, 0.00 [-0.19, +0.19] |
| resident-days, whole run (not the rule's measure) | **-101 [-209, -4]** | +54 [-124, +252] |
| deaths | +0.31 [-0.50, +1.13] | +0.69 [-0.44, +1.75] |
| nights under 60% of need, points | -0.8 [-2.1, 0.0] | -0.9 [-3.0, +0.4] |
| won | +0.19 [-0.19, +0.50] | -0.06 [-0.25, +0.13] |
| trap trips a run (that brought food) | 0.9 (0.1) | 2.1 (0.3) |

Three Havens starved out in the arm, and three in the base. The line set
beforehand was two or more in the arm, so this is unresolved. The confirm on
91901-91916 has not been started.

**People accepted at the gate, playloop (named beforehand):** in the 11 pairs
where the neighbours caught at least 5 more, 12 to 19; in the other 5, 36 to 44.
The fall seen in the second 16 (108 to 40) is not there. Resident-days in those
11 pairs still sum to -883, and to +199 in the other 5; capable reads -685 over
9 and +626 over 7. Not tested; it is reported because it leans the same way.

**The three losses in the arm, traced after the read:**

- capable 92302 (Amazon, wet season) and capable 92312 (Europe, winter): the
  base loses both too, on day 12 and day 8. The arm lost them on day 18 and
  day 8.
- playloop 92312, the same winter start: lost in the arm on day 13, standing in
  the base. Run again with the neighbours' snare night on its own stream, it
  turned round: the base was lost on day 11 and the arm was standing past day
  50, on each of four streams. (The neighbours caught nothing in the base there,
  so its four runs are one run.) With Haven's own trap trips switched off, the
  arm was lost on day 11 as well. So this start is on the edge with or without
  the line, and the loss is not shown to come from it. That is one start, not
  proof for others.

**Something to watch:** on that start one trapper's first trip promised 9,612
kcal a part of the day, because a pit is judged by the mean meat of every
animal of the region it could hold. It is taken once or twice, and then the
walks teach them otherwise.

Runs: runs-16c.json.gz.

## The confirm: terms committed before its first run

- Seeds 91901-91916 (registered by the lead, never run before), bots playloop
  and capable, 125 days, varied landing: 64 runs. Not goal or confirm seeds.
- Base: 0a90c60774, as in the third 16. Arm: the game as measured there
  (src of 2465441c9b; only docs have changed since).
- Harm rule, reader and tracers as in the first 16. Read once, when all 64 are in.
- **The count of lost Havens, clarified by the lead (agent call, 2026-12-27).**
  A starved-out Haven counts only when the arm loses it and the base keeps it,
  same bot and seed. Two or more of those is unresolved, whatever the interval
  says. This clarifies the lead's earlier wording ("two or more starved
  Havens"), was fixed before any run of this confirm, and is not applied back
  to 92301-92316, which stays unresolved. Havens lost in both, or in the base
  alone, are listed beside it.
- **Watched, named now:** resident-days over the whole run, capable. If its
  interval is again wholly below zero, it is traced before any verdict.
- The gate split by the neighbours' catches (+5) is reported again, beside the rule.

## Result of the confirm (91901-91916, read once, 2026-12-27): PASSED its terms, with playloop close to the line

| | capable | playloop |
|---|---|---|
| resident-days in the shared window, arm minus base | +65 [-70, +206] | **-137 [-307, +3]** |
| lost Havens, base and arm | 3 and 1 of 16 | 1 and 0 of 16 |
| resident-days, whole run | +20 [-134, +187] | -158 [-388, +54] |
| deaths | +0.69 [-0.44, +1.94] | +0.25 [-1.75, +2.13] |
| nights under 60% of need, points | -0.6 [-1.7, +0.2] | +0.8 [-1.4, +3.3] |
| won | 0.00 [-0.25, +0.25] | +0.06 [-0.13, +0.25] |
| trap trips a run (that brought food) | 1.8 (0.8) | 3.5 (1.0) |

- **Lost Havens by the lead's count: none.** The arm lost no Haven that the base
  kept. One was lost in both (capable 91914, day 10); three in the base alone
  (capable 91903 and 91912, playloop 91915).
- Capable's whole-run resident-days do not lean below zero this time.
- **Playloop is not shown to be harmed, and not shown to be safe.** The interval
  stops 3 resident-days above zero and allows a loss of 307 out of 961.
  Both sixteens together, put together after the read and so no test: playloop
  -53 [-178, +74], capable +17 [-71, +104] over 32 pairs each.
- Gate, playloop: 31 to 37 accepted in the 12 pairs where the neighbours caught
  at least 5 more, 27 to 24 in the other 4. Resident-days sum to -849 and +26.
- The line itself is small: 84 trips in 32 runs, 29 with food, 1,369 kcal a trip.
  One pit made much of it (38 kcal a day in playloop, interval from 0 to 114).

Runs: runs-confirm.json.gz.

## Joined for merging, with a watch item

Trap line, traps caused and traps caused 2 are joined on agent/w5-traps-join
(the lead, 2026-12-27: all three pass their committed rule). **Watch in the
final 64: playloop resident-days.** The confirm read -137 [-307, +3], 3 short of
harm. It is not shown to be safe.
