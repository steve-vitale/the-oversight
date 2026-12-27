# The bots at the Table: sit on what is seen, choose the door by reach, guard the veterans while waiting (w10, 2026-12-26)

Agent decisions, the lead's (2026-12-26); not Steve's words. A held branch
(agent/w10-sit-seen): it joins with the final bots.

## The three commits

- (a) f21333c044: TABLE_SIT_RULE=seen is the default. The bots sit on the
  seat row a player sees: a full seat with a door open at once, a lesser seat
  once the row has not improved for 10 days. The old rule waited for a door
  price the player sees only after sitting (TABLE_SIT_RULE=price).
- (b) 797bc8e2fd: capable (and playloop, which uses capable's door scoring)
  ranks doors by reach against the bar: the card's price, plus the door's
  measured climb at price 0, plus 2 per read the card shows as met.
- (c) ecfac92239: while capable holds a ready seat, a living veteran's death
  ends the wait.

## Terms (committed before the measurement)

- **Arms.** Each a frozen copy (git archive of src, index.html, manifest,
  scripts/sim-harness.js, scripts/lib, scripts/policies) of its commit:
  - OLD: 76a0f69ae8 (lead/next tip).
  - A: f21333c044 (a) alone.
  - ABC: ecfac92239 (a)+(b)+(c).
  - The game (src/), the harness and the observer are byte-identical in all
    three; only scripts/policies differ. Checked with diff before the runs.
- **Observer.** ssobs.js (kept here, sha256
  e7605ec11d6d79a434591b95f4e6321df77adedb6408f88349e89498f89bac9e). Read-only
  wraps on tableTakeSeat, chooseTableOption and endDay; it draws nothing.
- **Panel.** Policies playloop and capable. Seeds 75801-75816 (not goal seeds
  5001-5016, not confirmation seeds 50101-50164, not 74901-74916, not used
  before by this lane). Landing varied, 180 days, one process per run, at
  most 3 at once.
- **Compared.** A against OLD (what the sit rule does by itself), then ABC
  against OLD.
- **Shown, per policy and arm.**
  - Wins, and the win days (sorted, median).
  - Lost Havens (runs ending with the village lost).
  - Resident-days (roster size summed over the run's days).
  - Veterans alive: at the sit, and at the run's end.
  - Per run: seat-open day, sit day and seat, door walked, its close.
- **Read as.**
  - Wins moving in either direction prompt investigation, not a verdict.
    More wins do not cancel a warning elsewhere (lost Havens, resident-days,
    veterans).
  - A run that sits earlier is expected under A and ABC; a win before day 80
    that OLD did not have is flagged.
  - The arms should match up to the first day a policy difference can act
    (the first ready seat). An earlier divergence is reported.
  - (c) must not make the bot avoid fights: it changes nothing before a
    veteran is lost. Fewer veterans alive at the sit under ABC than A would
    be read against it.
- **No tuning.** No number is tuned on these seeds, and no rule is changed
  after seeing them.
