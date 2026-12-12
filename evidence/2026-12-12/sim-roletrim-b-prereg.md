# sim-roletrim-b — prereg (role sub-menu trim protection + vacancy re-test)

Loop B arm sim-roletrim-b, run fleshout-loop-b-20261212T0430Z,
axis winnability-chain / conversation policy. Worktree
`sim-roletrim-b`, base `d0636fe03`. Canon read first
(`docs/CANON.md` skim), then `docs/CONVERSATIONS.md`,
`docs/MEASUREMENT.md` §§9–12,14–15, and
`evidence/2026-12-12/sim-rolevacancy-b.md` + its prereg in
full. Sibling arms untouched: Loop A 0515Z scale-onramp
(`win-plan.js`, bands 206101–116/207101–116) — this arm
touches only `src/js/party-formal.js` (menu construction)
plus its own instruments/proof; zero policy change.

## 1. Substrate finding + question

sim-rolevacancy-b was **NO-GO killed-at-pilot**, legs
byte-identical, healer **1.6% (5/313)** vs frozen ≥8%, because
`party_rolepick:healer` was offered in **3/40 rolepick menus
and 0/27 medical-person menus** (diagnostic seed 205104;
scout 40/40). Mechanism: `partyConvoChoices`
(party-formal.js) splices each of the five role picks in at
index 1 in point/healer/carrier/talker/scout order, so the
surviving order is scout/talker/carrier/healer/point, and the
MAXC trim (displacing from the end, skipping only
`leave`/`ask:others`) eats healer and point first in long
menus. Taxonomy: **SUBSTRATE-MISSING** — the vacancy picker
(+60 unheld healer + medical fit, layered `ROLEFIT=1`,
proof 96/96) is field-untested, not concept-dead.

Question: **does protecting the five role sub-menu picks
from MAXC trim — block survives, only recoverable small-talk
choices displaced, consequential choices never displaced —
stage healer in (nearly) every rolepick menu, and with
`ROLEFIT=1 ROLEVACANCY=1` on both legs lift healer share to
≥8% while keeping variety, coherence, filler, and all
conversion/lives guardrails?** Sole variable is the trim
protection; staffing rules are identical both legs, so this
isolates menu construction given vacancy staffing.

## 2. Build (frozen scope) [needs-eyes]

`src/js/party-formal.js` `partyConvoChoices` only. New gate
**`ROLETRIM`**, opt-in at build (`=== '1'`; browser has no
`process.env`, so unset = off until enablement flip):

- **Unset/`=0`/other = exact old behavior byte-for-byte**
  (same splice-at-1 loop, same trim victims; proof-pinned
  incl. the long-menu healer-eaten case).
- **Gate on + role sub-menu pending** (the five
  `party_rolepick:*` items): insert the five as a **block at
  index 1 in PARTY_ROLES order**
  (point/healer/carrier/talker/scout — menu reads in the
  order the spoken list names them), skipping any already
  present, then trim from the end down to MAXC displacing
  **only allowlisted recoverable small talk**:
  `recap`, `silence`, `agree`, `joke`, `goon`, `subject`,
  `dlg:more`, `dlg:subject`, `theorize`, `dlg:theorize`,
  `observe`, `compare_maps`, and `ask:*` topics **except**
  `ask:others` (existing r59 protection kept).
- **Never displaced (audit, proof-pinned):** the five role
  picks themselves; `leave`; `ask:others`; `ans:*` (a spoken
  question owns its answers); `teach`; `link:*`
  (accept/decline a raise); and by allowlist construction
  every other consequential/earned verb (`invite_party`,
  `dlg:commit/invite/stay/heed/favor_*`, `betrayal:*`,
  `trade`, `offer_help`, skill lessons, `menu:more`, …) —
  anything not on the allowlist is protected. If no
  allowlisted victim remains, the menu keeps extra rows
  past MAXC rather than eating a protected choice (same
  precedent as ask-others protection; reactive menus already
  vary MAXC, paging/display-safe). Player-visible menu
  change ⇒ `[needs-eyes]` on the build commit.
- **Gate on + any other item** (`party_name`,
  `party_namepick:*`, `party_role` opener): exact old path,
  unchanged. No RNG, no new inputs, no scoring change,
  nonverbal guard untouched.

**Enablement (frozen):** pooled GO ⇒ flip **`ROLETRIM`
only** to default-ON (`!== '0'`; `=0` exact old; browser
unset = on) in this branch before landing, stated in
evidence. **`ROLEFIT`/`ROLEVACANCY` defaults do NOT flip**
— they stay opt-in (`=== '1'`); this arm judges menu
construction, and the staffing stack's enablement needs its
own pooled verdict as a stack (the menu fix stands alone
for human players regardless of sim staffing policy).
NO-GO / killed-at-pilot ⇒ `ROLETRIM` stays opt-in.

## 3. Instrument (frozen shape)

Clone predecessor instruments with `-roletrim-b` names,
originals untouched:

- Driver `scripts/roletrim-field-driver-b.js` (clone of
  `rolevacancy-field-driver-b.js`): arm `roletrim-b`, prefix
  `roletrim-b`, sole variable `ROLETRIM` (before/control
  `ROLETRIM=0`, after/treatment `ROLETRIM=1`; guards refuse
  other combos). **`ROLEFIT=1 ROLEVACANCY=1` BOTH legs**
  (vacancy staffing present both legs — the re-test).
  Isolation pins explicit BOTH legs: `TURNPICK=0
  ENDFILLER=0 ROLEPICK=0 ACCEPTFLOOR=0 ACCEPTRATION=0`.
  `COMPETENT_TALK`/`RAISER_SEAT` UNSET both legs. All other
  substrate pins byte-preserved (census ON, capture cap
  250,000 both legs, TIERSTRIKE/GEARACCESS/HOLDERLAUNCH/
  PARTYSTART/SENSEEXPED/SPEARGATE/BOWOPEN/VETREENGAGE/
  PARTYSIZE4/FLEEREPAIR2/FIGHTALLY2 `=1`, FLEESTAY=narrow,
  LEADSHIELD=0, funnel recorders, table observation,
  fit-input recorder on every rolepick event both legs).
- **Offered-choice census (new co-primary recorder, both
  legs identical, recorder-only):** driver tracks the union
  of `convoChoices` ids offered to each vid since that vid's
  last non-navigation turn (paging `menu:more` unions pages,
  matching what the picker sees), and stamps it as
  `offeredIds` on each `party_rolepick:*` convoTurn event.
  Analyzer derives, per leg: rolepick menus (rolepick events
  with `offeredIds`), healer-offered share overall and in
  medical-person menus (medical = predecessor definition:
  occupation list OR tend ≥1.3, from recorded fit inputs),
  per-role offered counts. Validity: every rolepick event
  carries `offeredIds` containing the picked id.
- Analyzer `scripts/analyze-roletrim-b.js` (+`--selftest`
  broken controls incl. offered-share miss): predecessor
  census/coherence/filler/guardrails/wall + offered census +
  env-label validity (rolefit `1`/`1`, rolevacancy `1`/`1`,
  roletrim `0`/`1`, turnpick/endfiller/rolepick/
  acceptfloor/acceptration `0` both).
- Panel builder clone `scripts/build-roletrim-b-panels.js`;
  proof `scripts/test-roletrim-b.js` (§6).

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 209101–209108; confirm
  209109–209116 only if pilot extension rule (§5) met;
  judged pooled 16, else pilot-only NO-GO/killed-at-pilot.**
  Band freshness verified this run BEFORE corpus:
  whole-token grep `20910[1-9]|20911[0-6]` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`,
  `sim-findings.md`, `convergence-tracker.md`, and
  `hidden_files/lever-claims/` → **zero hits** (208101–108
  taken by journey r349 on this base; 206/207 Loop A live;
  205 rolevacancy, 204 acceptration). Heartbeat attempt
  stalled on registry lock >120s (noted, not blocking).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon rationale: first-link
  + national + seat window and the long conversation tail
  where rolepicks accumulate, §10). Sole variable:
  `ROLETRIM=0` vs `=1` under `ROLEFIT=1 ROLEVACANCY=1`.
- Pool sizing (§14b): predecessor pilot 313 rolepicks / 8
  seeds, medical persons 8.6% of picks, healer unheld
  308/313. Count bars ≥100 pilot / ≥200 pooled sit inside
  the pool. Healer ≥8% requires converting most
  medical-person picks once healer is actually offered
  (+60 vacancy term, proof-verified decisive) plus
  continuity re-staffing. Offered-share bars (§5) are
  mechanism bars: block protection should stage healer in
  ~100% of rolepick menus; ≥90% allows recorder/paging
  slack without letting a half-fix pass.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Co-primaries:** (a) offered-choice census — treatment
healer-offered share in rolepick menus and in medical-person
rolepick menus; (b) treatment rolepick census — distinct
roles, max share, count, healer share — plus fit-coherence.
Filler share, raise acceptance, national/second-link as
predecessor.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  **healer-offered ≥90% of rolepick menus AND ≥90% of
  medical-person menus** (if medical menus = 0, extension
  fails as substrate-absent, named) AND distinct **≥3** AND
  max share **≤60%** AND count **≥100** AND **healer share
  ≥8%** AND fit-coherence **≥70%** AND pilot guardrails
  hold AND validity clean (capture cap rule included).
  Instrument validity failure ⇒ STOP, no confirm spend.
- **GO (pooled 16):** healer-offered **≥90% / ≥90%**
  (overall/medical) AND distinct **≥3** AND max share
  **≤60%** AND count **≥200** AND healer share **≥8%** AND
  fit-coherence **≥70%** AND filler **≤ control +3pp** AND
  guardrails hold AND validity clean. GO pilot-only not
  claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **deaths pooled
  ≤ control +10%**. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment rolepick count <200 pooled
  (or <100 pilot) ⇒ INSUFFICIENT-DATA / extension miss.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `roletrim-b`, policy risk-aware, censusEnv `1`, rolefitEnv
  `1` both, rolevacancyEnv `1` both, roletrimEnv `0`
  control / `1` treatment, turnpick/endfiller/rolepick/
  acceptfloor/acceptration `0` both, talk/raiser env null
  both, capture complete at cap 250,000, 0 instrument
  errors, table fields present; rolepick events carry fit
  inputs AND `offeredIds` containing the picked id.
- **SENSE:** sittings quoted verbatim both legs; treatment
  judged honestly — a medical person staffed healer when
  healer was unheld (quoted, menu shows all five roles), a
  non-medical person NOT forced healer, staffing reads as
  judgement not roulette, same person keeps a fitting role
  across sittings. Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal expected/named verbatim if so, baseline
  not re-seeded, LOUD lines investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/deaths both legs, every report.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING if
  healer-offered <90% despite protection (block still not
  staged — mechanism wiring) or medical menus ≈0;
  CONCEPT-DEAD if offered ≥90% and healer ≥8% and
  variety/coherence met but guardrails breach (deliberate
  staffing itself costs conversion/lives); healer miss with
  offered ≥90% and medical cell present = vacancy mechanism
  failure in the field, named as such (picker finally
  tested and found wanting).

## 6. Proof plan

`scripts/test-roletrim-b.js`, pre- and post-corpus (and
post-flip if GO): gate semantics (opt-in `=== '1'`; unset/
`=0`/other exact old incl. long-menu healer-eaten fixture
byte-identical id order); gate-on long menu ⇒ all five role
picks present in PARTY_ROLES order, only allowlisted small
talk displaced; consequential fixture (`ans:*`, `teach`,
`link:accept`, `link:decline`, `invite_party`, `leave`,
`ask:others`, `menu:more`) ⇒ none displaced, menu may
exceed MAXC; short menu unchanged apart from block order;
already-present pick not duplicated; namepick/opener paths
exact old under gate on; nonverbal sitting offers no role
picks either gate; no RNG draws in partyConvoChoices;
staged encounter-gear fixture — geared scholar WITH PARTY
(Steve 2026-11-13), medical party member, long real menu:
gate off healer trimmed (or menu shape recorded honestly if
real menu is short), gate on all five offered and vacancy
staffing picks healer in real context, raise still answered
(`link:accept` survives). Analyzer `--selftest` broken
controls (offered-share miss, healer-share miss, max-share
miss, coherence miss, count miss, filler breach, deaths
breach, validity labels incl. roletrim/rolevacancy env).
Inherited `test-rolevacancy-b.js` + `test-rolefit-b.js`
green. Node harness: eval FULL `src/js` in index.html order
minus DOM-only, seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-roletrim-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did offered-share + healer share measure
deliberate staffing, or menu construction again? Did trim
protection cost variety, coherence, filler, conversion, or
lives vs vacancy-with-trim? Convergence: converging |
converged | parked | killed-at-pilot.
