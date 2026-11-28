# sim-winnability-round-1130 — coordinator record

**Run:** fleshout-loop-b-20261128T1130Z · **Loop B, axis winnability-chain** ·
**Master tip at merge:** f18990a8b (arm) on 9d0eff29c (Loop A 1136Z round) ·
**Arms:** 1 (sim-damage-b) · **Merged locally, pending ship.**

No stale B lock at run start. Loop A live throughout (1136Z round:
bundledefer DIAG-NO-GO + secondlink DIAG-GO, landed 9d0eff29c mid-run) —
NOT touched. Pre-flight: main tree clean, disk 55%, reap freed nothing
(registry 15/16; every active tree holds uncommitted work, so the arm ran
alone in the single free slot).

## Arm 1 sim-damage-b — GO, MERGED locally pending ship (f18990a8b)

The DAMAGE arm — the named lever from the #2504 close + winflee
DIAG-NO-GO. Lever: PARTYSTART — expedition companions fight from round 1
(`allyFromStart`) instead of answering the lead's shouts on rounds 3–4.
One flag at the single expedition call site (`src/js/villager-agency.js`,
`allyFromStart: (_pinDoor || _partyStart)`), env-gated, default OFF.
Off-mode verified byte-identical (W3). Proof 21/21, re-green on the
rebased tip and on merged master (coordinator re-run).

Pilot, fresh band 112601–112608, 8 seeds × 150d, competent verbatim,
identical seeds before/after:

| Bar | Rule | Measured | Result |
|---|---|---|---|
| D1 PRIMARY — paired mean party dpr | ≥ ×1.15 | ×3.00 (40.78 → 122.41) | **PASS** |
| D2 kill-line diagnostic | kills ≥ 1 OR line-crossings ≥ 2 | 0 kills, 3 line-crossings | **PASS** |
| W0/W1 | instrument validity, pool floor | 0 errors, fought 6 → 26 | **PASS** |
| W2 determinism | leg-prefix re-run byte-identical | sha `63639ca5…` | **PASS** |

Honest size (evidence §metric review, coordinator-verified): the ×3.00
overstates the direct effect — paired on only 2 seeds, fought sets
diverged, two 0-dpr monster-flee rows drag the before mean, three
geared-party bursts lift the after. Robust reads: overall mean ×2.30,
median ×1.46, median ex-monster-flee ×1.22. All estimators clear the bar;
the ×3.00 must not be quoted without the caveat. Kills stay 0 on both
legs — reachability unchanged: waves 1–5 reachable, wave-4 kills are not.
Winnable flees 0 → 2. Sense-test: transcripts read like people fighting
(rage, haymaker, field medicine, poem mid-fight, 15-round stalemate
walk-away). Trick knowledge 0/32 fought fights.

Cost (panel `review_required`): village deaths 730 → 834 (+13/run,
+5.7/100d; expedition +73, combat +34; deaths/100d only
`regression_watch`, interval crosses zero). Community loss improved
5/8 → 4/8. Reviewed, not overturning the frozen GO — but the flag stays
OFF in the live game until a 12–16-seed confirm measures the deaths
guardrail. Enablement needs the confirm first.

Evidence: evidence/2026-11-28/sim-damage-b.md (+ prereg, corpora,
analyses, panel, W2 re-run). Branch rebased 4/4 clean onto 9d0eff29c
(Loop A landed mid-run; zero src/js overlap — Loop A's landing touched
no src/js). Merged --ff-only; tree released, branch deleted.

## Wall (this run's judged corpus, 8+8 configs)

National 0/8 both, table 0/8 both, wins 0/8 both, wave 4 reached 8/8
both, wave 5 4/8 → 3/8, median survival 150d both. Telemetry deviation
check (coordinator re-run on the after corpus): identical 3 LOUD lines
(national 12→0, table 16→0, wins 16→0) — documented WINSEAT-regime
artifact; baseline NOT rolled.

## Infrastructure

- Worktree registration took ~22 min: the `git worktree add` checkout
  (`git reset --hard` child) ran ~14 min with 0 CPU at first, then
  progressed slowly — the 21G tree + load avg 6–8. Not a failure; the
  register script completed clean (REG_EXIT:0). No action.
- Safe-commit clobber struck the worker ×4 (incl. once after the tip
  commit); repaired each time via the ls-tree pipe, commits verified
  hash-identical. No work lost.
- `check.js --quick` hung >7 min for the worker (load); targeted checks
  substituted (proof 21/21, analyzer selftest 46). Not re-run by the
  coordinator: zero src/js beyond the one-line lever change, proof green
  on merged master.
- Registry lock contention heavy all run (one heartbeat 63s, one
  registration 230s in the prior run; this run's registration ~22 min).
  Reap at closeout: still to run.

## Next blanks, in order

1. **Confirm leg for PARTYSTART** (12–16 seeds, fresh band) before any
   enablement; deaths cost (+13/run) is the confirm guardrail; primary
   should be median dpr + wave-4 kills, not paired mean dpr (D1 as frozen
   is too composition-sensitive).
2. **Strike formula / gear-tier lever** — the next damage lever (the
   prereg's rejected lever (a), un-halving the wb fold-in, or a gear-tier
   lever), measured with median dpr + kills as primary.
3. Findings #2710 (Suburb damage sink), #2711 (wave-5 unlocked never
   met), #2712 (damage standard is one seed) + standing-199 stall (#2773)
   + arena pre-turn flee #2292 (still undiagnosed).

## Convergence

**winnability-chain stays converging (NOT converged):** the damage lever
lands and parties hit harder from round 1 — fought pool quadruples,
three fights cross the kill line, two are winnable races — but kills
stay 0 and the flee rule still ends every fight on lead HP, so the chain
is still blocked at the same place, now by survival and the damage
formula, not by shout latency. scale-onramp stays converging (untouched;
sibling loop A).
