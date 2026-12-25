# Ledger supply: what the seat ledger was last waiting for, and whether the world held it

w13, 2026-12-24/25. A read-only count. No game change and no tuning. Nothing
here was run on goal seeds (5001-5016), confirm seeds (50101-50164) or 76001-76064.

## Question

When a run hasn't set the Table yet, what is the last thing the seat ledger is
still missing? While that was the only thing missing, did the game actually
put it within the player's reach?

## Runs

- Roots: L5 = 492ed13d6d, B5 = 775709b1d2 (exported trees). Their src differs
  only in fieldFights.js, game.js, villager-agency.js and win-plan.js.
- Policies: capable and playloop. Seeds 77001-77064. 120 days, landing varied,
  mode screen.
- 256 jobs. 254 runs are counted here: two playloop runs left no rows, one
  per arm.
- Collector: a read-only daily probe (scratch `ledgerprobe.js`). Each daily row
  records:
  - what the ledger still lacked;
  - for each wave it still lacked: unfaced monsters of that wave on the board,
    and how many of those stood on ground the player had seen;
  - crises weathered;
  - roaming monsters and the roaming cap.
- Analysis: scratch `ledgercount.js`. It takes the final stretch of days in
  which the missing set stayed the same as on the last day.
- Raw per-seed output stays outside the repo. `summary.json.gz` holds one
  derived record per run plus the per-arm totals.

## Results

| arm / policy | runs | set | not set | last item missing (runs) |
|---|---|---|---|---|
| B5 capable | 64 | 61 | 3 | w5 14, w4 2, crises 2 |
| B5 playloop | 63 | 50 | 13 | w5 25, w4 7, w2 7, w3 4, crises 2, rank 1 |
| L5 capable | 64 | 59 | 5 | w5 12, crises 3, w2 1, w4 1 |
| L5 playloop | 63 | 50 | 13 | w5 25, w4 10, w2 8, w3 4, crises 1, contests 1, rank 1 |

- **Not set:** 34 runs never set the Table: 26 playloop and 8 capable.
- **What was last missing, all 254 runs:** a wave in 111 runs, crises in 8.
- **What was last missing, the 34 unset runs:**
  - A wave in 29. In 27 of them waves were the only gap; in the other 2 rank, and in one also contests, were missing too.
  - Crises alone in 4: B5 capable 77014, B5 playloop 77040, L5 capable 77006, L5 capable 77015.
  - Nothing in 1. L5 playloop 77062 completed the ledger on day 98, and the run ended on day 99 before the Table was set.

### Waves

Across the 34 unset runs there were 800 item-days on which a wave was the last
thing missing:

- On 718 of them, an unfaced monster of that wave was somewhere in the world.
- On 598 of them, one stood on ground the player had seen.

So the wave usually existed, and the stall was in meeting it.

Some runs had no unfaced monster of the missing wave anywhere in the world for
the whole final stretch. The longest:

| run | dry days | notes |
|---|---|---|
| L5 playloop 77044 | 60 | set on day 195 |
| B5 playloop 77026 | 26 | |
| B5 playloop 77045 | 15 | |
| B5 playloop 77009 | 13 | set on day 91 |

Four more such runs were dry for only 1 or 2 days.

### Crises

In all 8 crisis-last runs, the crisis count stayed flat for the whole final
stretch: 7 to 51 days with no new crisis.

- Four of the 8 never set the Table: B5 capable 77014 (33 days), B5 playloop
  77040 (51), L5 capable 77006 (22), L5 capable 77015 (31).

Cause: fireCrisis fires each of its six kinds at most once per run, and only
from misfortune. Aid crises at a neighbour's door don't count.

## Proposals sent to the lead (agent decision)

- **A.** Word of dangerous things seen, from the people who saw them.
  - Status: the lead asked for it to be built on its own branch.
- **B.** Unmet roaming monsters move on, which frees the cap, and neighbours
  tell of old-wave kinds.
  - Status: waits.
- **C.** Crises that Haven helps weather at a neighbour or at its door count
  once per kind.
  - Status: to be designed against agent/w5-pressure's 3-to-2 change; not
    built.

## Caveats

- These are bot runs. The bots see a price no player sees (KNOWN FAULT), so
  any win counts in these runs carry that fault.
- The count here does not depend on wins.
