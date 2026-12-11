# sim-raisevoice-b — prereg (link-raise memory/escalation voice)

Run `fleshout-loop-b-20261211T1930Z`, Loop B arm sim-raisevoice-b,
axis winnability-chain, base `60f7b555e`. Canon read first
(`docs/CANON.md`), then `docs/MEASUREMENT.md` §§9–12,14–15,
`evidence/2026-12-06/sim-secondlink-b.md` (substrate + blank) and
`sim-showendvoice-b.md` (voice-pool shape precedent: hash-picked
pools, variant 0 = old verbatim, env-gate `=0` exact old, identity
modulo voice strip). No canon doc covers raise-voice wording;
CONVERSATIONS.md governs dialogue generally. NOT touched:
win-plan/table/competent-policy files (sibling sim-linktalk-b),
Loop A files, acceptance/price/timing/cooldown mechanics.

## 1. Blank (verified in code at prereg time)

`linkRaiseLine` (`src/js/bond-initiation.js`): pools by lore `how`
— visit 2, seen-nearby 2, rumor/told 3, default 2 — picked
first-unledgered + per-`how` rotation. Secondlink field: 204
stagings, 19 distinct lines, top-2 82/204, 0 answered, 192
expired, and **no memory**: a raiser whose raise expired
unanswered re-raises (after the 14d cooldown) in identical words.
State audit: `village.linkRaiseState[vid|villageId] = {day,
outcome}` holds only the LATEST outcome per raiser/village pair
(written on accept/refuse/expire) — prior-expired and
prior-refused are readable at staging, but no expiry COUNT
exists. Escalation depth therefore needs one counter field.

## 2. Build (frozen shape)

Voice-only, in `src/js/bond-initiation.js` only:

- **Memory pools** keyed on the pair's real prior record, read at
  staging: prior outcome `expired` with consecutive-expiry count
  1 → tier-1 pool (6 variants, "raised it before, never heard
  back" class); count ≥2 → tier-2 escalation pool (6 variants,
  "more than once / N times" class, any numeral exact vs the
  counter); prior outcome `refused` → refused-memory pool (6
  variants, acknowledges the no). Every variant names the
  village and keeps the `We should link with them — we'd be
  stronger together.` tail (analyzer classifier + sense).
  Memory wording is `how`-neutral (never claims a visit/rumor
  the lore doesn't support).
- **Residual pools widened** (showendvoice shape): visit /
  seen-nearby / rumor / default each to 6 variants; existing
  lines keep their indices (variant 0 = old verbatim).
- **Counter:** `expiredCount` on the linkRaiseState record =
  consecutive expiries since last accept/refuse for that pair
  (accept/refuse reset it; legacy record with outcome `expired`
  and no count reads as 1). Written ONLY when the gate is on;
  read ONLY by `linkRaiseLine`. No other reader, no outcome,
  price, timing, cooldown, or acceptance change.
- **Pick:** existing `bondHash` (FNV-1a + fmix) on
  `vid|villageId|day|poolKey`, no RNG draws; if the pick equals
  the immediately previous served raise line (module var), advance
  one index — consecutive-verbatim is 0 by construction.
- **Gate:** `RAISEVOICE=0` = exact old (old pools, old
  first-unledgered+rotation pick, no counter writes).
  Default-ON only under §5 enablement: GO, or INSUFFICIENT
  field exposure with staged proof + identity + guardrails
  green ⇒ default-ON stands. NO-GO ⇒ flip to opt-in
  (`RAISEVOICE=1` required) in a final commit, finding open.

## 3. Design + sizing + substrate

Paired fresh band **184101–184116**: pilot 184101–184108,
confirm 184109–184116. Freshness re-verified by this worker:
whole-token `18410[1-9]|18411[0-6]` → 0 hits in `scripts/*.js`,
`docs/*.md`, `evidence/2026-12-{06..11}/*.md`; no perseed
filenames carrying 1841. Live claims: Loop A scale-onramp,
sibling sim-linktalk-b band 183101–183116 — neither is this band.

**Extension rule (frozen):** confirm runs iff pilot identity
8/8 modulo §4 strip AND truth audit 100% AND 0 instrument
errors AND pilot after-leg stagings ≥20 AND pilot distinct
after > distinct before. Any pilot identity/truth/validity
failure ⇒ STOP, fix, no confirm spend (§9); a pilot variety
miss (distinct not up) is a NO-GO at pilot, no confirm.

Legs paired identical seeds, **risk-aware** policy, **120d
death-aware win-truncated** (secondlink substrate/horizon:
contains first-link + re-raise windows; §10). Substrate pins
identical both legs, exactly secondlink §3: `VETREENGAGE=1
PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`, default-ON
unset list as driver guards. **Sole variable: `RAISEVOICE=0`
before vs unset after.** (Arm1's talk+seat conversion is NOT
chased; voice is this axis, substrate stays predecessor's.)

Driver: clone `scripts/secondlink-field-driver-b.js` →
`scripts/raisevoice-field-driver-b.js`. Changes vs clone,
exhaustive: arm/mode labels + file prefix, sole variable
`RAISEVOICE` (before `=0`, after unset; census retained BOTH
legs, `SECONDLINK_CENSUS=1` both), and the `stageLinkRaise`
wrapper additionally records prior record snapshot
{outcome, expiredCount, day} pre-call + staged line + lore
`how` post-call (pure reads, both legs). Analyzer
`scripts/analyze-raisevoice-b.js` (+`--selftest`), panel builder
cloned from secondlink pattern. Originals unedited.

Pool sizing (§14b): secondlink pooled 204 stagings/16 seeds
(~13/seed), 192 expired — re-raise-after-expiry stagings are
the memory-eligible pool; even at half that rate the pilot
clears ≥20 stagings and pooled memory-eligible ≥8.

## 4. Primary metric + identity strip (exact)

Primary: **raise-line variety + truthful memory at zero outcome
delta** — per leg stagings, distinct exact lines, max line
share, consecutive-verbatim count (within seed, staging order),
memory-eligible stagings (prior outcome expired), memory-worded
lines by tier, truth-audit pass rate. Co-primary identity.
Wall both legs (national/table-where-observed/wins, wave4/5,
median/max survival, lost, max standing, max links).

Strip: delete `mode`/`leg`/`raisevoiceEnv`; deep-delete every
`expiredCount` key (the §2 counter, after-leg only); in
`secondlinkEvents` replace raise line texts (stage-event line,
tick pre/postRaises lines) with `<RAISEVOICE>` (day/vid/village/
prior-record counts exact); in `sysSays` replace the exact
raise-line substring where a captured raise line appears
verbatim inside a sysSay line. Everything else incl `seq`
byte-identical. Any other diff = identity breach, investigated
same-run, never silently stripped wider.

## 5. Frozen bars (pooled 16; miss = NO-GO, no re-scoring)

- INSUFFICIENT: pooled before stagings <40 OR after
  memory-eligible stagings <8 ⇒ INSUFFICIENT-DATA, never GO
  (enablement §2).
- VARIETY: stagings after == before (total + per seed);
  distinct after ≥ 1.5× distinct before; max share after
  ≤12% AND < max share before; consecutive-verbatim after == 0
  (and same-raiser-same-village consecutive verbatim == 0).
- MEMORY/TRUTH (100% audit): every memory-worded line's pair
  prior record is truly `expired` (tier-1 count==1, tier-2
  count≥2, any numeral == counter); every refused-worded line's
  prior is truly `refused`; no fresh line claims a prior ask;
  ≥80% of memory-eligible stagings carry memory wording;
  memory-worded lines ≥8 pooled.
- IDENTITY 16/16 modulo §4 strip (pilot 8/8).
- GUARDRAILS wins/national/wave5 ≥ before−1, median ≥ before−5d,
  lost ≤ before+1 (zero-delta expected by construction).
- SENSE: read every distinct after line; coherent, named,
  how-true, escalation reads like a person who remembers being
  ignored — not a nag script, no robotic repeat.
- Validity: exact seed sets, arm/policy/env labels, capture
  completeness (sysSays == sysSayCalls), 0 instrument errors,
  allFights every file.
- PANEL §15 attached, zero-delta expected on observed metrics;
  telemetry vs scale-wall baseline attempted, recorder-refusal
  verbatim if so, baseline not re-seeded.
- GO = not insufficient + variety + memory/truth + identity +
  guardrails + sense + validity.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-raisevoice-b.js`, encounter-gear fixture (geared
scholar + party, Steve 2026-11-13), full src/js index order
minus DOM-only, Math.random seeded before eval, never stub
Game.save: (a) staged raises across how/tier until all 6
variants per pool seen (or ≥5 + deterministic search recorded),
variant 0 = old verbatim in fresh pools; (b) truth: tier lines
only under true prior expired/refused records, numerals exact,
legacy no-count record = tier-1; (c) counter: expire increments,
accept/refuse reset, `RAISEVOICE=0` writes no counter and
serves byte-exact old lines/pick; (d) no RNG draws in pick,
deterministic re-stage, consecutive-verbatim guard; (e)
mechanics unchanged voice on/off (staging gates, cooldown,
expiry, accept→proposeLink, decline) + broken controls
(memory line under fresh record caught by audit replica;
counter read by nothing but voice — grep assertion).
Analyzer selftest: verbatim-after NO-GO, thin INSUFFICIENT,
identity breach, untruthful memory line. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-raisevoice-b`.

## 7. Residuals named up front

Bond-proposal opener voice, link-accept/decline replies
(decline is one verbatim line), village-link idea lines —
untouched, filed for coordinator. Metric review in evidence.
Convergence reported in evidence.
