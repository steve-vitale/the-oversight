# The lesser seat's first Producer: does sending a holder to meet one bring the seat sooner, and at what cost? (w10, 2026-12-27)

Agent decisions, the lead's call (a) (2026-12-26); not Steve's words.
Branch agent/w10-w5seek.

## The question

A run can lack nothing for the lesser seat but one Producer faced, and wait
for one to wander by: the win-plan's wave-5 seek fired only once the lesser
seat was offered. a198d77e6c lets the same holder go to meet a Producer when
that is the only term the lesser seat lacks (win-plan.js w5seekWants, table.js
lesserShort). Does the lesser seat open sooner, and what does it cost in
people, veterans and lost Havens?

## Terms (committed before the measurement)

- **Arms.** Frozen copies (git archive of src, index.html, manifest,
  scripts/sim-harness.js, scripts/lib, scripts/policies):
  - OLD: 1241c35459 (agent/w10-adults-text head: the seat read, the adults
    text, the old seek).
  - NEW: a198d77e6c (OLD plus the first-Producer seek).
  - Checked with diff before the runs: they differ only in src/js/table.js
    and src/js/win-plan.js; the bots and harness are identical (playloop
    fffb6084ca, capable d5031b3cb8).
- **Observer.** w5obs.js (kept here; sha256
  dfaa9871553de556bb47fc7803d8b27a0083c0ff4ab00090c10b86214d7ab449): the
  sit-seen observer (ssobs.js) plus the first day the lesser seat lacked
  only a Producer faced (by the observer's own copy of the rule, the same in
  both arms), the first days one and two Producers were faced, and the
  win-plan's w5seek counters at the end. Read-only; draws nothing.
- **Panel.** playloop and capable; fresh seeds 77001-77016 (not goal,
  confirmation, 74901-74916 or any earlier panel's seeds); landing varied;
  180 days; one process per run; at most 3 at once.
- **Shown, per policy and arm.** Wins and win days (sorted, median); lost
  Havens; resident-days (and over the days both arms lived); veterans at
  the sit and at the end; per run: the only-a-Producer-short day, the first
  Producer faced, the lesser seat's open day, sit day and seat, door and
  close; the first-seek retargets.
- **Read as.**
  - The first question: on the runs that reach "only a Producer short", is
    the first Producer faced sooner in NEW, and does the seat open sooner?
  - Then: wins and win days, and the costs (lost Havens, resident-days,
    veterans). Wins moving either way prompt investigation, not a verdict;
    more wins do not cancel a warning.
  - The arms should match until the first "only a Producer short" day; an
    earlier divergence is reported. A run that never reaches it should not
    differ at all (it is reported if it does).
  - A NEW win before day 80 that OLD did not have is flagged.
- **No tuning.** No number is tuned on these seeds; the rule is not changed
  after seeing them.

## Results

All 64 runs exit 0. NEW was run from a198d77e6c. The head's later commit
(46c7a98840) changes only the words said before the Table is set; the line
is chosen by a hash and nothing is drawn.

| policy | arm | wins | median win day | win days | lost Havens | resident-days | veterans at sit / sits | veterans at end | first-Producer retargets |
|---|---|---|---|---|---|---|---|---|---|
| playloop | OLD | 11 | 106 | 90 91 93 99 105 106 109 112 112 124 134 | 0 | 31071 | - | 23 | 0 |
| playloop | NEW | 14 | 94.5 | 86 91 91 92 92 93 94 95 101 102 105 107 124 125 | 0 | 25557 | - | 22 | 70 |
| capable | OLD | 7 | 107 | 90 95 98 107 121 125 125 | 1 | 18324 | 12 / 15 | 12 | 0 |
| capable | NEW | 7 | 100 | 88 94 95 100 101 104 125 | 1 | 17243 | 16 / 15 | 16 | 56 |

(playloop's sits are not caught by the observer's seat wrapper, as in the
earlier panels. The lost Haven is capable 77005 on day 10 in both arms.)

- **The first question.** "Only a Producer short" is common: 12 of 16
  playloop runs and 15 of 16 capable runs reach it (from day 57-81).
  - playloop: the first Producer is faced sooner on 8 of those 12 (77003 132 ->
    90, 77008 110 -> 90, 77011 110 -> 92, ...), on the same day on 1, later on
    3 (77005 86 -> 92, 77006 104 -> 123, 77013 92 -> 93). On 77002 and 77010 OLD
    never faced one in 180 days and never had a seat; NEW faced one on days
    101 and 94 and won on days 102 and 107.
  - capable: sooner on 8 of 15 (77004 107 -> 85, 77009 113 -> 96, 77011 105 ->
    93, ...), the same day on 6, a day later on 1 (77012).
  - In every run that reached it, the lesser seat opened on the day the first
    Producer was faced (both arms).
- **Wins.** playloop 11 -> 14 (gains 77002, 77005, 77010; loses none), median
  12 days earlier. capable 7 = 7 (gains 77002, 77015; loses 77001, 77014),
  median 7 days earlier.
- **Costs.** No lost Haven or dead bearer beyond OLD's. Resident-days fall
  with the earlier ends: over the days both arms lived the rosters match
  (playloop 25117 against 25179; capable 17058 against 16988). Veterans at the
  end: playloop 23 -> 22; capable 12 -> 16 (and 12 -> 16 at the sit).
- **No win before day 80** (NEW's earliest is 86). **Divergence**: every
  run that differs first differs on or after its "only a Producer short" day;
  the runs that never reach it (playloop 77001, 77004, 77015, 77016; capable
  77005) play identically. So do playloop 77014 (the seek fired 3 times and
  changed nothing) and capable 77010 (the first seek never fired there;
  why is not traced).

### For investigation (not a verdict)

- **capable 77001 and 77014, the two wins NEW lost** (traced on the NEW root,
  reads logged at each day's end):
  - 77001: the lesser seat from day 92; a resident was lost on day 96 during
    the wait (losses 1); the second Producer was faced and the seat turned
    full on day 98. The seen bot's loss rule sat at once although the read
    said "would not be moved, still growing": indispensable 20/21. OLD also
    sat the full seat on day 98, but with its people intact: beloved 19/19,
    a win. NEW's beloved door read 17/19 that day (people 8).
  - 77014: on the lesser seat the read said "Today the table would hear you
    out" on days 89-92 and capable held for the full seat. The full seat
    came on day 93 (the second Producer, sooner in NEW), its read said
    "would not be moved" (best -1), and the last veteran was gone (veterans 0;
    OLD kept 2), so the veteran guard (c) sat: beloved 18/19. OLD sat the
    lesser seat on day 125, feared 18/17.
  - Both are the bot's loss rules again (the 75808 kind), after a person or
    veteran was lost while the village went out for Producers.
- **playloop 77006**: the first Producer came 19 days later in NEW (104 -> 123)
  with 16 first-seek retargets: the holder kept going out and coming back
  without facing one. It still won (day 125 against 106).

### Deaths and retargets, traced (the lead's two checks, 2026-12-27)

Single reruns of the panel's own runs (same roots, observer and loop) with
each removal logged (who, why, their win-plan and any w5seek party they were
in) and each w5seek plan's changes logged daily. No new panel.

- **capable 77001 (NEW).** One resident was killed on day 95: Itsuki Hara,
  not a veteran, holding a wave-5 seek and in Rosa Mendez's wave-5 hunt
  party. That seek was the second-Producer one (the lesser seat was open),
  in a village whose first Producer the new seek had gone out for from day
  87. OLD 77001 (same trace) lost nobody between day 42 and its sit. So this
  death is on a Producer trip, a cost of the change.
- **capable 77014 (NEW).** Nobody died. The two veterans left on day 93 as
  the Table's tribute (removeVillager 'tribute': capable delivered the
  military-tribute capstone for the full seat, which pays two veterans).
  With no veteran left, guard (c) sat. Not a death on a trip; the bot paid
  its veterans and then its own guard fired.
- **playloop 77006 (NEW).** One resident was killed on day 100 on a
  first-Producer hunt: Darius Petrov, holding a first seek and in Teresa
  Rueda's first-seek party. OLD 77006 had no death after day 35.
- **The 16 retargets on 77006 are 16 different holders, one each.** The
  target stays null throughout (no wave-5 kind heard), no plan stands down
  and restarts, and no rule flips day to day. What changes often is each
  holder's companion, which is the existing party machinery. No fix.

So in 3 traced NEW runs, 2 residents died on Producer trips that the same
OLD runs did not make. The panel does not count deaths on trips; sizing that
cost needs a death census over the 64 runs (not run).

**In one line:** 2 of 3 traced NEW runs had a resident killed on a Producer
trip. The lead accepted this as the designed risk ("It should be a fight. A
hard one.", fieldFights.js header); a trip-death count goes into the lead's
final measures for every policy.

## Note (w10, 2026-12-27): empty counters

The observer's `counts` field is empty in every run: it read capable's
counters from a ctx the harness never used. Do not read those as zeros.
The observer also ran in 10-day chunks, so bot memory kept in ctx reset
every 10 days (both arms alike). See evidence/2026-12-27/ctx-trap.
