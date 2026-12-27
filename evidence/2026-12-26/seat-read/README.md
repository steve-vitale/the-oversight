# The seat read: does a bot that reads only the words win back what the seen rule lost? (w10, 2026-12-26)

Agent decisions, the lead's (2026-12-26); not Steve's words. Held branch
agent/w10-sit-seen.

## The question

The sit-seen panel (evidence/2026-12-26/sit-seen) found a bot reading only
the seat row lost wins (capable 12 -> 8, playloop 16 -> 14): the row did not
show what waiting buys. The game now says it in words on the row
(table.js tableSeatRead: "Today the table would hear you out" / "would not
be moved", by the sitting's own resolution, then "Your case is still
growing" / "has stopped growing"). The seen bot reads only those words.
Does NEW win back what A lost, without the bot seeing the price?

## Terms (committed before the measurement)

- **Arms.** Frozen copies (git archive of src, index.html, manifest,
  scripts/sim-harness.js, scripts/lib, scripts/policies):
  - OLD: 5566e632aa (lead/next tip): the old game, the old bots (the price
    rule by default).
  - A: the old game (5566e632aa's src) with this branch's bots
    (eff0cc2a29's scripts/policies: seen rule by default, door reach, the
    wait's guard). The old game has no read, so the seen bot plays the
    stall rule, as A did in the sit-seen panel.
  - NEW: eff0cc2a29: the read in the game, and the same bots as A.
  - Checked with diff before the runs: A's src equals OLD's; A's policies
    equal NEW's; the harness is the same in all three. OLD and NEW differ in
    src only in table.js, overtime.js, havenLife.js and app.js (app.js is
    not loaded in node).
- **Observer.** ssobs.js, the same read-only observer as the sit-seen panel
  (kept here; sha256
  e7605ec11d6d79a434591b95f4e6321df77adedb6408f88349e89498f89bac9e).
- **Panel.** playloop and capable; seeds 75801-75816 (the sit-seen panel's
  seeds, so OLD and A can be read against that panel too; not goal,
  confirmation or 74901-74916 seeds); landing varied; 180 days; one process
  per run; at most 3 at once.
- **Shown, per policy and arm.** Wins and win days (sorted, median); lost
  Havens; resident-days; veterans alive at the sit and at the end; per run
  the seat-open day, sit day and seat, door walked and its close.
- **Read as.**
  - The question is NEW against A (what the read buys the seen bot) and NEW
    against OLD (whether it reaches the price rule without the price).
  - Wins moving either way prompt investigation, not a verdict; more wins do
    not cancel a warning (lost Havens, resident-days, veterans).
  - A NEW win before day 80 that OLD did not have is flagged.
  - The arms should match until the first ready seat; an earlier divergence
    is reported (NEW's game differs only in what the Table row says and the
    daily mark, which draws nothing).
- **No tuning.** No number is tuned on these seeds; the read and the bot are
  not changed after seeing them.
