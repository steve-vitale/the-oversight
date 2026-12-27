# A hunt of their own can hurt them: terms for the paired 16 (w9 2026-12-26)

Terms only; nothing has run. The 16 waits for the lead to lift the sim hold.

The main change, 381b390dd0: a hunt someone chose for themselves now wounds them
by the same rule as an asked hunt (huntWoundHome: huntDutyWound, then
hurtVillager). Before it, only an asked hunt could. Villagers who were never
hurt now can be, so it is measured before it is read as safe.

## Arms

- Base 5566e632aa (lead/next after merges 183-195), candidate bbcc201427 (the
  branch joined with that tip; amended 2026-12-26 before any run, the lead's
  call). The head holds the hunt change (381b390dd0), the
  dropped-wound fix (a810effa1a: a fight's wound that a deed heal from no
  health entry made stale now lands) and the encounter change (27e6600afd,
  2179b3858a). The dropped-wound fix is rare and goes the same way, wounds
  that should land now do, so it is folded in rather than given a third arm.
  The encounter change moves outcomes only for a bearer wearing a Phase Shawl.
  Between the arms the game differs only in game.js, fieldFights.js,
  encounters.js and villager-agency.js (its three expedition catches now
  report, which changes no play); harness and policies are identical.
- Each arm runs from a `git archive` copy. The bot files are the same bytes in
  both: scripts/sim-harness.js and scripts/policies/ are copied from the base
  tree into both copies.

## Runs

- Seeds 7101-7116: not goal seeds (5001-5016), not confirm seeds
  (50101-50164), never tuned on.
- Two policies, each over the 16 seeds in both arms: playloop, and capable
  (it fights and hunts more, so it meets the wound more often). 64 runs.
- 125 days a run (amended from 120 before any run, by the new rule for reading
  wins), so the cost of a hunter lost or laid up has time to reach
  food and Haven. Landing 'varied'. Up to three runs at a time, each its own
  process.

## Measures (candidate minus base, paired by seed, each policy apart)

- Resident-days: mean difference, paired t 95% CI, bootstrap 95% CI.
- Havens lost (end reason other than "survived"): counts, discordant pairs,
  exact McNemar, Newcombe paired 95% CI.
- Hunting wounds: hurtVillager calls with cause 'hunting', health lost to them,
  villager deaths from 'hunting', hunt trips home (for the rate).
- Pairs that came out identical.

## Reading

The intervals are reported, never a verdict. An interval that excludes zero on
the harm side is a harm finding to investigate; intervals that hold zero mean
the effect is unmeasured at 16. More wins or more resident-days cannot cancel a
warning elsewhere.

Evidence when run: this README plus summary.json.gz and the runner gz; raw
per-seed output stays off the repo.
