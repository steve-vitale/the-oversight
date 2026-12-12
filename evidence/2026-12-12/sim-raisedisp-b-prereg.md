# sim-raisedisp-b — prereg (raise-displacement + pooled-only raise guardrail)

Loop B arm sim-raisedisp-b, run fleshout-loop-b-20261212T1030Z,
axis winnability-chain. Worktree `sim-raisedisp-b`, base
`ea1eb8566`. Canon read first (`docs/CANON.md`), then
`docs/PARTY.md`, `docs/CONVERSATIONS.md`, predecessor
`evidence/2026-12-12/sim-organicconfirm-b{,-prereg}.md` and
`sim-organicstack-b.md` in full. **Instruments only: NO
game/policy code change either way; never touch
`src/js/win-plan.js` (Loop A live there).** If a code blank is
found, document as finding, do not fix here.

## 1. Question + why a successor

sim-organicstack-b (218101–108) killed-at-pilot on deaths-TOTAL
(monster deaths counted as harm). sim-organicconfirm-b
(221101–108) fixed that (people 44 vs 39 exact-cap pass,
monster 506 vs 525 census, mechanism fired healer 17.6% /
medical 84/84, composite pilot 15 vs 13) but killed-at-pilot
on the sole remaining extension miss: post-first raise
accepted 26 vs 31 (−5, bar ≥ control −3), concentrated in two
seeds (−3, −3, rest net +1), with seated-raise sittings
39 vs 47 and offers-with-accept 55 vs 65 moving the same way.
Its metric review proposed, for the NEXT run only: (a)
raise-displacement instrumentation, or (b) pooled-only raise
guardrail. **This arm does both, pre-registered here before
corpus.** Neither predecessor band is re-judged or pooled.

Question: **on ordinary defaults-only villages, does the
shipped staffing stack (treatment UNSET) move the wall vs
exact pre-flip staffing (control `=0/=0`) over pooled 16,
mechanism firing organically, lives + pooled raise guardrails
held — and if raises fall, is the fall displacement
(seated/offered shrinkage, non-raise verbs taken while a raise
is pending) or per-seed perturbation?**

## 2. Organic substrate (frozen, exactly predecessor)

Pin audit carried from organicconfirm prereg §2, re-asserted:
`TIERSTRIKE` + `PARTYSTART` default-ON shipped (unset ≡ pin);
`LEADSHIELD` unset ≡ `=0`; opt-in shaping OFF organically:
`GEARACCESS HOLDERLAUNCH SENSEEXPED SPEARGATE BOWOPEN
VETREENGAGE PARTYSIZE4 FLEEREPAIR2 FIGHTALLY2` (all `=== '1'`),
`FLEESTAY=narrow` incl. voice family. Recorder kept,
observation-only, identical both legs: `SECONDLINK_CENSUS=1`,
capture cap 250,000, funnel/fit/offered recorders (pure reads,
passthrough wrappers, no RNG, no behavior writes; overflow =
validity failure). The displacement census (§4) is analyzer-side
derivation from already-recorded events — no new recorder, no
behavior surface.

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

- **Pilot 8 paired seeds 226101–226108; confirm 226109–226116
  only if pilot extension (§5) met; judged pooled 16, else
  killed-at-pilot.** Band freshness verified BEFORE corpus by
  this worker: whole-token grep `22610[1-9]|22611[0-6]` over
  `evidence/*/sim-*-prereg.md`, `evidence/*/journey-*-prereg.md`
  (worktree), `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, `hidden_files/
  lever-claims/` (goal workspace) → **zero hits except this
  run's own claim file** (fleshout-loop-b-20261212T1030Z.json).
  Sibling Loop A claim bands 223101–223116 / 225101–225116 are
  not this arm's and are not touched.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** — same horizon as predecessors (first-link +
  national + seat window, long conversation tail,
  MEASUREMENT §10); early death stops a seed earlier, itself a
  wall readout (median/lost).
- Pool sizing (§14b): predecessor pilots produced 576–743
  treatment rolepicks, 84–163 medical, wall 7–8/8 both legs;
  bars below are within pool scale; count bars carried
  (≥50 pilot / ≥100 pooled, medical cell ≥20 pooled), floor
  rule retained.

## 4. Instrument (frozen shape)

Clone+adapt organicconfirm instruments with `raisedisp`
names; predecessor instruments untouched:

- Driver `scripts/raisedisp-field-driver-b.js`: arm
  `raisedisp-b`, prefix `raisedisp-b`, modes `before` (0/0) /
  `after` (both unset) only; env allowlist + substrate-pin-
  absent + spelled-`=1` refusal guards.
- Analyzer `scripts/analyze-raisedisp-b.js` (+`--selftest`
  broken controls): predecessor census/coherence/filler/wall/
  composite, people-only deaths guardrail, **plus the §5
  raise change and the displacement census**:
  per-seed, post-first, both legs — raise staged / seated
  sittings (talkOpen with pending raise) / offered menus with
  `link:accept` + offer days / accept turns / decline turns /
  raise accepted / refused / expired; **pending-raise turn
  census**: every `convoTurn` recorded with a pending raise,
  split `link:accept` / `link:decline` / `party_rolepick:*` /
  filler (recap+silence+menu:more) / other, with shares;
  pending-raise offer census (menus while pending, with vs
  without `link:accept`); per-seed paired deltas (accepted,
  seated, offered, rolepick-while-pending) and their Pearson
  correlations across seeds (descriptive, n named; undefined
  variance reported as null, never faked). Displacement
  reading is **descriptive, never a gate**: displacement-
  consistent iff pooled accepted delta <0 AND (seated delta
  <0 OR offered delta <0 OR rolepick-while-pending share
  rises ≥2pp); perturbation-consistent iff accepted delta <0
  with seated/offered deltas ≥0 and no such share rise;
  otherwise mixed/no-drop, named exactly.
  Selftest must include broken controls proving: a pilot raise
  drop beyond −3 alone does NOT block extension; a pooled
  raise drop beyond −6 DOES block GO; monster surge does not
  block; people breach does; displacement census counts
  pending-raise verbs exactly.
- Panel builder `scripts/build-raisedisp-b-panels.js`;
  proof `scripts/test-raisedisp-b.js` (§6).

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

**KEY CHANGE (pre-registered, this run only): raise-accepted
is a POOLED-ONLY guardrail.** It does NOT gate pilot extension
in any amount. Pooled bar: **raise accepted ≥ control −6**
over 16 seeds. Justification, frozen: predecessor bar was
−3 per 8 seeds; −6 per 16 is the same per-seed tolerance
(−0.375/seed) judged where the count is large enough that
two-seed concentration (−5 of −5 on 221101–108) cannot alone
kill the run; it is not toothless — a replicated predecessor-
rate drop (−5/8 ⇒ ≈−10/16) still breaches −6 and is NO-GO.
Pilot raise numbers are reported exactly and feed the
displacement census; they block nothing.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct ≥3 AND max share ≤60% AND count ≥50 AND healer
  share ≥8% AND medical conversion ≥70% (medical picks = 0 ⇒
  fails as substrate-absent, named) AND coherence ≥70% AND
  offered healer-share ≥90% on BOTH legs (overall and medical
  menus; medical menus = 0 either leg fails) AND filler
  ≤ control +3pp AND pilot guardrails below hold AND validity
  clean. Pilot wall counts and pilot raise-accepted do NOT
  gate extension. Instrument validity failure ⇒ STOP, no
  confirm spend.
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
- **GUARDRAILS:** lost ≤ control +1, median survival
  ≥ control −5d, filler ≤ control +3pp, second-link
  ≥ control −1, and **people deaths (villager+person kinds)
  ≤ max(control × 1.10, control + 5)** — the ONLY deaths
  guardrail; deaths total / per-run / player-flagged / monster
  deaths census only, never blocking. These bind pilot (same
  form, 8 seeds) and pooled (16). **Raise accepted binds
  pooled ONLY: ≥ control −6** (see key change). Breach ⇒
  NO-GO (pooled) / no extension (pilot, raise excluded).
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm `raisedisp-b`,
  policy risk-aware, censusEnv `1`, rolefit/rolevacancy env
  `0` control / `null` treatment, roletrim/turnpick/endfiller/
  acceptfloor/acceptration/rolepick/talk/raiser env `null`
  both, every substrate pin env `null` both legs
  (`substrateEnv` + `envKeys` allowlist), capture complete at
  cap 250,000, 0 instrument errors, table fields present;
  rolepick events carry fit inputs AND `offeredIds` containing
  the picked id.
- **SENSE:** sittings quoted verbatim both legs, paired
  same-seed/person where available; treatment judged honestly
  (medical staffed healer when unheld, non-medical not forced,
  roles stick, modal share); control point-monoculture quoted
  as counterpoint; refusal census, spam ≤2/seed-day; pending-
  raise sittings sampled for robotic repetition.
- **PANEL:** balanced panel (§15) attached (compare `.md`);
  evidence, never judge — panel `villageDeaths` still counts
  monster deaths and is read with that definition named.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  expected, reported verbatim if so, baseline NOT
  rolled/re-seeded, LOUD lines investigated same-run.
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
  mechanism share miss with offered ≥90% and medical cell
  present = stack mechanism failure in ordinary villages,
  named as such; floor pool = INSUFFICIENT-DATA. A pooled
  raise breach with displacement-consistent census is named a
  throughput trade-off, not concept-death of staffing itself.

## 6. Proof plan

`scripts/test-raisedisp-b.js`, pre- and post-corpus: driver
env guards spawned under minimal env (substrate pin refused,
spelled `=1` treatment refused, split stack refused, unknown
key refused, control labels `'0'` / treatment `null`);
analyzer `--selftest` broken controls (GO, wall-unmoved
NO-GO, component-drop NO-GO, people-deaths harm NO-GO,
monster-surge-does-not-block, **pilot raise drop does not
block extension, pooled raise breach blocks GO**, floor/
count/medical insufficient, healer/conversion/coherence/
offered/filler misses, substrate-label + envKeys validity,
displacement census exact counts); default-spelling check
(unset stack ON, `=0` point monoculture) in staged fixture —
**geared scholar WITH party at average encounter gear**
(Steve 2026-11-13), medical member healer unset vs point
`=0`, raise still answered, no RNG in picker path.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only (app.js/sprites.js/tile-scenes.js/move-anim.js/
drama.js), seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-raisedisp-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did pooled-only raise judging separate
replication from two-seed perturbation? Did the displacement
census separate menu competition from divergence? Did
people-only deaths still measure lives? Composite movement
or shuffle? Full-seat watch outcome. Convergence:
converging | converged | parked | killed-at-pilot — organic
question only.
