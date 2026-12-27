# A hunt of their own can hurt them: the paired 16 (w9 2026-12-26)

The terms below were committed before any run (4d676f6b1d, amended by
d7dd20ca6f and 3629ac3bf8). The results follow them.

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

## Results (run 2026-12-26 23:51 to 2026-12-27 01:02, 64 runs, no failures)

**No effect was seen, and none could be: no hunt wounded anyone in either arm.**

| policy | pairs identical | resident-days base / cand | diff mean (t 95%, boot 95%) | Havens lost base / cand | hunting wounds base / cand | hunt trips base / cand |
|---|---|---|---|---|---|---|
| playloop | 16 / 16 | 17313 / 17313 | 0 ([0, 0], [0, 0]) | 1 / 1 | 0 / 0 | 1466 / 1466 |
| capable | 16 / 16 | 18136 / 18136 | 0 ([0, 0], [0, 0]) | 1 / 1 | 0 / 0 | 1420 / 1420 |

- Havens lost (corrected 2026-12-27; the first reading counted every
  "over-other" as a loss, and it is not): 1 of 16 per policy, seed 7102
  ("village-lost", scattered: day 83 playloop, day 87 capable), the same in
  both arms. Discordant pairs 0 and 0; McNemar p = 1; Newcombe paired 95%
  [-19.4, +19.4] pp.
- How the runs ended. scripts/sim-harness.js labels the end
  `Game.over ? (Game.villageLost ? 'village-lost' : 'over-other') : 'survived'`,
  so "over-other" is any engine ending but a lost village: the Table
  (table.js tableSettle, won or downgraded), a bearer dying outside every
  village (ledger.js loneDeathEnd), the mantle failing to pass, the road's end
  (nomad.js). Every run ended on an engine ending before the 125-iteration cap
  (the harness counts iterations; days pass faster, so one run reached day
  200). The base arm was rerun with the ending recorded (same resident-days,
  end and day in all 32, so the runs are deterministic; the arms were
  identical, so this reads for both). The other 15 per policy are all Table
  endings:
  - playloop: 14 the lowest win ("subjugated", lesser seat), 1 full win, at
    days 93-116 (7114 at 200);
  - capable: 4 full wins, 8 subjugated, 3 downgraded ("table-downgraded":
    7105, 7106, 7113, a failed door), at days 95-126; six of them end at day
    125 or 126, the run's own length, which suggests the policy times its walk
    to the Table to the budget (seen, not checked).
  So "over-other" here is a win or a downgraded seat, never a lost Haven.
- Villager deaths: 755 / 755 (playloop), 997 / 997 (capable).

**Why the wound never fires.** A hunter faces only game they can take
(foodStore.js takeGameNear picks through canTake/gameInHand, and `faced` holds
the animal they went after or brought down). The wound rule (huntDutyWound)
hurts only on an animal that turns on its hunter, or a big one (10,000 kcal or
more) cornered at the kill, and only when the hunter's guard (competence x
(1 + weapon) x temperament stance) is under the threat. Every such animal is
hard, deadly or medium: taken only armed by a practised hand, or (medium)
armed or practised. Whoever can take it has guard enough, so the rule returns
0. In 2,886 hunt trips home nobody was hurt by a hunt, asked or chosen, in
either arm; the seven-seed probe before the change saw no asked-hunt wound
either. The fix makes a chosen hunt follow the same rule as an asked one; the
rule itself almost never wounds in play. Whether it should is a design
question, not this change's (noted for the lead).

The dropped-wound fix and the encounter routing did not move any run either
(the first needs a hearth keepsake, no health entry and a ceiling over 100;
the second needs a bearer wearing a Phase Shawl).

Files: `summary.json.gz` (totals, intervals and per-seed rows for both
policies; its lostHavens field counts over-other and is superseded by the
line above), `endings.json.gz` (each base run's ending, day and seed), `runner.tgz` (run.js, one.sh, an.js, jobs.txt). Raw per-run output
stays off the repo.
