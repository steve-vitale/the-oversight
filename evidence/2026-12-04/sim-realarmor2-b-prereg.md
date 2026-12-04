# sim-realarmor2-b — PREREG (frozen before any judged sim)

**Arm:** sim-realarmor2-b · **Loop B run:**
fleshout-loop-b-20261204T2130Z, axis winnability-chain ·
**Branch/worktree:** `sim-realarmor2-b`
(`~/workspace/worktrees/sim-realarmor2-b`, registered) ·
**Type:** 16-seed CONFIRM of the env-gated REALARMOR flee
stay-decision (pilot sim-realarmor-b was INSUFFICIENT-DATA).
**Base at freeze:** `6b120a498` (incl. Loop A pairconfirm landing).
This prereg is committed first, before instruments or any judged
sim. Heartbeat at coordinator start timed out (registry jam);
worker heartbeat `bash scripts/worktree-heartbeat.sh
sim-realarmor2-b` succeeded once (~25s) before this freeze.

## §0. Question

REALARMOR=1 (in master, env-gated OFF) makes the hopeless/winning
flee race in `src/js/fieldFights.js` read each fighter's actual
armor protection instead of assumed protection 4 (the P4 parallel
totals). Plain words: a party in hide armor (protection ~30)
currently decides whether to run as if it wore a flannel shirt
(protection 4); with the lever on it judges the race wearing the
armor it actually has. Nothing else changes — same race, same
0.85/1.1 margins, same shout ladder, no new RNG draw.

Pilot (sim-realarmor-b, 8 seeds 112921–112928, same substrate):
**INSUFFICIENT-DATA** — before-leg fixed-definition winnable
flees 2 < 5 floor; primary arithmetic 2 → 0 with kills 1 = 1, but
the deaths guardrail **failed** (+3.21 villager+person deaths/100d
vs +2.0 bar) and the balanced panel flagged community loss
`regression_signal` (0.375 → 0.875). Pilot evidence §6/§7 called
for exactly this arm: a 12–16-seed confirm with the fixed
definition, deaths + community-loss co-guardrails. This confirm
adds the kill-spread term proposed in sim-tierrejudge-b §7 (kills
concentrated on one seed must not carry an enablement).

Canon: docs/CANON.md read first; no canon doc covers the flee
morale race specifically — the lever mechanism and its audit
fields are documented in sim-realarmor-b-prereg.md §0 and in code
comments. No canon is invented here.

## §1. Design (frozen)

- **Band:** 112941–112956 (16 seeds × 150d death-aware —
  reachability lever, waves 4–5, MEASUREMENT §10; same horizon as
  pilot/tierconfirm). **Freshness verified 2026-12-04 by this
  worker:** `git grep -w -E '11294[1-9]|11295[0-6]'` over tracked
  `evidence/**/*.md`, `scripts/*.js`, `docs/*.md` — no hits
  (exit 1; word-boundary, so numeric substrings inside census
  JSONs do not count). No band shift needed.
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`,
  verified at freeze — identical to pilot).
- **Substrate env (identical on BOTH legs):** `VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1` (TIERSTRIKE is now default
  ON; set explicitly on both legs exactly as the pilot did).
  `FLEEGUARD`, `DOORFLEE2`, `HYPOFLOOR`, `FLEEREPAIR3`, `PINQUAD`,
  `ALLYSLOT3`, `DMGPIN`, `FIELDCAPDMG`, `RAGEFREE`, `FREESTRIKE`
  unset on both legs (a set guard is a loud driver stop).
- **Legs:** before `REALARMOR` **unset**; after `REALARMOR=1`.
  Identical seeds, identical order, each leg ONE process over all
  16 seeds. Stage-0 is the proof test's staged geared fights (§3),
  re-run green before judged sims.
- **Population:** fought (rounds ≥1) expedition-origin wave-4+
  rows in `v4encounters`; evades counted, not raced.
- **Winnable flee (FIXED definition, unchanged from pilot):**
  outcome `vFlee` AND race `rtk = mHpLeft/(mDealt/rounds)` ≤
  `rtd = vHpLeft/(vTaken/rounds)` AND **not a trick-leave**
  (trigger ≠ T-TRICK / `fleeWise` false) AND **`vTaken > 0`**.
  Both counts reported: fixed-definition (judged) and
  old-definition (continuity, includes trick-leave / vTaken=0
  rows).
- **Instruments (copy-not-edit, `-2` naming; pilot files
  untouched):**
  - `scripts/realarmor2-field-driver-b.js` — copy of
    `realarmor-field-driver-b.js`; header/defaults re-pointed
    (RUN `realarmor2-b`, OUTDIR `perseed-realarmor2-b-before`,
    corpus files `realarmor2-b-s<seed>-field.json`, arm field
    `realarmor2-b`); leg guards identical (TIERSTRIKE=1 +
    PARTYSTART=1 both legs, REALARMOR unset before / =1 after,
    guard flags unset). Two additions for the GO path only:
    source-declared default detection (`var realArmorOn = true`,
    TIERSTRIKE pattern) so `realarmorOn` records the EFFECTIVE
    state and `realarmorDefaultOn` is recorded per corpus file,
    plus `MODE=enable-default` (REALARMOR unset, default ON
    required) and `MODE=enable-optout` (REALARMOR=0, default ON
    required) for the post-flip equivalence spot-check (§3).
    `MODE=before` additionally requires the declared default OFF,
    so a post-flip before leg stops loudly instead of mislabeling.
  - `scripts/analyze-realarmor2-b.js` — copy of
    `analyze-realarmor-b.js` plus: per-seed winnableFixed/kills
    counts, KILL-SPREAD bar (§2), community-loss panel bar (§2,
    via `--panel <compare.json>`), W0 corpus-level flag checks +
    allyFromStart-all-fought, wall max survival + villages lost,
    `--selftest` covering every bar incl. spread and panel shapes.
  - `scripts/build-realarmor2-b-panels.js` — copy of
    `build-realarmor-b-panels.js`; pseudo-policy `realarmor2-b`,
    default band 112941–112956, header leg wording corrected
    (REALARMOR unset vs =1).
  - `scripts/test-realarmor2-b.js` — copy of
    `test-realarmor-b.js` re-pointed at the `-2` driver/analyzer;
    staged geared cells unchanged (§3). If GO flips the default,
    this test is updated in the flip commit to the new default
    shape (unset ≡ `=1`, `=0` opt-out) and re-run green.
  Analyzer selftest + proof green BEFORE judged sims.

## §2. Frozen bars (the judge — metric binding §14)

| Bar | Rule |
|---|---|
| INSUFFICIENT-DATA | Before-leg fixed-definition winnable flees < 5 → verdict INSUFFICIENT-DATA regardless of after leg; no extension, no re-score. (After leg still run to complete the frozen design — panel + guardrails — as in the pilot; it does not re-score.) |
| PRIMARY | Fixed-definition winnable flees after ≤ before − 2 **AND** wave-4+ kills (vKill, fought expedition wave-4+) after ≥ kills before |
| KILL-SPREAD (new, tierrejudge §7) | Let reductionSeeds = {seed : winnableFixed_before(seed) > winnableFixed_after(seed)} over the paired band, and killSeedsAfter = {seed : kills_after(seed) ≥ 1} (same population). PASS iff \|reductionSeeds\| ≥ 2 **OR** \|killSeedsAfter\| ≥ 2. A one-seed-only conversion fails this bar even if PRIMARY passes. Per-seed counts and both seed sets are reported either way. |
| G-DEATHS guardrail | Villager+person deaths (`deaths[].kind` in {villager, person}; monsters excluded) pooled per 100d (Σdeaths/Σdays×100) delta after−before ≤ +2.0 |
| G-LEAD guardrail | Lead deaths (vDie in population) after ≤ before + 1 |
| G-COMMUNITY co-guardrail | Balanced panel (§15, `scripts/balance-panel.js compare`, paired seeds, compare `.md` attached to evidence): the `communityLost` metric must be observed on 16/16 pairs with status ≠ `regression_signal` (and ≠ `not_observed`/missing — an unobserved guardrail cannot pass). `regression_watch` passes this bar but is named in the evidence as an investigation note. The panel is otherwise instrument, not judge. |
| W0 validity | 0 instrument errors both legs; every fought row before `realArmor.on===false`, after `realArmor.on===true`, none missing; corpus-level before `realarmorOn===false` + `realarmorEnv===null`, after `realarmorOn===true` + `realarmorEnv==='1'` on all 16 files per leg; TIERSTRIKE on (`gearTier.on` all fought rows + `tierstrikeOn` all files) and `partystartOn` all files, both legs; `allyFromStart` on ALL fought rows both legs; 0 unclassified (T-OTHER) fixed-definition winnable flees |
| W5 wall | Win rate, national / table / wins, wave 4 / wave 5 reach, median (upper median, sorted[floor(n/2)] — pilot continuity) + max survival, villages lost, death-cause shares (villager+person), kills, winnable flees fixed+old, trigger mix — reported both legs (table uninstrumented on FIELD leg → null, never faked) |
| Telemetry | `node scripts/telemetry-check.js --baseline ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json --current 'evidence/2026-12-04/perseed-realarmor2-b-after/*.json' --metrics national,table,wins,exiled` attempted; result reported as-is (recorder-row refusal expected, not forced, baseline not rolled) |

**GO iff not INSUFFICIENT-DATA ∧ PRIMARY ∧ KILL-SPREAD ∧
G-DEATHS ∧ G-LEAD ∧ G-COMMUNITY ∧ W0.** Any miss is NO-GO with
every failing bar named; kill taxonomy (§14a) recorded.
Guardrails are metrics too. The analyzer's compare verdict is
final only when `--panel` is supplied; without it an otherwise-GO
reads `PENDING-PANEL` (never GO). Fast kill is throughput: no
extension band, no friendlier metric — metric review proposes
next-run revisions instead (§14).

## §3. Verdict consequences + proof staging (encounter gear)

- **GO** = flip REALARMOR default ON in a **separate commit**
  (opt-out `REALARMOR=0`, PARTYSTART/TIERSTRIKE pattern:
  `var realArmorOn = true`, env `=0` forces off; browser
  `process` undefined ⇒ on there too — that is the point of
  enablement), commit message includes `[needs-eyes]`. Proof in
  the flip commit: `test-realarmor2-b.js` updated to the new
  default shape and green (staged geared party/solo flips,
  protection-4 identity, unset ≡ `=1` byte-identical,
  `=0` opt-out restores the P4 race, static wiring: env read
  once in fieldFights.js only), PLUS corpus spot-check on seed
  112941 under the flipped code — `MODE=enable-default`
  (unset) identical to the after-leg corpus file and
  `MODE=enable-optout` (`=0`) identical to the before-leg corpus
  file, each modulo `anchorCommit` / `fightsSha` /
  `realarmorEnv` / `realarmorDefaultOn` / `mode` / `leg`;
  retained under `perseed-realarmor2-b-enable-default/` +
  `perseed-realarmor2-b-enable-optout/`.
- **NO-GO / INSUFFICIENT-DATA** = lever stays env-gated OFF, no
  game-code change; evidence documents why, with the failing
  bar(s) named. `test-realarmor2-b.js` re-run and reported.
- Proof staging (both paths): staged wave-4 fights field a geared
  lead + geared ally (hide/leather-tier armor protection ~23–30
  + real weapons — average encounter kit, never a fresh un-geared
  scholar alone), same-seed off/on pairs through the engine,
  observable in outcome+rounds+mDealt, not just flags.

## §4. Reporting

Evidence `evidence/2026-12-04/sim-realarmor2-b.md`: prereg
header, plain-words lever, before/after vs every frozen bar,
wall numbers, village assessment (who thrived/died and why,
blank filled or documented), sense-testing transcripts (recorder
head-20 truncation noted honestly), panel + telemetry, metric
review (mandatory), convergence state. Corpora
`perseed-realarmor2-b-before/` + `-after/` (16 each, pilot commit
shape), analyses `realarmor2-b-{before,after,compare}.json`,
panel `realarmor2-b-panel*`. Out-of-scope findings to the
coordinator report. Commits via `scripts/safe-commit.sh` from
this worktree's own copy only; `git status --short` verified to
completion after every commit; no push/bump/merge (coordinator
merges `--ff-only`, reports "merged locally, pending ship").
