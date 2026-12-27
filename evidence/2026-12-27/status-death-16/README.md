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

## Results (read once, 2026-12-27)

64 runs, no failures. Base A = 894eb2ff51, candidate B = f1396a510d; only
src/js/statusEffects.js differs between the two archives.

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| won / 16 | 10 | 11 | 13 | 12 |
| Havens lost | 1 | 1 | 1 | 1 |
| bearer deaths: sickness | 2 | 2 | 2 | 2 |
| bearer deaths: other | arena 1, east nile 1, the wild 1 | the same | Eurasian Badger 1 | Eurasian Badger 1, the wild 1 |
| status ticks that took a bearer to 0 | 2 | 2 | 2 | 2 |
| bearers who walked on at 0 HP | 2 | 0 | 2 | 0 |

- The ticks that took a bearer to 0 were the same four in both arms
  (capable 94702: disease + gut rot + wound fever; capable 94712: wound
  fever + gut rot; playloop 94703 and 94704: wound fever). In B, each
  bearer died at that tick, named 'sickness'. In A, each walked on at 0 HP
  for 1, 2, 2 and 3 day parts. The night then ended them on the same day,
  and it also named them 'sickness'. So the death day and its name do not
  change; only the walked parts go. No bearer death is misnamed.
- Moved seeds (all after the same-day death; the RNG then diverges):
  - capable 94702: still won, the run lasted 93 days, now 125;
  - capable 94712: not won, now won;
  - playloop 94703: won on game day 98, now survives 130 days without a win;
  - playloop 94704: still won, plus one more bearer death ('the wild', day 27).
- Shared-window resident-days, B minus A, as paired 95% intervals:
  - capable: -0.25, interval [-2.6, 1.9], 1 worse, 1 better, 14 tied;
  - playloop: -1.3, interval [-6.6, 2.6], 1 worse, 1 better, 14 tied.
- Havens lost: 1 against 1 in each policy, interval [0, 0].

Verdict: no clear harm. Havens lost did not rise and no death is misnamed.
The one lost playloop win and the one gained capable win both come from
divergence after a death on the same day. Files: runs.json.gz (per-arm
totals and the moved seeds), ci.json.gz (intervals), runner.tgz (the
runner, its hooks and the summary scripts).
