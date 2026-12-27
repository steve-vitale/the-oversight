# Death news step 2: the 16 (w9, 2026-12-25)

**Arms.**
- **Base:** step 1 plus de50ba5b14 (8f23b2b03e, a sim-only detached commit).
- **Cand:** death news step 2 with the give-up floor at 16 parts (4f1c6e2f34).
- Both were run from lean exports.

**Runs.**
- Seeds 77301-77316, playloop and capable, 120 days, SIM_LANDING=varied, goals-probe with ARM=none.
- The observer is `hook.js` (this folder), the same in both arms.
- The terms and measures were the lead's, sent before the runs. They were not committed beforehand, so this README is written after the results.
- `runs.json.gz` holds each run's result and hook record.

## Results

| | playloop | capable |
|---|---|---|
| shared-window resident-days, per pair | +1.1 [-1.3, +3.5] | +18.8 [-18.3, +56.0] |
| lost Havens, base -> cand | 2 -> 3 | 0 -> 0 |
| Table wins | 12 -> 12 | 3 -> 3 |
| deaths whose place fell back to a guess | 0 | 0 |

Death-news records (deaths not known at once; cand only):

| | playloop | capable |
|---|---|---|
| records | 4 | 6 |
| heard | 4 | 6 |
| given up | 0 | 0 |
| found after being given up | 0 | 0 |
| days from death to overdue, median | 0.75 | 1.4 |
| days from death to giving up (had it come), median | 4.25 | 4.9 |
| days from death to being heard, median | 0.5 | 1.6 |

Everyone not known at once was heard of before the give-up point. The bearer never stayed ignorant of a death.

**Almost untested in play.** Only 10 deaths in 32 runs were not known at once: 4 in playloop and 6 in capable. Every other death was known at once, so step 2's own paths ran a handful of times. Its proof rests on its tests (test-death-news, test-first-grave-truth) and their killed mutants, not on these runs. This 16 shows only that it did no harm where it ran.

**Decisions made worse while Haven still counted on someone dead.**
- This was not counted decision by decision.
- The window in which it could happen is short: each record was heard within a median 0.5 (playloop) or 1.6 (capable) days.
- In the one collapse, below, the death was told at the fire the same day.

**Playloop 77303: Haven scattered on day 50 in cand; base lived to day 162 with 11 alive.**
- I bisected the 15 files that differ by putting each alone on base. Only `corpses.js` reproduces cand, so it is step 2 itself.
- The daily traces are identical to day 30.
- On day 31 Mayumi dies away from Haven (the Gavel).
  - Base says the grief line at once ("Nobody's talking much. The fire feels smaller tonight.").
  - Cand defers it until the bearer tells the fire that evening ("You tell them at the fire: Mayumi is dead.").
- That change of order alters what follows. In base, Wren dies on day 32 in a fight with a stranger. In cand, Wren lives.
- Both pantries were already short, with empty-night warnings in both. Cand fed one more mouth and scattered 18 days later.
- No death went unheard. No meal was set aside for Mayumi past that evening.
- Read: drift from a changed order of events, not a step-2 fault.

**Verdict:**
- No fault found.
- Lost Havens: playloop 2 -> 3, the interval crossing zero. Capable is flat.
- Resident-days do not lean down for either bot.
