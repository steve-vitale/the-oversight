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
