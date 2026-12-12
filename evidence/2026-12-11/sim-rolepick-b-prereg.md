# sim-rolepick-b — prereg (party role-pick variety)

Loop B arm sim-rolepick-b, axis winnability-chain / conversation
policy monotony (successor blank named by sim-endfiller-b +
sim-turnpick-b). Worktree `sim-rolepick-b`, base HEAD `9a85c5723`
(endfiller evidence tip). **Policy-side only**
(`scripts/policies/competent.js`, pickTalkChoice/rolepick region);
zero `src/js` — `party-formal.js` menu order is NOT touched (this
is policy monotony, not game menu design); sibling arm
sim-combofill-b owns the competent.js defaults region + the
TURNPICK×ENDFILLER combination, so this arm isolates ROLEPICK with
`TURNPICK=0 ENDFILLER=0` in BOTH legs. Canon read first
(`docs/CANON.md` skim), then `sim-endfiller-b.md` (rolepick census)
+ `sim-turnpick-b.md`. No canon doc covers bot role assignment;
this arm invents no canon and changes no dialogue mechanics — only
which offered `party_rolepick:*` choice the competent policy takes
when it would take one anyway. Party roles themselves are game
canon (`src/js/party-formal.js` PARTY_ROLES: point, healer,
carrier, talker, scout — "roles, not classes; declared, distinct,
one of each"; assignRole hands a held role over).

## 1. Substrate finding + question

Field corpora: `party_rolepick` is **100% scout** — endfiller legs
282/282 control + 332/332 treatment; turnpick treatment 447
rolepicks, all scout. Mechanism: the default picker
(`pickTalkChoice`, TURNPICK off) prefers ans > teach > gq > ask,
then falls through to `live[0]`; the role sub-menu items are
spliced into the menu in PARTY_ROLES order, each at index 1, so
scout (last spliced) sits first among rolepicks and wins every
fallthrough. A scholar staffing a party who makes every single
person the scout — hundreds of times, reassigning the same role —
does not read like a person. Roles are promises with real fight
effects (point +3 strike, healer +6 heal, …), so always-scout
also leaves the other four role effects unexercised by the policy.

Question: **does deterministic rotation among the offered roles,
when the picker would take a rolepick anyway, produce varied role
assignment (distinct ≥3, no role >60%) at field volume, WITHOUT
raising filler share or breaching conversion/lives guardrails?**
Gate `ROLEPICK`: control `=0` (exact old), treatment `=1`
(opt-in build); unset also exact old at build. Enablement rule
(frozen): pooled GO ⇒ flip default to `!== '0'` (=0 exact old) in
this branch before landing; NO-GO/killed-at-pilot ⇒ stays opt-in
(`=== '1'`), evidence still lands.

## 2. Build (frozen scope)

`scripts/policies/competent.js` only, pickTalkChoice region:
- `rolepickOn()` gate (opt-in `=== '1'` at build),
  `isRolepickChoice(id)` = `party_rolepick:` prefix.
- `pickTalkChoice` becomes a thin wrapper over the existing picker
  body (renamed `pickTalkChoiceBase`, byte-preserved logic): if
  ROLEPICK is on AND the base pick is a `party_rolepick:*` choice
  AND ≥2 rolepick choices are live (unseen, non-structural), pick
  deterministically among the live rolepicks by hash of
  `seen.__salt` (who + day + sitting, the TURNPICK rotation salt)
  + count of rolepicks already taken this sitting + offered role
  ids. NO RNG draws. In every other case the base pick is returned
  untouched — ans/teach/gq/ask/link:accept priorities, TURNPICK
  ranking, paging, seen/no-repeat, 5-turn cap all unchanged;
  non-rolepick choices are never displaced by a rolepick.
- Sensible-rule note, stated plainly: the picker receives only
  (choices, seen) — no Game/vid/party context is cheaply available
  in it, so this is **pure deterministic rotation**, not
  person-fit staffing. The one staffing-sensible rule that IS
  available is already inherent: `seen` excludes roles already
  picked this sitting from the live set, so rotation never
  duplicates a role within a sitting. Whether varied-but-unfitted
  assignment reads like a person is a sense-test question (§5),
  answered honestly from quoted sittings.
- Export `rolepickOn`, `isRolepickChoice`.

Known cost surface, named pre-run: varied roles change fight
effects (point/healer/carrier/talker bonuses replace scout's
road-warning) and assignRole handovers reshuffle who holds what;
downstream divergence can move deaths/conversion either way.
Guardrails (filler share, raise accepted, national, wins, deaths)
judge it. No compensating change in this arm.

## 3. Instrument (frozen shape)

- Driver: clone `scripts/endfiller-field-driver-b.js` →
  `scripts/rolepick-field-driver-b.js`; arm/mode/file-prefix
  renamed (`rolepick-b`); sole variable `ROLEPICK` (before/control
  `=0`, after/treatment `=1`; guards refuse other combos;
  `TURNPICK=0` and `ENDFILLER=0` explicit BOTH legs, recorded as
  `turnpickEnv`/`endfillerEnv`/`rolepickEnv`; `COMPETENT_TALK`/
  `RAISER_SEAT` UNSET both legs). Capture cap 60,000 (endfiller
  lineage; capture completeness is a validity bar). Everything
  else byte-preserved (substrate pins, census ON, capture ON,
  funnel recorders, table observation).
- Analyzer `scripts/analyze-rolepick-b.js` (+`--selftest` with
  broken controls): endfiller lineage (secondlink
  summarize/classify required, not copied) + turn-kind census
  (filler share, distinct, entropy, top kinds) + rolepick census
  (per-role counts, distinct roles, max role share, rolepick
  total — the primary), sittings, raise funnel, wall both legs,
  frozen bars, validity.
- Panel builder clone of endfiller pattern
  (`scripts/build-rolepick-b-panels.js`); proof
  `scripts/test-rolepick-b.js` (gate semantics; varied picks
  across salts with all five roles offered; `=0`/unset exact old
  first-role (scout fallthrough); non-rolepick choices untouched
  — ans/teach still win over rolepicks under `=1`, single
  rolepick returned as-is, seen role never re-picked; no RNG;
  staged encounter-gear fixture — geared scholar + party, Steve
  2026-11-13 — real verbs: `ROLEPICK=1` held sitting still
  answers staged raise `link:accept`, ordinary sitting takes
  substantive turns).

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 197101–197108; confirm 197109–197116
  only if pilot extension rule (§5) met; judged pooled 16, else
  pilot-only NO-GO/killed-at-pilot.** Freshness re-verified this
  run: whole-token grep `19710[1-9]|19711[0-6]` over
  `evidence/ docs/ scripts/` `*.md` → **0 hits**; convergence
  tracker + sim-findings → 0 hits; lever-claims → only this run's
  own claim (`fleshout-loop-b-20261212T0130Z.json`). Coordinator
  whole-token verification concurred.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (turnpick/endfiller horizon: contains
  first-link + national + seat window and the long conversation
  tail where rolepicks accumulate, §10). Substrate pins identical
  both legs, exactly endfiller driver guards (census ON,
  TIERSTRIKE/GEARACCESS/HOLDERLAUNCH/PARTYSTART/SENSEEXPED/
  BOWOPEN/SPEARGATE/VETREENGAGE/PARTYSIZE4/FLEEREPAIR2/
  FIGHTALLY2 `=1`, FLEESTAY=narrow, LEADSHIELD=0) plus this arm's
  isolation pins `TURNPICK=0 ENDFILLER=0` both legs. Sole
  variable: `ROLEPICK=0` vs `=1`.
- Pool sizing (§14b): endfiller pilot rolepick volume was
  282–332 per 8 seeds on this substrate class; pilot count bar
  ≥50 and pooled ≥100 sit far inside the expected pool, so a miss
  is mechanism/substrate signal, not under-powering. Rotation
  over 5 offered roles should land max share near ~20–35% if
  salts vary; the ≤60% bar demands real variety without demanding
  uniformity (menus do not always offer all five unseen).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: treatment rolepick census — distinct roles picked, max
single-role share of rolepicks, rolepick count** (all-run, both
legs same census; control expected 1 distinct / 100% scout).
Co-primary: filler share (recap+silence+`menu:more` / convoTurns);
raise acceptance (post-first accepted); national + second-link
seeds.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct roles **≥3** AND max role share **≤60%** AND rolepick
  count **≥50** AND pilot guardrails hold (below, n=8).
  Instrument validity failure ⇒ STOP, fix, re-run pilot same
  seeds.
- **GO (pooled 16):** treatment distinct **≥3** AND max share
  **≤60%** AND rolepick count **≥100** AND filler share
  **≤ control +3pp** AND guardrails hold AND validity clean. GO
  pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥ control −1,
  second-link ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted ≥
  control −3, **deaths pooled ≤ control +10%** (turnpick lesson).
  Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment rolepick count <100 pooled (or <50
  pilot) ⇒ INSUFFICIENT-DATA / extension miss, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** as endfiller §5 (residual
  0, census contiguous ≥ gameDays−2, exact seed sets, arm
  `rolepick-b`, policy risk-aware, censusEnv '1', control
  rolepickEnv '0' / treatment '1', turnpickEnv '0' and
  endfillerEnv '0' both legs, talk/raiser env null both legs,
  capture complete — sysSays length == sysSayCalls, cap 60,000 —
  0 instrument errors, table fields present).
- **SENSE:** sittings quoted verbatim both legs; treatment role
  assignment judged honestly — does varied assignment read like a
  person staffing a party, or like a roulette wheel (pure
  rotation, no person-fit — §2)? Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  reported verbatim if so, baseline not re-seeded, LOUD lines
  investigated same-run.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if max share stays
  >60% despite rotation firing (salt collapse); SUBSTRATE-MISSING
  if rolepick count <50 pilot (menus stop offering rolepicks);
  METRIC-BROKEN only with named mechanism. Guardrail/filler
  breach with variety GO = NO-GO (variety bought with conversion,
  filler, or lives).

## 6. Proof plan

`scripts/test-rolepick-b.js` per §3, pre- and post-corpus (and
post-flip if GO); analyzer `--selftest` with broken controls
(max-share miss, count miss, filler breach, deaths breach,
validity label). Inherited `test-turnpick-b.js` +
`test-endfiller-b.js` re-run (picker-adjacent; their gate
assertions still hold — TURNPICK/ENDFILLER untouched; note
endfiller proof's analyzer import stays endfiller's). No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-rolepick-b`
if jest needed.

## 7. Metric review placeholder

Filled in evidence: did distinct/max-share measure people-like
staffing or just rotation mechanics? Did varied roles cost
conversion, filler, or lives? Convergence: converging |
converged | parked | killed-at-pilot.
