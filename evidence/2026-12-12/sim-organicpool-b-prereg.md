# sim-organicpool-b — prereg (organic confirm successor: coherence + healer-share pooled-only)

Loop B arm sim-organicpool-b, run fleshout-loop-b-20261212T1230Z,
axis winnability-chain. Worktree `sim-organicpool-b`, base
`0c82b48b1`. Canon read first (`docs/CANON.md`), then
`docs/PARTY.md`, `docs/CONVERSATIONS.md`,
`docs/MEASUREMENT.md` §§9–12,14–15, predecessor
`evidence/2026-12-12/sim-raisedisp-b{,-prereg}.md`,
`sim-organicconfirm-b.md`, `sim-organicstack-b.md` in full.
**Instruments only: NO game/policy code change either way;
never touch `src/js/win-plan.js` (Loop A territory).** If a
code blank is found, document as finding, do not fix here.

## 1. Question + why a successor

Three organic bands each killed-at-pilot on a different
single bar: 218101–108 deaths-TOTAL (monster deaths counted
as harm, since fixed to people-only), 221101–108 raise
accepted −5 vs ≥−3 (since made pooled-only ≥−6/16 +
displacement census; on 226 it did not recur, 22=22), and
226101–108 fit-coherence 66.0% (324/491) vs ≥70% pilot
extension — with people deaths 40=40, composite pilot
20 vs 14, full seats 2 vs 0, medical conversion 24/25,
offered 100%. Across the three bands coherence swung
96.5% → 73.8% → 66.0% and healer share 34.0% → 17.6% →
10.4%, tracking sitting-pool composition (medical picks
28% → 11% → 5% of rolepicks), while conversion
(100/100/96%), offered (100% throughout), variety (5 roles,
max ≤34%), and modal stickiness (98.4/91.5/98.6%) held.
Raisedisp's metric review proposed, for the NEXT run only:
pre-register coherence as pooled-only (judged pooled 16),
keeping pilot extension on conversion/offered/variety +
lives guardrails — the same pooled-only treatment raise
just received, for the same composition-swing reason.
**This arm does that, and extends it to healer share for
the same reason (it is the other composition-tracking
share, 34→17.6→10.4% on the same pool swing), pre-registered
here before corpus.** No predecessor band is re-judged or
pooled.

Question: **on ordinary defaults-only villages, does the
shipped staffing stack (treatment UNSET) move the wall vs
exact pre-flip staffing (control `=0/=0`) over pooled 16,
mechanism firing organically, lives + pooled raise +
pooled coherence/healer bars held?**

## 2. Organic substrate (frozen, exactly raisedisp)

Pin audit carried from raisedisp prereg §2, re-asserted:
`TIERSTRIKE` + `PARTYSTART` default-ON shipped (unset ≡ pin);
`LEADSHIELD` unset ≡ `=0`; opt-in shaping OFF organically:
`GEARACCESS HOLDERLAUNCH SENSEEXPED SPEARGATE BOWOPEN
VETREENGAGE PARTYSIZE4 FLEEREPAIR2 FIGHTALLY2` (all `=== '1'`),
`FLEESTAY=narrow` incl. voice family. Recorder kept,
observation-only, identical both legs: `SECONDLINK_CENSUS=1`,
capture cap 250,000, funnel/fit/offered recorders (pure reads,
passthrough wrappers, no RNG, no behavior writes; overflow =
validity failure). Displacement census is analyzer-side
derivation from already-recorded events — no new recorder,
no behavior surface.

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

- **Pilot 8 paired seeds 229101–229108; confirm 229109–229116
  only if pilot extension (§5) met; judged pooled 16, else
  killed-at-pilot.**
- **Band freshness verified BEFORE corpus by this worker:**
  whole-token grep `22910[1-9]|22911[0-6]` over
  `evidence/*/sim-*-prereg.md`, `evidence/*/journey-*-prereg.md`
  (worktree), `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, `hidden_files/
  lever-claims/` (goal workspace) → **zero hits except this
  run's own claim file** (fleshout-loop-b-20261212T1230Z.json,
  which names the band as ours).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** — same horizon as predecessors (first-link +
  national + seat window, long conversation tail,
  MEASUREMENT §10); early death stops a seed earlier, itself a
  wall readout (median/lost).
- Pool sizing (§14b): predecessor pilots produced 491–743
  treatment rolepicks, 25–163 medical, wall 5–8/8 both legs;
  bars below are within pool scale; count bars carried
  (≥50 pilot / ≥100 pooled, medical cell ≥20 pooled), floor
  rule retained.

## 4. Instrument (frozen shape)

Clone+adapt raisedisp instruments with `organicpool` names;
predecessor instruments untouched:

- Driver `scripts/organicpool-field-driver-b.js`: arm
  `organicpool-b`, prefix `organicpool-b`, modes `before`
  (0/0) / `after` (both unset) only; env allowlist +
  substrate-pin-absent + spelled-`=1` refusal guards.
- Analyzer `scripts/analyze-organicpool-b.js`
  (+`--selftest` broken controls): raisedisp census/
  coherence/filler/wall/composite, people-only deaths
  guardrail, pooled-only raise guardrail, displacement
  census (descriptive, never a gate; same reading rule),
  **plus the §5 key change: coherence + healer-share removed
  from pilot extension, judged pooled-only.**
  Selftest must include broken controls proving: pilot
  coherence miss does NOT block extension; pilot healer-share
  miss does NOT block extension; pooled coherence miss DOES
  block GO; pooled healer-share miss DOES block GO; pilot
  raise drop does not block; pooled raise breach blocks;
  monster surge does not block; people breach does;
  displacement census counts pending-raise verbs exactly.
- Panel builder `scripts/build-organicpool-b-panels.js`;
  proof `scripts/test-organicpool-b.js` (§6).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary:** wall movement organically — composite
`C = national + wins + fullSeat + wave5Faced` (predecessor
definition, each 0–16 pooled), strict-better with component
guards. **Mechanism co-primary:** staffing census. **Named
secondary / watch (reported every leg, never a silent
re-score):** full-seat watch — full/lesser counts both legs;
watch flags if treatment full = 0 pooled OR full delta ≤ −1;
flagged watch is named + proposed as finding, does not convert
GO↔NO-GO beyond the frozen component guard. Secondary census:
national+wins subtotal, second link, raise displacement
census, monster deaths (activity).

**KEY CHANGE (pre-registered, this run only): fit-coherence
AND healer share are POOLED-ONLY bars.** They do NOT gate
pilot extension in any amount. Pooled bars unchanged from
raisedisp GO: **coherence ≥70%** and **healer share ≥8%**
over pooled 16. Justification, frozen: same pooled
tolerance as raisedisp's GO bars, judged where pool
composition averages over 16 seeds instead of swinging on
one band's sitting pool (coherence 96.5→73.8→66.0%, healer
34.0→17.6→10.4% across 218/221/226 while conversion,
offered, variety, modal stickiness held — the pilot gate as
a conjunction of composition-sensitive shares killed three
bands on three different single bars without ever judging
the pooled wall). It is not toothless: a replicated 66%
coherence at pooled 16 still breaches ≥70% and is NO-GO;
a pooled healer share under 8% is NO-GO. Pilot coherence/
healer numbers are reported exactly; they block nothing.
(Raise-accepted pooled-only ≥ control −6 carries from
raisedisp unchanged, same reasoning.)

- **PILOT EXTENSION (frozen — mechanism-firing bars only):**
  confirm iff pilot treatment distinct ≥3 AND max share
  ≤60% AND count ≥50 AND medical conversion ≥70% (medical
  picks = 0 ⇒ fails as substrate-absent, named) AND offered
  healer-share ≥90% on BOTH legs (overall and medical
  menus; medical menus = 0 either leg fails) AND filler
  ≤ control +3pp AND pilot guardrails below hold AND validity
  clean. Pilot wall counts, pilot raise-accepted, pilot
  coherence, and pilot healer share do NOT gate extension.
  Instrument validity failure ⇒ STOP, no confirm spend.
- **GO (pooled 16), all required:**
  1. **Wall moves:** `C_treatment > C_control` strictly AND
     each component (national, wins, fullSeat, wave5Faced)
     ≥ control −1.
  2. **Mechanism fires organically:** distinct ≥3, max ≤60%,
     count ≥100, **healer ≥8% (pooled-only)**, medical
     conversion ≥70%, **coherence ≥70% (pooled-only)**,
     offered ≥90% both legs (overall + medical).
  3. Guardrails + validity + sense below.
- **INSUFFICIENT-DATA (pooled):** `C_control + C_treatment < 4`
  OR treatment rolepicks <100 OR medical picks <20. Never GO;
  a guardrail breach outranks it as NO-GO (harm).
- **NO-GO:** pooled, sufficient pool, and (composite not
  strictly better, or a component < control −1, or a
  mechanism bar misses, or a guardrail breaches).
  Killed-at-pilot = extension miss, no confirm spend.
- **GUARDRAILS:** lost ≤ control +1, median survival
  ≥ control −5d, filler ≤ control +3pp, second-link
  ≥ control −1, and **people deaths (villager+person kinds)
  ≤ max(control × 1.10, control + 5)** — the ONLY deaths
  guardrail; deaths total / per-run / player-flagged / monster
  deaths census only, never blocking. These bind pilot (same
  form, 8 seeds) and pooled (16). **Raise accepted binds
  pooled ONLY: ≥ control −6.** Breach ⇒ NO-GO (pooled) /
  no extension (pilot, raise/coherence/healer excluded).
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `organicpool-b`, policy risk-aware, censusEnv `1`,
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
  as counterpoint; refusal census, spam ≤2/seed-day; pending-
  raise sittings sampled for robotic repetition.
- **PANEL:** balanced panel (§15) attached (compare `.md`);
  evidence, never judge — panel `villageDeaths` still counts
  monster deaths and is read with that definition named.
  Telemetry vs scale-wall baseline attempted verbatim;
  recorder-refusal expected, reported verbatim if so, baseline
  NOT rolled/re-seeded, LOUD lines investigated same-run.
- **WALL (every leg, labeled ORGANIC defaults-only):**
  national, table offered + sat (full/lesser), wins, wave-4
  unlock, wave-5 unlock + faced, median survival, lost,
  second link, max standing/links, deaths total + people +
  monster + player-flagged, raise staged/seated/offered/
  accepted/declined/expired. Predecessor/shaped numbers cited
  only as separate-band/substrate context, never pooled.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING if offered
  <90% either leg or medical picks ≈0; CONCEPT-DEAD if
  mechanism fires but composite unmoved/worse or guardrails
  breach at sufficient pool (deliberate staffing does not move
  ordinary villages — shaped-only effect, said plainly);
  mechanism share/coherence miss (pooled) with offered ≥90%
  and medical cell present = stack mechanism failure in
  ordinary villages, named as such; floor pool =
  INSUFFICIENT-DATA. A pooled raise breach with
  displacement-consistent census is named a throughput
  trade-off, not concept-death of staffing itself.

## 6. Proof plan

`scripts/test-organicpool-b.js`, pre- and post-corpus: driver
env guards spawned under minimal env (substrate pin refused,
spelled `=1` treatment refused, split stack refused, unknown
key refused, control labels `'0'` / treatment `null`);
analyzer `--selftest` broken controls (GO, wall-unmoved
NO-GO, component-drop NO-GO, people-deaths harm NO-GO,
monster-surge-does-not-block, **pilot coherence miss does not
block extension, pilot healer-share miss does not block
extension, pooled coherence miss blocks GO, pooled healer
miss blocks GO**, pilot raise drop does not block, pooled
raise breach blocks, floor/count/medical insufficient,
conversion/offered/filler misses, substrate-label + envKeys
validity, displacement census exact counts);
default-spelling check (unset stack ON, `=0` point
monoculture) in staged fixture — **geared scholar WITH party
at average encounter gear** (Steve 2026-11-13), medical
member healer unset vs point `=0`, raise still answered, no
RNG in picker path.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only (app.js/sprites.js/tile-scenes.js/move-anim.js/
drama.js), seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-organicpool-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did pooled-only coherence/healer judging
separate composition swing from mechanism failure — i.e. did
the pooled bars hold where pilot bars swung, or replicate
the miss at 16? Did conversion/offered/variety hold again?
People-only deaths, raise displacement, composite movement
or shuffle, full-seat watch outcome. Convergence:
converging | converged | parked | killed-at-pilot — organic
question only.
