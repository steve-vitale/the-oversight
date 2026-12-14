# sim-rolevacancy-b — prereg (vacancy-aware staffing successor)

Loop B arm sim-rolevacancy-b, run fleshout-loop-b-20261212T0330Z,
axis winnability-chain / conversation policy. Worktree
`sim-rolevacancy-b`, base `8ed70fe6b` (sim-rolefit-b evidence tip).
Registration note (coordinator): first registration attempt timed
out mid-checkout and the reaper removed the partial tree;
re-registered clean on base `8ed70fe6b`. **Policy-side only**
(`scripts/policies/competent.js` ROLEFIT region only); zero
`src/js`. Canon read first (`docs/CANON.md`), then
`docs/CONVERSATIONS.md` (no role-assignment canon),
`docs/MEASUREMENT.md` §§9–12,14–15, and
`evidence/2026-12-12/sim-rolefit-b.md` + its prereg in full.
Sibling arms untouched: Loop A trickopen (`fieldFights.js`) +
firstcontact (`win-plan.js`); Loop B acceptration (competent.js
ACCEPTFLOOR region, may flip TURNPICK/ENDFILLER/ACCEPTFLOOR
defaults on master while this arm works) — explicit isolation
pins below keep this corpus isolated even if those defaults flip.

## 1. Substrate finding + question

sim-rolefit-b (person-fit assignment, `ROLEFIT=1`) was **NO-GO
killed-at-pilot** on one bar: assignment varied and coherent
(5 distinct, max 40.2% talker, count 311, fit-coherence 73.6%,
per-person modal 85.9%, filler +1.1pp, ALL guardrails held —
wins 8/8 = 8/8, lost 0 = 0, raise 29 vs 25) but **healer share
2.9% (9/311) vs frozen ≥8%**. Mechanism (evidence autopsy, not
pool): medical-occupation persons were 30/311 rolepicks (9.6%)
yet only 8/30 were assigned healer. Promise terms lock the
first assignment (continuity +18 for the role already held,
handover −18 for a role another holds); healer is rarely first,
and `villagerCompetence` tend does not recognize
pharmacist/dentist (tend 1.0, occupation-only +30). The picker
staffs *a* fitting role coherently; it does not staff *the
party's missing* role — there is no vacancy term. Blank 2 of
the rolefit evidence names the successor: **healer-vacancy
priority — unheld healer + medical fit overrides continuity**.
That is this arm. Taxonomy inherited: mechanism failure on the
healer co-bar, not concept-dead, not substrate-missing, not
metric-broken (8% sat inside the 9.6% medical pool share).

Question: **does a vacancy term layered on ROLEFIT — when
nobody holds healer and the person being staffed is medical,
healer wins over their continuity-locked role — lift healer
share to ≥8% while keeping variety (distinct ≥3, max ≤60%),
fit-coherence ≥70%, filler ≤ control +3pp, and all
conversion/lives guardrails?** Control is ROLEFIT itself
(`ROLEFIT=1`, gate off), so the sole variable is the vacancy
term, not fit-vs-scout (already judged).

## 2. Build (frozen scope)

`scripts/policies/competent.js` ROLEFIT region only. New gate
**`ROLEVACANCY`**, opt-in at build (`=== '1'`), layered on
ROLEFIT:

- **Inert without ROLEFIT (frozen, proof-pinned):**
  `ROLEVACANCY=1` with `ROLEFIT` unset/`=0` changes nothing —
  `seen.__fit` is stashed only under `rolefitOn()`, and the
  fit branch of `pickTalkChoice` requires `rolefitOn()`. The
  vacancy term lives inside `rolefitScores(fit)`, which the
  picker only consults on the ROLEFIT path.
- **Unset/`=0` = exact ROLEFIT behavior** (scores byte-identical
  to predecessor for every fit input; proof-pinned incl. the
  continuity-lock case below).
- **Vacancy term (frozen rule):** in `rolefitScores`, after all
  predecessor terms (competence, occupation, health, temper,
  promise +18/−18), add **+60 to `healer`** iff ALL of:
  1. `rolevacancyOn()` (`ROLEVACANCY === '1'` at build);
  2. **healer is unheld**: `fit.held.healer` is absent (the
     held map from `state.village.partyRoles`, printed on the
     role menu itself — perception-clean, same input as the
     predecessor promise terms). If another member holds
     healer, NO override and NO steal: the −18 handover term
     stands exactly as predecessor. If the person themselves
     holds healer, continuity +18 already applies and no
     vacancy term is added (not vacant).
  3. **medical fit**: occupation matches the predecessor +30
     healer list (nurse/medic/doctor/midwife/veterinarian/
     paramedic/pharmacist/dentist/physical therapy) **OR**
     tend competence **≥ 1.3**. Justification: the occupation
     list is the only channel that sees pharmacist/dentist
     (tend 1.0 — the named gap), so it must qualify alone;
     tend ≥1.3 additionally catches practiced tenders and
     tend-1.4 first responders outside the list (firefighter)
     while excluding the tend-1.2 tier (teacher/social worker —
     caring, not medical; social worker already gets +10
     healer fit and can still win healer on fit, just without
     vacancy priority). A cautious nurse (tend 1.4×0.9 = 1.26)
     is covered by the occupation channel.
  4. **guard — not hurt/sick**: `hp >= 50` AND not `sick`.
     The healer promise is physical ("carries the wounded,
     patches them up", party-formal.js); vacancy priority must
     not conscript a person who currently needs care
     themselves. Below the guard the person can still be
     assigned healer by ordinary fit — only the +60 override
     is withheld. Thresholds mirror the predecessor point/
     carrier hp<50 / sick penalties.
- **Magnitude +60 (frozen):** must override the worst
  continuity lock the autopsy named — medical person holding
  scout (+18) whose healer fit is occupation-only +30
  (pharmacist/dentist, tend 1.0) against a stacked alternative
  (occupation +25/+30, temper/health +13, continuity +18 ≈
  61): 30 + 60 = 90 clears it decisively, while staying a
  score term inside the existing near-top-band machinery (no
  hard-coded pick, seen-exclusion and non-rolepick priority
  untouched). A smaller term (+36, the autopsy's gap) would
  leave pharmacist-class cases inside the 6pt band against
  talker/carrier stacks — the exact failure being fixed.
- **Healer-only vacancy (frozen):** no vacancy term for
  point/carrier/talker/scout. Healer is the named blank; the
  predecessor census shows the other four roles already staff
  (talker 40.2%, scout 24.4%, point 19.0%, carrier 13.5%) —
  a general vacancy term would re-introduce handover churn
  the promise terms exist to prevent, for no measured gap.
  Broader vacancy needs its own evidence and prereg.
- No RNG, no new inputs, no menu-order change, ans/teach/
  link:accept never displaced (vacancy only re-scores roles
  when the base picker already takes a rolepick and ≥2 are
  live and unseen — predecessor conditions unchanged).

**Enablement (frozen):** pooled GO ⇒ flip BOTH `rolefitOn()`
and `rolevacancyOn()` to default-ON (`!== '0'`; `=0` exact old
for each) in this branch before landing, stated explicitly in
evidence; `ROLEPICK` gate untouched either way. NO-GO /
killed-at-pilot ⇒ both stay opt-in (`=== '1'`), evidence still
lands. (ROLEFIT alone was killed-at-pilot; it flips only as
part of this successor's pooled GO, never on its own record.)

## 3. Instrument (frozen shape)

Clone predecessor instruments with `-rolevacancy-b` names,
originals untouched:

- Driver `scripts/rolevacancy-field-driver-b.js` (clone of
  `rolefit-field-driver-b.js`): arm `rolevacancy-b`, file
  prefix `rolevacancy-b`, sole variable `ROLEVACANCY`
  (before/control `ROLEFIT=1 ROLEVACANCY=0`, after/treatment
  `ROLEFIT=1 ROLEVACANCY=1`; guards refuse other combos —
  `ROLEFIT` must be `=1` on BOTH legs). Isolation pins
  explicit BOTH legs: `TURNPICK=0 ENDFILLER=0 ROLEPICK=0
  ACCEPTFLOOR=0 ACCEPTRATION=0`. `ACCEPTRATION` has **no
  reader on this base** (`8ed70fe6b` — verified by grep at
  prereg time); it is pinned and recorded (`acceptrationEnv`)
  anyway so isolation survives a sibling default flip on
  merge — validity labels it as a recorded pin, inert on this
  base, never as evidence the sibling mechanism ran.
  `COMPETENT_TALK`/`RAISER_SEAT` UNSET both legs. All other
  substrate pins byte-preserved from the rolefit driver
  (census ON, TIERSTRIKE/GEARACCESS/HOLDERLAUNCH/PARTYSTART/
  SENSEEXPED/SPEARGATE/BOWOPEN/VETREENGAGE/PARTYSIZE4/
  FLEEREPAIR2/FIGHTALLY2 `=1`, FLEESTAY=narrow, LEADSHIELD=0,
  funnel recorders, table observation, fit-input recorder on
  every rolepick event both legs identical).
- **Capture handling (frozen pre-corpus):** predecessor
  validity failed on control seed 201106 — fight-turn sysSay
  spam, 150,953 calls vs the 60,000 capture cap. This arm's
  cloned driver raises `CAPTURE_CAP` to **250,000** on BOTH
  legs (recorder-only change, no game/policy behavior; named
  here before any sim). Validity bar unchanged in form:
  `sysSays.length === sysSayCalls` every seed both legs. If a
  seed still overflows at 250k, validity FAILS as frozen —
  named in evidence, pilot extension NOT met, no confirm, no
  post-hoc waiver and no cap re-raise mid-arm.
- Analyzer `scripts/analyze-rolevacancy-b.js` (+`--selftest`
  broken controls): rolepick lineage + healer share +
  fit-coherence (independent competence-argmax rule, identical
  to predecessor) + env-label validity for all gates
  (rolefit `1`/`1`, rolevacancy `0`/`1`, turnpick/endfiller/
  rolepick/acceptfloor/acceptration `0` both).
- Panel builder clone `scripts/build-rolevacancy-b-panels.js`;
  proof `scripts/test-rolevacancy-b.js` (§6).

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 205101–205108; confirm 205109–205116
  only if pilot extension rule (§5) met; judged pooled 16,
  else pilot-only NO-GO/killed-at-pilot.** Band freshness
  re-verified this run: whole-token grep
  `20510[1-9]|20511[0-6]` over `evidence/2026-12-1*/`,
  convergence tracker, and lever-claims → only this run's own
  claim (`fleshout-loop-b-20261212T0330Z.json`, band
  205101–205116). Coordinator whole-token endpoint check
  concurred.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (same horizon rationale as predecessor:
  contains first-link + national + seat window and the long
  conversation tail where rolepicks accumulate, §10).
  Substrate pins identical both legs (§3). Sole variable:
  `ROLEVACANCY=0` vs `=1` under `ROLEFIT=1`.
- Pool sizing (§14b): predecessor pilot volume 311 treatment
  rolepicks / 8 seeds, medical persons 9.6% of picks. Pilot
  count bar ≥100 and pooled ≥200 sit well inside the pool.
  Healer ≥8% requires converting most medical-person picks
  (pool 9.6% on predecessor band) plus continuity re-staffing
  once healer lands on a medical holder (+18 keeps it) — the
  vacancy term fires exactly on the unheld+medical cell the
  autopsy isolated (22/30 medical picks went elsewhere, most
  under continuity lock). Demanding, inside the pool, kept at
  8% as coordinator-frozen — the bar that killed the
  predecessor is the bar this successor must clear, at pilot
  extension, not just pooled.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: treatment rolepick census — distinct roles picked,
max single-role share, rolepick count, healer share — plus
fit-coherence** (all-run, both legs same census; control is
ROLEFIT-without-vacancy, expected varied/coherent with healer
short — predecessor pilot shape). Co-primary: filler share
(recap+silence+`menu:more` / convoTurns); raise acceptance
(post-first accepted); national + second-link seeds.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct **≥3** AND max share **≤60%** AND count **≥100**
  AND **healer share ≥8%** (binding at pilot — the bar that
  killed the predecessor) AND fit-coherence **≥70%** AND
  pilot guardrails hold (below, n=8) AND validity clean
  (§3 capture rule included). Instrument validity failure ⇒
  STOP per §3, no confirm spend.
- **GO (pooled 16):** distinct **≥3** AND max share **≤60%**
  AND count **≥200** AND healer share **≥8%** AND
  fit-coherence **≥70%** AND filler share **≤ control +3pp**
  AND guardrails hold AND validity clean. GO pilot-only not
  claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d, post-first
  raise accepted ≥ control −3, **deaths pooled ≤ control
  +10%**. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment rolepick count <200 pooled (or
  <100 pilot) ⇒ INSUFFICIENT-DATA / extension miss, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `rolevacancy-b`, policy risk-aware, censusEnv `1`, rolefitEnv
  `1` both legs, rolevacancyEnv `0` control / `1` treatment,
  turnpick/endfiller/rolepick/acceptfloor/acceptration env
  `0` both legs (acceptration inert-on-base, §3), talk/raiser
  env null both legs, capture complete at cap 250,000
  (sysSays length == sysSayCalls), 0 instrument errors, table
  fields present; rolepick events carry recorded fit inputs.
- **SENSE:** sittings quoted verbatim both legs; treatment
  judged honestly — a medical person staffed healer when
  healer was unheld (quoted), a non-medical person NOT forced
  healer under vacancy (quoted), same person keeps a fitting
  role across sittings. Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal expected/named verbatim if so, baseline
  not re-seeded, LOUD lines investigated same-run.
- **WALL:** national/table/wins/wave-4/wave-5/median/lost both
  legs, every report.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if healer ≥8% and
  variety/coherence met but guardrails breach (deliberate
  healer staffing itself costs conversion/lives at this
  price); SUBSTRATE-MISSING if rolepick count <100 pilot or
  medical-person picks ≈0 on this band (pool absent, picker
  untested); METRIC-BROKEN only with named mechanism (e.g.
  healer held by a non-medical holder nearly everywhere, so
  the unheld cell the lever acts on barely exists — vacancy
  frequency, not picker). Healer miss with the unheld+medical
  cell present = mechanism failure, named as such.

## 6. Proof plan

`scripts/test-rolevacancy-b.js`, pre- and post-corpus (and
post-flip if GO): gate semantics (opt-in; inert without
ROLEFIT — picker-level, incl. no `__fit` stash; unset/`=0`
exact ROLEFIT incl. continuity-lock case: medical person
holding scout + healer unheld stays scout with gate off,
becomes healer with gate on); pharmacist/dentist
occupation-only case (tend 1.0) staffed healer under vacancy;
tend ≥1.3 non-listed case; healer held by another ⇒ no
override steal; healer held by self ⇒ continuity, no double
term; non-medical person + unheld healer ⇒ NOT forced healer;
hurt (hp<50) / sick medical person ⇒ no vacancy override;
ans/teach/link:accept never displaced; seen-exclusion; no
RNG; staged encounter-gear fixture — geared scholar WITH
PARTY (Steve 2026-11-13), medical party member staffed healer
under vacancy in real context, raise still answered. Analyzer
`--selftest` broken controls (healer-share miss, max-share
miss, coherence miss, count miss, filler breach, deaths
breach, validity label incl. rolevacancy/acceptration env).
Inherited `test-rolefit-b.js` green (update only if a GO
default flip requires it, recorded). Node harness: eval FULL
`src/js` in index.html order minus DOM-only, seed
Math.random BEFORE eval, never stub `Game.save`. No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-rolevacancy-b`
if jest needed.

## 7. Metric review placeholder

Filled in evidence: did healer share measure deliberate
staffing or just the +60 term firing? Did vacancy staffing
cost variety, coherence, filler, conversion, or lives vs
ROLEFIT alone? Convergence: converging | converged | parked |
killed-at-pilot.
