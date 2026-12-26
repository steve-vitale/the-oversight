# The bearer's gift keeps what it was used for: same-results check (w13, 2026-12-26)

Branch `agent/w13-bearer-how`. The lead's ruling: villagers and players are
treated the same, so the bearer's gift keeps the same use tally a
villager's record keeps (`rec.how`); it should change no outcome, because
nothing reads the bearer's tally yet (the bearer chooses by hand).

## Terms (committed before the first run)

- **Arms.** Base: this branch's parent. Candidate: `f8821bb4ec`. Lean
  roots; plain `scripts/goals-probe.js`, no observer.
- **Seeds.** capable 79721, 79722; playloop 79723, 79724. Never used as
  seeds before; not goal or confirm seeds.
- **Runs.** 120 days, `SIM_LANDING=varied`; `run.sh`.
- **Pass.** Every run's whole probe output identical between the arms. Any
  difference is read before the branch is called ready.

## Results (read 2026-12-26)

All 8 runs rc 0. Whole probe output IDENTICAL between the arms on all four
seeds (capable 79721, 79722; playloop 79723, 79724). The change is
exercised, not idle: a 40-day capable run on the candidate (`peek.js`,
seed 79721) ends with the bearer's Hearth keeping {food 45, strike 3} and
fear_aura {guard 2}; nothing in the game reads the bearer's tally yet, so
no outcome moves.
