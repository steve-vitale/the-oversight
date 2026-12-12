# sim-organicstack-b — prereg (organic-substrate confirm of the default staffing stack)

Loop B arm sim-organicstack-b, run fleshout-loop-b-20261212T0830Z,
axis winnability-chain. Worktree `sim-organicstack-b`, base
`e412e6299`. Canon read first (`docs/CANON.md`),
`docs/MEASUREMENT.md` §§9–12, 14–15, and predecessor
`evidence/2026-12-12/sim-stackflip-b.md` + its prereg in full.
0630Z blank 3. **This is a confirm, not a flip decision: NO
code change either way.** This arm changes no game/policy code
— instruments (driver/analyzer/panel-builder/proof), prereg,
evidence, corpora only. `competent.js`, `win-plan.js`, agency,
`conversation.js`, `party-formal.js`, and all of `src/js/`
untouched. Loop A live on holderbypass/sweepcombo, sibling
Loop B arm editing `competent.js` (tradeprice) — neither
touched.

## 1. Question

sim-stackflip-b flipped `ROLEFIT`+`ROLEVACANCY` default-ON in
`scripts/policies/competent.js` on a SHAPED substrate
(substrate pins below, census on): pooled GO healer 17.7%,
medical conversion 115/115, national flat 14=14, wins 16 vs
14, deaths equal — and explicitly NO organic claim.

Question: **on ordinary, defaults-only villages — no
substrate pins, every shipped default unset — does the
default staffing stack (treatment: `ROLEFIT`/`ROLEVACANCY`
UNSET, i.e. shipped default-ON spelling) move or hold the
wall vs exact pre-flip staffing (control: `ROLEFIT=0
ROLEVACANCY=0`), with the staffing mechanism firing
organically and guardrails held?** GO = the stack moves
ordinary villages (named exactly); NO-GO = shaped-only
effect, ordinary villages unmoved or harmed — that overturns
the convergence picture and will be said plainly, never
re-scored. Either verdict is a result.

## 2. Pin audit — what "organic" means for this run (frozen)

Each stackflip substrate pin audited against shipped code at
base `e412e6299`:

| Pin (stackflip value) | Shipped gate | Class |
|---|---|---|
| `TIERSTRIKE=1` | `var tierStrikeOn = true`, only `=0` opts out (`src/js/fieldFights.js`) | **already default-ON** — unset ≡ `=1` |
| `PARTYSTART=1` | `var _partyStart = true`, only `=0` opts out (`src/js/villager-agency.js`) | **already default-ON** — unset ≡ `=1` |
| `LEADSHIELD=0` | `=== '1'` (`src/js/fieldFights.js`) | **unset ≡ `=0`** — off either way |
| `GEARACCESS=1` | `=== '1'` (`src/js/villager-build.js`) | opt-in shaping — organic OFF |
| `HOLDERLAUNCH=1` | `=== '1'` (`companion-score.js`, `win-plan.js`, `villager-brain.js`, `villager-agency.js`) | opt-in shaping — organic OFF |
| `SENSEEXPED=1` | `=== '1'` (`src/js/party-wiring.js`) | opt-in shaping — organic OFF |
| `SPEARGATE=1` | `=== '1'` (`src/js/game.js`) | opt-in shaping — organic OFF |
| `BOWOPEN=1` | `=== '1'` (`src/js/game.js`) | opt-in shaping — organic OFF |
| `VETREENGAGE=1` | `=== '1'` (`win-plan.js`, `villager-brain.js`, `game.js`) | opt-in shaping — organic OFF |
| `PARTYSIZE4=1` | `=== '1'` (`win-plan.js`, `villager-brain.js`) | opt-in shaping — organic OFF |
| `FLEEREPAIR2=1` | `=== '1'` (`src/js/win-plan.js`) | opt-in shaping — organic OFF |
| `FIGHTALLY2=1` | `=== '1'` (`src/js/fieldFights.js`) | opt-in shaping — organic OFF |
| `FLEESTAY=narrow` | `=== '1' \|\| === 'narrow'` (`src/js/fieldFights.js`); STAYVOICE/STAYSEVERITY/STAYREPEAT are default-on-inside-narrow only | opt-in shaping — organic OFF, incl. its voice family |
| `SECONDLINK_CENSUS=1` | driver retention flag only (see below) | recorder, kept, justified |
| capture cap 250,000, funnel/fit/offered recorders | driver instruments, both legs | recorders, kept, justified |

So organic differs from shaped exactly where it should:
nine opt-in levers + FLEESTAY=narrow turn OFF; TIERSTRIKE +
PARTYSTART stay on because they ship on; LEADSHIELD stays
off. Any wall difference vs stackflip numbers is
separate-substrate context only — never merged or averaged.

**Recorder justification (observation-only).**
`SECONDLINK_CENSUS=1` gates only output retention in the
driver: the daily census snapshot is computed identically
both legs (and would be computed with the pin off), event
wrappers are this-preserving passthroughs installed both
legs, fit/offered capture is a pure pre-turn read, sysSay
capture only appends strings. No RNG draws, no writes to
resources/roster/standing; the only writes are lazy
empty-lore-object creation inside `knowsVillage`/
`vgoalWeights` reads, which the game itself performs on
first read, identical both legs. Without retention the
analyzer cannot see table/raise/staffing at all — harness
validity requires it, behavior does not depend on it. The
capture cap (250,000) bounds retention, not behavior;
overflow is a validity failure, not a silent truncation.

**Organic discipline (frozen).** Runs under `env -i`: only
`PATH`/`HOME` plus named driver pins (`SEEDS DAYS RUN MODE
OUTDIR SECONDLINK_CENSUS`, plus `ROLEFIT ROLEVACANCY` on the
control leg only). The driver refuses ANY other env key by
name (allowlist), so no opt-in lever anywhere in `src/js` or
the policies can leak in — stronger than listing pins.
Shipped defaults all UNSET both legs (labels `null`):
`ROLETRIM TURNPICK ENDFILLER ACCEPTFLOOR ACCEPTRATION
COMPETENT_TALK RAISER_SEAT` (all `!== '0'`, default ON),
`ROLEPICK` (`=== '1'`, default off), and every substrate pin
above. Records carry `substrateEnv` (every pin `null` both
legs) + `envKeys` (sorted key list); analyzer validity
asserts both.

## 3. Design + sizing (frozen)

- **Pilot 8 paired seeds 218101–218108; confirm
  218109–218116 only if pilot extension (§5) met; judged
  pooled 16, else killed-at-pilot.** Band freshness verified
  BEFORE corpus: whole-token grep `21810[1-9]|21811[0-6]`
  over `evidence/*/sim-*-prereg.md`,
  `evidence/*/journey-*-prereg.md`,
  `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`,
  `hidden_files/lever-claims/` → **zero hits except this
  run's own claim file** (fleshout-loop-b-20261212T0830Z.json,
  which names the band). 217 sibling tradeprice, 215/216
  Loop A live.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** — same horizon as stackflip for
  comparability (first-link + national + seat window and the
  long conversation tail where rolepicks accumulate,
  MEASUREMENT §10); organic villages that die earlier stop
  earlier by the death-aware rule, which is itself a wall
  readout (median/lost), not a horizon artifact.
- **Sole variable:** control `ROLEFIT=0 ROLEVACANCY=0` (exact
  pre-flip staffing) vs treatment `ROLEFIT`/`ROLEVACANCY`
  **UNSET** (shipped default-ON — this also re-tests the
  default spelling organically; labels `null` in treatment
  records, `'0'` in control). Driver guards refuse every
  other combination, including spelled `=1` treatment (unset
  is the point), split stack, and any substrate pin present.
- Pool sizing (§14b): shaped stackflip produced 479 pilot /
  1,118 pooled treatment rolepicks and wall counts 14–16/16.
  Organic villages lose nine shaping levers, so both pools
  shrink by an unknown amount: rolepick count bars are
  discounted to ≥50 pilot / ≥100 pooled (below = insufficient
  mechanism pool, §5), and wall bars are sized for a low
  base rate via a composite (§5) with an explicit floor rule
  — a 16-seed band where the wall is barely reached in
  either leg cannot distinguish shaped-only from floor, and
  will be called INSUFFICIENT-DATA, not dressed as either
  verdict. Medical picks were ~10% of shaped rolepicks;
  pooled medical cell <20 = insufficient mechanism pool.

## 4. Instrument (frozen shape)

Copy+adapt stackflip instruments with `organicstack` names;
stackflip instruments untouched:

- Driver `scripts/organicstack-field-driver-b.js`: arm
  `organicstack-b`, prefix `organicstack-b`, modes `before`
  (0/0) / `after` (both unset) only — no equiv mode. Env
  allowlist guard + explicit substrate-pin-absent guards +
  `=1`-treatment refusal. Records add `substrateEnv`,
  `envKeys`, effective-default flags for TIERSTRIKE/
  PARTYSTART (source-declared default ON, env `null`).
- Analyzer `scripts/analyze-organicstack-b.js`
  (+`--selftest` broken controls incl. GO, wall-unmoved
  NO-GO, harm NO-GO, floor-insufficient, mechanism-
  insufficient, substrate-label validity): predecessor
  census/coherence/filler/guardrails/wall + wave-5 faced
  (any `allFights` row wave ≥5) vs wave-5 unlock
  (`maxWave` ≥5) split + people deaths (villager+person
  kinds) alongside both predecessor death definitions +
  composite wall verdict (§5).
- Panel builder clone `scripts/build-organicstack-b-panels.js`;
  proof `scripts/test-organicstack-b.js` (§6).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary:** wall movement organically — composite
`C = national + wins + fullSeat + wave5Faced` (each 0–16
pooled), judged with component guards. **Mechanism:**
staffing census (healer share, medical conversion, offered
census, coherence). **Guardrails** as below. No code change
either way; GO/NO-GO is a verdict on the shipped stack in
ordinary villages.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  distinct **≥3** AND max share **≤60%** AND count **≥50**
  AND healer share **≥8%** AND medical conversion **≥70%**
  (medical picks = 0 ⇒ extension fails as substrate-absent,
  named) AND coherence **≥70%** AND offered healer-share
  **≥90% on BOTH legs** (overall and medical menus; medical
  menus = 0 on either leg fails) AND filler **≤ control
  +3pp** AND pilot guardrails hold AND validity clean.
  Pilot wall counts do NOT gate extension (8 seeds, low
  organic base rate — floor at pilot is expected noise, the
  pooled floor rule judges it). Instrument validity failure
  ⇒ STOP, no confirm spend.
- **GO (pooled 16), all required:**
  1. **Wall moves:** `C_treatment > C_control` (strictly;
     net-zero composite is unmoved, however the components
     shuffle — stricter than not-worse-plus-one-better,
     because paired-16 net zero is not movement) AND each
     component (national, wins, fullSeat, wave5Faced)
     **≥ control −1**.
  2. **Mechanism fires organically:** distinct ≥3, max
     ≤60%, count ≥100, healer ≥8%, medical conversion
     ≥70%, coherence ≥70%, offered ≥90% both legs (overall
     + medical). Bars carried from stackflip except count
     (discounted §3: organic seating has no shaped party/
     wave substrate, earlier deaths truncate the sitting
     tail; healer/conversion/coherence are shares, not
     counts, so they are NOT discounted).
  3. Guardrails + validity + sense below.
- **INSUFFICIENT-DATA (pooled):** `C_control + C_treatment
  < 4` (wall floor — organic villages barely reach the
  composite in either leg) OR treatment rolepicks <100 OR
  medical picks <20. Named as insufficient, never GO; if a
  guardrail also breaches, NO-GO (harm) outranks
  insufficient.
- **NO-GO:** pooled, sufficient pool, and (wall composite
  not strictly better, or a component < control −1, or a
  mechanism bar misses, or a guardrail breaches).
  Killed-at-pilot = extension miss, no confirm spend.
- **GUARDRAILS (pooled; pilot same form):** lost ≤ control
  +1, median survival ≥ control −5d, post-first raise
  accepted ≥ control −3, filler ≤ control +3pp, second-link
  ≥ control −1, **deaths ≤ control +10% under both
  predecessor definitions** (pooled total AND
  village-deaths/run — same ratio at equal n, both reported)
  **and people deaths** (villager+person kinds; monster
  deaths dominate the total, §14c roster rule) ≤ control
  +10% or +5 absolute, whichever is larger (small-pool
  allowance, frozen here). Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `organicstack-b`, policy risk-aware, censusEnv `1`,
  rolefitEnv/rolevacancyEnv `0` control / `null` treatment,
  roletrim/turnpick/endfiller/acceptfloor/acceptration/
  rolepick/talk/raiser env `null` both, **every substrate
  pin env `null` both legs** (`substrateEnv` + `envKeys`
  allowlist), capture complete at cap 250,000, 0 instrument
  errors, table fields present; rolepick events carry fit
  inputs AND `offeredIds` containing the picked id.
- **SENSE:** sittings quoted verbatim both legs, paired
  same-seed/person where available; treatment judged
  honestly (medical staffed healer when unheld, non-medical
  not forced, roles stick); control point-monoculture quoted
  as counterpoint. Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal expected and reported verbatim, baseline
  NOT rolled/re-seeded, LOUD lines investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/
  wave-5-unlock/wave-5-faced/median/lost/max standing/deaths
  (both definitions + people) both legs, every report,
  labeled **ORGANIC defaults-only**. Stackflip shaped
  numbers cited only as separate-substrate context.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING if offered
  <90% either leg or medical picks ≈0 (menu/seating
  substrate absent organically); CONCEPT-DEAD if mechanism
  fires but wall composite unmoved/worse or guardrails
  breach at sufficient pool (deliberate staffing does not
  move ordinary villages — shaped-only effect, said
  plainly); mechanism share miss with offered ≥90% and
  medical cell present = stack mechanism failure in
  ordinary villages, named as such. Floor pool =
  INSUFFICIENT-DATA, not a kill class.

## 6. Proof plan

`scripts/test-organicstack-b.js`, pre- and post-corpus:
driver env guards spawned as child processes under minimal
env (substrate pin present refused, spelled `=1` treatment
refused, split stack refused, unknown env key refused,
control labels `'0'` / treatment labels `null` in a staged
record shape check); analyzer `--selftest` broken controls
(GO, wall-unmoved NO-GO, component-drop NO-GO, harm NO-GO,
floor-insufficient, count/medical insufficient, healer/
conversion/coherence/offered/filler/deaths/people-deaths
misses, substrate-label + envKeys validity); default-
spelling check (unset stack ON, `=0` point monoculture) in
staged fixture — geared scholar WITH party at encounter
gear (Steve 2026-11-13), medical member healer unset vs
point `=0`, raise still answered, no RNG in picker path.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only, seed Math.random BEFORE eval, never stub
`Game.save`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-organicstack-b` if
needed.

## 7. Metric review placeholder

Filled in evidence: did the composite measure ordinary-
village movement or floor noise? Did staffing shares hold
without shaped seating? Convergence: converging |
converged | parked | killed-at-pilot — for the organic
question specifically, shaped convergence never substituted.
