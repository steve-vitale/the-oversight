# Day moot: paired runs, registered before running (w16, 2026-12-24)

Question: people home when a moot is called now stay until it is counted. Does
that make more verdicts bind, and what does it do to who leaves and who lives?

- Arms: base `a1e2f55152` (quarantine tip) and this branch, frozen copies.
- Players: `playloop` and `capable`, both of which call moots by picking the
  choice in a talk. 90 days, landing varied, seeds 616201 to 616216.
- Read for each run: moots by who called them, home at the call, counted,
  whether it bound; convictions (`sentenceCase`), exiles and every other way
  someone left the roster (`removeVillager`), resident-days, Haven lost.
- Expected: player-called moots bind more often; villager-called ones do not
  change (their four hours pass inside the daily turn, where nobody leaves).
- 16 pairs find a fault, not a small effect. No threshold is claimed.
