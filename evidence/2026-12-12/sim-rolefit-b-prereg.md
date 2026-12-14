# sim-rolefit-b — prereg (person-fit party role assignment)

Loop B arm sim-rolefit-b, run fleshout-b-20261212T0230Z, axis
winnability-chain / conversation policy. Worktree `sim-rolefit-b`,
base master `9c3cf0f77` (sim-acceptfloor-b evidence tip).
**Policy-side only** (`scripts/policies/competent.js` rolepick region
+ holdConversation context plumbing); zero `src/js`. Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (no role-assignment
canon), `docs/MEASUREMENT.md` §§9–12,14–15, and
`evidence/2026-12-11/sim-rolepick-b.md`. No canon doc covers bot role
assignment; this arm invents no canon and changes no dialogue
mechanics — only which offered `party_rolepick:*` choice the
competent policy takes when it would take one anyway. Sibling
sim-acceptfloor-b just landed (ACCEPTFLOOR opt-in, pilot NO-GO);
this arm pins `ACCEPTFLOOR=0` both legs and does not touch its
region. Loop A scale-onramp initstamp/vettrick untouched.

## 1. Substrate finding + question

sim-rolepick-b (pure rotation, `ROLEPICK=1`) was **NO-GO
killed-at-pilot**: variety real (5 distinct, max share 36.0%,
count 347 vs control 100% scout 350) but guardrails breached
(wins 6/8 vs 8/8, lost 2 vs 0, raise accepted 23 vs 27), field
skew talker+scout 67%, healer 4.0%. Sense verdict: roulette, not
staffing judgement — the picker got only (choices, seen), no person
context, and the same villagers were re-roled across 347
assignments with assignRole handovers reshuffling holders. The
named successor is person-fit staffing: pass person/party context
into the picker so healer/point land where they matter and a
promise already held is not casually stolen. That is this arm.

Semantics verified in code (`src/js/party-formal.js`): roles are
`PARTY_ROLES = {point, healer, carrier, talker, scout}` ("roles,
not classes; declared, distinct, one of each"); the role sub-menu
is offered only to a party member (`inParty(vid)`) after
`party_role`, and `party_rolepick:<role>` calls
`assignRole(vid, role)` — **the role is assigned to the person
being talked to**, handing over from any current holder. Party
menus require `partyUnlocked()`, which requires
`state.systemArrived` — so at rolepick time the System overlay is
up and `occupationLabel(vid)` legitimately returns the person's
former occupation (journal.js gate). Fit rules below are designed
to exactly these semantics.

Question: **does deterministic person-fit assignment, when the
picker would take a rolepick anyway, produce varied assignment
(distinct ≥3, max ≤60%, healer ≥8%) that is coherent with the
person (fit-coherence ≥70% by an independent analyzer rule),
WITHOUT raising filler share or breaching conversion/lives
guardrails?** Gate `ROLEFIT`: control `=0`, treatment `=1`
(opt-in build); unset also exact old at build. **Interaction
(frozen): `ROLEFIT=1` supersedes `ROLEPICK` rotation when both
are set** (fit is the successor mechanism; rotation is its
predecessor). Enablement rule (frozen): pooled GO ⇒ flip
`rolefitOn()` default to `!== '0'` (=0 exact old) in this branch
before landing; NO-GO/killed-at-pilot ⇒ stays opt-in (`=== '1'`),
evidence still lands. ROLEPICK's own gate is untouched either way.

## 2. Build (frozen scope)

`scripts/policies/competent.js` only:
- `rolefitOn()` gate (opt-in `=== '1'` at build),
  `rolefitContext(Game, vid)` and `rolefitScores(fit)` exported
  for proof; `pickTalkChoice` wrapper extended.
- `holdConversation(Game, ctx, vid)` stashes
  `seen.__fit = rolefitContext(Game, vid)` next to `seen.__salt`,
  only when `rolefitOn()` (exact old sitting otherwise; the read
  is pure, no RNG, no state writes).
- When the base picker would take a `party_rolepick:*` choice AND
  ≥2 rolepicks are live (unseen, non-structural) AND `seen.__fit`
  exists: score each offered role by the frozen fit rule below,
  take the top; roles within **6 points** of the top form a
  near-top band, broken by `talkHash(vid + '|rolefit|' + role)`
  (per-person stable — deliberately NOT day/sitting salt, so the
  same person usually keeps the same fitting role across days;
  different people diverge). Seen-exclusion preserved (a role
  already picked this sitting is not live). No RNG draws.
  Non-rolepick picks returned untouched (ans/teach/link:accept
  never displaced). `ROLEFIT=1` with no `__fit` (picker called
  outside a held sitting): base pick returned as-is (no rotation
  fallback — stated, proof-pinned). `ROLEFIT` unset/`=0`: exact
  current behavior (`ROLEPICK=1` rotation if set, else scout
  fallthrough).

Fit inputs — perception-clean, each justified as something the
scholar can see/know while talking to a party member:
- `occ`: `Game.occupationLabel(vid)` — knowledge-gated display
  string; non-null here because party unlock requires System
  arrival (§1). Never raw `formerOccupation` bypassing the gate.
- `comp`: `Game.villagerCompetence(vid, task)` for tasks
  tend/patrol/hunt/scout/forage/teach/wood/stone — the same
  competence signal the assignment UI surfaces (⭐ staffing signal);
  it folds occupation + temperament + lived practice, i.e. what
  the scholar has watched them do.
- `hp`, `sick`: `state.village.health[vid]` (default 100) and
  `state.village.sick[vid]` — party panel shows HP/condition/sick
  for members (party.js `partyMemberStatus`); visible hurt.
- `temper`: `Game.npcTemper(vid)` — observed temperament, journal
  trait word surface.
- `held`: `state.village.partyRoles` map (role → holder vid
  inverted) — the role menu itself prints "(held by X)" /
  "← you have this"; promise state is on the menu the scholar
  is reading.
No hidden stats, no roster-wide optimization, no other villager's
private state beyond who visibly holds which promise.

Frozen scoring (points; competence terms use (comp−1)):
- healer: tend×40; occ nurse/medic/doctor/midwife/veterinarian/
  paramedic/pharmacist/dentist/physical therapy +30, social
  worker/firefighter +10; temper gentle +8, warm/cautious +5.
- point: patrol×40 + hunt×15; occ infantry/soldier/police/
  firefighter/security guard/lifeguard +30, hunting guide +15,
  dockworker/rancher +10; temper bold +8, intense +5, cautious −5;
  hp≥90 +5, hp<50 −25, hp≤20 −60 (replaces −25; amended −40→−60 pre-corpus at proof stage — a critically hurt infantry soldier still tied for point at −40), sick −20.
- carrier: wood×20 + stone×15; occ dockworker/truck driver/
  postal worker/farmer/rancher/mason/carpenter/roofer/bus driver/
  rail conductor +25, firefighter +10; temper steady/cautious +5;
  hp≥90 +5, hp<50 −15, hp≤20 −40 (replaces −15), sick −20.
- scout: scout×40 + forage×15; occ hunting guide/fishing guide/
  trail crew/bush pilot/zookeeper/arborist/wild food forager/
  fisherman/sailor +30, journalist +15; temper restless +8,
  bold/withdrawn +5; hp<50 −10, hp≤20 −25 (replaces −10).
- talker: teach×25; occ interpreter/esl teacher/social worker/
  lawyer/journalist/bartender/radio dj/musician/teacher/emergency
  dispatcher/barber/street artist +30, librarian/postal worker
  +10; temper warm +8, gentle +5, dry +3, prickly/withdrawn −8.
- Promise terms (all roles): person already holds this role +18
  (continuity — don't reshuffle a promise for a marginal gain;
  amended +12→+18 pre-corpus at proof stage: +12 left a flat
  holder's promise inside the 6pt near-top band against carrier's
  stacked steady/health bonuses, so continuity was not decisive
  — proof `test-rolefit-b.js` caught it before any sim ran);
  another member holds it −18 (handover cost — stealing a promise
  needs clearly better fit). These directly target the rolepick
  cost surface (handover reshuffle).

Known cost surface, named pre-run: fitted roles still change fight
effects vs always-scout (point/healer/carrier/talker bonuses
replace scout's road-warning on many sittings) and handovers still
occur when fit strongly favors another holder; downstream
divergence can move deaths/conversion either way. Guardrails
judge it. No compensating change in this arm.

## 3. Instrument (frozen shape)

- Driver: clone `scripts/rolepick-field-driver-b.js` →
  `scripts/rolefit-field-driver-b.js`; arm/mode/file-prefix renamed
  (`rolefit-b`); sole variable `ROLEFIT` (before/control `=0`,
  after/treatment `=1`; guards refuse other combos);
  `TURNPICK=0 ENDFILLER=0 ROLEPICK=0 ACCEPTFLOOR=0` explicit BOTH
  legs, recorded as `turnpickEnv`/`endfillerEnv`/`rolepickEnv`/
  `acceptfloorEnv` plus `rolefitEnv`; `COMPETENT_TALK`/`RAISER_SEAT`
  UNSET both legs. Capture cap 60,000. Everything else
  byte-preserved (substrate pins, census ON, capture ON, funnel
  recorders, table observation). One addition, both legs
  identical: the convoTurn wrapper records raw fit inputs
  (`fit: {occ, comp{...}, hp, sick, temper, held}` read directly
  from Game pre-turn, NOT via competent.js) on every
  `party_rolepick:*` event, so the analyzer can recompute
  coherence from recorded inputs. Recorder only; no RNG, no
  state writes.
- Analyzer `scripts/analyze-rolefit-b.js` (+`--selftest` with
  broken controls): rolepick lineage + healer share + fit
  coherence (below) + env-label validity for all five gates.
- Panel builder clone (`scripts/build-rolefit-b-panels.js`);
  proof `scripts/test-rolefit-b.js` (gate semantics incl.
  ROLEFIT-supersedes-ROLEPICK; staged persons — healer-skilled →
  healer, strong fighter → point, social → talker, field → scout,
  carrier-fit → carrier — each picked when offered; same person
  stable across salts/days; different persons diverge; `=0` exact
  old scout sequence; ans/teach/link:accept never displaced;
  seen-exclusion; no-`__fit` base pick; no RNG; staged
  encounter-gear fixture — geared scholar + party, Steve
  2026-11-13 — sitting staffs the fitting role for the staged
  person and still answers staged raise `link:accept`; env
  contrast so the proof fails on pre-ROLEFIT code).

Fit-coherence metric (frozen, independent analyzer rule): from
the recorded raw inputs the analyzer computes its OWN simpler
score per role — competence-argmax only: healer=tend,
point=patrol, scout=max(scout, forage), talker=teach,
carrier=max(wood, stone) — no occupation keywords, no temper, no
promise terms (deliberately not the picker's formula). A treatment
rolepick is coherent iff the chosen role's analyzer score is
within **0.2** of the analyzer top score for that person at that
moment. Bar: **≥70%** of treatment rolepicks with recorded fit.
This can fail honestly: occupation/temper/promise terms can pull
the picker away from competence-argmax, and if they do so often
the "fit" claim is not competence-grounded.

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 201101–201108; confirm 201109–201116
  only if pilot extension rule (§5) met; judged pooled 16, else
  pilot-only NO-GO/killed-at-pilot.** Freshness re-verified this
  run: whole-token grep `2011(0[1-9]|1[0-6])` over recent evidence
  dirs → 0 hits; convergence tracker + lever-claims → only this
  run's own claim (`fleshout-b-20261212T0230Z.json`, band
  201101–201116). Coordinator whole-token verification concurred.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (rolepick horizon: contains first-link +
  national + seat window and the long conversation tail where
  rolepicks accumulate, §10). Substrate pins identical both legs,
  exactly rolepick driver guards (census ON, TIERSTRIKE/
  GEARACCESS/HOLDERLAUNCH/PARTYSTART `=1`, FLEESTAY=narrow,
  LEADSHIELD=0, …) plus isolation pins `TURNPICK=0 ENDFILLER=0
  ROLEPICK=0 ACCEPTFLOOR=0` both legs. Sole variable:
  `ROLEFIT=0` vs `=1`.
- Pool sizing (§14b): rolepick pilot volume was 347–350 rolepicks
  per 8 seeds on this substrate class; pilot count bar ≥100 and
  pooled ≥200 sit well inside the expected pool. Healer-fit
  occupations are ~8/78 of the occupation pool (ER nurse,
  paramedic, army medic, Midwife, Dentist, Pharmacist,
  Veterinarian, physical therapy aide) plus tend-competent
  social worker/firefighter/teacher; continuity (+18) means a
  healer-fit party member re-staffed across sittings keeps
  healer, so healer share ≥8% is demanding but inside the pool —
  it is the deliberate-staffing claim (roulette got 4.0%), kept
  at 8% as coordinator-frozen.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: treatment rolepick census — distinct roles picked,
max single-role share, rolepick count, healer share — plus
fit-coherence** (all-run, both legs same census; control expected
1 distinct / 100% scout). Co-primary: filler share
(recap+silence+`menu:more` / convoTurns); raise acceptance
(post-first accepted); national + second-link seeds.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct **≥3** AND max share **≤60%** AND count **≥100** AND
  healer share **≥8%** AND fit-coherence **≥70%** AND pilot
  guardrails hold (below, n=8). Instrument validity failure ⇒
  STOP, fix, re-run pilot same seeds.
- **GO (pooled 16):** distinct **≥3** AND max share **≤60%** AND
  count **≥200** AND healer share **≥8%** AND fit-coherence
  **≥70%** AND filler share **≤ control +3pp** AND guardrails
  hold AND validity clean. GO pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥ control −1,
  second-link ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted ≥
  control −3, **deaths pooled ≤ control +10%**. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment rolepick count <200 pooled (or <100
  pilot) ⇒ INSUFFICIENT-DATA / extension miss, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** as rolepick §5 (residual 0,
  census contiguous ≥ gameDays−2, exact seed sets, arm
  `rolefit-b`, policy risk-aware, censusEnv '1', control
  rolefitEnv '0' / treatment '1', turnpick/endfiller/rolepick/
  acceptfloor env '0' both legs, talk/raiser env null both legs,
  capture complete — sysSays length == sysSayCalls, cap 60,000 —
  0 instrument errors, table fields present; treatment rolepick
  events carry recorded fit inputs).
- **SENSE:** sittings quoted verbatim both legs; treatment
  assignment judged honestly — does the same person keep a fitting
  role across sittings, do different people get different roles,
  does healer land on the medical person? Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  reported verbatim if so, baseline not re-seeded, LOUD lines
  investigated same-run.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if coherence ≥70% and
  variety/healer bars met but guardrails still breach (fitted
  staffing itself costs conversion/lives at this price);
  SUBSTRATE-MISSING if rolepick count <100 pilot; METRIC-BROKEN
  only with named mechanism (e.g. healer-fit persons absent from
  parties on this band — pool, not picker). Variety/coherence
  miss = mechanism failure, named as such.

## 6. Proof plan

`scripts/test-rolefit-b.js` per §3, pre- and post-corpus (and
post-flip if GO); analyzer `--selftest` with broken controls
(max-share miss, healer-share miss, coherence miss, count miss,
filler breach, deaths breach, validity label). Inherited
`test-rolepick-b.js` + `test-acceptfloor-b.js` re-run (picker-
adjacent; ROLEFIT unset in their envs except where they pin it —
update only if a default flip requires). No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-rolefit-b` if jest needed.
Heartbeat note: `worktree-heartbeat.sh sim-rolefit-b` stalled
>15s under registry-lock load at run start; noted, proceeding,
retry later (coordinator brief).

## 7. Metric review placeholder

Filled in evidence: did distinct/max-share/healer/coherence
measure people-like staffing or just fit-formula mechanics? Did
fitted roles cost conversion, filler, or lives vs roulette and vs
always-scout? Convergence: converging | converged | parked |
killed-at-pilot.
