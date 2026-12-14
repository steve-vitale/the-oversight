# sim-tierconfirm-b — PREREG (frozen before any judged sim)

**Arm:** sim-tierconfirm-b · **Loop B run:** fleshout-loop-b-20261204T1830Z,
axis winnability-chain · **Branch:** `sim-tierconfirm-b` (worktree
`~/workspace/worktrees/sim-tierconfirm-b`) · **Type:** CONFIRM (16-seed
enablement confirm of the landed, env-gated TIERSTRIKE lever; conditional
default-on flip only on ENABLE-GO)

**Base at freeze:** `51665215a` (master). PARTYSTART is now default ON
(`aec3732de`, opt-out `PARTYSTART=0`); TIERSTRIKE is env-gated OFF by
default in `src/js/fieldFights.js` (landed `693d8bec3`; pilot evidence
`4f1783dd4`). This prereg is committed first, before any judged sim.
Instruments are ported after this freeze; analyzer selftest + proof test
must pass before any judged sim runs.

## §0. Question

The gearup-b2 pilot (8 seeds, 112721–112728) returned GO on its frozen
bars — kills 2 → 9, kills-per-exposure 0.333 → 0.409, median party dpr
92.84 → 265.52 (×2.86) — with two caveats its own §7/§8 recorded:
(1) the GO is a one-seed story (15 of 22 after-leg fought fights, and all
9 kills, came from seed 112728, the one village holding alien-tier gear;
the other seven seeds killed nothing on either leg), and (2) the deaths
guardrail is at its edge (pooled deaths/100d +6.7 against a +8 bar;
per-seed-mean +8.54, which would breach the same bar under that
definition). Pilot §8 demands: "a 12–16-seed confirm on a fresh band
before any enablement."

This arm is that confirm. **Question: on 16 fresh seeds, does
TIERSTRIKE still move wave-4 kills per exposure and median party dpr,
with the deaths guardrail held under BOTH deaths-rate definitions — well
enough to flip the flag default ON?**

The lever itself is unchanged from the pilot: a fighter's weapon strike
is multiplied by `1 + 0.5×(tier−1)` where tier is the best tier among
their equipped weapons (`def.tier || def.lootTier || 1`; only the seven
alien weapons carry a tier, ordinary gear is tier 1 → ×1.0). T2 ×1.5,
T3 ×2.0, T4 ×2.5, at the weapon-strike sites in
`src/js/fieldFights.js` only (lead, three allies, ambush opening, bow
volley, contact finish). No canon doc defines a gear-tier strike rule
(docs/CANON.md: monster tiers ≠ loot tiers, never conflated — this lever
keys off the weapon's own tier); the rule is the pilot prereg's frozen
definition, carried unchanged. The halved wb fold-in is untouched;
un-halving stays a later option. `GEARTIER` remains the main-session
abilities-pass namespace and is not touched.

## §1. Design (frozen)

- **Band:** 112801–112816 (16 seeds × 150d, death-aware horizon —
  reachability lever, waves 4–5, MEASUREMENT §10; same horizon as the
  pilot so the two arms are directly comparable).
- **Freshness verified 2026-12-04** per
  `~/workspace/custom-skills/local_seed_band_freshness/SKILL.md`:
  `git grep -w <seed>` for each of 112801–112816 over all
  `evidence/*/sim-*-prereg.md` — no hits; over all tracked
  `evidence/**/*.md` + `docs/*.md` (dated screens and extension bands
  included) — no hits; range grep `11280|11281` over all preregs — no
  hits. Goal `hidden_files/` has no forbidden/contaminated band list;
  a grep of its `*.md`/`*.txt`/`*.json` for the exact seed numbers
  found only pantry-kcal values (`pantryFreshBefore/After`: 112801,
  112803, 112804, 112806, 112808, 112813, 112816) in Oct/Nov census
  JSONs — numeric coincidences, not seed reservations (context checked
  per hit). Band is fresh; no collision to record. Recently used
  blocks avoided: 112721–112728 (gearup-b2 pilot), 112701–112716
  (partystart confirm), 112601–112608 (damage-b pilot).
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`
  — verified at freeze, identical to the pilot's frozen sha; the
  substrate has not moved under the policy since the pilot).
- **Substrate env (identical on BOTH legs, same as the pilot):**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 PARTYSTART=1`. `PARTYSTART=1` is set
  **explicitly on both legs** even though PARTYSTART is now default ON
  (`aec3732de`): the pilot set it explicitly, the ported driver guard
  requires it, and explicit-set keeps this confirm's substrate
  byte-for-byte the pilot's. `FLEEGUARD`, `FLEEREPAIR3`, `DOORFLEE2`,
  `FIELDCAPDMG`, `RAGEFREE`, `FREESTRIKE`, `PINQUAD`, `ALLYSLOT3`,
  `DMGPIN` unset on both legs.
- **Legs:** before leg leaves `TIERSTRIKE` **unset** (lever off — the
  current default); after leg adds `TIERSTRIKE=1`. Identical seeds,
  identical order (112801 → 112816), each leg run as ONE process over
  all 16 seeds (no smoke split — the pilot's split-process `seq`-field
  artifact is designed out; stage-0 is the proof test's staged geared
  fights, §3).
- **Population / metrics (same as pilot):** expedition-origin wave-4+
  fieldFight rows (`v4encounters`, origin `expedition`, wave ≥ 4),
  fought = rounds ≥ 1. Party dpr = `mDealt / rounds`. Kills per
  exposure = wave-4+ kills (outcome `vKill`) / fought. Kill line
  ~111 dpr (diagnostic only).
- **Instruments (ported, copy-not-edit of the gearup originals, to
  tierconfirm names):** `scripts/tierconfirm-field-driver-b.js` (from
  `gearup-field-driver-b.js`; RUN=tierconfirm-b, evidence date
  2026-12-04, file prefix `tierconfirm-b-s<seed>-field.json`; leg
  guards enforce the effective TIERSTRIKE state per leg — before:
  lever effectively off; after: effectively on — and `PARTYSTART=1`
  on both; corpus records `tierstrikeOn` (effective) and
  `tierstrikeEnv` (the raw env value or null, so judged legs
  self-describe: before `null`, after `"1"`) +
  `scripts/analyze-tierconfirm-b.js` (from `analyze-gearup-b2.js`;
  compare judge extended with the third G1 definition and W0
  instrument-error term, §2) + `scripts/build-tierconfirm-b-panels.js`
  (from `build-gearup-b-panels.js`; FIELD corpora, paired seeds,
  pseudo-policy `tierconfirm-b`) + proof test
  `scripts/test-tierconfirm-b.js` (from `test-gearup-b.js`). No TB
  leg: the lever does not touch the TB engine.
- **Proof staging (encounter gear, per
  `~/workspace/custom-skills/local-proof-of-effect/SKILL.md`):** staged
  wave-4 fights field a geared lead + geared ally (phase_blade T3 /
  hardlight_knife T2 / starfall_bow T3 shapes from the pilot proof —
  the average kit of a party that actually reaches wave-4 content,
  never a fresh un-geared solo scholar), same-seed off/on pairs
  (`TIERSTRIKE=0` vs `TIERSTRIKE=1`, so the proof passes identically
  before and after any default flip), plus a default-shape check: with
  `TIERSTRIKE` unset, `rec.gearTier.on` must equal the default the
  source declares. Off-mode identity (tier-1 kit, on vs off rec
  identical modulo `rec.gearTier`) is part of the proof.

## §2. Frozen bars (the judge — metric binding §14; from pilot §7, not softened)

| Bar | Rule |
|---|---|
| K1 PRIMARY — kills per exposure | After-leg wave-4 kills ≥ 1 AND kills/fought after > kills/fought before |
| D1 SECONDARY — median party dpr | Median party dpr (fought expedition wave-4+ fights) after ≥ before × 1.15 |
| G1 HARD GUARDRAIL — deaths, ALL THREE definitions | Deaths/run (mean `deaths.length` per seed) after ≤ before + 15 AND pooled deaths/100d (Σdeaths/Σdays × 100) after ≤ before + 8 AND per-seed-mean deaths/100d (mean over seeds of deaths×100/days) after ≤ before + 8. The pilot passed pooled (+6.7) but per-seed-mean was +8.54 — both bind now (pilot §7). |
| W0 instrument validity | 0 instrument errors on both legs AND every after-leg fought row shows `gearTier.on === true` AND every before-leg fought row shows `gearTier.on === false` (allied rows both legs `allyFromStart: true` — PARTYSTART substrate check, as pilot) |
| W1 pool floor | Fought expedition wave-4+ fights ≥ 3 on BOTH legs, else insufficient-pool (primary under-powered; wall question unjudged) |
| W2 determinism | Re-run of the before-leg PREFIX (seeds 112801, 112802, one process, same env) byte-identical to the corpus files modulo anchor/file fields; re-run files retained in the commit |
| W4 panel | Balanced panel (§15) from FIELD before/after corpora (paired seeds) via `scripts/build-tierconfirm-b-panels.js` + `scripts/balance-panel.js compare`; decision read as village-level instrument check, not the verdict |
| W5 wall numbers | National / table / wins, wave 4–5 unlocks, median survival reported both legs |
| D2 kill-line diagnostic | After-leg fought fights with dpr ≥ 111 ≥ 2 — reported, not verdict-binding (as pilot) |

**ENABLE-GO iff K1 ∧ D1 ∧ G1 (all three) ∧ W0 ∧ W1.** Any miss is
NO-GO, with the failing bar named, never re-scored against a friendlier
metric mid-run (§14). Guardrails are metrics too: K1/D1 passing with
G1 breached on any definition is NO-GO — the flag stays off.

**Conditional enablement (only on ENABLE-GO):** flip the TIERSTRIKE
default ON in `src/js/fieldFights.js`, mirroring the PARTYSTART enable
(`aec3732de`): initial `tierStrikeOn = true`, opt-out `TIERSTRIKE=0`,
comment records the confirm verdict. Proof, in a separate commit after
the evidence commit: (a) default-on equivalence — seed 112801 (first
seed, so recorder `seq` fields align) re-run with `TIERSTRIKE` unset
under the flipped code, byte-identical to the after-leg corpus file
modulo `anchorCommit` / `fightsSha` / `tierstrikeEnv`; (b) opt-out
identity — seed 112801 re-run with `TIERSTRIKE=0` under the flipped
code, byte-identical to the before-leg corpus file modulo the same
three fields; (c) proof test green under the flipped default. If
NO-GO: no `src/js` change, flag stays off, evidence says plainly what
blocks enablement. Kill taxonomy (§14a) recorded if the lever dies.

## §3. Judging + reporting

- Judge with `scripts/analyze-tierconfirm-b.js compare` (K1/D1/G1/W0/W1
  + D2 diagnostic + paired-mean diagnostic, never judged).
- Balanced panel (§15) attached to the evidence; panel status is
  evidence, never the verdict.
- Telemetry deviation check against
  `hidden_files/telemetry-baselines/scale-wall.json`
  (`--metrics national,table,wins,exiled`); report any LOUD line or
  recorder-row refusal as-is — do not force it, do not roll the
  baseline (expect the known WINSEAT-regime artifact from prior arms).
- Evidence `evidence/2026-12-04/sim-tierconfirm-b.md`: plain words
  first (what the lever does, what it means for the game),
  before/after tables, per-seed trajectories, wall numbers, village
  assessment (who thrived/died and why; sense-test transcripts —
  villagers act like people?), **metric review (mandatory)** addressing
  one-seed concentration honestly: how many seeds kill on each leg,
  per-seed median dpr, kill distribution across seeds — the pilot's
  caveat is this confirm's central question, convergence verdict, next
  blanks. Out-of-scope findings go to the coordinator report (not
  `hidden_files/sim-findings.md` — coordinator owns that file).
- **Convergence state:** one line in the evidence
  (`converging | converged | parked | killed-at-pilot`).
- Commits via `scripts/safe-commit.sh` from this worktree only; no
  push, no version bump, no merge to master (coordinator merges).

## §4. Metric review (placeholder — filled at judging)

- (To be filled in the evidence file after judging; the frozen bars
  judge as written.)
