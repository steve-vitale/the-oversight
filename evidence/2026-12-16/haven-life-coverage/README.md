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

## 120 days on the merged branch: the Table played to its end (coordinator's call 3)

`node scripts/playloop-haven-coverage.js run --seeds 31501-31516 --days 120 --par 2 --out DIR`,
three times, changing only the play-loop bot's last-chance rule
(scripts/policies/playloop.js tableLastChance; the shared judgment,
policies/table-judgment.js, is unchanged in all three):

| bot | Tables played to the end | runs won at the Table | last-chance seats | mean last day | files |
|---|---|---|---|---|---|
| waits for the shared judgment (the roster-drop rule never fired) | 5/16 | 4/16 | 0 | 88.1 | `coverage-120d-wait.md`, `runs-120d-wait.jsonl.gz` (at 7cd11588b) |
| also sits at the first empty bins | 9/16 | 2/16 | 7 | 79.8 | `runs-120d-first-empty-bins.jsonl.gz` (at 0d8e00a36) |
| also sits on the scattering clock's last night (kept) | 8/16 | 4/16 | 3 | 88.1 | `coverage-120d-last-night.md`, `runs-120d-last-night.jsonl.gz` (at d30c5938f) |

Why the bot never sat before: on 60-day runs (above) the Table is not yet
set for most Havens (winDayFloorOk) and the shared judgment waits for a
door at the bar or day 125. Over 120 days on the merged branch it does sit
(5 seats, 4 wins: beloved x3, feared), but Havens with a ready seat still
fell to the scattering with full rosters (31506: 38 people, empty bins,
none lost the week before), which the roster-drop rule never saw. Sitting
at the first empty bins played more Tables but lost two the waiting bot
won later (31502, 31511 recover from empty bins). Sitting only on the last
empty night before the scattering plays three more Tables (all three lost
at the Table, by Havens that would have scattered that night) and keeps
every win: Table wins with the play-loop bot are 4/16 at 120 days (paths
beloved x3, feared x1; witness and feared Tables lost). In 31506 the seat
was not ready on the last nights (tableEntryBlock names one of: a contest
under way, an encounter, or no reach to Haven's stores), so that Haven
still scattered.
Tested by test-table-last-chance.js (mutants table-last-chance-never,
table-last-chance-last-night-ignored).
