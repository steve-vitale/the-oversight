# sim-stackflip-b — prereg (ROLEFIT+ROLEVACANCY stack enablement confirm)

Loop B arm sim-stackflip-b, run fleshout-loop-b-20261212T0630Z,
axis winnability-chain / conversation policy. Worktree
`sim-stackflip-b`, base `54da0553a`. Canon read first
(`docs/CANON.md`), then `evidence/2026-12-12/sim-roletrim-b.md`
+ its prereg and `sim-defaulteq-b.md` in full. Sibling arms
untouched: Loop A sim-rangerstamp-a / sim-fragilesweep-a live —
this arm touches no win-plan/agency/firstcontact files, and
`src/js/` not at all; the only possible code change is the
two policy gates in `scripts/policies/competent.js` (plus
inherited proof gate assertions if the flip lands, §6).

## 1. Substrate finding + question

sim-roletrim-b pooled GO (band 209101–209116) flipped
`ROLETRIM` default-ON (house-pattern guard fixed, browser
unset = on) and explicitly deferred the staffing stack:
`ROLEFIT`/`ROLEVACANCY` in `scripts/policies/competent.js`
remain opt-in (`=== '1'`). sim-defaulteq-b then censused the
shipped default: rolepick **1,184/1,184 `party_rolepick:point`**
— menu fixed, staffing a point monoculture, because the
fit+vacancy stack never fires by default. Roletrim's field
numbers under isolation (`TURNPICK=0 ENDFILLER=0 ROLEPICK=0
ACCEPTFLOOR=0 ACCEPTRATION=0`, stack ON both legs): healer
offered 544/544 menus + 66/66 medical menus, healer share
14.2% (77/544), medical-person healer conversion 61/66
(92%), coherence 83.3%, filler +1.9pp vs trim control,
guardrails held.

Question: **on the real shipped-default substrate — ROLETRIM
unset (default ON) and conversation gates TURNPICK /
ENDFILLER / ACCEPTFLOOR / ACCEPTRATION unset (default ON),
NOT re-isolated with `=0` — does flipping the ROLEFIT +
ROLEVACANCY stack on (sole variable) staff roles by judgement
(healer share, medical conversion, variety, coherence) while
keeping filler, conversion, and lives guardrails, well enough
to ship the stack default-ON?** This judges the stack as it
would ship by default, unlike roletrim's menu isolation.

## 2. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 213101–213108; confirm
  213109–213116 only if pilot extension rule (§5) met;
  judged pooled 16, else pilot-only NO-GO/killed-at-pilot.**
  Band freshness verified this run BEFORE corpus: whole-token
  grep `21310[1-9]|21311[0-6]` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`,
  `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` → **zero hits except this
  run's own claim file** (fleshout-loop-b-20261212T0630Z.json,
  which names the band). 211/212 Loop A live, 210 defaulteq/
  journey r350, 209 roletrim, 208 journey r349.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon: first-link + national
  + seat window and the long conversation tail where
  rolepicks accumulate, MEASUREMENT §10).
- **Substrate = current defaults as shipped, both legs:**
  `ROLETRIM`, `TURNPICK`, `ENDFILLER`, `ACCEPTFLOOR`,
  `ACCEPTRATION`, `ROLEPICK` (opt-in, default off),
  `COMPETENT_TALK`, `RAISER_SEAT` all **UNSET** (labels
  `null` in every record). Runs under `env -i` discipline
  (only PATH/HOME + named pins passed) so unset is truly
  deleted, never blank (`=''` reads ON for `!== '0'` gates —
  defaulteq pin). All other substrate pins byte-preserved
  from roletrim lineage: census ON (`SECONDLINK_CENSUS=1`),
  capture cap 250,000 both legs, `TIERSTRIKE=1 GEARACCESS=1
  HOLDERLAUNCH=1 PARTYSTART=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1`, `FLEESTAY=narrow`, `LEADSHIELD=0`, funnel
  recorders, table observation, fit-input + offered-choice
  recorders on every rolepick event both legs; every other
  predecessor unset-guard preserved verbatim.
- **Sole variable:** control `ROLEFIT=0 ROLEVACANCY=0`
  (exact shipped-default staffing today, spelled `=0`) vs
  treatment `ROLEFIT=1 ROLEVACANCY=1`. Driver guards refuse
  every other combination (incl. split stack, spelled
  substrate gates).
- Pool sizing (§14b): defaulteq default substrate produced
  1,184 rolepicks / 16 seeds (~74/seed) vs roletrim isolation
  544/16; count bars ≥100 pilot / ≥200 pooled sit well inside
  the expected pool either way. Medical persons were 12.1%
  of roletrim treatment picks (66/544); medical conversion
  bar (§5) is set at ≥70%, discounted from roletrim's 92%
  (61/66) because the default substrate changes who is seated
  when (TURNPICK rotation, ACCEPT rationing, ENDFILLER
  endings): a fit-first non-medical healer can hold the role
  before a medical person is seated, and the vacancy term
  deliberately does not steal a held healer. 70% still
  requires the vacancy mechanism to convert most medical
  picks in the field; below that the stack is not doing the
  job it ships for.

## 3. Instrument (frozen shape)

Clone predecessor instruments with `-stackflip-b` names,
originals untouched (historical drivers frozen):

- Driver `scripts/stackflip-field-driver-b.js` (clone of
  `roletrim-field-driver-b.js`): arm `stackflip-b`, prefix
  `stackflip-b`, modes `before` (0/0) / `after` (1/1) /
  `equiv` (both unset, §6 equivalence leg only; guards
  refuse equiv spelling in before/after and vice versa).
  Substrate-gate guards inverted from roletrim isolation to
  shipped-default: ROLETRIM/TURNPICK/ENDFILLER/ACCEPTFLOOR/
  ACCEPTRATION/ROLEPICK must be UNSET both legs.
- Analyzer `scripts/analyze-stackflip-b.js` (+`--selftest`
  broken controls incl. medical-conversion miss, offered
  miss on either leg, equivalence divergence): predecessor
  census/coherence/filler/guardrails/wall + medical-person
  healer conversion (medical = predecessor definition:
  occupation list OR tend ≥1.3, from recorded fit inputs;
  conversion = medical picks staffed healer / medical picks)
  + offered census both legs + deaths both definitions
  (pooled total AND village-deaths/run, plus scholar-death
  subset reported) + env-label validity (rolefit/rolevacancy
  `0`/`1`, substrate six `null` both) + `--equiv` deep-equal
  compare dropping only env-label keys {mode, leg,
  rolefitEnv, rolevacancyEnv} at any depth.
- Panel builder clone `scripts/build-stackflip-b-panels.js`;
  proof `scripts/test-stackflip-b.js` (§6).

## 4. Enablement rule (frozen)

- **Pooled GO ⇒ flip BOTH gates default-ON in
  `scripts/policies/competent.js`** (`rolefitOn` /
  `rolevacancyOn`: `!== '0'`; `=0` exact old; update the
  gate comments to record this verdict), **THEN**
  default-equivalence leg: fresh pilot-8 pair post-flip,
  unset (`equiv`) vs `=1` (`after` re-run into equiv-ref
  dir, same anchor, no commit between the two legs),
  deep-equal dropping only env-label keys. **The flip only
  stands if equivalence passes 8/8; if equivalence fails,
  revert the flip and report FAIL loudly.** Inherited proof
  gate assertions updated to default-ON semantics in the
  flip commit (§6) so the proof suite stays green honestly.
- **NO-GO ⇒ both stay opt-in, no flip. Killed-at-pilot ⇒
  no confirm spend, no flip.**
- Policy-only flip: `competent.js` is not loaded by
  `index.html`, so no player-visible change and **no
  `[needs-eyes]`** (stated in evidence either way).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primaries:** treatment rolepick census (distinct roles,
max share, count, healer share), medical-person healer
conversion, fit-coherence; offered-choice census both legs
as substrate sanity; filler share co-bar; guardrails.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct **≥3** AND max share **≤60%** AND count **≥100**
  AND **healer share ≥8%** AND **medical conversion ≥70%**
  (medical picks = 0 ⇒ extension fails as substrate-absent,
  named) AND fit-coherence **≥70%** AND **offered
  healer-share ≥90% on BOTH legs** (overall and medical
  menus; medical menus = 0 on either leg fails extension)
  AND filler **≤ control +3pp** AND pilot guardrails hold
  AND validity clean (capture cap rule included).
  Instrument validity failure ⇒ STOP, no confirm spend.
- **GO (pooled 16):** distinct **≥3**, max **≤60%**, count
  **≥200**, healer **≥8%**, medical conversion **≥70%**,
  coherence **≥70%**, offered **≥90% both legs** (overall +
  medical), filler **≤ control +3pp**, guardrails hold,
  validity clean. GO pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **deaths pooled
  total ≤ control +10%** (village-deaths/run reported both
  definitions — pooled total and per-run mean, scholar
  subset named; the +10% rule binds the total, per-run is
  the same ratio at equal n and is reported, not separately
  judged). Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment rolepick count <200 pooled
  (or <100 pilot) ⇒ INSUFFICIENT-DATA / extension miss.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `stackflip-b`, policy risk-aware, censusEnv `1`,
  rolefitEnv/rolevacancyEnv `0` control / `1` treatment,
  roletrim/turnpick/endfiller/acceptfloor/acceptration/
  rolepick/talk/raiser env `null` both, capture complete at
  cap 250,000, 0 instrument errors, table fields present;
  rolepick events carry fit inputs AND `offeredIds`
  containing the picked id.
- **SENSE:** sittings quoted verbatim both legs; treatment
  judged honestly — role promises read as judgement (medical
  person staffed healer when healer unheld, quoted with menu;
  non-medical not forced healer; same person keeps a fitting
  role across sittings), control point-monoculture quoted as
  the shipped-default counterpoint. Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal reported as-is verbatim if so, baseline
  NOT rolled/re-seeded, LOUD lines investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/deaths both legs, every report. Shaped-
  substrate risk-aware villages (substrate pins on) — no
  organic-convergence claim.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING if offered
  <90% on either leg (menu substrate regressed under
  defaults) or medical picks ≈0; CONCEPT-DEAD if staffing
  bars met but guardrails breach (deliberate staffing itself
  costs conversion/lives on the default substrate); healer /
  conversion / coherence miss with offered ≥90% and medical
  cell present = stack mechanism failure in the field,
  named as such.

## 6. Proof plan

`scripts/test-stackflip-b.js`, pre- and post-corpus (and
post-flip if GO): gate semantics in whichever spelling is
current (pre-flip opt-in `=== '1'`: unset/`=0`/other off;
post-flip default-ON `!== '0'`: unset/`=1`/other on, `=0`
exact old — proof detects spelling from the gate functions
and pins the matching contract, naming which); `=0` exact
old staffing (point fallthrough under default menu order,
even with fit context, both gates `=0`); vacancy inert at
`ROLEFIT=0` regardless of ROLEVACANCY; no RNG draws in
picker path; staged encounter-gear fixture — geared scholar
WITH PARTY (Steve 2026-11-13), medical party member, real
menu: stack ON staffs medical member healer, stack `=0`
control staffs point (shipped-default monoculture), raise
still answered. Analyzer `--selftest` broken controls
(medical-conversion miss, healer miss, max-share miss,
count miss, coherence miss, filler breach, deaths breach,
offered miss either leg, validity labels incl. spelled
substrate gate, equivalence divergence). Inherited
`test-roletrim-b.js` + `test-rolevacancy-b.js` +
`test-rolefit-b.js` green pre-corpus; if GO flip lands,
the latter two's gate-semantics assertions are updated to
default-ON (`=0` exact old preserved; inert-without-rolefit
spelled `ROLEFIT=0` explicitly) in the flip commit and
re-run green — historical corpus drivers untouched. Node
harness: eval FULL `src/js` in index.html order minus
DOM-only, seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-stackflip-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did healer share + medical conversion
measure deliberate staffing on the shipped-default substrate,
or seating-order artefacts of TURNPICK/ACCEPT defaults? Did
the stack cost variety, coherence, filler, conversion, or
lives vs point-monoculture control? Convergence: converging |
converged | parked | killed-at-pilot.
