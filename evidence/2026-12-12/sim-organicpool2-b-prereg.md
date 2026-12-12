# sim-organicpool2-b — prereg (organic staffing pooled confirm: pooled-only judging, pilot catastrophic-kill only)

Loop B arm sim-organicpool2-b, run fleshout-loop-b-20261212T1330Z,
axis winnability-chain. Worktree `sim-organicpool2-b`, base
`b7111f377`. Canon read first (`docs/CANON.md`), then
`docs/MEASUREMENT.md` §§9–12,14–15, predecessors
`sim-organicpool-b{,-prereg}.md`, `sim-raisedisp-b.md`,
`sim-organicconfirm-b.md`, `sim-organicstack-b.md`.
**Instruments only: NO game/policy code change expected;
never touch `src/js/win-plan.js`/`villager-agency.js`
(Loop A live) or `conversation.js` trade code (sibling arm).**
If a code blank is found, document as finding, do not fix here.

## 1. Question + why a successor (design fix declared BEFORE the band)

Four organic bands each died at pilot on a DIFFERENT single
bar, so the pooled verdict was never judged: 218 deaths-total
(metric-broken, monster deaths as harm), 221 raise accepted,
226 fit-coherence 66.0%, 229 people deaths 51 vs 40 (cap 45)
— with mechanism firing cleanly every time (medical
conversion 96–100%, offered 100%, variety 5 roles, modal
91.5–98.6%) and pilot composite treatment's way on the last
two bands (20 vs 14, 20 vs 16). Each successor made the
killing bar pooled-only (raise, then coherence+healer); the
conjunction of remaining pilot gates then killed on the next
bar. This arm completes that logic in one pre-registered step:
**lives, coherence, healer share, and raise are judged
POOLED-ONLY; the pilot kills ONLY on catastrophic failure**
(§5). This is declared before seeing the band, justified by
the four-band record above; **pooled bars are carried exactly
from sim-organicpool-b and are not weakened** (§5). No
predecessor band is re-judged or pooled.

Question: **on ordinary defaults-only villages, does the
shipped staffing stack (treatment UNSET) move the wall vs
exact pre-flip staffing (control `=0/=0`) over pooled 16,
mechanism firing organically, pooled lives/coherence/healer/
raise bars held?**

## 2. Organic substrate (frozen, exactly organicpool)

Pin audit carried from organicpool prereg §2, re-asserted:
`TIERSTRIKE` + `PARTYSTART` default-ON shipped (unset ≡ pin);
`LEADSHIELD` unset ≡ `=0`; opt-in shaping OFF organically:
`GEARACCESS HOLDERLAUNCH SENSEEXPED SPEARGATE BOWOPEN
VETREENGAGE PARTYSIZE4 FLEEREPAIR2 FIGHTALLY2` (all `=== '1'`),
`FLEESTAY=narrow` incl. voice family. Recorder kept,
observation-only, identical both legs: `SECONDLINK_CENSUS=1`,
capture cap 250,000, funnel/fit/offered recorders (pure reads,
passthrough wrappers, no RNG, no behavior writes; overflow =
validity failure). Displacement census is analyzer-side.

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

- **Pilot 8 paired seeds 235101–235108; confirm 235109–235116
  spends ALWAYS unless a §5 catastrophic kill fires; judged
  pooled 16.**
- **Band shift, noted:** briefed band 233101–233116 is USED —
  whole-token PCRE2 rg over `evidence scripts docs` (`*.md`,
  `*.js`) hits `evidence/2026-12-12/journey-landing-r357{,-prereg}.md`
  + `scripts/journey-landing-r357-20261212.js` (233101–233110).
  Shifted to next unused x101 band **235101–235116**: same rg
  zero hits in repo, zero hits in `hidden_files/sim-findings.md`,
  `convergence-tracker.md`, and live claims (Loop A 231/232,
  sibling 234; own claim names 233, superseded by this note).
  (236 is named in the journey prereg, skipped.)
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** — same horizon as predecessors (first-link +
  national + seat window, long conversation tail,
  MEASUREMENT §10); early death stops a seed earlier, itself a
  wall readout (median/lost).
- Pool sizing (§14b): predecessor pilots produced 491–743
  treatment rolepicks, 25–163 medical, wall 5–8/8 both legs;
  pooled count bars carried (≥100 pooled, medical cell ≥20
  pooled), floor rule retained.

## 4. Instrument (frozen shape)

Clone+adapt organicpool instruments with `organicpool2`
names; predecessor instruments untouched:

- Driver `scripts/organicpool2-field-driver-b.js`: arm
  `organicpool2-b`, prefix `organicpool2-b`, modes `before`
  (0/0) / `after` (both unset) only; env allowlist +
  substrate-pin-absent + spelled-`=1` refusal guards.
- Analyzer `scripts/analyze-organicpool2-b.js`
  (+`--selftest` broken controls): organicpool census/
  coherence/filler/wall/composite, people-only deaths
  guardrail, pooled-only raise, displacement census
  (descriptive), **plus the §5 key change: pilot extension =
  no catastrophic kill + validity clean; everything else
  pooled-only.** Selftest must include broken controls
  proving: pilot people-deaths breach within +20 does NOT
  block, >+20 DOES; pilot coherence/healer(≥5%)/raise/filler/
  variety misses do NOT block; healer <5%, conversion <80%,
  offered <90%, wins/national −3 DO block; pooled coherence/
  healer/raise/people breaches block GO; monster surge does
  not; displacement census exact.
- Panel builder `scripts/build-organicpool2-b-panels.js`;
  proof `scripts/test-organicpool2-b.js` (§6).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary:** wall movement organically — composite
`C = national + wins + fullSeat + wave5Faced` (predecessor
definition, each 0–16 pooled), strict-better with component
guards. **Mechanism co-primary:** staffing census. **Named
secondary / watch (reported, never a silent re-score):**
full-seat watch — full/lesser counts both legs; watch flags
if treatment full = 0 pooled OR full delta ≤ −1; flagged
watch is named + proposed as finding, does not convert
GO↔NO-GO beyond the frozen component guard. Secondary census:
national+wins subtotal, second link, raise displacement
census, monster deaths (activity).

**KEY CHANGE (pre-registered, this run only): pilot kills
ONLY on catastrophic failure; confirm 8 ALWAYS spends
otherwise; pooled 16 judges.** Catastrophic = any of:
(a) mechanism absent — treatment healer share **<5%**, OR
medical conversion **<80%** (0 medical picks counts), OR
offered healer-share **<90%** on either leg (overall or
medical menus; null counts); (b) treatment people deaths
**> control + 20**; (c) treatment wins **or** national
**≥3 below** control. Instrument validity failure ⇒ STOP,
no confirm spend (not a verdict). Pilot coherence, healer
share ≥5%, raise, filler, variety, lost, median, second-link,
and the pooled-form people-deaths cap do NOT gate extension;
all are reported exactly at pilot and judged pooled.

**Pooled bars carried EXACTLY from sim-organicpool-b §5
(not weakened):**

- **GO (pooled 16), all required:**
  1. **Wall moves:** `C_treatment > C_control` strictly AND
     each component (national, wins, fullSeat, wave5Faced)
     ≥ control −1.
  2. **Mechanism fires organically:** distinct ≥3, max ≤60%,
     count ≥100, **healer ≥8% pooled**, medical conversion
     ≥70% pooled, **coherence ≥70% pooled**, offered ≥90%
     both legs (overall + medical).
  3. Guardrails + validity + sense below.
- **INSUFFICIENT-DATA (pooled):** `C_control + C_treatment < 4`
  OR treatment rolepicks <100 OR medical picks <20. Never GO;
  a guardrail breach outranks it as NO-GO (harm).
- **NO-GO:** pooled, sufficient pool, and (composite not
  strictly better, or a component < control −1, or a
  mechanism bar misses, or a guardrail breaches).
  Killed-at-pilot = catastrophic kill only, no confirm spend.
- **GUARDRAILS (pooled 16):** lost ≤ control +1, median
  survival ≥ control −5d, filler ≤ control +3pp, second-link
  ≥ control −1, **people deaths (villager+person kinds)
  ≤ max(control × 1.10, control + 5)** — predecessor's exact
  form (the +5 floor, stricter than a +8 floor); deaths
  total / per-run / player-flagged / monster deaths census
  only, never blocking. **Raise accepted ≥ control −6
  pooled.** Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `organicpool2-b`, policy risk-aware, censusEnv `1`,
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
  trade-off, not concept-death of staffing itself. A pooled
  people-deaths breach is a real lives cost, named as such
  with exposure (village-days) reported descriptively — the
  frozen cap still judges.

## 6. Proof plan

`scripts/test-organicpool2-b.js`, pre- and post-corpus: driver
env guards spawned under minimal env (substrate pin refused,
spelled `=1` treatment refused, split stack refused, unknown
key refused, control labels `'0'` / treatment `null`);
analyzer `--selftest` broken controls (§4 list);
default-spelling check (unset stack ON, `=0` point
monoculture) in staged fixture — **geared scholar WITH party
at average encounter gear** (Steve 2026-11-13), medical
member healer unset vs point `=0`, raise still answered, no
RNG in picker path.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only (app.js/sprites.js/tile-scenes.js/move-anim.js/
drama.js), seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-organicpool2-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did pooled-only judging finally judge
the pooled wall — and did the pooled bars hold where pilot
bars swung, or replicate a miss at 16 (which bar, at what
margin)? Did conversion/offered/variety hold a fifth time?
People-only deaths pooled vs the 229 pilot signal, raise
displacement, composite movement or shuffle, full-seat watch
outcome. Convergence: converging | converged | parked |
killed-at-pilot — organic question only.
