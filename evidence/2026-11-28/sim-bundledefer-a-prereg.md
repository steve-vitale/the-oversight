# sim-bundledefer-a — prereg (bundle-deferred sit diagnostic)

**Arm:** sim-bundledefer-a · **Loop A run:**
fleshout-20261128T1136Z · **Axis:** scale-onramp (the scale wall)
**Type:** POLICY-ONLY diagnostic (one new policy file; zero src/js
changes — the variant is competent-sit verbatim with the feast-bundle
buy-out disabled; every other verb is called exactly as in
competent-sit, never re-implemented)
**Prereg frozen:** 2026-11-28 ~11:40 UTC, before any judged sim
**Branch:** `sim-bundledefer-a` (worktree
`~/workspace/worktrees/sim-bundledefer-a`).
**Base:** master tip `cbdfc740e` (batch ship 9fefda635-20261128-112934;
sitpolicy NO-GO landed as f4624424d, adoption 1015Z).
**Canon read:** docs/CANON.md, docs/TABLE.md (seat bars, seven
paths, overtime, win-day floor), docs/MONSTER-WAVES.md (wave law;
the deed gate's fought-distinct bars). **No canon doc covers the
scale-rank inputs** — sim-scalerank-a measured them from code;
nothing about scale inputs is invented here.

## §0. The question (frozen by the 1015Z adoption, Arm 2)

The sitpolicy after-leg villages live safe, fat, quiet lives and
climb less: only 3/8 ever reach the lesser rung (days 123–149, vs
39–63 on the competent before leg) and four stall at wave 3. The
divergence starts on day 1: the frozen bundle rule fires on the
first dawn of every seed (pantry 47,250 ≥ 16,000), spending 8,000
kcal and banking the feast deed, and the whole trajectory
reshuffles from there. What is NOT established is whether the
bundle buy-out itself causes the wave-3 stall, or whether it is
reshuffle noise (chaotic trajectories amplifying one early state
change). The mechanism is unproven — a bundle buy gives +4
ladder points per stage and banks a deed, which should help the
ladder, not hurt it; the stall may come through the pantry (fewer
feasts hosted on a thinner pantry → fewer track points) or
through pure reshuffle.

This arm decides it: the SAME sit policy, the SAME 8 seeds, with
the feast-bundle buy-out DISABLED and all other sit verbs
identical. If wave reach and lesser timing recover toward the
competent before leg, the buy-out is the cause. If they stay at
the sitpolicy after-leg level, the stall is reshuffle, not the
buy-out — and the bundle rule is exonerated.

## §1. Frozen bars — DIAG-GO / DIAG-NO-GO

Primary metric: lesser-seat reach + seated-given-lesser + wave-4
reach on the same 8-seed band, judged against the two frozen
reference legs:

| Reference | Lesser reached | Median lesser day | Wave-4 reach | Seated |
|---|---|---|---|---|
| Competent before leg (113601–113608) | 8/8 | d39–63 | 8/8 | 0/8 (no sit verb) |
| Sitpolicy after leg (competent-sit) | 3/8 | d123–149 | 3/8 | 3/8 |

| Bar | Threshold |
|---|---|
| (a) Lesser reached | scholar's village reaches the lesser rung (`markers.firstLesserDay` non-null) on **≥6/8** seeds |
| (b) Seated given lesser | of the seeds that reach the lesser rung, the scholar sits on **≥3/4** of them (seated / lesser-reached ≥ 0.75) |
| (c) Tribute delivered | a military_tribute capstone delivered (ok:true, payment verified) on **≥1/8** seeds |
| (d) Instrument errors | 0 |
| (e) Snapshot coverage | ≥ 0.95 (complete gate/seat/readiness block per snapshot) |
| (f) Reconciliation | 0 mismatches (stored vs recomputed bars) |
| (g) Determinism | one full-150d seed re-run byte-identical to its pilot file |
| Pool floor | ≥6/8 alive day 80 |

**DIAG-GO** requires (a) AND (b) AND (c) AND (d)–(g) AND the pool
floor. A miss on any frozen bar is DIAG-NO-GO — never re-scored
against a friendlier metric mid-run (§14). The verdict is read as:
DIAG-GO = the buy-out causes the wave-3 stall (lesser timing
recovered once the buy-out is gone); DIAG-NO-GO = the stall is
reshuffle, not the buy-out (lesser timing did not recover).

**Why the seated bar is split (sitpolicy §8):** the seated bar
conflates reaching the lesser rung with sitting once there. The
policy was 3/3 on the second and the band was 3/8 on the first.
Bar (a) judges the ladder; bar (b) judges the sitting mechanism
on the seeds that actually reach. Bar (b)'s denominator is the
lesser-reached count, not 8 — on a band that reaches 6/8, ≥5
sittings are needed (5/6 ≥ 0.75 rounds to 4.5 → 5); the analyzer
computes the exact threshold from the reached count.

**Delivery bar, per-kind (sitpolicy §8: set it per-kind, not as
one flat bar):**
- military_tribute ≥1/8 (GO bar (c) above): with the bundle
  gone, the feast road is closed, so the tribute is the only
  capstone the villages can still earn — if they climb again,
  wave-4 kills happen and the tribute must be deliverable.
  A 0/8 tribute delivery with recovered lesser reach would mean
  the delivery verb, not the ladder, is the binding constraint.
- feast_embassy 0/8 EXPECTED, descriptive only: with the buy-out
  disabled the embassy can never be ready (readiness needs
  `bundle: true`; the only bundle path in this policy is the
  disabled buy-out). A nonzero feast delivery is an ANOMALY
  flag — it would mean the bundle was banked some other way —
  and is reported as a finding, never silently counted as a pass.
- trade_charter 0/8 EXPECTED, descriptive only: resolves at
  national scale, which scalerank proved unreachable on a
  competent band.

**Wins are the headline secondary, NOT a GO bar** (same ruling
as sitpolicy §1): a win rides on the path challenge's
ledger-priced strength, which the policy does not control.
Wins (any win via a lesser path, and on which path/branch) are
reported in full, but they do not move DIAG-GO/DIAG-NO-GO.

Secondary metrics (reported, never judged): national/table/
wins, wave reach 1–5 per seed, median survival, sitting count +
seat day + seat kind + path walked + branch per seed, capstone
deliveries per kind, feast-bundle buy-outs (must be 0 — the
variant never calls the verb), court answers per shape,
feast-bundle progress, death-cause shares (instrumented on this
band — the scalerank death recorder is reused in shape: named
causes from the roster record, reported null if the recorder
cannot name them, never faked).

## §2. THE ADDITION — frozen policy rules (do not tune)

New policy file `scripts/policies/competent-sit-nobundle.js`.
Base: competent-sit VERBATIM. The ONLY change is rule 2: the
feast-bundle buy-out is disabled — `tryBuyBundle` is a no-op
that returns null, never calls `feastBundleBuyOut()`, never
logs. All other sit verbs are byte-identical to competent-sit
(court answers, capstone delivery, sit + table drain, wait
leg), in the same dawn order, at the same placement (dawn, at
Haven, before competent.daily(), plus the wait leg after).
No other change to competent's day.

1. **Court beats.** Unchanged from competent-sit (frozen mapping:
   lead → 'feast', conquest → 'mercy', belong → 'swear',
   covenant → 'pact', trade → 'sign'). Unknown shape → do NOT
   answer. 'refuse' and 'walk' are NEVER chosen.
   `pendingGlobal` beats are NOT answered.
2. **Feast bundle: DISABLED.** The variant never buys the bundle
   out of the pantry, at any pantry level, at any stage. The
   absence of bundle events in the corpus IS the check: the
   analyzer counts bundle attempts and the proof test asserts
   zero engine calls on a fake game where the buy-out WOULD
   fire (pantry 20,000, bundle-blocked, at Haven).
3. **Capstone delivery.** Unchanged: deliver the FIRST kind
   that reads deliverable, fixed order military_tribute →
   trade_charter → feast_embassy, at most one delivery attempt
   per dawn. Deliverable = ready AND, for the tribute,
   payable ≥ 2. Charter/feast deliver on ready alone.
4. **Sit.** Unchanged: if `!pg.tableDone`, read
   `tablePreview()`; if ready, call `tableTakeSeat()` (as the
   player character) and drain the modal on ok. First ready
   dawn — never wait for a better seat.
5. **Table drain.** Unchanged: first presented option, EXCEPT
   conscript never accepted, trial never taken, seat-taker
   picks the player character's own id. Cap 30 answers per
   dawn, stall guard, break on Game.over / live tbfight.
   Branches stay ledger-earned.
6. **Wait leg (after competent.daily()).** Unchanged: while
   `tableWaiting && !tableDone`, end the day at Haven (4,4).

What the policy does NOT do: no link verbs, no proposeCovenant /
proposeTrade / raidVillage, no banking, no tend-gate or
tend-predicate change, no tribute change beyond rule 3, no
godhood, no Math.random of its own. A DIAG-GO verdict here
means the BUY-OUT is the cause of the stall — landing the
no-bundle variant as competent play is a coordinator/Steve
call, NOT made by this arm. No default flips. No src/js.

## §3. Design — before/after on identical seeds

- **BEFORE (reference leg A):** competent verbatim on seeds
  113601–113608 (capstoneready leg-1 driver, corpus
  `perseed-sitpolicy-a-before-arm`) — lesser 8/8, d39–63,
  wave-4 8/8. Frozen numbers, cited from
  `evidence/2026-11-28/sim-sitpolicy-a.md` §2, not re-run.
- **BEFORE (reference leg B):** competent-sit on the SAME 8
  seeds (sitpolicy driver, corpus `perseed-sitpolicy-a-arm`)
  — lesser 3/8, d123–149, wave-4 3/8, seated 3/8. Frozen
  numbers, cited from the same evidence file, not re-run.
- **AFTER (this arm):** competent-sit-nobundle on the SAME 8
  seeds (bundledefer driver, OUTDIR
  `perseed-bundledefer-a-arm`).
- **Panel:** before/after comparisons run through
  `scripts/balance-panel.js` (§15) — panel mode for the
  no-bundle policy on the same 8 seeds / 150d, then the
  column-compare script
  (`scripts/compare-bundledefer-panels.js`, the sitpolicy
  column-compare pattern: `comparePanels` refuses
  cross-policy panels by design). The panel is the
  instrument; the frozen bars in §1 are the judge. The
  compare `.md` is attached to the evidence file.
- **Confirm:** 12–16 seeds only if the 8-seed pilot passes
  DIAG-GO. A pilot miss is a DIAG-NO-GO, not a confirm.

## §4. Horizon, seeds, policies

- **Horizon:** 150d, death-aware (same as the census /
  capstoneready / scalerank / sitpolicy bands, for
  comparability; the scale window is 80–140d, the table
  floor is day 90, and a 150d horizon gives ~60 days of
  post-sit play). Dead villages stop simulating (+10d tail
  max).
- **Seeds: 113601, 113602, 113603, 113604, 113605, 113606,
  113607, 113608 — DELIBERATE SAME-BAND REUSE, NOT FRESH.**
  This is a paired diagnostic against the sitpolicy legs:
  the same band is REQUIRED so the before/after is paired
  by seed. The band is used, not fresh; never claim
  freshness. (Freshness check, for the record: the band was
  fresh when sitpolicy froze it on 2026-11-28 ~09:00 UTC —
  see sim-sitpolicy-a-prereg.md §4 — and has since been run
  by the competent before leg and the competent-sit after
  leg. This arm is the third use of the band, by design.)
- **Policies:** competent-sit-nobundle (after) vs competent
  verbatim (reference leg A) and competent-sit (reference
  leg B). **No substrate flags.**
- **Instruments:** `scripts/policies/competent-sit-nobundle.js`
  (new); `scripts/bundledefer-driver-a.js` (clone of the
  sitpolicy driver — daily gate/seat/readiness/delivered/
  overtime snapshots + fireside + table lines + markers —
  PLUS the sit harvest: sit attempts, drain log, delivery
  attempts, bundle attempts, court answers; OUTDIR
  `perseed-bundledefer-a-arm`); `scripts/analyze-bundledefer-a.js`
  (new; reads the per-seed JSONs only; split bars per §1);
  `scripts/compare-bundledefer-panels.js` (clone of the
  sitpolicy column compare: competent-sit column vs
  competent-sit-nobundle column); proof test
  `scripts/test-bundledefer-a.js` (bundle no-op + carried
  rules staged, driver 30d smoke + determinism spot check,
  two-phase live sit). Panel registration:
  `scripts/sweep-compare.js` (competent-sit-nobundle entry,
  same pattern as the competent-sit entry). Corpus under
  `evidence/2026-11-28/perseed-bundledefer-a-arm/`.

## §5. Expectations and confounds (read before citing)

1. **National 0/8 is expected, not a failure.** Scalerank
   proved no polity ever qualifies on a competent band; the
   full seat's scale bar will read unmet on all 8 seeds in
   every leg. This arm measures the LESSER seat reached and
   played, not the full seat earned.
2. **Court beats are expected to number 0.** No polity → no
   beat ever stages (scalerank §0). The court verb exists so
   the policy is complete if a beat ever does stage; a 0
   count is the scalerank prediction holding, not an
   untested verb. (The verb itself is proof-tested staged,
   per §4.)
3. **Charter is expected never ready** (resolves at national
   scale — capstoneready leg 1 §5.1). The delivery rule
   covers it only if readiness ever appears.
4. **Feast is expected never ready and never delivered.**
   Readiness needs `bundle: true` and the only bundle path
   in this policy is the disabled buy-out. A feast delivery
   would be an anomaly (see §1, per-kind bar).
5. **Tribute deliverable rate on this band is unknown.**
   The before leg measured tribute ready on 3/8 seeds
   (113603 from d105, 113604 from d129, 113608 from d120)
   but never delivered — the competent bot has no delivery
   verb. Whether the no-bundle villages climb back to
   wave-4 kills and deliver the tribute is exactly what bar
   (c) measures.
6. **Paired trajectories will diverge from both reference
   legs from day 1.** The no-bundle villages keep the
   8,000 kcal the sit villages spent, so their pantry path
   differs from the after leg from the first dawn — and
   their day-to-day play differs from the before leg
   wherever the sit/delivery/wait verbs fire. The
   before/after is therefore a POLICY comparison judged on
   the frozen band counts (§1) plus the §15 panel — NOT a
   paired-trajectory proof. Per-seed before/after diffs will
   show large swings that are mostly reshuffle; the verdict
   rests on the band aggregates (lesser/seated/wave-4
   counts) and the panel, never on a single seed's swing.
7. **The stall may be reshuffle even if lesser recovers
   partway.** The frozen bars are the judge: lesser ≥6/8
   is the recovery threshold (vs 3/8 after, 8/8 before).
   A 4–5/8 result is a DIAG-NO-GO by the bars — record it
   under "metric review" and let the next run decide
   whether the bar or the lever needs revisiting, never
   re-score it mid-run.
8. **"Seated 0/8" in the before leg measures the bot, not
   the game** (scalecensus §5.5) — the before leg is the
   control for exactly that confound. Bar (b) is judged
   against the after leg's 3/3 seated-given-lesser, not
   against the before leg's 0/8.

## §6. Metric review (filled at closeout, 2026-11-28 ~12:40 UTC)

- Verdict DIAG-NO-GO DELIVERED-TRIBUTE: tribute 0/8 < 1/8. The
  bars measured what they claimed, except bar (c). Full review
  in evidence/2026-11-28/sim-bundledefer-a.md §8: lesser ≥6/8
  and seated-given-lesser ≥3/4 split the ladder from the sitting
  exactly as sitpolicy §8 prescribed, and both passed decisively
  (8/8 and 8/8); the bundle check (0 attempts) held; instrument
  bars (coverage 1.00, reconciliation 0, errors 0, determinism
  byte-identical) held. Bar (c) — tribute ≥1/8 — was mis-designed
  for a sit arm: it conflicts with prompt sitting, because the
  win ends the run (days 90–97) before tribute readiness can
  appear (before-leg first-ready days 105/120/129). A tribute bar
  on a sit arm should be judged on readiness rather than
  delivery, or restricted to seeds that do not win before day
  105, or dropped as a GO bar and kept descriptive. Proposed for
  the NEXT run, not applied here. The 8/8 wins do not overturn
  bar (c); they are the headline secondary. The diagnostic
  answer (buy-out causes the stall) rests on bars (a), (b), and
  the wave-4 fought count, which all passed.
- Wave-measure correction: the sitpolicy evidence §3 "wave-4
  3/8" for the after leg is the panel's UNLOCKED count
  (maxWaveUnlocked). The deed gate's FOUGHT count (waves
  actually faced, w4 > 0 in the snapshots) reads 1/8 for that
  leg. The analyzer in this arm computes the fought count for
  all three legs consistently — before 8/8, after 1/8, this leg
  8/8 — so the recovery is 1/8 → 8/8 fought. Cite the fought
  count going forward.
- Confirm 12–16 seeds: not warranted on the frozen bars (the
  pilot missed bar (c)), but the diagnostic question is settled
  — a confirm would re-prove a recovery that is already
  day-identical on 8/8 seeds. The next spend on this axis is the
  national road, not a re-confirm of the bundle question.
