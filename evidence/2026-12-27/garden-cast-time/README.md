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
