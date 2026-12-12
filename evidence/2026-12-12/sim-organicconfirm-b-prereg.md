# sim-organicconfirm-b — prereg (organic confirm successor, people-deaths guardrail)

Loop B arm sim-organicconfirm-b, run
fleshout-loop-b-20261212T0930Z, axis winnability-chain.
Worktree `sim-organicconfirm-b`, base `d8042ba76`. Canon read
first (`docs/CANON.md`), then `docs/PARTY.md`,
`docs/CONVERSATIONS.md`, `docs/MEASUREMENT.md` §§9–12, 14–15,
and predecessor `evidence/2026-12-12/sim-organicstack-b.md` +
its prereg in full. **Confirm only: NO game/policy code change
either way.** Instruments (driver/analyzer/panel-builder/proof),
prereg, evidence, corpora only. If code seems to need changing,
STOP and report instead.

## 1. Question + why a successor

Predecessor sim-organicstack-b (ORGANIC defaults-only pilot
218101–218108, control `ROLEFIT=0 ROLEVACANCY=0` vs treatment
both UNSET shipped default-ON): mechanism fired organically
(healer 34.0%, medical conversion 163/163, coherence 96.5%,
offered 100% both legs), national 8 vs 7, wins 8 vs 7, lost
0 vs 1, people deaths 34 vs 62, full seats 0 vs 2 — but
KILLED-AT-PILOT on the frozen deaths-TOTAL guardrail
(703 vs 623, +12.8% > +10%), whose delta was monster deaths
(669 vs 561): treatment villages fought/killed more and won.
§14 bound that verdict; its metric review (METRIC-BROKEN) and
tracker blank 1 prescribe this successor: fresh band, deaths
guardrail on PEOPLE deaths only, monster deaths as activity
census, composite + full-seat watch. This is that new run,
not a re-score of 218101–218108 (never re-judged, never pooled
with this band).

Question: **on ordinary defaults-only villages, does the
shipped staffing stack (treatment UNSET) move the wall vs exact
pre-flip staffing (control `=0/=0`), mechanism firing
organically, lives guardrail held?**

## 2. Organic substrate (frozen, exactly predecessor pin audit)

Pin audit carried from organicstack prereg §2 at its base;
re-asserted here: `TIERSTRIKE` + `PARTYSTART` already
default-ON in shipped code (unset ≡ pin); `LEADSHIELD` unset
≡ `=0`; opt-in shaping OFF organically: `GEARACCESS`,
`HOLDERLAUNCH`, `SENSEEXPED`, `SPEARGATE`, `BOWOPEN`,
`VETREENGAGE`, `PARTYSIZE4`, `FLEEREPAIR2`, `FIGHTALLY2`
(all `=== '1'`), `FLEESTAY=narrow` incl. voice family.
Recorder kept, observation-only, identical both legs:
`SECONDLINK_CENSUS=1` retention, capture cap 250,000,
funnel/fit/offered recorders (pure reads, passthrough
wrappers, no RNG, no behavior writes; overflow = validity
failure).

**Organic discipline (frozen).** `env -i`: only `PATH`/`HOME`
plus named driver pins (`SEEDS DAYS RUN MODE OUTDIR
SECONDLINK_CENSUS`, plus `ROLEFIT ROLEVACANCY` on control
only). Driver refuses ANY other env key by name (allowlist).
Shipped defaults UNSET both legs (labels `null`): `ROLETRIM
TURNPICK ENDFILLER ACCEPTFLOOR ACCEPTRATION COMPETENT_TALK
RAISER_SEAT` (default ON), `ROLEPICK` (default off), every
substrate pin above. Records carry `substrateEnv` (every pin
`null` both legs) + `envKeys`; analyzer validity asserts both.
Sole variable: control `ROLEFIT=0 ROLEVACANCY=0` vs treatment
both **UNSET** (spelled `=1` refused; split stack refused).

## 3. Design + sizing (frozen)

- **Pilot 8 paired seeds 221101–221108; confirm 221109–221116
  only if pilot extension (§5) met; judged pooled 16, else
  killed-at-pilot.** Band freshness re-verified BEFORE corpus
  by this worker: whole-token grep `22110[1-9]|22111[0-6]`
  over `evidence/*/sim-*-prereg.md`,
  `evidence/*/journey-*-prereg.md` (worktree),
  `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`,
  `hidden_files/lever-claims/` (goal workspace) → **zero hits
  except this run's own claim file**
  (fleshout-loop-b-20261212T0930Z.json, naming the band
  221101-221116).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** — same horizon as predecessor (first-link +
  national + seat window, long conversation tail where
  rolepicks accumulate, MEASUREMENT §10); early death stops a
  seed earlier, itself a wall readout (median/lost).
- Pool sizing (§14b): predecessor pilot produced 576 treatment
  rolepicks, 163 medical, wall 7–8/8 both legs, so bars below
  are within pool scale; count bars carried (≥50 pilot /
  ≥100 pooled, medical cell ≥20 pooled), floor rule retained.

## 4. Instrument (frozen shape)

Clone+adapt organicstack instruments with `organicconfirm`
names; predecessor instruments untouched:

- Driver `scripts/organicconfirm-field-driver-b.js`: arm
  `organicconfirm-b`, prefix `organicconfirm-b`, modes
  `before` (0/0) / `after` (both unset) only; env allowlist +
  substrate-pin-absent + spelled-`=1` refusal guards.
- Analyzer `scripts/analyze-organicconfirm-b.js`
  (+`--selftest` broken controls): predecessor
  census/coherence/filler/wall/composite, with the §5 deaths
  change — guardrail binds people deaths only; deaths total,
  per-run, player-flagged, and **monster deaths (total minus
  people, activity census)** reported, never guardrailed;
  full-seat watch fields reported. Selftest must include a
  broken control proving a monster-deaths surge alone does
  NOT block extension/GO, and a people-deaths breach DOES.
- Panel builder `scripts/build-organicconfirm-b-panels.js`;
  proof `scripts/test-organicconfirm-b.js` (§6).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary:** wall movement organically — composite
`C = national + wins + fullSeat + wave5Faced` (predecessor
definition, each 0–16 pooled), strict-better with component
guards. **Mechanism:** staffing census. **Named secondary /
watch (reported every leg, never a silent re-score):**
full-seat watch — full/lesser counts both legs; watch flags
if treatment full = 0 pooled OR full delta ≤ −1 (the latter
already bounded by the component guard); a flagged watch is
named in evidence and proposed as a finding, it does not
convert GO↔NO-GO beyond the frozen component guard.
Secondary census: national+wins subtotal, second link,
raise accepted, monster deaths (activity).

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct ≥3 AND max share ≤60% AND count ≥50 AND healer
  share ≥8% AND medical conversion ≥70% (medical picks = 0 ⇒
  fails as substrate-absent, named) AND coherence ≥70% AND
  offered healer-share ≥90% on BOTH legs (overall and medical
  menus; medical menus = 0 either leg fails) AND filler
  ≤ control +3pp AND pilot guardrails hold AND validity
  clean. Pilot wall counts do NOT gate extension.
  Instrument validity failure ⇒ STOP, no confirm spend.
- **GO (pooled 16), all required:**
  1. **Wall moves:** `C_treatment > C_control` strictly AND
     each component (national, wins, fullSeat, wave5Faced)
     ≥ control −1.
  2. **Mechanism fires organically:** distinct ≥3, max ≤60%,
     count ≥100, healer ≥8%, medical conversion ≥70%,
     coherence ≥70%, offered ≥90% both legs (overall +
     medical).
  3. Guardrails + validity + sense below.
- **INSUFFICIENT-DATA (pooled):** `C_control + C_treatment < 4`
  OR treatment rolepicks <100 OR medical picks <20. Never GO;
  a guardrail breach outranks it as NO-GO (harm).
- **NO-GO:** pooled, sufficient pool, and (composite not
  strictly better, or a component < control −1, or a
  mechanism bar misses, or a guardrail breaches).
  Killed-at-pilot = extension miss, no confirm spend.
- **GUARDRAILS (pooled; pilot same form):** lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted
  ≥ control −3, filler ≤ control +3pp, second-link
  ≥ control −1, and **people deaths (villager+person kinds)
  ≤ max(control × 1.10, control + 5)** — the ONLY deaths
  guardrail. Deaths total / per-run / village-deaths-per-run /
  player-flagged / monster deaths are census only: reported
  exactly, never blocking, however large. Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `organicconfirm-b`, policy risk-aware, censusEnv `1`,
  rolefit/rolevacancy env `0` control / `null` treatment,
  roletrim/turnpick/endfiller/acceptfloor/acceptration/
  rolepick/talk/raiser env `null` both, every substrate pin
  env `null` both legs (`substrateEnv` + `envKeys`
  allowlist), capture complete at cap 250,000, 0 instrument
  errors, table fields present; rolepick events carry fit
  inputs AND `offeredIds` containing the picked id.
- **SENSE:** sittings quoted verbatim both legs, paired
  same-seed/person where available; treatment judged honestly
  (medical staffed healer when unheld, non-medical not forced,
  roles stick, modal share); control point-monoculture quoted
  as counterpoint; refusal census, spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached (compare `.md`);
  evidence, never judge — panel `villageDeaths` still counts
  monster deaths and is read with that definition named.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  expected, reported verbatim if so, baseline NOT
  rolled/re-seeded, LOUD lines investigated same-run.
- **WALL (every leg, labeled ORGANIC defaults-only):**
  national, table offered + sat (full/lesser), wins, wave-4
  unlock, wave-5 unlock, wave-5 faced, median survival, lost,
  second link, max standing/links, deaths total + people +
  monster + player-flagged. Predecessor/shaped numbers cited
  only as separate-band/substrate context, never pooled.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING if offered
  <90% either leg or medical picks ≈0; CONCEPT-DEAD if
  mechanism fires but composite unmoved/worse or guardrails
  breach at sufficient pool (deliberate staffing does not move
  ordinary villages — shaped-only effect, said plainly);
  mechanism share miss with offered ≥90% and medical cell
  present = stack mechanism failure in ordinary villages,
  named as such; floor pool = INSUFFICIENT-DATA.

## 6. Proof plan

`scripts/test-organicconfirm-b.js`, pre- and post-corpus:
driver env guards spawned under minimal env (substrate pin
refused, spelled `=1` treatment refused, split stack refused,
unknown key refused, control labels `'0'` / treatment `null`);
analyzer `--selftest` broken controls (GO, wall-unmoved
NO-GO, component-drop NO-GO, people-deaths harm NO-GO,
monster-surge-does-not-block, floor/count/medical
insufficient, healer/conversion/coherence/offered/filler
misses, substrate-label + envKeys validity); default-spelling
check (unset stack ON, `=0` point monoculture) in staged
fixture — **geared scholar WITH party at average encounter
gear** (Steve 2026-11-13), medical member healer unset vs
point `=0`, raise still answered, no RNG in picker path.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only (app.js/sprites.js/tile-scenes.js/move-anim.js/
drama.js), seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-organicconfirm-b` if
needed.

## 7. Metric review placeholder

Filled in evidence: did people-only deaths measure lives
without counting monster-kill success as harm? Did the
composite measure ordinary-village movement or shuffle?
Full-seat watch outcome. Convergence: converging | converged
| parked | killed-at-pilot — organic question only.
