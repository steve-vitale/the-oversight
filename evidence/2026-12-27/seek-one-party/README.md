# One party per Producer: what does keeping the rest of Haven at its work cost or buy? (w10, 2026-12-27)

Agent decision, the lead's call (2026-12-27); not Steve's words. Branch
agent/w10-seek-one-party.

## The question

On the first-Producer panel's playloop 77006, 16 holders each took the same
wave-5 seek with a companion, most of the village at once. 21902d4f3c lets
one party go per Producer (a holder and the hands it lacks); the rest keep
their work until that party stands down or its holder dies (win-plan.js
otherSeekParty). What happens to resident-days, lost Havens, deaths on
Producer trips and wins?

## Terms (committed before the measurement)

- **Arms.** Frozen copies (git archive of src, index.html, manifest,
  scripts/sim-harness.js, scripts/lib, scripts/policies):
  - OLD: 4e33de9051 (agent/w10-w5seek joined with lead/next a9160d2087).
  - NEW: 21902d4f3c (OLD plus one party per Producer).
  - Checked with diff before the runs: they differ only in
    src/js/win-plan.js; the bots and harness are identical (playloop
    11fc418d0a, capable 42e51c46da).
- **Observer.** sopobs.js (kept here; sha256
  3fc4eaf49a4ea4162007d2539aaced40be28cfcbde810a1f991f3090e029790f): the
  first-Producer panel's observer (w5obs.js) plus villager deaths, deaths on
  a wave-5 trip (the dead villager held a wave-5 seek, or was in the party
  of a holder who did, when the death was recorded) with their days, and
  the most wave-5 seekers at once. Read-only; draws nothing.
- **Panel.** capable and playloop; fresh seeds 92201-92216 (the lead's; not
  goal, confirmation, 74901-74916 or any earlier panel's seeds); landing
  varied; 130 days; one process per run; at most 3 at once.
- **Shown, per policy and arm.** Wins and win days (sorted, median); lost
  Havens; resident-days (and over the days both arms lived); deaths and
  trip deaths; the most seekers at once; veterans at the sit and at the end.
- **Read as.**
  - The lead's four: resident-days, lost Havens, trip deaths and wins. Wins
    moving either way prompt investigation, not a verdict; more wins do not
    cancel a warning, and fewer trip deaths do not cancel lost wins.
  - The arms should match until the first day two holders would seek at
    once; a run with no wave-5 seek should not differ at all (reported if
    it does).
  - A NEW win before day 80 that OLD did not have is flagged.
- **No tuning.** No number is tuned on these seeds; the rule is not changed
  after seeing them.

## Results

All 64 runs exit 0 (the runs step in 10-day chunks, so some end on day
131-137, the same in both arms).

| policy | arm | wins | median win day | win days | lost Havens | resident-days | deaths | trip deaths | most seekers at once | veterans at sit / sits | veterans at end |
|---|---|---|---|---|---|---|---|---|---|---|---|
| capable | OLD | 5 | 101 | 89 96 101 101 107 | 0 | 20792 | 18 | 1 | 12 | 11 / 13 | 16 |
| capable | NEW | 7 | 104 | 89 97 99 104 105 113 125 | 0 | 20922 | 16 | 0 | 4 | 13 / 12 | 18 |
| playloop | OLD | 15 | 97 | 82 89 91 92 93 95 96 97 98 98 98 104 104 108 112 | 0 | 27967 | 32 | 0 | 17 | - | 26 |
| playloop | NEW | 15 | 97 | 82 89 91 92 94 95 96 97 97 98 98 98 100 106 123 | 0 | 28006 | 35 | 1 | 4 | - | 25 |

(playloop's sits are not caught by the observer's seat wrapper, as in the
earlier panels. "Most seekers at once" counts every plan holding a wave-5
seek: in NEW those are holders in the same party, or holders after a
different heard kind.)

- **Wins.** capable 5 -> 7 (gains 92202 day 97 and 92210 day 113, loses none);
  the median moves 101 -> 104 because the two gained wins are later ones.
  playloop 15 = 15 (the same seeds), median 97 = 97; of the 5 that differ,
  92207 and 92210 win sooner (108 -> 100, 104 -> 94) and 92204, 92208 and
  92213 later (93 -> 97, 112 -> 123, 104 -> 106).
- **Lost Havens.** None in either arm.
- **Resident-days.** Over the days both arms lived, the rosters match
  (capable 20289 against 20252; playloop 27506 against 27525). The totals are
  within 0.6%.
- **Trip deaths.** capable 1 -> 0 (OLD 92201's), playloop 0 -> 1 (NEW 92213,
  which also has 5 deaths against 3). All deaths: capable 18 -> 16, playloop
  32 -> 35 (92208 +1, 92213 +2). Small counts; neither arm sends many to die
  on these seeds.
- **What the rule changed.** The most holders seeking at once fell from 17
  (playloop 92208) and 12 (capable 92210, 92213) to at most 4, and first-seek
  retargets from 72 to 17 (playloop) and 52 to 15 (capable).
- **Divergence.** Runs with no first seek play identically (playloop 92203,
  92206, 92212, 92214; capable 92209, 92215, 92216), and so do some where a
  seek fired but the rule changed nothing (playloop 92201, 92202, 92205,
  92209, 92211, 92216; capable 92206, 92213, 92214). Every other run differs
  only on or after its "only a Producer short" day. No win before day 80 (the earliest is 82, in both
  arms).

### For investigation (not a verdict)

- playloop 92208: the first Producer came 12 days later in NEW (110 -> 122)
  and the win 11 days later; with one party out at a time, the village met
  its first Producer later on this seed.
- playloop 92213: the one trip death, and two more deaths than OLD.

## Note (w10, 2026-12-27): empty counters

The observer's `counts` field is empty in every run: it read capable's
counters from a ctx the harness never used. Do not read those as zeros.
The observer also ran in 10-day chunks, so bot memory kept in ctx reset
every 10 days (both arms alike). See evidence/2026-12-27/ctx-trap.
