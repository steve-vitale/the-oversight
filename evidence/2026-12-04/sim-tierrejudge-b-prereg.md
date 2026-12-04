# sim-tierrejudge-b — PREREG (frozen before any judged sim)

**Arm:** sim-tierrejudge-b · **Loop B run:** fleshout-loop-b-20261204T2030Z,
axis winnability-chain · **Branch:** `sim-tierrejudge-b` (worktree
`~/workspace/worktrees/sim-tierconfirm-b`, registry slug sim-tierconfirm-b —
tree reuse coordinator-approved because the registry is jammed; heartbeat
attempted 2026-12-04 ~20:47Z via `timeout 60 bash
scripts/worktree-heartbeat.sh sim-tierconfirm-b`, timed out, not
retry-looped) · **Type:** RE-JUDGE (fresh-band enablement re-judge of the
landed, env-gated TIERSTRIKE lever under the metric-review revised bar;
conditional default-on flip only on ENABLE-GO)

**Base at freeze:** `e37c89272` (master). TIERSTRIKE is env-gated OFF by
default in `src/js/fieldFights.js` (opt-in `TIERSTRIKE=1`, read at the
flag site `process.env.TIERSTRIKE === '1'`). This prereg is committed
first, before any judged sim. Instruments are ported after this freeze;
analyzer selftest + proof test must pass before any judged sim runs.

## §0. Question

The 16-seed confirm (sim-tierconfirm-b, band 112801–112816, evidence
`evidence/2026-12-04/sim-tierconfirm-b.md`) returned **NO-GO**: K1 PASS
(kills 0 → 7, kills-per-exposure 0 → 0.241), G1 PASS under all three
deaths definitions, W0/W1/W2 PASS — but D1 FAIL (pooled median party dpr
87.85 → 85.9, ×0.978 against a ×1.15 bar), while mean dpr rose ×1.91
(81.1 → 154.6) and kill-line crossings went 1 → 12. Its §7 metric review
classified the kill **METRIC-BROKEN, not CONCEPT-DEAD** (MEASUREMENT
§14a): a median pooled over a fought pool whose composition the lever
itself changes (more fights taken, more ordinary-gear rows) cannot see
the effect, which lives in the rows where a fighter actually carries
tier>1 gear. §7 proposed for the NEXT run, to be pre-registered there:
keep K1 primary with a kill floor, replace pooled-median D1 with median
dpr over rows with any tier>1 fighter, add a villager-only deaths
co-guardrail (§14c roster rule).

This arm is that next run. **It is not a re-score of the old band
(§14): new prereg, new seeds, judged exactly as frozen below.**
Question: on 16 fresh seeds, under the revised bar, does TIERSTRIKE
move wave-4 kills and geared-party damage enough, with deaths held
under every guardrail definition including villager+person-only, to
flip the flag default ON?

The lever is unchanged: a fighter's weapon strike is multiplied by
`1 + 0.5×(tier−1)` where tier is the best tier among their equipped
weapons (`def.tier || def.lootTier || 1`; only the seven alien weapons
carry a tier, ordinary gear is tier 1 → ×1.0). T2 ×1.5, T3 ×2.0,
T4 ×2.5, at the weapon-strike sites in `src/js/fieldFights.js` only.
No canon doc defines a gear-tier strike rule (docs/CANON.md: monster
tiers ≠ loot tiers, never conflated — this lever keys off the weapon's
own tier); the rule is the pilot prereg's frozen definition, carried
unchanged. `GEARTIER` remains the main-session abilities-pass
namespace and is not touched.

**Population definition for D1' (frozen):** a fought row has "any
tier>1 fighter" iff `rec.gearTier.leadTier > 1` OR any of
`rec.gearTier.allyMult / ally2Mult / ally3Mult > 1` (ally multiplier =
`1 + 0.5×(tier−1)`, so >1 ⟺ tier>1). These fields are recorded on both
legs regardless of the flag state (verified on the tierconfirm corpora
at freeze: before leg 8/16 fought rows any-tier>1, after 12/29 — the
population is observable with the lever off, so D1' compares like with
like). Rows missing `gearTier` count as not-any-tier (and would fail
W0 on the after leg anyway).

## §1. Design (frozen)

- **Band:** 112901–112916 (16 seeds × 150d, death-aware horizon —
  reachability lever, waves 4–5, MEASUREMENT §10; same horizon as the
  pilot and confirm so all three arms are directly comparable).
- **Freshness verified 2026-12-04:** `git grep -w <seed>` for each of
  112901–112916 over all `evidence/*/sim-*-prereg.md`, all tracked
  `evidence/**/*.md`, and `docs/*.md` — no hits; range grep
  `11290|11291` over all preregs — no hits. Goal `hidden_files/`
  top-level `*.md`/`*.txt`/`*.json` and `lever-claims/` +
  `telemetry-baselines/` — no hits. A deep grep of hidden_files found
  only numeric coincidences in Oct census JSONs (pantry-kcal values
  and a hash-field value 112905 in spiralgate hashes), checked per
  hit — not seed reservations. Band is fresh. Recently used blocks
  avoided: 112801–112816 (tierconfirm), 112821–112828 (winflee2),
  112721–112728 (gearup-b2 pilot), 112701–112716 (partystart confirm).
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`
  — verified at freeze, identical to the pilot's and confirm's).
- **Substrate env (identical on BOTH legs, same as tierconfirm):**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 PARTYSTART=1`. `PARTYSTART=1` set explicitly on
  both legs even though PARTYSTART is default ON, so the substrate is
  byte-for-byte the confirm's. `FLEEGUARD`, `FLEEREPAIR3`, `DOORFLEE2`,
  `FIELDCAPDMG`, `RAGEFREE`, `FREESTRIKE`, `PINQUAD`, `ALLYSLOT3`,
  `DMGPIN` unset on both legs (driver-enforced).
- **Legs:** before leg leaves `TIERSTRIKE` **unset** (lever off — the
  current default); after leg adds `TIERSTRIKE=1`. Identical seeds,
  identical order (112901 → 112916), each leg ONE process over all 16
  seeds. Stage-0 is the proof test's staged geared fights (§3), not a
  sim split.
- **Population / metrics:** expedition-origin wave-4+ fieldFight rows
  (`v4encounters`, origin `expedition`, wave ≥ 4), fought = rounds ≥ 1.
  Party dpr = `mDealt / rounds`. Kills per exposure = wave-4+ kills
  (outcome `vKill`) / fought. Kill line ~111 dpr (diagnostic only).
  Villager+person deaths = `deaths[]` rows with `kind` in
  {`villager`, `person`} (monster-kind rows excluded — the confirm §7
  finding that the inherited count is mostly monsters).
- **Instruments (ported, copy-not-edit of the tierconfirm originals, to
  tierrejudge names; tierconfirm instruments untouched):**
  `scripts/tierrejudge-field-driver-b.js` (from
  `tierconfirm-field-driver-b.js`; RUN=tierrejudge-b, evidence date
  2026-12-04, file prefix `tierrejudge-b-s<seed>-field.json`; leg
  guards enforce the effective TIERSTRIKE state per leg and
  `PARTYSTART=1` on both; corpus records `tierstrikeOn` (effective)
  and `tierstrikeEnv` (raw env or null: before `null`, after `"1"`))
  + `scripts/analyze-tierrejudge-b.js` (from
  `analyze-tierconfirm-b.js`; compare judge rewritten to the §2 bars —
  K1 kill floor, D1' any-tier median with row floor, G1 three inherited
  definitions PLUS villager+person co-guardrail, W0/W1; pooled-median
  D1, mean dpr, paired mean, line-crossings reported as diagnostics,
  never judged) + `scripts/build-tierrejudge-b-panels.js` (from
  `build-tierconfirm-b-panels.js`; FIELD corpora, paired seeds,
  pseudo-policy `tierrejudge-b`) + proof test
  `scripts/test-tierrejudge-b.js` (from `test-tierconfirm-b.js`). No TB
  leg: the lever does not touch the TB engine.
- **Proof staging (encounter gear):** staged wave-4 fights field a
  geared lead + geared ally (phase_blade T3 / hardlight_knife T2 /
  starfall_bow T3 shapes from the confirm proof — the average kit of a
  party that actually reaches wave-4 content, never a fresh un-geared
  solo scholar), same-seed off/on pairs (`TIERSTRIKE=0` vs
  `TIERSTRIKE=1`, so the proof passes identically before and after any
  default flip), plus a default-shape check: with `TIERSTRIKE` unset,
  `rec.gearTier.on` must equal the default the source declares.
  Off-mode identity (tier-1 kit, on vs off rec identical modulo
  `rec.gearTier`) is part of the proof. Analyzer selftest must cover
  the new bars' edges (kill floor, rate floor, D1' row floor →
  INSUFFICIENT-DATA, villager co-guardrail breach) before judged sims.

## §2. Frozen bars (the judge — metric binding §14; from tierconfirm §7, not softened)

| Bar | Rule |
|---|---|
| K1 PRIMARY — kills, with floor | After-leg wave-4 kills ≥ 3 AND kills/fought after > kills/fought before AND kills/fought after ≥ 0.10. (Confirm §7: a single kill against a zero baseline must not satisfy the primary.) |
| D1' SECONDARY — geared-party median dpr | Median party dpr over fought expedition wave-4+ rows with any tier>1 fighter (§0 definition): after ≥ before × 1.15. Requires ≥ 5 such rows on EACH leg, else **INSUFFICIENT-DATA** (not a pass, not a fail — enablement blocked, flag stays off). |
| G1 HARD GUARDRAIL — deaths, ALL definitions | Inherited three: deaths/run (mean `deaths.length` per seed) after ≤ before + 15 AND pooled deaths/100d (Σdeaths/Σdays × 100) after ≤ before + 8 AND per-seed-mean deaths/100d after ≤ before + 8. PLUS villager+person-only co-guardrail (§14c): pooled villager+person deaths/100d after ≤ before + 2.0 AND villager+person deaths/run after ≤ before + 3. Breach on ANY of the five is NO-GO. |
| W0 instrument validity | 0 instrument errors on both legs AND every after-leg fought row shows `gearTier.on === true` AND every before-leg fought row shows `gearTier.on === false` (allied rows both legs `allyFromStart: true` — PARTYSTART substrate check) |
| W1 pool floor | Fought expedition wave-4+ fights ≥ 3 on BOTH legs, else insufficient-pool |
| W2 determinism | Re-run of the before-leg PREFIX (seeds 112901, 112902, one process, same env) byte-identical to the corpus files modulo anchor/file fields; re-run files retained in the commit |
| W4 panel | Balanced panel (§15) from FIELD before/after corpora (paired seeds) via `scripts/build-tierrejudge-b-panels.js` + `scripts/balance-panel.js compare`; decision read as village-level instrument check, not the verdict |
| W5 wall numbers | National / table / wins, wave 4–5 unlocks, median survival reported both legs |
| D2 kill-line diagnostic | After-leg fought fights with dpr ≥ 111 ≥ 2 — reported, not verdict-binding |

**ENABLE-GO iff K1 ∧ D1' ∧ G1 (all five) ∧ W0 ∧ W1.** D1' row-floor
miss is INSUFFICIENT-DATA (flag stays off, named as such, never
converted to a pass by a friendlier population). Any other miss is
NO-GO with the failing bar named, never re-scored mid-run (§14).
Guardrails are metrics too: K1/D1' passing with G1 breached on any
definition is NO-GO.

**Conditional enablement (only on ENABLE-GO):** flip the TIERSTRIKE
read in `src/js/fieldFights.js` from opt-in (`=== '1'`) to opt-out
default ON (`TIERSTRIKE=0` disables), mirroring the PARTYSTART pattern
(`villager-agency.js`: default true, `=== '0'` turns off), comment
records the re-judge verdict, `[needs-eyes]` in the commit message.
Proof, in a separate commit after the evidence commit: (a) default-on
equivalence — seed 112901 (first seed, recorder `seq` fields align)
re-run with `TIERSTRIKE` unset under the flipped code, identical to
the after-leg corpus file modulo `anchorCommit` / `fightsSha` /
`tierstrikeEnv` / `tierstrikeDefaultOn`; (b) opt-out identity — seed
112901 re-run with `TIERSTRIKE=0` under the flipped code, identical to
the before-leg corpus file modulo the same fields; (c) proof test
green under the flipped default (default on, `=0` off byte-identical
shape, tier multipliers unchanged). If NO-GO or INSUFFICIENT-DATA: no
`src/js` change, flag stays off, evidence says plainly what blocks
enablement. Kill taxonomy (§14a) recorded if the lever dies.

## §3. Judging + reporting

- Judge with `scripts/analyze-tierrejudge-b.js compare` (K1/D1'/G1/W0/W1
  + D2 and pooled-median/mean/paired diagnostics, never judged).
- Balanced panel (§15) attached to the evidence; panel status is
  evidence, never the verdict.
- Telemetry deviation check against
  `hidden_files/telemetry-baselines/scale-wall.json`
  (`--metrics national,table,wins,exiled`); report any LOUD line or
  recorder-row refusal as-is — do not force it, do not roll the
  baseline (expect the known recorder-row refusal from prior arms).
- Evidence `evidence/2026-12-04/sim-tierrejudge-b.md`: plain words
  first, before/after tables, per-seed trajectories, wall numbers,
  village assessment (who thrived/died and why; sense-test transcripts
  — villagers act like people?), **metric review (mandatory)**
  addressing kill concentration across seeds and whether D1' measured
  the geared population fairly, convergence verdict, next blanks.
  Out-of-scope findings go to the coordinator report (not
  `hidden_files/sim-findings.md` — coordinator owns that file).
- **Convergence state:** one line in the evidence
  (`converging | converged | parked | killed-at-pilot`).
- Commits via `scripts/safe-commit.sh` from this worktree only; no
  push, no version bump, no merge to master (coordinator merges
  `--ff-only`; report "merged locally, pending ship" readiness).

## §4. Metric review (placeholder — filled at judging)

- (To be filled in the evidence file after judging; the frozen bars
  judge as written.)
