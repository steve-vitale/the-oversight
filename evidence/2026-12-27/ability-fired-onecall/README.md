# The ability-fired panel again, each run as one runDays call (w10, 2026-12-27)

An agent measurement on the lead's call, not Steve's words. Branch:
agent/w10-one-call. The old panel and its evidence
(evidence/2026-12-27/ability-fired-panel) are left as they were.

## The question

The ability-fired panel's observer (afobs.js) ran each run as 10-day chunks
of `runDays` until game day 130. Every call made a fresh ctx and ran the
policy's setup again, so bot memory held in ctx reset every 10 days
(evidence/2026-12-27/ctx-trap). Run as one bot plays it, with one call,
does the panel's reading change?

## The way, without a harness change

- **One call.** `runDays(G, policy, { days: 130 })`, as sweep-compare and
  the balance panel run a bot. The harness runs the policy's setup once, on
  the one ctx it keeps all run.
- **Sampling every 10 days** comes from the policy's own daily hook, which
  the harness already calls once a loop-day: the observer wraps `daily`, reads
  (game day, roster, pantry kcal) every 10 game days, then calls the bot.
- **A loop-day is not a game day.** `days` counts loop-days; in a trial, 12
  loop-days reached game day 17 (playloop 93001). So each run goes 130
  loop-days and is read at game day 130: presses, learnings and deaths carry
  their game day, the roster is cut at day 130, and `atD` is the state at the
  first daily hook on or after game day 130 (or at the end, if the game ends
  first). Days past 130 are simulated and not read.
- The only harness option that would stop a run at a game day is a new one
  (an `until` test in the day loop). That is a harness change and is only
  proposed, not made.

## Terms (committed before the runs)

- **Arms.** The same frozen roots as the old panel, checked unchanged against
  git: OLD 0a90c60774 and NEW 71a3ef4387 (D:/owtmp/w10/af/old and new).
- **Observer.** afobs1.js, kept here; sha256
  afc904783364a81f54b54f5576d1062e9f83d17a886f571c0e020aa993d35976. It is
  afobs.js with the changes above and nothing else read differently. Read-only;
  draws nothing.
- **Summary.** summarize1.js (sha256
  bda94805a06f08747311c968d1c731e7608dcef22c0afe9f21d1197b55b40f57): the old
  panel's rows, everything cut at game day 130.
- **Panel.** capable and playloop; the same seeds, 93001-93016; landing
  varied; one process per run, at most 3 at once. Both arms rerun.
- **Read as.** The old reading was: capable identical in all 16 runs;
  playloop 15 of 16 identical, 93005 splitting on day 8; shared-window
  resident-days 24461 to 24270; wins 13 = 13 (capable 9 = 9); lost Havens
  0 (capable 2 = 2); legacy abilities learned by watching barely moved; the
  refund never triggered. The question is whether each of these holds with
  one call. Differences between the chunked and one-call runs of the same
  arm are reported as the cost of the chunking, not as a verdict on the
  change. No number is tuned on these seeds.
