# sim-partystart-confirm-b — PREREG (frozen before any judged sim)

**Arm:** sim-partystart-confirm-b · **Loop B run:** fleshout-loop-b-20261128T1345Z,
axis winnability-chain · **Branch:** `sim-partystart-confirm-b` (worktree
`~/workspace/worktrees/sim-partystart-confirm-b`) · **Type:** MEASUREMENT ONLY
(confirm leg — no game-code change; the lever is already on master).

**Base at freeze:** `925c82f4c` (coordinator record — damage GO merged,
PARTYSTART lever, pilot). **Lever commit:** `f18990a8b` (env-gated
`PARTYSTART`, default OFF, `src/js/villager-agency.js`).

**Pilot:** `evidence/2026-11-28/sim-damage-b.md` + `sim-damage-b-prereg.md`
(band 112601–112608, 8 seeds). Pilot verdict GO (land, flag off): paired
mean dpr 40.78 → 122.41 (×3.00), honest size +22–46% (median ×1.46,
median-ex-mFlee ×1.22), 3 line-crossings, kills 0 both legs, deaths
+13/run (+5.7/100d) cost. Flag stays OFF until this confirm.

## §0. Question

Does the landed PARTYSTART lever — expedition companions fighting from
round 1 — hold up on a fresh 16-seed band, measured with the metrics the
pilot's §7 metric review says are honest? The pilot proved the paired-mean
dpr metric is composition-sensitive (fought sets diverge leg to leg;
monster-flee 0-dpr rows drag the before mean; geared-party bursts lift the
after mean), so this confirm judges damage by the MEDIAN, judges the
outcome by wave-4 kills per exposure, and freezes the deaths cost as a
HARD guardrail: if the lever's death toll breaches the bar, the confirm
is NO-GO for enablement even if damage passes.

## §1. The lever (already landed — no change here)

One env-gated flag at the single expedition call site
(`src/js/villager-agency.js:931`):
`allyFromStart: (_pinDoor || _partyStart)` where `_partyStart` is
`process.env.PARTYSTART === '1'`, read once at the top of the function.
Off-mode is byte-identical by construction. The flag reuses the existing
proven `allyFromStart` engine path. It does NOT touch: win prices, deed
gates, Blooded, monster HP bands, the strike formula, ability use, the
flee rule, or the TB engine.

## §2. Measurement (frozen — per the pilot's §7 metric review)

**Population:** expedition-origin wave-4+ fieldFight rows
(`v4encounters`, origin `expedition`, wave ≥ 4), fought (rounds ≥ 1) —
the pilot population, so the two arms are directly comparable.
**Party dpr** = `mDealt / rounds` per fight. **Kill line:** ~111 dpr
(pilot-measured). **Kills per exposure** = wave-4+ kills (outcome
`vKill`) / fought expedition wave-4+ fights.

**D1 PRIMARY (damage):** MEDIAN party dpr over fought expedition
wave-4+ rows, after leg vs before leg, identical seeds.
**GO iff after ≥ before × 1.15** (a +15% median rise). The pilot's
median rose ×1.46 and its median-excluding-monster-flee-rows ×1.22, so
the bar sits below the pilot's honest point estimates and above noise.
The paired mean is reported as a DIAGNOSTIC ONLY in this confirm — it
is not judged (pilot §7: composition-sensitive, ×3.00 overstates).

**K1 PRIMARY (outcome):** wave-4 kills per exposure.
**GO for enablement iff after-leg wave-4 kills ≥ 1 AND kills-per-exposure
after > before.** The pilot had 0 kills on both legs; the first observed
wave-4 kill on the after leg, with a higher exposure rate than the
before leg, is the outcome bar. Line-crossings (dpr ≥ ~111) are reported
as a diagnostic (D2 below), not the outcome.

**D2 (kill-line diagnostic, reported, not verdict-binding):**
after-leg fought fights with dpr ≥ 111 ≥ 2 (pilot: 3).

## §3. Frozen bars (the judge — metric binding §14)

| Bar | Rule | Pass? |
|---|---|---|
| W0 instrument validity | 0 instrument errors on both legs AND after-leg expedition rows with alliesN > 0 show `allyFromStart: true` (lever engaged) AND before-leg rows show `allyFromStart: false` (PINQUAD unset — no pinned doors) | — |
| D1 PRIMARY — median party dpr | Median party dpr (fought expedition wave-4+ fights) after ≥ before × 1.15 | GO for enablement iff D1 ∧ K1 ∧ G1 ∧ W0 ∧ W1 all pass |
| K1 PRIMARY — kills per exposure | After-leg wave-4 kills ≥ 1 AND kills/fought after > kills/fought before | Same |
| G1 HARD GUARDRAIL — deaths | Deaths/run (mean `deaths.length` per seed) after ≤ before + 15 AND pooled deaths/100d (Σdeaths/Σdays × 100) after ≤ before + 8 | If breached → NO-GO for enablement even if D1 passes |
| D2 kill-line diagnostic | After-leg fought fights with dpr ≥ 111 ≥ 2 | Reported; not verdict-binding |
| W1 pool floor | After-leg fought expedition wave-4+ fights ≥ 3 AND before-leg fought ≥ 3 | If either < 3, the primary is under-powered: report insufficient-pool, wall question unjudged (METRIC-BROKEN, new run) |
| W2 determinism | Re-run of the leg PREFIX (first two seeds in order) byte-identical modulo anchor/file fields; the re-run per-seed files are retained in the commit | — |
| W4 panel | Balanced panel (§15) built from FIELD before/after corpora (paired seeds) + `balance-panel.js compare`; decision read as the village-level instrument check, not the verdict | — |
| W5 wall numbers | National / table / wins, wave 4–5 unlocks, median survival reported | — |

**Reading the verdict:** ENABLE-GO iff D1 ∧ K1 ∧ G1 ∧ W0 ∧ W1 all pass.
Any miss is NO-GO for enablement, with the failing bar named. If D1
passes but K1 fails (kills still 0), the lever stays landed-but-off and
the next arm must attack survival / the damage formula. If G1 breaches,
the confirm is NO-GO for enablement even if D1 and K1 pass — the lever
trades lives for damage and the trade is too dear at this size. A miss
is NO-GO — never re-scored against a friendlier metric mid-run.

**G1 reasoning (frozen):** the pilot's measured cost was +13.0 deaths/run
(91.25 → 104.25) and +5.7 deaths/100d (74.0 → 79.7) on 8 seeds, both
computed from the per-seed corpora (`deaths.length` per seed; pooled
Σdeaths/Σdays × 100 — verified against the pilot corpora at freeze).
The guardrail allows the pilot-observed cost plus sampling slack on a
16-seed band (roughly +2/run and +2.3/100d of slack), while a cost
materially above the pilot's — a second pilot-sized rise on top of the
first — fails enablement. The guardrail is judged on this confirm
band's own before leg (paired comparison), not against the pilot's
absolute numbers.

## §4. Fresh band (frozen)

- **Band:** 112701–112716 (16 seeds × 150d, death-aware horizon).
  Freshness verified 2026-11-28, per
  `~/workspace/custom-skills/local_seed_band_freshness/SKILL.md`:
  full grep of all 1205 prereg files (`evidence/*/sim-*-prereg.md`)
  for `11270[0-9]` / `11271[0-9]` finds nothing; grep of all
  `evidence/` + `docs/` `*.md` files for each of 112701–112716
  finds nothing; no forbidden/contaminated band list exists in the
  goal `hidden_files/`. Recently used blocks avoided: 112601–112608
  (damage-b pilot), 112401–112408 (winflee), 112501–112508,
  112301–112308.
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `1884c8852d38170e0e99078a279e867496e27605fdcadbd3c2a42c07a54d4bb0`
  — verified at freeze, byte-identical to the policy the pilot legs ran
  under).
- **Horizon:** 150d, death-aware (reachability lever, waves 4–5 —
  MEASUREMENT §10; the pilot band's villages survived to 150d except
  ones lost day 44–150).
- **Substrate (identical to the damage-b pilot):**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1`; `FLEEGUARD`, `FLEEREPAIR3`, `DOORFLEE2`,
  `FIELDCAPDMG`, `RAGEFREE`, `FREESTRIKE`, `PINQUAD`, `ALLYSLOT3`,
  `DMGPIN` unset. After leg adds `PARTYSTART=1`; before leg leaves it
  unset. All other env flags unset as in the pilot prereg §5.
- **Drivers (ported, copy-not-edit of the damage-b originals):**
  `scripts/partystart-confirm-field-driver-b.js` (from
  `scripts/damage-field-driver-b.js`, MODE=before/after, RUN=
  partystart-confirm-b) +
  `scripts/analyze-partystart-confirm-b.js` (from
  `scripts/analyze-damage-b.js`, compare extended with the frozen
  D1-median / K1 / G1 judge) +
  `scripts/build-partystart-confirm-b-panels.js` (from
  `scripts/build-damage-b-panels.js`, FIELD corpora, same seeds
  both legs) + proof test
  `scripts/test-partystart-confirm-b.js`. No TB leg: the lever does
  not touch the TB engine (different call site), so a TB leg would
  measure nothing.
- **Staging:** 1-seed smoke first (112701, both legs, folded into the
  corpus per the emptybow precedent), then the full 16-seed band
  before leg, then the after leg on identical seeds. If the smoke
  shows instrument errors or `allyFromStart` false on an after-leg
  fought row with allies, stop and fix the instrument before judging
  anything.

## §5. Substrate verification (recorded at freeze)

- `PARTYSTART` in `src/js/villager-agency.js`: comment (2 hits) +
  env read (1) + `_partyStart` local + call site
  `allyFromStart: (_pinDoor || _partyStart)` (line 931) — the landed
  lever, commit `f18990a8b`, on master tip `925c82f4c`.
- Policy `competent.js` sha verified at freeze (see §4).
- No game-code change in this arm: `git status` clean at freeze;
  the only files this arm writes are instruments, proof test,
  prereg, evidence, and corpora.

## §6. Judging + reporting

- Judge the confirm band against §3 with
  `scripts/analyze-partystart-confirm-b.js` (FIELD race table +
  D1/K1/G1 compare).
- Balanced panel (§15):
  `scripts/build-partystart-confirm-b-panels.js` (before =
  partystart-confirm-b before FIELD corpus, after =
  partystart-confirm-b after FIELD corpus, same seeds) +
  `scripts/balance-panel.js compare`.
- Telemetry deviation check against
  `hidden_files/telemetry-baselines/scale-wall.json`
  (`--metrics national,table,wins,exiled`,
  `--allow-recorder-corpus` per the tool's own message); report any
  LOUD line (expect the known WINSEAT-regime artifact; do not roll
  the baseline on it).
- Evidence `evidence/2026-11-28/sim-partystart-confirm-b.md`: the
  lever in plain words, before/after numbers with a per-fight table,
  reachability verdict (waves 1–5, wave-4 kills), a village
  assessment in plain words, a "metric review" section, SENSE-TESTING
  (read fight transcripts; judge meaning and coherence, never just
  counts), and the wall numbers.
- **Out of scope (counted, not chased):** cousin evades (#2504);
  arena pre-turn flee (#2292); the flee rule itself (fleerepair /
  fleeguard arms); ability use in fights (main-session arm).
- **Convergence state:** reported in one line in the evidence file
  (`converging | converged | parked | killed-at-pilot`).

## §7. Metric review (placeholder — filled at judging)

- (To be filled in the evidence file after judging; the frozen bars
  judge as written.)
