# sim-damage-b — PREREG (frozen before any judged sim)

**Arm:** sim-damage-b · **Loop B run:** fleshout-loop-b-20261128T1130Z,
axis winnability-chain · **Branch:** `sim-damage-b` (worktree
`~/workspace/worktrees/sim-damage-b`) · **Type:** BUILD (one env-gated
game-code lever + instruments + evidence)

**Base at freeze:** `933e9f183` (coordinator record — seatfail NO-GO
held + cousinevade2 DIAG-GO merged, lever A DAMAGE named, #2504
closed). **Lever + instruments commit:** follows (this prereg is
committed first, before any judged sim).

## §0. Question

The winflee DIAG (evidence/2026-11-28/sim-winflee-b.md, band
112401–112408) established that damage, not the flee call, is the
binding constraint at the kill line: launched parties deal 20–90
damage/round vs the ~111 kill line; Greta's 118-dpr party is the
only shape above it; fled fights end with the monster at 60–90%
HP; 0 wave-4 kills in 9 fought expedition fights. This arm asks:
**does the smallest turn-economy damage lever — the expedition
party fighting together from round 1 instead of answering shouts
on rounds 3–4 — move party damage-per-round toward the kill line?**

## §1. Decomposition (read from the code, not assumed)

All line numbers are this base (`933e9f183`).

- **Strike damage per fighter** (`src/js/fieldFights.js:2555`,
  `2664`, `2709`, `2732`): every striker rolls
  `lroll([4+wb, 8+wb])` once per round, `wb =
  round((meleeBonus + rangedBonus)/2)` — the halved fold-in. Mean
  strike ≈ `6 + wb`. A machete (35) + crude bow (18) gives wb 27,
  ~33/round; a hatchet (15) alone gives wb 8, ~14/round
  (`src/data/items.json` bonuses). Typical expedition villagers
  strike 11–20/round (wb ~5–14); geared ones 33–57/round.
- **Bow/spear opening volley** (`src/js/game.js:7833`,
  `fieldFights.js:948–1108`): a ranged weapon + real ammo opens
  at range before round 1, ~25–62 damage once per fight (4 shots
  in the measured rows). Over a 9-round fight that is +3–7 dpr —
  real, but not the gap.
- **Blooded 1.5×** (`src/js/standing.js:358`, `fieldFights.js:2619`,
  `2673`, `2713`, `2736`): applies to wave-5 monsters ONLY, and
  only once the village has a living wave-4+ killer
  (`villageBlooded()` = readiness(5) veterans > 0). It cannot help
  the FIRST wave-4 kill — chicken-and-egg — so it is not the lever.
  Extending it to wave 4 was rejected for that reason.
- **Ally shout-answer latency** (`src/js/fieldFights.js:3036–3110`):
  launch companions do NOT fight until the morale read turns
  hopeless (round ≥ 2), one shout per round. In the winflee
  transcript Pavel answers on round 3, Sofia on round 4. The
  expedition party walked out together to hunt this monster; the
  companions stand by for 2–3 rounds while the lead fights alone.
- **Rage/ability use:** field fights strike only — no abilities fire
  in the field engine (rage presses are a TB-leg shape, 14
  rage-instead-of-strike on the winflee TB leg). Ability use is the
  separate builder arm owned by the main session — NOT rebuilt here.
- **Monster HP** (`docs/MONSTER-WAVES.md`, anchored bands): wave-4
  HP 850–1500, damage 35–95. The ~111 kill line is
  ~1000 HP / ~9 rounds of lead survival. HP bands are canon-anchored
  and are NOT touched by this lever.

**Counterfactual (computed from the committed winflee corpus,
`evidence/2026-11-28/perseed-winflee-b-field/`, 9 fled expedition
wave-4+ fights — script `/tmp/damage-counterfactual.js`, corrected
for the R1 field-medicine lead in the d144 suburb fight):** if each
ally had struck from round 1 at its observed strike rate, mean
party dpr rises 58.4 → 69.8 (+19.6%); per-fight gains
+21/+6/+10/+24/0/+5/+3/+30/+3 (8 of 9 positive, 1 zero); one more
fight crosses the 111 line (d144 rerun 95.8 → 119.8); winnable
stays 1/9 — Greta's d143 fight still flees on the lead-HP floor
(the extra ~114 damage leaves the Rerun at ~55 HP after round 11;
the flee fires at 22 HP regardless). The counterfactual holds
rounds fixed; the live effect also changes the morale race
(allies in from round 1 → bigger party HP pool from round 1 →
hopeless reads later), so the pilot measures the live net effect,
not this number.

**Rejected levers (recorded so the next arm does not re-litigate):**
(a) un-halving the wb fold-in — ~+70–80% dpr but a global combat
formula change that breaks the godhood sim anchor (~220 dpr →
~400) and touches waves 1–3; (b) Blooded for wave 4 —
chicken-and-egg (needs a living wave-4+ killer); (c) wave-4 HP cut
— canon-anchored bands; (d) strike-base bump ([4+wb,8+wb] →
[8+wb,12+wb]) — +12 dpr for a trio, smaller than the shout fix
and a global formula change. The shout-latency lever is the
smallest mechanism with the largest targeted effect.

## §2. Lever — PARTYSTART

**One env-gated flag at the single expedition call site**
(`src/js/villager-agency.js:916`):

```js
var rec = this.fieldFight(vid, m, null, { awareness: !_wpSeek,
  allies: allyVids.length, allyVids: allyVids,
  allyFromStart: _pinDoor });
```

becomes `allyFromStart: (_pinDoor || partyStartOn)` where
`partyStartOn` is `process.env.PARTYSTART === '1'`, read once at
the top of the function in the same env-gate idiom as `_pinDoor`.
Off-mode (`PARTYSTART` unset): `_pinDoor || false` ≡ `_pinDoor` —
byte-identical by construction; no new RNG is drawn; no state is
written. The flag reuses the existing, proven `allyFromStart`
engine path (`src/js/fieldFights.js:1503–1550`, aid fights via
`src/js/comms.js:672`): ally 1 + ally 2 (FIGHTALLY2) + ally 3
(ALLYSLOT3, unset — no third seat) charge in from round 1 with
their own bodies, gear, and wound settlement. Fiction: the party
launched together to hunt this monster — they fight together from
round 1. It does NOT touch: win prices, deed gates, Blooded,
monster HP bands, the strike formula, ability use, the flee rule,
or the TB engine (TB fights do not pass through this call site).

## §3. Measurement (frozen)

**Population:** expedition-origin wave-4+ fieldFight rows
(`v4encounters`, origin `expedition`, wave ≥ 4), fought
(rounds ≥ 1) — the winflee population, so the two arms are
directly comparable. **Party dpr** = `mDealt / rounds` per fight.
**Kill line:** ~111 dpr (winflee-measured). **Kills-per-exposure**
= wave-4+ kills / fought expedition wave-4+ fights.

**Primary metric D1:** paired mean party dpr on fought expedition
wave-4+ fights, after leg vs before leg, identical seeds.
**GO iff after ≥ before × 1.15** (a +15% paired rise). The
counterfactual predicts +19.6% with 8/9 per-fight gains positive;
the bar sits below the point estimate and above paired noise.

**D2 (kill-line diagnostic, reported, not verdict-binding):**
wave-4 kills on the after leg ≥ 1 (baseline 0), OR ≥ 2 after-leg
fought fights with dpr ≥ 111. A D1 pass with D2 failed still
lands the lever (it did its job — moved dpr toward the line) and
the evidence says plainly that kills stayed 0 and the remaining
gap (~70 vs ~111) needs a formula lever next.

## §4. Frozen bars (the judge — metric binding §14)

| Bar | Rule | Pass? |
|---|---|---|
| W0 instrument validity | 0 instrument errors on both legs AND after-leg expedition rows with alliesN > 0 show `allyFromStart: true` (lever engaged) AND before-leg rows show `allyFromStart: false` (PINQUAD unset — no pinned doors) | — |
| D1 PRIMARY — party dpr | Paired mean party dpr (fought expedition wave-4+ fights) after ≥ before × 1.15 | GO (land) iff D1 passes |
| D2 kill-line diagnostic | After-leg wave-4 kills ≥ 1 OR ≥ 2 after-leg fought fights with dpr ≥ 111 | Reported; not verdict-binding |
| W1 pool floor | After-leg fought expedition wave-4+ fights ≥ 3 | If < 3, the primary is under-powered: report insufficient-pool, wall question unjudged (METRIC-BROKEN, new run) |
| W2 determinism | One-seed re-run byte-identical modulo anchor/file fields; the re-run per-seed file is retained in the commit | — |
| W3 off-mode identity | One seed run with PARTYSTART unset on the lever commit is byte-identical to the same seed run on the prereg commit (stash-compare proof, recorded in the proof test) | — |
| W4 panel | Balanced panel (§15) built from FIELD before/after corpora (paired seeds — the panel CAN decide here, unlike winflee's unpaired check) + `balance-panel.js compare`; decision read as the village-level instrument check, not the verdict | — |
| W5 wall numbers | National / table / wins, wave 4–5 unlocks, median survival reported | — |

**Reading D1:** a miss is NO-GO — never re-scored against a
friendlier metric mid-run. Kill taxonomy (§14a) is recorded in
the evidence verdict if the lever dies.

## §5. Fresh band (frozen)

- **Band:** 112601–112608 (8 seeds × 150d, death-aware horizon).
  Freshness verified 2026-11-28: full grep of all 1202 prereg
  files (`evidence/*/sim-*-prereg.md`) for `112[6-9]xx` /
  `113xxxx` finds only `112829` and `1137297` — neither in-band;
  grep of all November sim `.md` / prereg files for each of
  112601–112608 finds nothing; no forbidden/contaminated band list
  exists in the goal `hidden_files/`. The October `11260` hits are
  the 5-digit seed 11260, a different number. Recently used blocks
  avoided: 112301–112308, 112401–112408, 112501–112508.
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `1884c8852d38170e0e99078a279e867496e27605fdcadbd3c2a42c07a54d4bb0`
  — byte-identical to the policy the winflee/cousinevade legs ran
  under).
- **Horizon:** 150d, death-aware (reachability lever, waves 4–5 —
  MEASUREMENT §10; the winflee band's villages survived to 150d
  except one lost day 101).
- **Substrate (same as winflee, plus the lever on the after leg
  only):** `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1`; `FLEEGUARD`,
  `FLEEREPAIR3`, `DOORFLEE2`, `FIELDCAPDMG`, `RAGEFREE`,
  `FREESTRIKE`, `PINQUAD`, `ALLYSLOT3`, `DMGPIN` unset.
  After leg adds `PARTYSTART=1`; before leg leaves it unset.
- **Drivers:** `scripts/damage-field-driver-b.js` (ported from
  `scripts/winflee-field-driver-b.js`, MODE=before/after, RUN=
  damage-b; leg guards enforce the PARTYSTART state per leg) +
  `scripts/analyze-damage-b.js` (ported from
  `scripts/analyze-winflee-b.js`, plus the paired D1/D2 compare)
  + `scripts/build-damage-b-panels.js` (ported from
  `scripts/build-winflee-b-panels.js`, FIELD corpora, same seeds
  both legs). No TB leg: the lever does not touch the TB engine
  (different call site), so a TB leg would measure nothing.
- **Staging:** 1-seed smoke first (112601, both legs, folded into
  the corpus per the emptybow precedent), then the full 8-seed
  band before leg, then the after leg on identical seeds. If the
  smoke shows instrument errors or `allyFromStart` false on an
  after-leg row with allies, stop and fix the instrument/lever
  before judging anything. Confirm (12–16 seeds) only on a pilot
  GO, on a fresh band named in the confirm prereg.

## §6. Substrate verification (recorded at freeze)

- `ensureStrikeWeapon`: 0 hits in `src/js/` — the emptybow fix
  is NOT on this branch (lives only on held `sim-emptybow-b`).
- `git branch --contains 0ed0bf12d` lists only `sim-fleerepair-b`
  (+ `sim-emptybow-b`) — the fleerepair TB wasted-turn fix is NOT
  on this branch.
- `git log --grep=seatfail` on this branch: only the coordinator
  record `933e9f183` (seatfail NO-GO HELD, unmerged) — the seatfail
  fix is NOT on this branch (lives only on held `sim-rejudge-b`;
  do not touch that branch or merge anything from it).
- Since the winflee rebase base `bcf06e019`, `src/js/` changed
  only in `build.js` (version) and `table.js` (Loop A sitpolicy /
  scale landings); `fieldFights.js`, `villager-agency.js`,
  `game.js`, `standing.js`, `equipment.js` untouched. Policy
  `competent.js` sha unchanged (see §5).
- `PARTYSTART`: 0 hits in `src/js/` / `scripts/` at freeze — new
  flag, no collision.

## §7. Judging + reporting

- Judge the pilot band against §4 with
  `scripts/analyze-damage-b.js` (FIELD race table + D1/D2).
- Balanced panel (§15): `scripts/build-damage-b-panels.js`
  (before = damage-b before FIELD corpus, after = damage-b after
  FIELD corpus, same seeds) + `scripts/balance-panel.js compare`.
- Telemetry deviation check against
  `hidden_files/telemetry-baselines/scale-wall.json`
  (`--metrics national,table,wins,exiled`,
  `--allow-recorder-corpus` per the tool's own message); report
  any LOUD line.
- Evidence `evidence/2026-11-28/sim-damage-b.md`: the lever, the
  decomposition, before/after numbers with a per-fight table,
  reachability verdict (waves 1–5, wave-4 kills), a village
  assessment in plain words, a "metric review" section, and the
  wall numbers.
- **Out of scope (counted, not chased):** cousin evades (#2504);
  arena pre-turn flee (#2292); the flee rule itself (fleerepair /
  fleeguard arms); ability use in fights (main-session arm).
- **Convergence state:** reported in one line in the evidence
  file (`converging | converged | parked | killed-at-pilot`).

## §8. Metric review (placeholder — filled at judging)

- (To be filled in the evidence file after judging; the frozen
  bars judge as written.)
