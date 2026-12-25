# Day moot, the second rule: paired runs, registered before running (w16, 2026-12-24)

Question: people home when a moot is called stay for it, and people who get
home before the count sit down too. Does that keep the evening's late
arrivals (the first rule lost them) and the morning's workers (the old order
lost them)?

- Arms: `base3`, the lead/next commit the branch is built on, and `cand3`,
  this branch merged to it. Frozen copies; hashes go in the README.
- Players: `playloop` and `capable`, 90 days, landing varied, seeds 716301 to
  716316 (searched for in docs, scripts and evidence first: unused).
- Read for each moot: who called it, the part of the day, how many were home
  at the call, how many were counted, whether it bound, how many counted were
  not home at the call (came in late), how many home at the call were gone by
  the count (walked out), and the work lost: of those home at the call, when a
  part of the day turned while it sat, how many had a standing ask and how many
  had a trip ready to set off on. In `base3` that work was done as well.
- Read for each run: convictions, exiles, every other way someone left,
  resident-days, Haven lost.
- Expected: in `cand3` nobody walks out; late arrivals are counted in both
  arms; a larger share of moots binds, most of all those called by day; no
  moot called at dusk or night binds less often than in `base3`.
- The rule fails if anyone home at the call is gone by the count in `cand3`
  (other than by death or a wound), or if a pair's first moot, from the same
  state, is counted lower in `cand3` than in `base3`.
- People now say when they'll be back, so the message logs of the two arms
  differ from the first departure. Runs are compared by events, not by hash.
- Moots are rare: 16 pairs find a fault, not a small effect.
