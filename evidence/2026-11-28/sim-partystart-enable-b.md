# sim-partystart-enable-b — PARTYSTART enablement: the lever is now ON by default

**Run:** fleshout-loop-b-20261128T1530Z, axis winnability-chain, arm 1 of 2
**Verdict: GO** — the enablement passes every frozen bar. PARTYSTART is now
on by default; `PARTYSTART=0` still turns it off.
**Branch:** `sim-partystart-enable-b` — worktree
`~/workspace/worktrees/sim-partystart-enable-b` (coordinator merges; never
pushed by this worker)
**Confirm:** `evidence/2026-11-28/sim-partystart-confirm-b.md` (ENABLE-GO,
1345Z run, 16-seed band 112701–112716) + prereg
`evidence/2026-11-28/sim-partystart-confirm-b-prereg.md`. This arm does NOT
re-judge the confirm — it enables the GO'd lever and proves the enablement
is behaviorally identical to the confirm's after leg and that off-mode is
byte-identical to the confirm's before leg.

## §0. Pre-registered header (frozen before any spot-check sim)

**Primary metric:** equivalence + proof green.
**GO iff:** proof test green AND spot-check equivalence holds (default-on
re-runs match the confirm after-leg corpus on every fought row and the
kill) AND off-mode byte-identical (the `PARTYSTART=0` re-run matches the
confirm before-leg corpus). Any miss is NO-GO — the enablement does not
land and the flag stays env-gated.
**Change:** one flag flip in `src/js/villager-agency.js` (the
`_partyStart` read: default `true`, `PARTYSTART=0` opts out) + the
confirm proof test's §4 updated to the new shape (design change on
purpose, same commit).
**Spot-check design:** the confirm driver's own `oneRun`, required
in-process through a new runner
(`scripts/partystart-enable-spotcheck-b.js`) so the CLI's `MODE=after
=> PARTYSTART=1` assertion never fires — the default-on leg runs with
PARTYSTART deliberately UNSET. Process position matched per the
confirm's §7 W2 note (the process-global `seq` counter): off leg =
seed 112701 alone, first in its process (the confirm's before leg ran
112701 alone as its smoke); on leg = seeds 112702–112710 in order in
one process (the confirm's after leg ran 112702–112716 in one process,
so 112706/112710 sit at the same positions). Substrate identical to
the confirm prereg §4 on both legs.

## 1. The change, in plain words

When a villager launched an expedition to hunt a wave-4 monster, their
companions used to start the fight elsewhere and only run in when the
leader shouted for help — unless someone set an environment flag. The
confirm proved that fighting together from round 1 more than doubles
party damage and produced the first wave-4 kill, so the flag is now on
for everyone, always: companions who launch together fight together
from round 1, with no setting to turn on. The off switch still exists
for future testing (`PARTYSTART=0`), and with it off the game behaves
exactly as it did before — proven below, not just claimed.

The whole change is one line plus its comment
(`src/js/villager-agency.js`, the `_partyStart` read): the default goes
from off to on, and the environment variable goes from an opt-in
(`PARTYSTART=1` turns it on) to an opt-out (`PARTYSTART=0` turns it
off). Nothing else moves: same call site
(`allyFromStart: (_pinDoor || _partyStart)`), same engine path, no new
randomness, no state writes, no narration change.

## 2. Spot-check numbers

### Default-on leg (no env, seeds 112702–112710, one process)

| Seed | Confirm after trajectory | Re-run | Fought rows | Effective flag |
| --- | --- | --- | --- | --- |
| 112702 | lost 137d/350 (wave 5) | identical | 0 | no fought rows |
| 112703 | lost 80d/150 | identical | 2 | ON |
| 112704 | lost 118d/150 | identical | 1 | ON |
| 112705 | survived 150d/340 (wave 5) | identical | 0 | no fought rows |
| 112706 | survived 150d/550 (wave 5) | identical | 6 | ON |
| 112707 | lost 133d/395 (wave 5) | identical | 1 | ON |
| 112708 | survived 150d/199 | identical | 0 | no fought rows |
| 112709 | survived 150d/350 (wave 5) | identical | 0 | no fought rows |
| 112710 | lost 94d/199 | identical | 2 | ON |

- **Whole-file match:** all 9 re-run files match the confirm after-leg
  corpus, excluding only five labeled fields: `anchorCommit` (new HEAD),
  `agencySha` (the enablement edit), `policySha` (see below),
  `partystartOn` (see below), `run` (leg label). Every ledger, every
  row, every `seq` value matches — including the process-global
  sequence, which is what makes the position-matched run a real
  equivalence proof rather than a same-seed coincidence.
- **Fought rows:** 12/12 match field by field (day, monster, rounds,
  outcome, damage dealt, monster HP left, kill flag, `allyFromStart`).
- **The kill reproduced:** seed 112710, day 69, the Congregation,
  12 rounds, 1020 damage dealt — the same kill, the same numbers, with
  no environment flag set. The default-on build kills exactly what the
  flag-on build killed.
- **Instrument errors:** 0 on every file, both legs.

### Off-mode leg (`PARTYSTART=0`, seed 112701, first in its process)

- **Whole-file match:** the re-run file matches the confirm before-leg
  corpus, excluding only the same labeled fields
  (`anchorCommit`/`agencySha`/`policySha`/`run`; `partystartOn` is
  false in both files, so it needs no exclusion). Zero behavioral
  differences — off-mode is byte-identical to the confirm's before leg.
- Seed 112701 fought no expedition wave-4+ fight with allies on either
  leg, so its proof is the whole-file match, not a row readback — the
  file records `partystartEffective: null` honestly rather than
  claiming flag evidence the seed cannot give.

### The two label exclusions, explained honestly

- **`partystartOn`** is an ENV label (`PARTYSTART === '1'`), not the
  effective flag. On the default-on leg it reads `false` while the game
  behaves as on — that is the label doing its job (reporting the env),
  not a mismatch. The effective flag is compared instead, from the
  runs' own rows: every fought expedition row with allies shows
  `allyFromStart: true` on the default-on leg and the re-run files
  stamp `partystartEffective: true`.
- **`policySha`** differs because `scripts/policies/competent.js`
  gained the default-off RAISER_SEAT block (commit `14cad7337`,
  landed on master after the confirm anchor `00c545f4b6c3`). Verified
  by `git diff`: the only change is the env-gated `raiserSeatOn()`
  signal (`RAISER_SEAT=1` enables; unset in every run here), so it
  changes no behavior — and the whole-file match on every other ledger
  is the empirical confirmation. The proof test asserts the gate is
  env-gated default-off.

### Proof

- `scripts/test-partystart-enable-b.js`: **58/58** — flag read under
  five envs (no env → ON, no `process` at all → ON, `PARTYSTART=0` →
  OFF, `PARTYSTART=1` → ON, empty → ON), the 9-file default-on
  equivalence, the fought-row comparison, the kill reproduction, and
  the off-mode determinism. (One fix during the run: the first version
  forgot `partystartOn` in the exclusion set and failed 9 checks on
  the known env-label difference; the exclusion was added with the
  reason documented in the test header, and the re-run went 58/58.
  The failure was a test bug, not a game divergence — every fought row
  already matched.)
- `scripts/test-partystart-confirm-b.js`: **23/23** — the confirm's
  own proof test, with §4 updated to the new shape (env read is now
  the `'0'` opt-out exactly once, no stale `'1'` opt-in, default ON,
  total PARTYSTART hits in `src/js` now 4 — comment 3 + read 1).
  The update is a design change on purpose, in the same commit, per
  the repo's green-list rule.
- `node --check` clean on `villager-agency.js`, the runner, and both
  proof tests. `check.js --quick` NOT re-attempted: the confirm
  evidence records it hanging (>7 min, killed by timeout) on this
  worktree, and this arm changes one flag line plus test/script files
  — the targeted proof tests above are the substitute, recorded here
  rather than claimed as a full green-list run.

**GO threshold check:** proof green (58/58 + 23/23) AND spot-check
equivalence holds (9/9 files, 12/12 fought rows, kill reproduced)
AND off-mode byte-identical (112701 whole-file match). **GO.**

## 3. Wall numbers

No new band was run — this arm re-runs confirm seeds, so the wall
numbers are the confirm's after-leg numbers, reproduced exactly on
the 9-seed subset (trajectories identical, see §2): national 0/16,
full-seat wins 0/16, wave 4 reached 16/16, wave 5 reached 6/16 on
the full band, median survival 150d. The enablement moves the damage
half of the winnability chain into the default game; the chain is
still blocked further down by survival and the readiness gate, as the
confirm found.

## 4. Sense-testing

I re-read the kill transcript (112710, day 69, the Congregation) from
the confirm after-leg corpus — the same fight the default-on re-run
reproduces row for row. With the default on, the "already at the door"
lines still read naturally: "Brian is already at the door too —
charges in with Ruby!" and "Florence is already at the door — charges
in with Ruby!", followed by all three striking on round 1. The
companions arrive with the leader, not teleported in mid-fight.

One carried-forward note, unchanged by this arm: the kill beat still
ends with the wrong-side death line — "The lead falls — the pack's
coordination shatters. The rest scatter or die." — after the MONSTER
dies and the party stands. The confirm documented it as a narration
defect needing a writer's fix; the enablement changes no narration,
so it is carried forward here, not chased.

## 5. Convergence

**Converging.** The damage lever is now the default: enabled, proven
equivalent to the flag-on confirm leg, with the off switch preserved
and proven byte-identical. The next lever stays where the confirm
pointed: survival / the flee rule (or the readiness bars holding
villages at 199), measured with kills per exposure as primary and
BOTH deaths definitions as guardrails (see §7).

## 6. Files

- Change: `src/js/villager-agency.js` (flag flip + comment)
- Runner: `scripts/partystart-enable-spotcheck-b.js`
- Proof: `scripts/test-partystart-enable-b.js` (58/58)
- Updated: `scripts/test-partystart-confirm-b.js` (§4, 23/23)
- Corpora: `evidence/2026-11-28/perseed-partystart-enable-b-on/`
  (9 files, seeds 112702–112710),
  `evidence/2026-11-28/perseed-partystart-enable-b-off/` (1 file,
  seed 112701)
- Confirm (frozen, untouched):
  `evidence/2026-11-28/sim-partystart-confirm-b.md`,
  `sim-partystart-confirm-b-prereg.md`,
  `perseed-partystart-confirm-b-before/`,
  `perseed-partystart-confirm-b-after/`

## 7. Metric review

- **Equivalence was the right primary for an enablement.** A fresh
  band would have re-judged the confirm; the question here was only
  whether the default-on build IS the flag-on build, and whether
  off-mode IS the old build. Nine position-matched files, twelve
  fought rows, one reproduced kill, and one byte-identical off-mode
  file answer both with no divergence at all. The `seq` counter made
  position-matching load-bearing: had the on leg run 112710 first in
  its process, every `seq` field would have shifted and the file
  comparison would have failed on bookkeeping, not behavior. The
  runner documents the position rule so the next enablement reuses it.
- **The `partystartOn` env label is a trap for the next reader.**
  A future corpus file with `partystartOn: false` can still be a
  flag-on run — the field reports the environment, not the effective
  flag. The runner's `enableSpotcheck.partystartEffective` stamp is
  the honest field; any future analyzer that judges "was the lever
  on" from `partystartOn` alone will misread default-on corpora. Worth
  a follow-up: make the driver record the effective flag (read from
  the rows) alongside the env label. Documented here, not changed —
  the confirm driver is frozen evidence.
- **G1 caveat, carried forward (do not drop):** the confirm's deaths
  guardrail passed by only 0.7 on the pooled rate (+7.3 vs +8) while
  the balanced panel's per-seed-mean definition reads +9.63 (would
  breach +8). The enablement does NOT re-judge that verdict — the
  frozen bar was the pooled definition and it passed — but the next
  band must carry BOTH definitions as guardrails, and a second +7
  would breach either. The deaths cost of this lever is now the
  default game's deaths cost: it is live in every village from the
  next ship, and it must be watched on the next band, not assumed
  away.
- **The policy drift between the confirm anchor and this arm is a
  process note, not a verdict risk.** `competent.js` gained the
  RAISER_SEAT block after the confirm ran; because it is default-off
  and unset in every run here, the spot-check still matched
  whole-file. But it is luck, not design, that no in-flight policy
  change altered a judged band — a policy edit landing between a
  confirm and its enablement could have silently moved the numbers.
  Future enablements should re-verify the policy hash against the
  confirm's frozen hash before running, and say so in the evidence.
