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
