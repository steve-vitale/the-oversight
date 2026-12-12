# sim-combofill-b — prereg (ranked picker + end-on-filler combined)

Run Loop B arm sim-combofill-b, axis winnability-chain (2330Z named
successor blank from sim-endfiller-b). Worktree `sim-combofill-b`,
base HEAD `9a85c5723` (endfiller evidence tip). **Policy-side only**
(`scripts/policies/competent.js` gates already landed opt-in);
zero `src/js` unless enablement flip (below). Canon read first
(`docs/CANON.md` skim), then `sim-endfiller-b.md` +
`sim-turnpick-b.md` and their preregs. No canon doc covers bot
sitting length / turn-picking; this arm invents no canon and
changes no dialogue mechanics — only which offered choice the
competent policy takes and when it stops taking turns.
Heartbeat attempt at start stalled under load (timed out ~120s);
noted, not blocking, retry during run.

## 1. Substrate finding + question

Filler share = (recap+silence+`menu:more`) / convoTurns.
Control ~40–42% (turnpick control 39.9%, endfiller control
42.0%). Ranking alone (`TURNPICK=1`): **35.3%**, killed-at-pilot
— recap is menu exhaustion, sitting outlives substance.
End-on-filler alone (`ENDFILLER=1`): **30.7%** vs 42.0%
(−11.3pp, bar ≤20%/−12pp), killed-at-pilot — 983/1,153 remaining
recap/silence were mid-sitting `live[0]` fallthrough followed by
substance later in the same sitting, where end-on-filler by
construction never fires. Each lever addresses the half the
other misses: ranking skips mid-sitting filler, end-on-filler
cuts the tail.

Question: **does `TURNPICK=1` + `ENDFILLER=1` combined cut
filler share to ≤20% and ≥12pp below both-off control and raise
entropy, WITHOUT starving raise acceptance / national
conversion or raising deaths >10%?** Sole variables: control
`TURNPICK=0 ENDFILLER=0` (both exact old), treatment
`TURNPICK=1 ENDFILLER=1`. Talk/raiser default-ON substrate both
legs. Enablement rule (frozen): pooled GO ⇒ flip BOTH defaults
in competent.js to `!== '0'` (`=0` exact old), update proofs,
commit in this branch; NO-GO/killed-at-pilot ⇒ both stay opt-in
`=== '1'`, no default change, evidence still lands.

## 2. Build (frozen scope)

No new lever code at build: both levers already in
`scripts/policies/competent.js` opt-in (`turnpickOn()` /
`endfillerOn()` `=== '1'`; pending-raise guards on paging
shortcut and on ending; no RNG). Instruments forked minimally
from endfiller lineage, renamed `*combofill*`:
- Driver `scripts/combofill-field-driver-b.js`: arm/mode/prefix
  `combofill-b`; guards refuse any combo except before
  `TURNPICK=0 ENDFILLER=0` / after `TURNPICK=1 ENDFILLER=1`;
  `COMPETENT_TALK`/`RAISER_SEAT` UNSET both legs; census+capture
  ON (cap 60,000); substrate pins otherwise byte-preserved.
- Analyzer `scripts/analyze-combofill-b.js` (+`--selftest` with
  broken controls): turn census (share/distinct/entropy/top,
  recap+silence, rolepick census document-only), sittings,
  raise funnel, wall both legs, frozen bars below, validity
  (arm `combofill-b`, env labels exact per leg).
- Panel builder `scripts/build-combofill-b-panels.js` (clone of
  endfiller pattern, §15); proof `scripts/test-combofill-b.js`:
  staged encounter-gear fixture (geared scholar + party, Steve
  2026-11-13, never fresh solo) showing combined sitting ends
  on filler-only AND ranked picker skips mid-sitting filler;
  both `=0` exact old; no RNG. Inherited `test-turnpick-b.js`
  + `test-endfiller-b.js` must stay green (adjust only if a GO
  default flip requires, saying so).

## 3. Design + sizing + substrate

- **Band 196101–196116.** Pilot paired 8 (196101–196108),
  confirm 196109–196116 only if pilot extension rule (§4) met;
  judged pooled 16, else pilot-only NO-GO/killed-at-pilot.
  Freshness: coordinator whole-token verified fresh vs
  `evidence/*.md`; re-verified here: whole-token grep
  `19610[1-9]|19611[0-6]` over `evidence/` `*.md` → 0 hits;
  `196101|196116` over `docs/ scripts/` `*.md` → 0 hits.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon: first-link + national +
  seat window; filler share needs the long conversation tail).
- Pool sizing (§14b): control ~40–42%; endfiller alone removed
  tail recap/silence 2,250→1,153 (pilot) leaving mid-sitting
  fallthrough 983; ranking alone cut silence/menu but not
  recap. Combined addressable pool is both halves; GO ≤20% /
  −12pp is the same bar endfiller pilot missed by 0.7pp on
  share-delta and 10.7pp absolute — combined must do
  materially better than either alone, not merely repeat it.

## 4. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: pooled recap+silence+menu:more share of convoTurns**
(all-run, both legs same census). Co-primary: distinct kinds +
Shannon entropy (bits); recap+silence count (mechanism); raise
acceptance (post-first accepted); national + second-link.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  share **≤20%** AND **≤ control −12pp** AND pilot guardrails
  hold (below, n=8). Else NO-GO killed-at-pilot, confirm NOT
  run. Instrument validity failure ⇒ STOP, fix, re-run pilot
  same seeds.
- **GO (pooled 16):** share **≤20%** AND **≤ control −12pp**
  AND entropy **≥ control +0.10 bits** AND distinct kinds
  **≥ control −5** AND treatment recap+silence **≤50% of
  control** AND guardrails hold AND validity clean. GO
  pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d, post-first
  raise accepted ≥ control −3, **deaths pooled ≤ control
  +10%**. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment convoTurns <2,000 pooled (or
  <1,000 pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm `combofill-b`,
  policy risk-aware, censusEnv '1', control turnpickEnv '0' /
  endfillerEnv '0', treatment both '1', talk/raiser env null
  both legs, capture complete (sysSays length == sysSayCalls,
  cap 60,000), 0 instrument errors, table fields present.
- **SENSE:** sittings quoted verbatim both legs; judge
  robotic/repeated talk (SENSE-TESTING LAW); refusal spam
  ≤2/seed-day. Rolepick census reported document-only (prior:
  100% scout both legs — separate blank, do not fix here).
- **WALL:** national / table offered+sat (full/lesser) / wins /
  wave-4 / wave-5 / median survival / lost / deaths / raise
  accepted, both legs, every report.
- **PANEL:** balanced panel (§15, `scripts/balance-panel.js`
  compare) attached; evidence, never judge. Telemetry vs
  scale-wall baseline attempted
  (`scripts/telemetry-check.js --baseline
  ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
  --current '<perseed glob>' --metrics
  national,table,wins,exiled`); LOUD lines reported,
  recorder-refusal verbatim if so, baseline NOT rolled.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if share doesn't
  move despite ends firing + ranking active; SUBSTRATE-MISSING
  if filler-only menus / ranking path never fire;
  METRIC-BROKEN only with named mechanism. Guardrail breach
  with share GO = NO-GO (variety bought with conversion/lives).

## 5. Proof plan

`scripts/test-combofill-b.js` per §2, pre- and post-corpus (and
post-flip if GO); analyzer `--selftest` with broken controls
(share miss, entropy miss, deaths breach, validity label).
Inherited `test-turnpick-b.js` + `test-endfiller-b.js` re-run.
No concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-combofill-b`
if jest needed. Seeds in small parallel batches (≤4).

## 6. Metric review placeholder

Filled in evidence: did share+entropy measure people-like talk
or just sitting mechanics? Did combined levers cost
trust/conversion or lives? Convergence: converging |
converged | parked | killed-at-pilot.
