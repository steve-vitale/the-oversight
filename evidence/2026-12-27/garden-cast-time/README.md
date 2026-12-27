# A resident's garden cast takes the bearer's cast time (w8, 2026-12-27)

**The fault (the lead's ruling: villagers and players are treated the same).**
- The bearer's garden cast moves their clock 16 ticks (cultivateGarden, `tickAction(16)`).
- A resident's cast took no time from their day at all; gsprobe7 found 971 resident casts in 32 runs, all of them free.

**The fix.**
- The cast time is now data: `gardening.json magic.castTicks = 16`. The bearer's cast reads it, and so does a resident's.
- **A resident's cast is owed** (`village.castOwed`), 16 ticks a cast.
- **Once a whole part is owed** (TICKS_PER_PART, 128 ticks; eight casts), the resident gives up the part they are in. This is `castHolds`, the same hold a moot puts on people, read in the same places:
  - resolveAssignments: no standing ask and no lead work that part;
  - isEngaged: so the brain does not start an objective with them;
  - gardenKeeperReady, and gardenKeeperWhy, whose words are "at the beds, the garden magic has taken this part of their day";
  - gardenMagicCasters.
- No dice. What is owed is saved and comes back on Continue.

## Terms of the 16, written before it ran

- **Question:** what does charging a resident's cast its time change? The answer is reported both ways; no tuning follows from it.
- **Roots:** frozen exports of
  - **baseline** lead/next aaaea4b231;
  - **candidate** agent/w8-cast-time (this change on aaaea4b231).
- **Probe:** gsprobe7, the same file on both roots (garden-plain-split/tools/gsprobe7.js), read only. Each export is verified against its commit with zero undeclared differences; gsprobe7.js is declared.
- **Seeds:** 91401–91416, the lead's choice; not goal seeds. Both bots (playloop, capable-answers), 120 days, SIM_LANDING=varied. That makes 32 runs per root, 64 in all.
- **Read, per bot, baseline against candidate:**
  1. resident-days (the probe's residentDays);
  2. lost Havens (villageLost, runEnd), and runs scattered or dead;
  3. garden kcal per person-day, net of seed and casting food, on booked labour and with every garden person-day counted whole (agg7, unchanged);
  4. as context: casts, held parts (`castHeld` events, counted by the probe's cast count times 16 / 128), harvests and garden kcal.
- Every metric is reported in both directions. A move is a prompt to look, not a verdict. A seed whose runs differ only in randomness after the first changed cast is the expected case: this change alters residents' days, so the world diverges.

## The 16 (run after the terms above)

- Both roots were verified against their commits with zero undeclared differences (tools/verify-base.json, verify-cand.json).
- All 64 runs completed. Raw output is in D:/owtmp/w8/ct16/out-base and out-cand. summary.json.gz holds every run and the comparison. Tools: chain.sh, one.sh and cmp.js; agg7.js is in garden-plain-split/tools.

| | playloop base | playloop cand | capable-answers base | capable-answers cand |
|---|---|---|---|---|
| Resident-days | 17,686 | 18,777 | 15,652 | 15,120 |
| Game days reached (16 runs) | 1,852 | 1,936 | 1,614 | 1,579 |
| Residents per game day | 9.55 | 9.70 | 9.70 | 9.58 |
| Human deaths | 49 | 45 | 15 | 15 |
| Lost Havens | 0 | 0 | 1 (91409, community lost) | 1 (91409, community lost) |
| Runs with beds | 16 | 16 | 12 | 12 |
| Garden kcal per person-day, every garden day counted whole | 15,311 | 15,999 | 11,818 | 10,756 |
| Per run, counted whole: median (min–max) | 15,098 (4,570–34,915) | 10,928 (4,155–26,107) | 12,696 (4,617–19,908) | 9,269 (943–24,157) |
| Garden kcal per person-day, booked labour | 60,727 | 59,618 | 68,944 | 64,077 |
| Resident casts | 914 | 1,024 | 546 | 616 |
| Parts given up (resident casts x 16 / 128, approximate) | 0 | about 128 | 0 | about 77 |

**Reading.**
- The change takes about 5 to 8 parts a run from residents' days, roughly 1 to 2 resident-days in a run of about 100 game days.
- On seed pairs where nobody cast, the two runs are identical (7 of 32). Elsewhere the worlds diverge after the first changed cast, and run lengths move (for example playloop 91410: 174 game days against 101).
- Resident-days follow run length, so residents per game day is the steadier read. It moved +1.6% (playloop) and −1.2% (capable-answers): opposite directions and small. Human deaths: 49→45 and 15→15.
- Lost Havens are unchanged. The one lost Haven is the same seed (91409, capable-answers) on both roots.
- The garden's kcal per person-day, every garden day counted whole, moved +4% (playloop) and −9% (capable-answers) pooled. Per-run medians fell on both bots (15,100→10,900; 12,700→9,300), but the ranges overlap widely.
- The garden stays at 11,000–16,000 kcal per person-day with every cost in, about 3 to 4 forage days.
- Nothing here is a verdict. The fix is a parity fix the lead ruled on, and nothing was tuned.

**With every cost in, the garden stays at 11,000–16,000 kcal per person-day.** Whether that is the strength wanted is a question left open for Steve.
