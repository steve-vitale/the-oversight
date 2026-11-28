# sim-scale-onramp-round-1136 — Loop A (bundle-deferred sit + secondlink diag, 2 arms LANDED, merged locally pending ship)

- Run: `fleshout-20261128T1136Z`, Loop A, axis scale-onramp (the scale wall)
- Scheduled 05:15:39 CST / 11:15:39Z; lock created 11:37:00Z (no prior lock)
- Claim: `hidden_files/lever-claims/fleshout-20261128T1136Z.json` (deleted at closeout)
- Took the 1015Z run's next blanks (1) bundle-deferred sit diagnostic and (2) secondlink DIAG, in order.

## Run-start state

- Loop B live on winnability-chain (0930Z claim: seatfail-b + cousinevade2-b, heartbeats 4–9 min fresh) — NOT touched. Loop B merged cousinevade2-b mid-run (933e9f183: seatfail NO-GO held, cousinevade2 DIAG-GO merged, lever A DAMAGE named, #2504 closed); both arms rebased onto it, zero file overlap, proofs re-run green.
- Pre-flight: main tree clean (0 files), disk 54%, master tip cbdfc740e (batch ship 9fefda635). Reap: no dead trees removed (14/16 active, all held trees dirty or live); 2 slots free, both arms registered fresh.
- Registry lock heavily contended with Loop B all morning: each worktree registration took ~4 min waiting on the lock; the first rebase took 19 min under load 13.4; git status was pathologically slow (15+ min, killed as read-only — empty output from a timed-out git call is INCONCLUSIVE, never clean; all state conclusions came from content checks).

## Arm 1 — sim-bundledefer-a (LANDED 601bbdd2b + db1f7f371, proof 89/89 on rebased branch AND merged master)

Frozen design from the 1015Z evidence §Arm 2, briefed verbatim: same 8 seeds 113601–113608, 150d death-aware, sit policy with the feast-bundle buy-out DISABLED, all other sit verbs identical; split seated bar per sitpolicy §8; DELIBERATE same-band reuse recorded in the prereg.

**Verdict: DIAG-NO-GO DELIVERED-TRIBUTE (frozen bars) — but the diagnostic question is answered YES.** The frozen verdict is NO-GO only because bar (c) — tribute delivered ≥1/8 — missed at 0/8. Every other frozen bar passed. The tribute bar was structurally unreachable for a prompt-sitting policy: wins end runs on days 90–97, before tribute readiness can appear (before-leg first-ready days were 105/120/129); the tribute never read ready on any seed (0 ready days). Per §14 the verdict stands un-rescored; the fix is proposed for the next run (judge tribute on readiness, not delivery).

**The buy-out causes the wave-3 stall.** Lesser reached 3/8 → **8/8 at the before-leg days, day-identical on all 8 seeds** (50, 53, 54, 50, 46, 39, 63, 51); wave-4 fought 1/8 → **8/8**; wins 3/8 → **8/8**. Reshuffle does not reproduce the before-leg days exactly on 8/8 seeds.

| Metric | Competent | competent-sit | **No-bundle** |
|---|---|---|---|
| National / Table / Wins | 0 / 0 / 0 | 0 / 3 / 3 | **0 / 8 / 8** |
| Lesser reached (median day) | 8/8 (d51) | 3/8 (d134) | **8/8 (d51)** |
| Seated given lesser | — | 3/3 | **8/8** |
| Wave-4 fought / unlocked | 8/8 / 8/8 | 1/8 / 3/8 | **8/8 / 8/8** |
| Wave-5 fought / unlocked | 0/8 / 2/8 | 0/8 / 0/8 | 0/8 / 1/8 |
| Median days simulated | 144d | 150d | **90d** (wins end runs) |
| Village-lost | 4/8 | 0/8 | 0/8 |

All 8 wins are lesser-seat, feared path, sit day = win day (d90–97). Two seats came late (d96, d97) because the preview honestly read not-ready — unfinished encounter/contest — and the policy retried each dawn. Bundle attempts 0; feast/charter delivered 0/8 as expected; court beats 0 staged; pool 8/8 alive d80; coverage 1.00; reconciliation 0; instrument errors 0; determinism byte-identical (113601 full-150d rerun).

Panel (§15): column compare (competent-sit vs competent-sit-nobundle, same 23-metric contract, digests identical, neutrality clean): decision review_required. Win rate 0.375 → 1.0 (change_signal); entry/sitting 0.375 → 1.0; national 0 → 0. Price of climbing: village deaths/run 42.6 → 73.75 and player deaths/100d 1.41 → 2.87 (regression_signal; before leg was bloodier still at 86.9), first-bearer day-60 0.5 → 0.25 (regression_watch).

**Corrections and sense findings (evidence §5–§6):** wave-measure correction — sitpolicy's "wave-4 3/8" was the panel's UNLOCKED count; the deed-gate FOUGHT count reads 1/8 for that leg. Cite fought counts going forward. Sense: seat-blockers voiced; pellet + reactor play as ruled (reactor passes to Carmen, who dies with it d67; one wording quibble — "behind your ribs" reads as if still in the scholar — appended to sim-findings.md by the coordinator). Daughter's Drawing repeats 20× and Thumbnails 10× on one day — new instances of already-filed findings #1970/#1971, corroborated, not re-filed. Sam begs twice, unanswered — already filed (#1964).

Landing shape: `scripts/policies/competent-sit-nobundle.js` lands as an INERT sim instrument (competent-sit verbatim, bundle verb a no-op — diff is only header + tryBuyBundle + id); zero src/js; no default flip; no `[needs-eyes]`. Rebased onto 933e9f183 clean (no overlap), proof 89/89 green on the rebased branch AND merged master. Safe-commit index clobber struck both commits; repaired via the ls-tree pipe, commits verified correct.

Evidence: `evidence/2026-11-28/sim-bundledefer-a.md` (+ prereg, 8+summary corpus, panel + column compare).

## Arm 2 — sim-secondlink-diag-a (LANDED b324a5a3e + 53e2e3d74 + 9ac720a4e, proof 18/18 on rebased branch AND merged master)

The 0815Z run's planned arm that NEVER STARTED; fresh 8-seed band 113701–113708 (verified fresh), competent verbatim, 150d death-aware. The stale `sim-secondlink-a` tree (Nov-23 held, owner unknown) was never touched.

**Verdict: DIAG-GO** — all frozen bars met: pool floor 8/8 alive day 80; classification complete (0 seeds unclassified, 0 villages `unknown`); reconciliation 179/179; neutrality ON vs OFF 8/8 days + 8/8 standing; instrument errors 0; determinism — seed 113701 full-150d re-run byte-identical.

**The answer (scalerank-vs-secondlink contradiction resolved):** the first link is a gift, not an earned bond — ladder 8/8. Every first link formed via `_ladderRewardLink` → `_formLink` (days 20–44). `proposeLink` 0 calls, `acceptLinkRaise` 0 calls, `declineLinkRaise` 0 calls, pendingCounter 0 days band-wide. Scalerank's "arrives through a villager raising the idea and the bot accepting it" does not hold on current master. Quoted: *"Word of Haven's standing reaches Emberhold before any speaker does — they send word back: they will bow to Haven."*

**Second raises are staged constantly and never answered — 169 stagings, fates 163 expired + 6 pending-at-end, 0 accepted, 0 refused.** The listening half, now in judged corpus: **1,129 talks, 0 turns**; 444 pending-raise days, 440 talks on those days, 0 turns. Competent opens one conversation a day and walks straight out.

**Classification:** 34 staged-and-lost, 10 never-staged (all gated `no-build-standing`; 6,804 gate-days band-wide), 0 raised, 0 unknown.

**Mechanisms separated:** (1) drive never proposes — true, 0 calls; (2) proposals refused — false, nothing proposed; (3) scalerank gate — not at formation (max seasoned links 1, polity 0/8); (4) perception — false as the binding cause (5–7 villages known per seed, 1 linked); (5) first link consumes capacity — false (stagings 32 before / 147 after the first link; eligible days 65 / 422).

**Quoted cases:** 113707 is the pure case — its granted village (Stonebridge, d44) never had a raise staged for it. 113705: Stonebridge raised 21 times, all unanswered. 113701: Thornfield raised 15 times (45 pending-days), all unanswered.

**Wall numbers (this leg):** wins 0/8, national 0/8, regional 8/8, median survival 150d (150/149/150/150/150/85/148/150), wave-4 bar 8/8, wave-5 bar 5/8, seasoned links max 1, polity ever 0/8. (No lesser-seat count claimed — this arm carried no table-timeline instrument; scalerank measured lesser 8/8.)

**Coordinator correction — the arm's §7 next-arm pointer is STALE.** The evidence sketches "isolated raise-answering" as the next arm, but talkturn-a already ran it on 2026-11-10 (evidence/2026-11-10/sim-talkturn-a.md, proof 11/11): COMPETENT_TALK=1 answers the mail — second links formed on 7/8 armed seeds (20 via raise) vs 0/8 control; polities 6/8 vs 0/8; wave-5 unlocks 7/8 vs 2/8. Verdict GO CANDIDATE, HELD by the cost bar (total deaths 696 armed vs 603 control; per-day death rate identical 0.707 vs 0.708). The real next step is the talkturn RE-JUDGE under a revised per-day cost bar on the reserved confirm band 150209–150216 — not a fresh isolated raise-answering arm. Likewise the staged-and-lost question itself was already answered by secondlink-a on 2026-11-10 (104 stagings, 0 answered); this arm re-confirms it on current master with direct `_formLink` caller-stack proof instead of elimination. That re-confirmation is the arm's value, not novelty.

**Caveats (evidence §6, recorded by the worker):** analyzer labeling artifacts — `wall.survivors` reads 0 (checks `endReason === 'horizon'`; actual ends are `survived`/`village-lost` — 5 seeds survived to 150d); `wall.table` counts wins, not lesser-seat offers. Proof-only finding: `_formLink` performs no target validation (a bogus call formed a link object); all in-game callers validate first — the worker reported it "filed" but it was NOT in sim-findings.md; the coordinator appended it (plus the reactor wording quibble) at closeout.

Rebased onto db1f7f371 clean (no overlap with the bundledefer merge), proof 18/18 green on the rebased branch AND merged master. Safe-commit index clobber struck all three commits; repaired via the ls-tree pipe each time, commits verified correct.

Evidence: `evidence/2026-11-28/sim-secondlink-diag-a.md` (+ prereg, 16 per-seed JSONs ON+OFF, summary JSON).

## Wall (this run's judged corpora, 32 configs)

| Metric | Bundledefer leg (8) | Secondlink leg (16: 8 ON + 8 OFF) |
|---|---|---|
| National | 0/8 | 0/16 |
| Table entered / wins | 8/8 / 8/8 | 0/16 (no table instrument) |
| Wave 4 fought | 8/8 | bar 8/8 |
| Wave 5 fought / unlocked | 0/8 / 1/8 | bar 5/8 |
| Median survival | 90d (wins end runs) | 150d |

The scale wall stands in its familiar shape: sitting now wins 8/8 on the paired band once the day-1 bundle buy-out is deferred — but only through the lesser seat, only on the feared path, and national is still 0 everywhere. The second link never forms without held conversation, and the first link is a ladder gift, not courtship.

## Telemetry deviation check (coordinator re-run on the merged corpora)

- Bundledefer (`perseed-bundledefer-a-arm/s*.json`, `--sweep-rows`): wall `table=8/8 entered=8/8 won=8/8` (8 seeds). LOUD: national disappeared: baseline 12 → current 0.
- Secondlink (`perseed-secondlink-diag-a-arm/s*.json`, `--allow-recorder-corpus`): 3 LOUD lines (national 12→0, table 16→0, wins 16→0).
- **Verdict: regime artifact, not a bug.** The baseline's own `_regime` note labels it "winseat — full win-side win stack" and forbids comparing pre-seat substrates against it. The bundledefer leg moved wins 0/8 → 8/8 on its own band; the secondlink leg is a competent-only recorder corpus with no table instrument. Baseline NOT rolled.

## Metric review (§14)

- The frozen bars measured what they claimed, with two corrections carried forward: (1) the bundledefer tribute bar (delivered ≥1/8) was structurally unreachable for a policy that wins on the first ready dawn — judge tribute on readiness, not delivery, next run; (2) the sitpolicy "wave-4 3/8" was an UNLOCKED count, fought was 1/8 — cite fought counts going forward.
- The secondlink analyzer's `wall.survivors`/`wall.table` labels misread (see Caveats above); the frozen classification bars themselves were clean.
- Confirm 12–16 seeds: NOT warranted for either arm. Bundledefer is a paired diagnostic on a deliberately reused band (its next spend is the tribute-bar revision + national road); secondlink is a re-confirmation diag (its next spend is the talkturn re-judge, already designed).

## Infrastructure

- Registry lock heavily contended (Loop B registering in parallel; a new Loop B run, fleshout-loop-b-20261128T1130Z, started mid-run). Both registrations took ~4 min each waiting on the lock; the bundledefer rebase took 19 min under load 13.4, the secondlink rebase 6 s once load cleared. No EPERM flap, no VM restart this run.
- Safe-commit index clobber struck all 5 worker commits (bundledefer ×2, secondlink ×3) — repaired via the ls-tree pipe each time, commits verified hash-identical to HEAD. No clobber on the coordinator's evidence commit (verified below).
- `git worktree remove --force` for bundledefer reported "failed to delete '.git/worktrees/sim-bundledefer-a': Directory not empty" — the worktree dir itself was removed and the metadata dir is absent from `.git/worktrees/` at closeout (transient; `git worktree prune` run).
- `check.js --quick` NOT re-run: zero src/js across both landings; both arm proofs green on merged master (89/89 + 18/18); the standing profile (280 passed / 7 failed, pre-existing parity gear assertion) was recorded by the 2215Z/2315Z runs and nothing here touches it.

## Closeout verification

- Master tip after merges: 9ac720a4e (bundledefer 601bbdd2b + db1f7f371, secondlink b324a5a3e + 53e2e3d74 + 9ac720a4e). Proofs green on merged master: test-bundledefer-a.js 89/89, test-secondlink-diag-a.js 18/18.
- Trees sim-bundledefer-a and sim-secondlink-diag-a released done-merged, worktrees removed, branches deleted. `git worktree list` confirms neither remains.
- Main tree clean at closeout (completed `git status --short`, empty) — verified after the coordinator evidence commit below.
- Do NOT bump, do NOT push. Merged locally, pending ship.

## Next blanks, in order

1. **Talkturn re-judge** under a revised per-day cost bar, reserved confirm band 150209–150216 (talkturn-a GO CANDIDATE held; the per-day death rate was identical, so the raw-total clause is the failure, not a higher death rate).
2. **Tribute-bar revision** (readiness, not delivery) + the national road (0/8 everywhere — no band has reached national on a competent substrate since the seatvoice/sitpolicy wins).
3. The seat-clause / ladder-peak-≥3 Steve-call (seatvoice §7).
4. Charter-readiness diag (blocked until a band reaches national).
5. Feast-bundle stage question (steve-call, sitpolicy §7).
6. Waiting-talk variety.
7. test-fullseat-stage-a.js stale.
8. Death price of the climb (73.75 deaths/run for 8 wins — bundledefer §9).

## Evidence

- Arm evidence: `evidence/2026-11-28/sim-bundledefer-a.md`, `evidence/2026-11-28/sim-secondlink-diag-a.md` (+ preregs, corpora, panels) — commits 601bbdd2b/db1f7f371 and b324a5a3e/53e2e3d74/9ac720a4e.
- This file: `evidence/2026-11-28/sim-scale-onramp-round-1136.md`.
