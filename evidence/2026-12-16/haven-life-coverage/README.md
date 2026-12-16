# Play-loop bot coverage of Haven's evening, the field stores, loot and the Table (2026-12-16)

`node scripts/playloop-haven-coverage.js run --seeds 31201-31216 --days 60 --par 2 --out DIR`
(one harness per child process; non-goal seeds). `coverage.md` is the
table; `runs.jsonl.gz` holds each run's counters, snare and loot ledgers,
the havenLife log and the Table state.

16 runs, mean last day 70.4, 11 runs over (Haven fallen or the bearer
dead), 0 bot errors.

What fires and whether it works:
- Evening asks: 18 kinds fired. Every ask answered went through the engine
  (answered ok = the classic function ran) except 2 lingerer answers.
  Most common: applications (717, the bot accepts only with food to spare),
  shelter (347), relief (228), stage beats (163), aid (155), lingerers
  (141). Rare: succession (2 seeds), raid defence (2), aid begging (2),
  fold (1), counter (1). Never fired in these runs: kin, road village,
  watchers, war party, national court, the switchboard, relay scenes,
  justice, link crises (their engine triggers did not come up in 60 days).
- Haven's people: comfort 646/647, use-names 456/470, ask 233/233,
  confront 216/244, ask about 179/181, give 123/123, amends 63/68,
  mediate 25/86, errands 4/4; 205 conversations with 1,226 replies.
  A press that is not ok is the engine's refusal in its own voice (a
  mediation the pair will not take, a use-name already given).
- Gatherings: feasts 103/106, shelter 73/73, buy-out 49/49, capstone
  16/16, famine relief 26/26; proposals to neighbours mostly refused in the
  engine's voice (understanding 1/71: it needs regard and a 1,500 kcal
  feast; covenant 1/27; trade 0/34, countered or refused; ask-a-bow 6/10).
- Snares: the bearer set 27 snares in 11/16 seeds (offered 81 times; it
  needs a snare or a known recipe and materials) and collected 85 catches;
  no refusals off the wild (the bot only offers in the wild). Other havens
  took home 706 catches in 16/16 seeds; 8 catches were stolen from the
  bearer's snares (6 seeds); the bearer robbed 1 (of 11 offered), not seen.
- Stashes: 86 buried (15/16 seeds), 63 dug up (14/16).
- Loot: other havens or Haven's people away reached 35 spots first (16/16
  seeds); the bearer took 12 tracked spots (10/16).
- Titans: the muster ask fired 40 times in 12/16 seeds; Haven committed
  28 times (11 seeds).
- The Table: set and offered in 2/16 seeds (6 evenings); the seat was
  ready twice (seed 31210) and the bot's Table judgment waited both times;
  no seat taken, no Table played in these runs. The Table's play-loop path
  is proven by test-table-evening.js and the phone proof, not by this sim.
