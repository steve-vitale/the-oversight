# sim-gearup-b2 — PREREG (frozen before any judged sim)

**Arm:** sim-gearup-b2 · **Loop B run:** fleshout-loop-b-20261128T1530Z,
axis winnability-chain · **Branch:** `sim-gearup-b2` (worktree
`~/workspace/worktrees/sim-gearup-b2`) · **Type:** BUILD (one env-gated
game-code lever + instruments + evidence)

**Base at freeze:** `0584d3243` (sibling sim-partystart-confirm-b
ENABLE-GO confirm, 16 seeds, median dpr 34.75 → 76.66 ×2.21, first
wave-4 kill 1/20, G1 held). **Lever + instruments commit:** follows
(this prereg is committed first, before any judged sim).

**Re-run note:** this arm re-runs the 1345Z claim (same lever, same
band shape). The 1345Z worker was cancelled before finishing; nothing
of that arm survives — no commits, no evidence — so this arm starts
fresh from this prereg.

## §0. Question

The PARTYSTART confirm proved damage can move (median dpr 34.75 →
76.66) and produced the first wave-4 kill (1/20 fought, at 85 dpr
over 12 rounds — below the ~111 line, so the line is sufficient, not
necessary). The kill rate is still 1 in 20. This arm asks the last
damage-formula question before survival work: **does making gear tier
scale strike damage — higher-tier weapons hitting harder per strike —
move wave-4 kills per exposure?** The damage-b prereg's rejected lever
(a), un-halving the wb fold-in, stays a LATER option (it breaks the
godhood sim anchor and touches waves 1–3); it is NOT built here.

**Tension, recorded:** the confirm's §7 metric review says "damage
has done its job" and the next arm should attack survival (flee rule,
lead-HP floor, gear absorption). This arm runs anyway because the
1345Z claim scoped the gear-tier pilot as the next arm in the queue
and it is the last untested damage-formula candidate: if it fails,
the chain moves to survival with the formula question closed, not
open. Kills are the primary outcome for exactly that reason.

## §1. Decomposition (read from the code + data, not assumed)

All line numbers are this base (`0584d3243`).

- **Strike formula** (`src/js/fieldFights.js:2555`, `2664`, `2693`,
  `2709`, `2732`): every striker rolls `lroll([4+wb, 8+wb])` once per
  round, `wb = round((meleeBonus + rangedBonus)/2)` — the halved
  fold-in (lead site `fieldFights.js:638–648`, ally sites via
  `allyGear` `fieldFights.js:1457–1473`). Mean strike ≈ `6 + wb`.
  The fold-in is NOT touched by this lever (rejected lever (a)).
- **Gear tier in the data** (`src/data/items.json`, 25 weapon defs):
  `tier` == `lootTier` wherever present (7 alien weapons only:
  shard_spear T1/25, hardlight_knife T2/45, phase_sling T2/35,
  phase_blade T3/60, starfall_bow T3/50, starfall_lance T4/80,
  searcaster T4/120). The 18 ordinary weapons (machete 35, bow 22,
  hatchet 15, crude bow 18, hunting_spear 30, …) carry NEITHER field.
  Canon (docs/CANON.md): monster tiers ≠ loot tiers, never conflated
  — this lever keys off the weapon's own tier, never the monster's.
  No canon doc defines a gear-tier strike rule; the rule below is
  this prereg's frozen definition, not canon.
- **What fighters actually carry** (census on the confirm after-leg
  corpus, `evidence/2026-11-28/perseed-partystart-confirm-b-after/`,
  fought expedition wave-4+ rows, `w4dmgFights.fighterKits`, 40
  fighters): best-weapon tier T1 26 / T2 8 / T3 6 / T4 0; mean wb
  17.8, median wb 15. The fought population is 65% tier-1 and
  carries NO tier-4 weapon at all. A gentle schedule is provably
  sub-threshold on this census: `1 + 0.25×(tier−1)` gives a mean
  strike multiplier of only ×1.125 — below the ×1.15 damage bar
  before any sim runs. The frozen schedule (§2) is sized from this
  census, not guessed.
- **Existing multiplier idiom:** ally `strikeMult` (abilities),
  Blooded ×1.5 (wave-5 only, `standing.js`), DMGPIN ×2 (env flag).
  The tier multiplier joins that idiom at the same sites, after the
  roll, `Math.round` — no new RNG draws, no state writes.
- **Volley** (`fieldFights.js:1108`): opening shots roll
  `lroll([4+wbR, 8+wbR])` on the ranged weapon — the same weapon's
  tier scales its volley shots. Ambush opening strike
  (`fieldFights.js:948`) and contact-finish strike
  (`fieldFights.js:1253`) use the same tactical roll on the lead's
  gear — same scaling. The `[2,5]` slam, `[3,6]` foreign-ally flat
  strikes (no gear record), and monster damage are NOT weapon
  strikes and are untouched.
- **Name collision, avoided:** `GEARTIER` / `GEARTIER-A` is the
  main-session abilities-pass arm (Tangle Line accessory + ability
  cells, `scripts/test-geartier-a.js`, `src/js/godpath.js`); it owns
  that namespace and this arm does NOT rebuild it. This lever's env
  flag is `TIERSTRIKE` (0 hits in `src/js/`, `scripts/`, `docs/`,
  `evidence/` at freeze). The plain-words name stays "gear-tier lever".

## §2. Lever — TIERSTRIKE

**One env-gated multiplier at the weapon-strike sites in
`src/js/fieldFights.js` only. `src/js/villager-agency.js` is NOT
touched** (sibling arm sim-partystart-enable-b flips the PARTYSTART
default there in parallel; arm independence is by file).

- **Tier of a weapon def:** `def.tier || def.lootTier || 1`.
- **Fighter's tier:** max tier of their equipped melee / ranged
  weapons (best gear they carry into the fight).
- **Multiplier:** `1 + 0.5×(tier−1)` → T1 ×1.0, T2 ×1.5, T3 ×2.0,
  T4 ×2.5. Sized from the §1 census: predicted mean strike
  multiplier on the fought population is (26×1.0 + 8×1.5 + 6×2.0)/40
  = ×1.25 — a real move toward the ~111 line from the ~77 baseline
  median, without touching the fold-in, monster HP, Blooded, or
  ability use.
- **Sites:** lead strike (2555), ally strikes (2664, broadcast echo
  2693, 2709, 2732), ambush opening strike (948), volley shots
  (1108, ranged weapon's tier), contact-finish strike (1253, lead's
  tier). Each site: `if (tierStrikeOn && tierMult !== 1) dmg =
  Math.round(dmg * tierMult)` immediately after the roll, in the
  existing multiplier position. The tier + multiplier are computed
  once per fighter (lead at the wb site; allies in `allyGear`, which
  returns `{wb, armor, strikeMult, tierMult}`).
- **Off-mode (`TIERSTRIKE` unset):** `tierStrikeOn` false → the
  guard never fires, values untouched; no new RNG is drawn; no state
  is written. Byte-identical by construction; W3 verifies it live.
- **Recording:** `rec.gearTier = {on, leadTier, leadMult,
  allyMults}` on every fieldFight rec, so the driver can assert
  engagement (W0) from the corpus.
- **It does NOT touch:** win prices, deed gates, Blooded, monster HP
  bands, the strike formula's base/fold-in, ability use, the flee
  rule, the TB engine, or `villager-agency.js`.

## §3. Measurement (frozen)

**Population:** expedition-origin wave-4+ fieldFight rows
(`v4encounters`, origin `expedition`, wave ≥ 4), fought
(rounds ≥ 1) — the pilot/confirm population, so the three arms are
directly comparable. **Party dpr** = `mDealt / rounds` per fight.
**Kill line:** ~111 dpr (pilot-measured; the confirm showed it is
sufficient, not necessary). **Kills per exposure** = wave-4+ kills
(outcome `vKill`) / fought expedition wave-4+ fights.

**K1 PRIMARY (outcome):** wave-4 kills per exposure.
**GO for the lever iff after-leg wave-4 kills ≥ 1 AND
kills/fought after > kills/fought before.** The confirm's after leg
had 1 kill in 20 fought; the before leg of THIS pilot (PARTYSTART=1
substrate) should reproduce roughly that rate — the bar asks the
lever to beat its own before leg, not the confirm's absolute number.

**D1 SECONDARY (damage):** MEDIAN party dpr over fought expedition
wave-4+ rows, after leg vs before leg, identical seeds.
**GO-support iff after ≥ before × 1.15.** The confirm's median rose
×2.21 on the PARTYSTART lever; this lever's census-predicted strike
gain is ×1.25, so the bar sits below the point estimate and above
noise. D1 is secondary because the confirm's metric review rules
that damage has done its job — kills are the outcome. A D1 pass with
K1 failed still lands the lever's mechanism as measured (it did its
job — moved dpr toward the line) but the verdict is NO-GO for the
outcome and the evidence says plainly that kills stayed flat and
the next arm is survival.

**D2 (kill-line diagnostic, reported, not verdict-binding):**
after-leg fought fights with dpr ≥ 111 ≥ 2 (confirm after leg: not
frozen as a bar there; pilot: 3, confirm: report).

## §4. Frozen bars (the judge — metric binding §14)

| Bar | Rule | Pass? |
|---|---|---|
| W0 instrument validity | 0 instrument errors on both legs AND after-leg expedition rows show `gearTier.on === true` with lead tier/mult recorded AND before-leg rows show `gearTier.on === false` | — |
| K1 PRIMARY — kills per exposure | After-leg wave-4 kills ≥ 1 AND kills/fought after > kills/fought before | GO iff K1 ∧ D1 ∧ G1 ∧ W0 ∧ W1 all pass |
| D1 SECONDARY — median party dpr | Median party dpr (fought expedition wave-4+ fights) after ≥ before × 1.15 | Same |
| G1 HARD GUARDRAIL — deaths | Deaths/run (mean `deaths.length` per seed) after ≤ before + 15 AND pooled deaths/100d (Σdeaths/Σdays × 100) after ≤ before + 8 | If breached → NO-GO even if K1/D1 pass |
| D2 kill-line diagnostic | After-leg fought fights with dpr ≥ 111 ≥ 2 | Reported; not verdict-binding |
| W1 pool floor | After-leg fought expedition wave-4+ fights ≥ 3 AND before-leg fought ≥ 3 | If either < 3, the primary is under-powered: report insufficient-pool, wall question unjudged (METRIC-BROKEN, new run) |
| W2 determinism | Re-run of the leg PREFIX (first two seeds in order, same process) byte-identical modulo anchor/file fields; the re-run per-seed files are retained in the commit | — |
| W3 off-mode identity | One seed run with TIERSTRIKE unset on the lever commit is byte-identical to the same seed run on the prereg commit (stash-compare proof, recorded in the proof test) | — |
| W4 panel | Balanced panel (§15) built from FIELD before/after corpora (paired seeds — the panel CAN decide here) + `balance-panel.js compare`; decision read as the village-level instrument check, not the verdict | — |
| W5 wall numbers | National / table / wins, wave 4–5 unlocks, median survival reported | — |

**Reading the verdict:** GO iff K1 ∧ D1 ∧ G1 ∧ W0 ∧ W1 all pass.
Any miss is NO-GO, with the failing bar named. If D1 passes but K1
fails (kills still flat), the lever is NO-GO for the outcome and the
next arm is survival (flee rule / lead-HP floor / gear absorption),
per the confirm's metric review. If G1 breaches, NO-GO even if K1
and D1 pass — the lever trades lives for damage and the trade is too
dear. A miss is NO-GO — never re-scored against a friendlier metric
mid-run. Kill taxonomy (§14a) is recorded in the evidence verdict
if the lever dies.

**G1 reasoning (frozen):** the confirm's guardrail bars are reused
unchanged (+15/run, +8/100d) so the guardrail means the same thing
across arms; the confirm measured +7.75/run and +7.3/100d on its own
band, and its metric review warns a second +7 would breach either
definition. The guardrail is judged on this pilot band's own before
leg (paired comparison), not against the confirm's absolute numbers.
The panel's per-seed-mean deaths/100d is reported as a diagnostic
alongside the frozen pooled definition.

## §5. Fresh band (frozen)

- **Band:** 112721–112728 (8 seeds × 150d, death-aware horizon).
  Freshness verified 2026-11-28, per
  `~/workspace/custom-skills/local_seed_band_freshness/SKILL.md`:
  full grep of all prereg files (`evidence/*/sim-*-prereg.md`) for
  each of 112721–112728 finds nothing; grep of all `evidence/` +
  `docs/` `*.md` files for each finds nothing; no
  forbidden/contaminated band list exists in the goal
  `hidden_files/`. Recently used blocks avoided: 112701–112716
  (partystart confirm), 112601–112608 (damage-b pilot),
  112401–112408 (winflee), 112501–112508, 112301–112308.
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`
  — verified at freeze. NOTE: this differs from the confirm's frozen
  `1884c885…` because `sim-raiserseat-a` (`14cad7337`, +35
  pending-raise signal in talkScore) landed after the confirm froze.
  Both legs of THIS pilot run under the same current policy, so the
  before/after comparison is valid; the sha is recorded so the next
  arm can see the substrate moved.)
- **Horizon:** 150d, death-aware (reachability lever, waves 4–5 —
  MEASUREMENT §10; the confirm band's villages survived to 150d
  except ones lost day 44–150).
- **Substrate (same as the confirm, plus PARTYSTART on BOTH legs):**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 PARTYSTART=1`; `FLEEGUARD`,
  `FLEEREPAIR3`, `DOORFLEE2`, `FIELDCAPDMG`, `RAGEFREE`,
  `FREESTRIKE`, `PINQUAD`, `ALLYSLOT3`, `DMGPIN` unset.
  After leg adds `TIERSTRIKE=1`; before leg leaves it unset.
  PARTYSTART=1 on both legs makes the measurement independent of
  the sibling enablement arm's landing.
- **Drivers (ported, copy-not-edit of the confirm originals):**
  `scripts/gearup-field-driver-b.js` (from
  `scripts/partystart-confirm-field-driver-b.js`, MODE=before/after,
  RUN=gearup-b2; leg guards enforce the TIERSTRIKE state per leg and
  PARTYSTART=1 on both) +
  `scripts/analyze-gearup-b.js` (from
  `scripts/analyze-partystart-confirm-b.js`, compare extended with
  the frozen K1/D1/G1 judge + gearTier engagement read) +
  `scripts/build-gearup-b-panels.js` (from
  `scripts/build-partystart-confirm-b-panels.js`, FIELD corpora, same
  seeds both legs) + proof test `scripts/test-gearup-b.js`. No TB
  leg: the lever does not touch the TB engine (different call site),
  so a TB leg would measure nothing.
- **Staging:** 1-seed smoke first (112721, both legs, folded into
  the corpus per the emptybow precedent), then the full 8-seed
  band before leg, then the after leg on identical seeds. If the
  smoke shows instrument errors or `gearTier.on` false on an
  after-leg row, stop and fix the instrument/lever before judging
  anything. Confirm (12–16 seeds) only on a pilot GO, on a fresh
  band named in the confirm prereg.

## §6. Substrate verification (recorded at freeze)

- `PARTYSTART` in `src/js/villager-agency.js`: env read + call site
  `allyFromStart: (_pinDoor || _partyStart)` (line ~756/931) — the
  landed lever; PARTYSTART=1 on both legs is the substrate.
- `TIERSTRIKE`: 0 hits in `src/js/` / `scripts/` / `docs/` /
  `evidence/` at freeze — new flag, no collision. `GEARTIER` (no
  env read) belongs to the main-session abilities-pass arm — not
  touched, not rebuilt here.
- `villager-agency.js`: this arm does not touch it (verified by the
  final `git show --stat` at commit time).
- Policy `competent.js` sha verified at freeze (see §5).
- `git status` clean at freeze; base `0584d3243`.

## §7. Judging + reporting

- Judge the pilot band against §4 with
  `scripts/analyze-gearup-b.js` (FIELD race table + K1/D1/G1 compare).
- Balanced panel (§15): `scripts/build-gearup-b-panels.js`
  (before = gearup-b2 before FIELD corpus, after = gearup-b2 after
  FIELD corpus, same seeds) + `scripts/balance-panel.js compare`.
- Telemetry deviation check against
  `hidden_files/telemetry-baselines/scale-wall.json`
  (`--metrics national,table,wins,exiled`,
  `--allow-recorder-corpus` per the tool's own message); report any
  LOUD line (expect the known WINSEAT-regime artifact; do not roll
  the baseline on it).
- Evidence `evidence/2026-11-28/sim-gearup-b2.md`: the lever, the
  decomposition, before/after numbers with a per-fight table,
  reachability verdict (waves 1–5, wave-4 kills), a village
  assessment in plain words, a "metric review" section, SENSE-TESTING
  (read fight transcripts; judge meaning and coherence, never just
  counts), and the wall numbers.
- **Out of scope (counted, not chased):** cousin evades (#2504);
  arena pre-turn flee (#2292); the flee rule itself (fleerepair /
  fleeguard arms); ability use in fights (main-session arm);
  un-halving the wb fold-in (LATER option, not this arm).
- **Convergence state:** reported in one line in the evidence file
  (`converging | converged | parked | killed-at-pilot`).

## §8. Metric review (placeholder — filled at judging)

- (To be filled in the evidence file after judging; the frozen
  bars judge as written.)
