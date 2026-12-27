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

## Results (seeds 75801-75816, 180 days, read after the terms above)

All 96 runs finished (exit 0). The arms match until the first ready seat
on every run (each divergence day is on or after that run's seat-open
day); 75813 playloop and 75812 capable are identical in all three arms.

| policy | arm | wins | win days | median | lost Havens | resident-days | veterans at sit | veterans at end |
|---|---|---|---|---|---|---|---|---|
| playloop | OLD | 16 | 94 95 101 103 106 108 109 111 115 115 116 121 123 127 158 174 | 113 | 0 | 32235 | - | 25 |
| playloop | A | 14 | 101 102 102 103 104 105 106 107 108 111 113 117 120 126 | 106.5 | 0 | 29007 | - | 20 |
| playloop | ABC | 14 | same as A | 106.5 | 0 | 29007 | - | 20 |
| capable | OLD | 12 | 100 107 112 112 116 122 125 125 125 125 126 128 | 123.5 | 0 | 22320 | 24 (16 sits) | 24 |
| capable | A | 8 | 93 98 102 110 122 122 122 138 | 116 | 0 | 19944 | 21 (16 sits) | 21 |
| capable | ABC | 8 | same as A | 116 | 0 | 19944 | 21 (16 sits) | 21 |

(The observer records no sit for playloop: playloop takes the seat by
another route than Game.tableTakeSeat. Its veterans at sit are unknown,
not zero.)

### (a) alone: the seen rule loses wins on both bots

- capable: 12 -> 8. The four new losses (75801, 75803, 75805, 75807) all
  sat 8-30 days earlier than OLD and closed 1-11 short. 75803 is a full
  seat taken on sight on day 96 that lost 18 of 19; OLD sat it on day 125
  and won 20 of 19. No run won under A that lost under OLD.
- playloop: 16 -> 14. 75807 and 75808 now close short (witness 16 of 18);
  OLD won both (beloved 22 of 19, days 108 and 174).
- Win days come earlier (capable median 123.5 -> 116, playloop 113 ->
  106.5). No win before day 80.
- Fewer resident-days and fewer living veterans at the end come mostly
  from runs ending earlier, not from deaths: no Haven was lost in any arm.
- What it says: waiting raises what a door carries (veterans, late kills,
  discovered synergies, practice all grow), and the seat row does not show
  it. A bot that reads only the row sits before the door can carry. The
  old rule read the hidden price, so its wins were better informed than a
  player could be. This is the question already open in OPEN-QUESTIONS:
  should the seat row show what the price shows?

### (b) and (c) on top: the door changes, the outcome does not

- (b) moves the door on 5 capable runs and 5 playloop runs. On the
  losing runs it is always the door nearer its bar (capable 75801, 75803,
  75807, 75809 Feared -> Beloved, 18 of 19 at best; 75805 Indispensable 11
  of 21 -> Beloved 10 of 19; playloop 75807, 75808 Witness 16 of 18 ->
  Beloved 18 of 19), and none of them carries. On the winning runs
  (playloop 75804, 75809, 75812) both doors carry. So wins, days and
  resident-days are identical to A.
- (c) has no effect on these seeds: veterans at sit and at end are
  identical to A, so no wait was ended by a death. It refuses no fight, so
  it cannot have made the bot avoid the seat's fights; the panel gives no
  case either way.

### Read as

- (a) as built costs wins, against the read terms. It is not recommended to
  land as the default until the seat row shows a player enough to judge
  the moment, or the stall rule is replaced by one a player could follow.
  No number was tuned on these seeds.
- (b) is the right ranking but changes no outcome here.
- (c) is inert here.

Files: summary.json.gz (per run, all arms, without the daily rows), and
ssobs.js, the observer.

## Note (w10, 2026-12-27): empty counters

The observer's `counts` field is empty in every run: it read capable's
counters from a ctx the harness never used. Do not read those as zeros.
The observer also ran in 10-day chunks, so bot memory kept in ctx reset
every 10 days (both arms alike). See evidence/2026-12-27/ctx-trap.
