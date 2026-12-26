# A save keeps no history nobody reads

What a save stops keeping: every line a person ever said to the player (`saidLines`), the scores behind
the last 200 ties (`bondScoreLog`), and all but each person's latest entry of the last 400 decisions
(`vbrain.logs`). The tie scores and the whole decision list stay in memory for the probes that read them.
The codex is untouched. An older save drops the same lists as it is opened.

**No reader by search.** Nothing in `src/` reads the first two; of the third only `vbrainLastLog` does,
and it asks for a person's latest.

**No reader by running.** `trimrun.js` plays the capable bot for 120 days, marks the whole state at every
dawn, and saves and reopens the run on day 60. Before (35d4afb0fa) and after, seeds 726502 and 726503:

| seed | ended | dawns that differ |
|---|---|---|
| 726502 | day 126, over | 0 |
| 726503 | day 125, over | 0 |

Left out of the mark: the three lists, clock times, `pacing` (minutes played by the real clock), and
`logIndex`. The last is a decision's place in the list, so it changes after a reopen when the list is
shorter. The first runs counted it and differed from the reopen on; the full states of day 63 on seed
726502 were compared, and it was the only difference (9 people). No game code reads it; one test does,
within a single sitting.

**Tests.** `test-unread-history.js` and five `unread-` mutants. `test-vbrain-log-save-size.js` wanted all
400 decisions back and now wants everyone's latest, field by field: changed on purpose.

Not checked: a save made on a real phone, and bots other than capable.
