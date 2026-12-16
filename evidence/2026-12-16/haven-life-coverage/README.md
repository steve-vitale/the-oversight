# Play-loop bot coverage of Haven's evening, the field stores, loot and the Table (2026-12-16)

`node scripts/playloop-haven-coverage.js run --seeds 31201-31216 --days 60 --par 2 --out DIR`
(one harness per child process; non-goal seeds). `coverage.md` is the
table; `runs.jsonl.gz` holds each run's counters, snare and loot ledgers,
the havenLife log and the Table state.

This is the second run, at commit 03921d6104. The first run (same seeds)
showed that no link ask or link gathering ever fired: havenLife.js read
Haven's links from a field that does not exist. Fixed in 03921d6104
(villageLinks, as the classic panel reads them); the numbers below are
after the fix.

16 runs, mean last day 68.9, 9 runs over (Haven fallen or the bearer
dead), 0 bot errors.

What fires and whether it works:
- Evening asks: 20 kinds fired, every answer went through the engine.
  Most common: applications (673, the bot accepts only with food to
  spare), shelter (327), relief (197), stage beats (164), aid (113),
  lingerers (98), petitions (68), a link's call (44 in 16/16 seeds), titan
  musters (54). Rare: succession, raid defence, aid begging, counter-offers,
  the national court (1). Never fired in these runs: kin, a road village,
  a war party, the Watchers, the relay's keeper and scenes, justice; each
  is staged and answered through the engine in test-haven-talk-asks.js.
- Haven's people: comfort 522/524, use-names 418/427, ask 247/247,
  confront 232/267, ask about 207/209, give 139/139, amends 53/54,
  mediate 24/85, errands 4/4; 242 conversations with 1,433 replies. A
  press that is not ok is the engine's refusal in its own voice (a
  mediation the pair will not take, a use-name already given).
- Gatherings: feasts 102/103, grain to a link 93/106, shelter 72/72,
  buy-out 49/49, famine relief 44/44, capstone 16/16, repay 6/6, aid
  requests 5/5, ask-a-bow 12/15; proposals to neighbours mostly refused
  in the engine's voice (understanding 3/58: it needs regard and a 1,500
  kcal feast; covenant 2/33; trade 2/30).
- Snares: the bearer set 24 snares in 11/16 seeds (offered 54 times; it
  needs a snare, or a known trap recipe and its materials) and collected
  86 catches; no refusals off the wild (the bot only offers in the wild).
  Other havens took home 751 catches (16/16 seeds); 9 catches were stolen
  from the bearer's snares (3 seeds); the bearer robbed 2 (of 9 offered),
  never seen.
- Stashes: 89 buried (15/16 seeds), 65 dug up (15/16).
- Loot: other havens or Haven's people away reached 37 spots first (16/16
  seeds); the bearer took 11 tracked spots (9/16).
- The Table: set and offered on 73 evenings in 4/16 seeds; the bot's Table
  judgment (policies/table-judgment.js) waited every time, so no seat was
  taken and no Table was played in these runs. The play-loop path to the
  Table is proven by test-table-evening.js and the phone proof, not by
  this sim.
