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

## The NEW arm was rerun (a bug in the read contaminated the first run)

The first NEW run (eff0cc2a29) used a walk that put the live run back from a
JSON copy after each read. JSON drops functions, so each read deleted
function-valued keys on the run, which broke the conversation wants in play:
"[convo] acute ask TypeError" appears in 29 of the 32 first NEW logs and in
none of OLD's or A's. That NEW arm measured a broken game, so it is set aside
and not used here (its outputs are kept off the repo, in the temp folder).

The fix (dc2410ad97, the lead's design): the walk never writes the live run.
It serializes the run, loads it into a scratch copy as a save does, and walks
on that. The two answers that wrote live state (the Defiant door's harvest
tribute and its "Name them" / "buy them back") land in the copy. The test
proves the saved run byte-identical before and after three reads, no console
errors, and a function kept on the run survives.

NEW was rebuilt from dc2410ad97 and rerun. The terms are unchanged except the
NEW root: dc2410ad97 instead of eff0cc2a29 (src differs only in table.js; the
bots are the same as A's, checked with diff). OLD and A were not rerun.
75801 and 75808 (capable) are traced on the rerun only.

## Results (OLD and A from the first run; NEW from the rerun, dc2410ad97)

All 96 runs exit 0. The rerun NEW logs have no "[convo] acute ask
TypeError" (0 of 32; the first NEW run had it in 29 of 32).

| policy | arm | wins | median win day | win days | lost Havens | resident-days | veterans at sit / sits | veterans at end |
|---|---|---|---|---|---|---|---|---|
| playloop | OLD | 16 | 113.5 | 92 93 94 99 101 104 106 108 119 120 123 128 130 138 139 175 | 0 | 28427 | - | 24 |
| playloop | A | 15 | 107 | 96 97 100 101 102 104 105 107 110 110 111 115 124 133 151 | 0 | 26635 | - | 23 |
| playloop | NEW | 16 | 94.5 | 90 91 92 92 93 93 93 94 95 99 101 105 108 114 123 139 | 0 | 23997 | - | 22 |
| capable | OLD | 9 | 125 | 89 95 102 112 125 125 125 125 126 | 0 | 21472 | 18 / 16 | 18 |
| capable | A | 8 | 101 | 89 95 98 98 104 110 126 136 | 1 | 19414 | 16 / 15 | 18 |
| capable | NEW | 10 | 105.5 | 91 97 100 100 104 107 125 125 125 126 | 0 | 19070 | 19 / 16 | 19 |

(playloop's sits are not caught by the observer's seat wrapper, so its
veterans-at-sit column is empty, as in the sit-seen panel.)

- **NEW against A.** playloop 15 -> 16 wins: NEW wins back 75801 (A's run ended
  on day 98 at beloved 18/19; NEW wins on day 93 at 19/19). capable 8 -> 10 and A's lost Haven (75802)
  is gone: NEW wins 75802 on day 125 (OLD's day and door).
- **NEW against OLD.** playloop 16 = 16, 22 days earlier at the median; 6
  seeds play identically to OLD (no divergence at all), the other 10 win the
  same day or earlier. capable 9 -> 10: NEW gains 75813 (W126) and 75814
  (W104) and loses 75808 (OLD sat a full seat on day 112, 23/21).
- **No win before day 80** in any arm (NEW's earliest is 90). No divergence
  before the first ready seat (every NEW divergence is on or after the seat
  opens, as the terms expect).
- **Resident-days fall with the earlier ends, not with fewer people.**
  Summed over each seed's days that both NEW and OLD lived, the rosters are
  the same (playloop 23997 = 23997; capable 18878 against 18872). The total
  is lower because NEW's runs end sooner: wins come earlier, and capable's
  short sits come earlier (below).
- **Warning: capable sits short sooner.** Of NEW's 6 capable runs that end
  without a win, 5 sat before OLD's sit day (75801 day 87 against 125,
  75810 98/125, 75811 101/126, 75816 97/125, 75808 94/112). OLD lost all of
  those except 75808 too, so the cost is mostly days, not wins, but 75808 is
  a win the read's bot gave away.

### Traces on the rerun (capable, the observer's own loop, reads logged at each day's end)

- **75801.** The seat opens lesser on day 85. Day 86 reads "Today the table
  would not be moved. Your case is still growing." (best margin -10). On day
  87 a resident is lost during the wait (losses 1), so the bot sits on its
  loss rule although the read still says the table would not be moved:
  beloved 7/19, downgraded (the run ends day 87). OLD sat on day 125 at
  10/21 and A on day 108 at 10/19; both also fail. Every door is far short
  (best -10); the read was right, waiting would not have carried in any arm.
- **75808.** The seat opens lesser on day 90; days 91-93 read "would not be
  moved, still growing" (best -4). On day 94 the seat turns full and two
  residents are gone (9 -> 7), the last veteran among them (veterans 1 ->
  0). The read still says "still growing", but the wait's veteran guard (c)
  sits: indispensable 16/21, downgraded. OLD kept waiting on the price rule
  and sat the full seat on day 112 at 23/21: the case did keep growing after
  the loss. So on this seed the guard (c), not the read, gave the win away.
- Note on both: the read never said "would hear you out" before these sits;
  the sits came from the two loss rules (the seen bot's "someone was lost to
  the wait" and capable's veteran guard), which override "still growing".

The observer's counts field is empty in every arm (the bot's counters live
on a context the harness copies), so the guard's firing is read from the
trace, not from the counts.

## Bot note: the veteran guard (c) gave away 75808 (a bot rule fault; the lead's call, 2026-12-27)

On capable 75808 the wait's veteran guard (capable.js waitVetsFell, commit
(c)) sat the seat on day 94 because the last veteran died during the wait,
while the game's read still said "Your case is still growing". The sitting
was short (indispensable 16/21) and the run was downgraded. OLD waited on
day 94 and sat on day 112 at 23/21, a win. So the guard overrides a read
that was right: losing a veteran does not by itself mean that waiting
stops paying. This is a fault in the bot rule, not in the read. It is
recorded here and not changed in this branch. It is the same kind of loss
rule as the seen bot's "someone was lost to the wait" (75801), but on
75801 every door was far short and no arm won.

## Note (w10, 2026-12-27): empty counters

The observer's `counts` field is empty in every run: it read capable's
counters from a ctx the harness never used. Do not read those as zeros.
The observer also ran in 10-day chunks, so bot memory kept in ctx reset
every 10 days (both arms alike). See evidence/2026-12-27/ctx-trap.
