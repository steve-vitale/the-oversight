# Manioc raw rule: terms, written before any run (w11 2026-12-26)

The lead's call, 2026-12-26, recorded as an agent decision, not Steve's words.

## The fault
Bitter manioc was the only manioc with no raw risk. Eaten raw from the pack
it gave its full 350 kcal and harmed 0 of 200 bites. It had no marker and no
warning (D:/owtmp/w11/manioc/probe.js, before the change). Sweet manioc
harmed 50 of 200 bites (mustCook {0.25, 8}) and Sahel cassava 51 of 200.
Plain cooking made Sahel cassava "Safe now", although its own preparation
says peel, soak and ferment in changed water, then cook.

## The change (agent/w11-manioc, from lead/next 43896740df)
- A plant whose data names a detox carries the undetoxed raw risk:
  {p 0.35, dmg 12, note "not detoxed (cyanide)"}, B's numbers, as the
  starting candidate. It has the same shape as sweet manioc's rule. It has
  no needsCooking, so no Cook is offered and the fire does not clear it.
  detoxFood is what clears it.
- Bitter manioc's detox carries "dangerShows": "learned". Its danger shows
  on the item only once the eater has learned it: made ill by it, or knowing
  the plant at codex L2 (taught, watched or practised). It is never shown at
  identification.
- Sahel cassava gets a detox block from its own preparation (soak, ferment,
  roast into garri; days and ticks as bitter manioc's). Its raw danger shows
  at identification, as before, now naming the detox.
- Cassava's cooking class is tuber (cooking.json), not greens. Its root
  form "tubers" fell through to greens, which gave the leaf-greens cook line.
- The doubled article ("the a woody shrub") was my probe's artefact: the
  probe built an item marked known for a plant the codex did not know.
  Searching 24 real 120-day runs found no such line, so nothing was changed.

## Arms
- O: lead/next 43896740df.
- N: 43d5c0c2a3, the manioc commit.
- Both arms carry the measuring bots at d058ce808c (e46042fc01 plus capable's
  stand-home) as the same uncommitted overlay. It is identical on both arms
  (git diff a84b4bce75 d058ce808c -- scripts/policies; lead/next has no
  policy change since a84b4bce75).

## Runs
- Policies capable and playloop, 120 days.
- Amazon (sa_amazon: bitter and sweet manioc): seeds 728101-728116.
- Sahel (africa_sahel_savanna: cassava): seeds 728201-728216.
- 128 runs in all, at most 3 node processes. None are goal or confirm seeds.
- Probe v6 (armprobe6.js): probe v5's food read, with the grain hooks keyed
  on the three manioc ids. Raw means not detoxed and not cooked. It adds
  counter eats and the codex's learned state at the end.

## Read before the runs
- Exposure: pairs where the bearer or the village met manioc at all.
- Manioc harm: bearer bites harmed, villagers ill with manioc.
- Detox: player detoxes.
- Guards, per policy, N minus O with a 95% interval over the pairs:
  resident-days, lost Havens, bearer deaths, wins.
- If a guard fails (resident-days falls past its interval, or lost Havens
  or bearer deaths rise), it is reported with old and new. No number is
  changed on these seeds. A different candidate would be judged on fresh
  seeds, and only on the lead's call.

## Checks before the runs
Quick on 43d5c0c2a3 under load: the known receipt failures (measurement
comparison, proof-update, workflow, phone-frame). Every timeout passes when
run alone. test-capable-greedy-20261015 fails 11/13 the same way on plain
lead/next 43896740df, so it is not this change.
