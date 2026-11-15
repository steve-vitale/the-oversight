# Lane B: what the player brings to a fight, and godhood felt earlier

Branch `worktree-agent-a572302b8675b2c31`, cut from `claude/phase0-truth-20261114`
(2ae5f48b9). Five commits, one per deliverable:

| Commit | What |
|---|---|
| 32ba0b4c0 | Targeted abilities: every combat action declares self / foe / ally / tile / none |
| bede16769 | Weapons: an identity for every weapon on the trigger bus; legendary effects, ignoresCover, silent, ignoresArmor real |
| 1ba5bd193 | Evolutions: 14 more trade a flat number for a behaviour; load-time fix for the copied-modifier double dip |
| 6de05aa92 | Godhood earlier: a recognised class holds a reduced form of its god's verb (player and villagers) |
| ea416b780 | gossip_network and evidence_board wired; audit test for dead abilities |

## Scorecard (same seeds, same policies, before = 2ae5f48b9, after = ea416b780)

`SEEDS=190391-190406 POLICIES=capable,competent DAYS=150 JOBS=8 node scripts/scorecard.js`
(JSON written outside the repo).

| | capable before | capable after | competent before | competent after |
|---|---|---|---|---|
| runs won | 15/16 (94%) | 14/16 (88%) | 4/16 (25%) | 5/16 (31%) |
| villages lost | 0 | 0 | 5 | 4 |
| sat and lost the door | 1 | 2 | 7 | 7 |
| bearer deaths per run | 0.56 | 1.25 | 4 | 5 |
| wave 5 reached | 9 | 6 | 2 | 3 |
| doors at 5%+ of wins | 5 | 3 | 2 | 2 |
| dark wins | 0 | 0 | 3 | 1 |
| full-seat share of wins | 13% | 7% | 0% | 0% |
| distinct gods ascended | 3 | 3 | 1 | 0 |
| synergies per run | 5.63 | 5.25 | 2.31 | 2.69 |
| abilities held per run | 5.94 | 6.00 | 4.44 | 4.06 |

Per-seed wins (seed order 190391..190406):
capable `1101111111111111` -> `1111101101111111`;
competent `0011000110000000` -> `0001001100011000`.
Runs with a recognised class at the end: capable 5 -> 6, competent 1 -> 0.

Reading: 16 seeds is a screening panel, not a holdout. Win counts moved by one
in each policy and in opposite directions; per-seed outcomes reshuffled. The
movement that needs investigation is capable bearer deaths per run (0.56 ->
1.25) and fewer wave-5 arrivals. Candidates, none isolated yet: the new cover
rule (ranged shots without a clear line land half; the bots do not seek a
clean angle), the aspirant tier's food price (1.5x), and the reduced
evolution numbers (for example Titan +50 -> +30 max HP). Class recognition is
rare in these runs (at most 6 of 16), so the aspirant tier touches few of
them. Not done: 64-seed holdouts, an observer-neutral proof, per-change
ablation.

## Tests

New, all in `scripts/godpath/` (quick list picks them up), each with failing
controls: `test-ability-targeting.js` (41), `test-weapon-identity.js` (55),
`test-evolution-behaviours.js` (51), `test-aspirant-verbs.js` (24),
`test-no-dead-abilities.js` (10).
Changed on purpose: `scripts/test-abilityuse-bar-20261103.js` pinned
needsTarget to stare_down alone; it now pins the six aimed actions in its
fixture by name, and checks the general picker instead of the stare_down one.

`node scripts/check.js --quick` on ea416b780: 358 passed, 3 failed (the three
known proof failures: test-measurement-proof-update, test-measurement-workflow,
test-phone-frame-proof). Two god-path deed-attainment sims hit the 120 s
check.js timeout when run beside other parallel jobs under load (exit null);
both pass alone (living-garden 53 s).

## Owed

- Phone receipts (docs/PHONE-FRAME.md): app.js changed (the combat bar's
  target picker). Nothing here was proven in a browser.
- 64-seed holdouts and a fresh observer-neutral balance proof.
- Weapon and evolution triggers are player-only (the bus's weapon and
  evolution sources have no villager view). Aspirant villagers get the
  reduced verb in tactical fights only, not in off-screen field fights.
