# A status tick that ends the bearer ends them then: registered 16 (w9, 2026-12-27)

The lead's order (an agent decision): the fix (f1396a510d) is accepted in
design, but a bearer now dies at the tick instead of surviving at 0 HP
until the night, which changes endings. This measures it.

## Terms (registered before any run)

- Base: lead/next 894eb2ff51. Candidate: f1396a510d (the same plus
  statusEffects.js seHurtBearer / seCause, a test, mutants and docs; no
  other game change).
- Seeds 94701-94716 (not goal seeds 5001-5016 or confirm seeds
  50101-50164), capable and playloop, 130 days, landing 'varied', the same
  bot files in both arms, git archive copies, at most 3 processes.
- Measures per policy and arm:
  - bearer deaths by cause (harness death records with player true, and
    bearerDies' own cause);
  - how often a status tick took a bearer to 0 HP (tickStatuses on the
    bearer: health above 0 before, 0 after, or the bearer gone), by status;
    in the base, how many day parts each such bearer then walked at 0 HP and
    what the night named the death;
  - endings: won, Havens lost, the run's length, shared-window
    resident-days; deaths by every cause;
  - by region.
- Reading, read once: no pass mark. Paired 95% intervals (the repo's
  bootstrap) on shared-window resident-days and Havens lost. Wins, losses
  or resident-days moving either way prompt investigation. A rise in Havens
  lost, or a bearer death the candidate names wrongly, is a defect to trace
  before any verdict. It merges if there is no clear harm (the lead). No
  thresholds change.
