# The lesser seat's first waves, met by later kinds (w10, 2026-12-26)

An agent decision, the lead's rule; not Steve's words.

## Why

Steve, verbatim, 2026-11-16 (docs/godpath/STEVE-ANSWERS.md, "2026-11-16 —
early sitting, pace, and the phoenix", recorded in 256a6323af):

> "Early sitting should probably be harder."

The lesser seat's wave-4 and wave-5 bars came from that line (0ea2230691,
"Lesser seat asks for the late war"). They stay exactly as they are.

What this changes: old waves stay in the wild, but at a few percent of what
spawns (spawnWaveTarget: wave 2 has 8% of arrivals at top wave 5, spread over
15 kinds). Runs with every other bar met sat short of one wave-2 kind for a
long time:

- 727101 (w11's trace): from day 88, set 7/3/4/2/1.
- Panel on 43896740df, playloop, seeds 75501-75516, 180 days:
  - 75504: w2=3 from day 57 to 180, never won.
  - 75507: w2 stayed at 1 from day 120 to 181, never won.
  - 75515: w2=3 from about day 100, won day 180.
- Capable had none (0 of its 6 never-won runs).

## The rule

The lesser seat's bars are 4/4/3/2/1 kinds faced of waves 1 to 5.

- The wave-3, wave-4 and wave-5 bars never ease.
- Each kind of wave 3 or higher faced beyond its own bar stands in for one
  missing kind of wave 1 or 2.
- Never the reverse: extra wave-1 kinds do not cover a missing wave-2 kind.
- Never for the late war.

Code: table.js lesserWaveGaps. It is read by tableSeat, tableMissingBars,
the seat-waiting and reactor miss lists (progression.js) and the night's
talk (tableTalk.js gap:early). The full seat is unchanged.

On the observation panel's daily seat detail, the rule changes three
seat-open days. All are playloop runs that were short of first-wave kinds
only:

- 75504: never -> day 137
- 75507: never -> day 142
- 75515: day 179 -> day 100

No capable run changes. The wider top-down rule, now dropped, would also
have opened capable 75510 and 75516 earlier (99 -> 92, 98 -> 92).

## Terms (committed before the measurement)

- **Arms.**
  - OLD: f172ccb19d.
  - NEW: this commit.
  - Each arm is a frozen copy of its own tree. The same read-only observer
    is used for both (D:/owtmp/w10/tbl/tblobs.js, a copy kept with the
    summary): it records the daily seat detail, arrivals and first faces,
    and draws nothing.
- **Panel.**
  - Policies: playloop and capable.
  - Seeds: 75701-75716 (not goal seeds, not confirmation seeds, not
    74901-74916).
  - Landing varied, 180 days, one process per run.
- **Shown for every run.**
  - Old and new seat-open day (first day tableSeat is not none).
  - Won or not, and the win day.
  - The first day the two arms differ at all.
- **Shown per policy.**
  - Wins.
  - Win days: sorted, median, how many fall in 80-120, how many after 120.
- **Read as.**
  - A run whose seat opens earlier under NEW is expected only where OLD was
    short of wave-1 or wave-2 kinds alone. Any other earlier opening is a
    defect.
  - A NEW win before day 80 that OLD did not have is flagged.
  - Wins moving in either direction prompt investigation, not a verdict.
  - The two arms should be identical up to the first day the seat differs.
    A divergence before that is reported as noise from the change, not
    counted as an effect.
- **No tuning.** No number is tuned on these seeds, and the rule is not
  changed after seeing them.
