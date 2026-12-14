# sim-traderetain-b — prereg (TRADECOOL=2 retention-metric successor)

Loop B arm sim-traderetain-b, run fleshout-loop-b-20261212T1330Z,
axis winnability-chain. Worktree `sim-traderetain-b`, base
`23ba3c23e` (sim-stackflip-a evidence tip; shipped-default
substrate now includes that flip — both legs identical, sole
variable below). Canon read first (`docs/CANON.md`), then
`docs/CONVERSATIONS.md`, `docs/MEASUREMENT.md` §§9–12, 14–15,
predecessors `sim-tradecool2-b.md` + `-prereg.md`,
`sim-tradecool-b.md`, `sim-tradestage-b.md`, and current
TRADECOOL code in `src/js/conversation.js`. **No canon doc
covers trade pricing** (predecessors stated); conversation
canon governs menu ownership/no-repeats. `win-plan.js` /
`villager-agency.js` (Loop A live) and competent.js
role-staffing (sibling arm) NOT touched.

## 1. Why a successor, and why this is §14-legal

sim-tradecool2-b (2-day window) was NO-GO killed-at-pilot on
ONE bar: terms retained 55/167 = 32.9% < 40% pilot floor.
Everything else passed: within-window (gap<2) repeat terms
119→0, max declines/person+verb 8→1, filler 14.16%→12.88%
(−1.28pp, menu:more kept), accepted 17/25 (68%), successful
17/25, all guardrails hold (people 53 ≤ cap 59.4). Its
metric review (§14) named the defect: the terms-retention
denominator is 71% the pathology itself (119/167 control
terms are within-window repeats), so a cooldown that works
mechanically fails the ratio whenever the control band
bursts — 3-day scored 40.0% on a 65-term control retaining
26 absolute terms; 2-day scored 32.9% on a 167-term control
retaining 55 absolute terms and a higher accepted share.
§14 sanctions exactly this move: re-evaluation BETWEEN runs,
new prereg, fresh band, corrected primary declared BEFORE
seeing data. This arm does not re-score tradecool2; it
re-tests the same lever (`TRADECOOL=2`) under the corrected
primary its metric review proposed: accepted/successful
retention + absolute terms floor, repetition bars kept,
terms ratio demoted to census/secondary.

Question: **on a fresh band, does `TRADECOOL=2` retain deal
flow (accepted AND successful ≥80% of paired control, with
absolute floors) while eliminating within-window repeats
(=0), capping max declines ≤2, and holding filler within
+1pp — i.e. was the predecessor kill a metric artifact, or
does deal flow actually collapse under the corrected bars?**

Note the accepted/successful bar is deliberately STRICTER
than both predecessors' frozen 50% and stricter than
tradecool2's observed 68%: if 2-day cooldown truly only
removes robotic repeats, real deals should mostly survive
(delayed ≤1d, success clears). A pass at 80% is strong
evidence; a miss is a real deal-flow cost, not a denominator
artifact. This arm can fail honestly.

## 2. Lever: none new. Affordability-aware re-ask inspected, NOT built

No `src/` change in this arm. `TRADECOOL=2` already exists
opt-in (conversation.js, house typeof guard, `=1` = 3-day
unchanged, unset/`=0`/other = exact TRADESTAGE behavior,
gate-off identity incl. stale record — proven by
test-tradecool2-b 66/66, re-run here as inherited proof).

Affordability-aware re-ask was inspected in conversation.js
(trade/hawker handlers ~8253–8341, tradeCool* ~1597–1660)
and is **not a clean small lever**, so it is NOT invented:
- No decline reason is recorded anywhere. `trade_no` /
  `hawker_no` stamp cooldown with no reason field; the
  pending record (`c.pendingTrade {pid, price}`,
  `c.pendingHawk`) is cleared on answer and stores no
  affordability state.
- A player decline is a choice, not an affordability signal;
  the only affordability outcomes are failed yeses
  (`tradeKnowledge` non-ok token / `hawkerBuy` false),
  already stamped as declines-in-effect, with the reason
  token discarded at the handler.
- The dominant predecessor pattern was terms never answered
  at all (unanswered every-other-day pitching), which carries
  no affordability information to key on.
Building it would require new recorded state (reason +
price + pantry snapshot), new re-ask gating semantics, and
invented canon for when a person re-pitches — a design arm
of its own, not a rider on a metric successor. Documented,
not built. Metric successor alone is the arm.

**Substrate: `TRADEPRICE=1` + `TRADESTAGE=1` BOTH legs**
(predecessor substrate carried whole). **Sole variable:
control TRADECOOL UNSET vs treatment `TRADECOOL=2`.**

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 234101–234108; confirm
  234109–234116 only if pilot extension (§5) met; judged
  pooled 16, else killed-at-pilot.**
- **Band freshness verified BEFORE corpus:** whole-token
  grep `\b2341(0[1-9]|1[0-6])\b` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`
  (worktree), goal `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` — zero hits except this run's
  own claim file (`fleshout-loop-b-20261212T1330Z.json`,
  naming 234101–234116 as ours; sibling arm 233, Loop A
  231/232). No collision, no shift needed.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon).
- **Substrate = predecessor pins exactly, both legs** (cloned
  driver guards verbatim): all conversation/role gates UNSET
  (labels `null`), census ON (`SECONDLINK_CENSUS=1`), capture
  cap 250,000, predecessor shipped-default pins, `env -i`
  discipline, plus `TRADEPRICE=1` + `TRADESTAGE=1` both legs.
  Base now includes sim-stackflip-a defaults-ON stack — both
  legs share it; driver guards inherited will refuse
  non-substrate combos, and any guard that must change for
  the new base is reported in evidence, never silently
  loosened.
- Pool sizing (§14b): predecessor pilot control accepted 25 /
  successful 25 / terms 167 (burst band) and tradecool
  control accepted 10 / terms 65 — band variance is large,
  hence ratio bars WITH absolute floors both sides, and an
  insufficient-pool rule (§5) so a near-zero control pool is
  substrate-insufficient, never a cheap pass.

## 4. Instrument (frozen shape)

Clone tradecool2 instruments with `traderetain` names,
originals untouched:

- Driver `scripts/traderetain-field-driver-b.js`: arm
  `traderetain-b`, modes before (TRADECOOL unset) / after
  (=2) / equiv (TRADECOOL=0 identity leg). Guards:
  TRADEPRICE=1 AND TRADESTAGE=1 both legs; TRADECOOL sole
  variable; all predecessor substrate guards verbatim.
  Trade recorder identical both legs.
- Analyzer `scripts/analyze-traderetain-b.js` (+`--selftest`
  broken controls for every new bar: accepted-ratio miss,
  successful-ratio miss, absolute-terms-floor miss,
  within-window repeat >0, max-declines >2, filler breach,
  people-deaths breach, insufficient pool, validity labels,
  equivalence divergence): predecessor census/filler/
  guardrails/wall + trade census + repeat census
  (within-window gap<2 definition unchanged) + **secondary
  metrics reported, never judged**: old terms-retention
  ratio, and repeat-excluded-denominator retention
  (treatment terms / (control terms − control within-window
  repeats)). `--equiv` deep-equal dropping only {mode, leg,
  tradecoolEnv}.
- Panel builder clone `scripts/build-traderetain-b-panels.js`.
- No new proof file needed for src (no src change);
  inherited suites re-run: test-tradecool2-b,
  test-tradecool-b, test-tradestage-b, test-tradeprice-b.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: deal flow retained under repetition restraint.**
Filler definition KEPT: (`recap`+`silence`+`menu:more`) /
total convoTurn turns; recap+silence secondary.

- **PILOT EXTENSION (frozen):** confirm iff ALL of —
  control accepted ≥5 AND control successful ≥5 (pool
  exists) AND treatment accepted **≥80% of control** AND
  ≥8 AND treatment successful **≥80% of control** AND ≥8
  AND treatment terms **≥20 absolute** (floor calibrated:
  predecessor treatment staged 55 terms on a burst band,
  3-day arm 26 on a quiet band; 20 is below both observed
  treatment pools yet far above a collapsed pool — it
  proves terms still stage, without re-importing the
  burst-denominator ratio) AND treatment within-window
  (gap<2) repeat terms **= 0** AND treatment max declines
  per seed+person+verb **≤2** (predecessor treatment 1,
  control 8) AND filler **≤ control +1pp** (predecessor
  −1.28pp) AND pilot guardrails hold AND validity clean.
- **GO (pooled 16):** control accepted ≥10 AND control
  successful ≥10 AND treatment accepted **≥80% of control**
  AND ≥16 AND treatment successful **≥80% of control** AND
  ≥16 AND treatment terms **≥40 absolute** (2× pilot floor;
  predecessor pilot alone staged 55) AND within-window
  repeats **= 0** AND max declines **≤2** AND filler
  **≤ control +1pp** AND guardrails hold AND validity
  clean. GO pilot-only not claimable.
- **INSUFFICIENT-POOL (frozen):** pilot control accepted <5
  or successful <5 (pooled <10 either) ⇒
  substrate-insufficient NO-GO, gates stay opt-in, census
  is the finding — never re-scored.
- **SECONDARY (reported every time, NEVER judged):** old
  terms-retention ratio (treatment/control terms);
  repeat-excluded-denominator retention; initiation
  offered/taken by kind; yes/no by kind; knowledge levels /
  kcal / wares; hawker yes-no-ware census.
- **GUARDRAILS (pooled; pilot same form, carried exactly
  from predecessor):** national ≥ control −1, second-link
  ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted
  ≥ control −3, **people deaths (villager/person only) ≤
  max(control × 1.10, control + 5)**; monster deaths census
  only. Breach ⇒ NO-GO.
- **VALIDITY:** residual 0, census contiguous ≥ gameDays−2,
  exact seed sets, arm `traderetain-b`, policy risk-aware,
  censusEnv `1`, tradecoolEnv `null` control / `'2'`
  treatment, tradestageEnv `'1'` both, tradepriceEnv `'1'`
  both, substrate env labels `null` both, capture complete
  at cap 250,000, 0 instrument errors, table fields present.
- **SENSE:** trade terms spacing quoted both legs; judged
  honestly — does cadence read human or metronomic
  (every-other-day unanswered pitching was the predecessor
  sense flag), declines honored, success clears, hawker
  yes-no-ware census. Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal verbatim if so, baseline NOT rolled.
- **WALL:** national / sat (full+lesser) / wins / wave-5 /
  median / people deaths (+ wave-4, lost, monster deaths,
  second-link), both legs. Shaped substrate — no
  organic-convergence claim.
- **NO-GO taxonomy (§14a):** substrate-insufficient if pool
  < floor; CONCEPT-DEAD if deal flow <80% or repetition
  bars fail (2-day cooldown as built does not retain deals /
  does not restrain); guardrail breach likewise. A
  METRIC-BROKEN claim is NOT available to this arm — the
  corrected metric is the hypothesis under test.

## 6. Enablement rule (frozen)

- **NO flip this arm regardless of verdict.** GO earns an
  enablement/flip decision for a LATER arm (staging+cooldown
  pair, which window, TRADEPRICE) on pooled evidence.
  NO-GO: TRADECOOL (`'1'`/`'2'`) and TRADESTAGE stay opt-in.

## 7. Proof plan

Inherited suites green pre-corpus: `test-tradecool2-b.js`
(gate spellings, =1 3-day unchanged, =2 2-day, gate-off
identity incl. stale record, save/load, no RNG,
encounter-gear party fixture), `test-tradecool-b.js`,
`test-tradestage-b.js`, `test-tradeprice-b.js`. Analyzer
`--selftest` broken controls per §4. Equiv leg
TRADECOOL=0 vs unset deep-equal on pilot seeds. Node
harness: eval FULL src/js in index.html order minus
DOM-only, seed Math.random BEFORE eval, never stub
Game.save. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-traderetain-b` if needed.

## 8. Metric review placeholder

Filled in evidence: did the corrected primary discriminate
(deal flow retained or not) where the ratio could not? What
did the secondary ratios read, and do they agree with the
primary verdict? Is 80% the right retention bar or does
band variance dominate? Convergence: converging | converged
| parked | killed-at-pilot.
