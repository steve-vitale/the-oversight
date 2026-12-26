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

75515 is the case the rule is for: it opened on day 179 only because it sat
short of one wave-2 kind from about day 100, with every other bar met. No run
that was not stuck on a wave bar opens earlier under the rule (the lead's
reading, 2026-12-26).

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

## Results (seeds 75701-75716, 180 days, read after the terms above)

All 32 run pairs are identical day by day in both arms: the seat detail,
the seat and the end. No run on these seeds was ever short of first-wave
kinds alone while the wave-3, -4 and -5 bars were met, so the rule had
nothing to act on. No run opens earlier, no win moves, and there is no
divergence to explain.

| policy | wins old / new | win days (both arms) | median | 80-120 | after 120 | before 80 |
|---|---|---|---|---|---|---|
| playloop | 15 / 15 | 82 91 93 94 103 104 106 107 113 114 119 120 145 151 161 | 107 | 12 | 3 | 0 |
| capable | 10 / 10 | 104 108 110 115 120 122 125 125 126 126 | 121 | 5 | 5 | 0 |

The seat-open days are the same in both arms:

- playloop: 112 102 none 103 103 92 144 94 160 111 87 85 81 90 96 106
- capable: 116 100 88 100 100 102 93 96 78 106 94 80 85 92 93 79

The one playloop run that never sat, 75703, ends with 9/6/2/6/3 kinds faced.
It is short on the wave-3 bar, which the rule never eases. Every other bar
was met.

Capable's six never-won runs all had a seat by day 78-106 and ended on day 125
without a win. Five of its wins also end on day 125-126. Day 125 is the
bot's hold for the full seat (capable.js holdsForFullSeat,
CAPABLE_HOLD_LASTDAY; see docs/FUN-LAWS.md). Whether those losses come from
the bot or the Table is traced separately.

Read with the 43896740df observation panel above:

- The rule acts only on the stuck runs it was written for.
- Those were 3 of 16 playloop runs there, and 0 of 16 here.
- No unstuck run moves.

Files:

- summary.json.gz: per run, both arms' seat day and end, whether the daily
  records are identical, and the last day's detail.
- tblobs.js: the observer used; its sha256 is in the summary.
