# sim-summonsvoice-b — prereg (ratings-summons voice variety)

Run `fleshout-b-20261206T0430Z`, Loop B arm 2, axis
winnability-chain. Branch/worktree `sim-summonsvoice-b`, base
HEAD `c2f581c7d` (sim-arenafall-b landed). Canon read first
(`docs/CANON.md`), then `docs/CONTESTS.md`,
`docs/MEASUREMENT.md` §§9–12, 14–15,
`evidence/2026-12-06/sim-arenafall-b.md` (+ its prereg for
substrate, sim-doorbeat-a prereg for the voice-arm shape).
Canon: contests/summons are played, not RNG; TV never kills;
the ratings summons is a promo stunt for a care package
(docs/CONTESTS.md "Ratings summons", contests.js header).
No canon doc covers summons copy variety — stated, not
invented; copy stays inside the implemented truth below.

Parallel-live surfaces NOT touched: `table.js`,
`hierarchy.js`, `competent.js` (Loop A 0415Z), arm-1
scripts (sim-standscale-b). Game-code surface is
`src/js/contests.js` voice ONLY: `ratingsSummonsPhases()`
brief text + choice notes, and — prereg-scoped here —
`fireRatingsSummons()`'s two opening lines. No mechanics:
`reqKcal: 200`, `kcal: -200`, trauma 4/2/0, `next`
WIN/LOSE/REFUSE, labels/subs (cost truth), favor
(+3 stunt / +1 phone / −2 refuse in `_showEnd`), viewership
+2 + recordMoment on a delivered stunt, care-package attempt
(may whiff, said aloud), blocked empty-tank refusal — all
preserved exactly, every variant.

## 1. Blank (verified in code at prereg time)

`ratingsSummonsPhases()` returns one verbatim brief
("interpretive dance about the food supply… Your body is the
budget. Your dignity is the marketing spend.") and one
verbatim note per choice, every summons, forever;
`fireRatingsSummons()` opens with the same two lines every
time. Arenafall sense residual: "summons brief
word-identical across summons — the known 1-line-pool
class." Field pool (§14b, arenafall corpus, risk-aware):
11 summons briefs / 16 seeds (pilot 6/8, confirm 5/8;
0–2 per seed), choices taken 10 stunt / 1 phone (blocked
empty-tank) / 0 refuse. Exposure is real but thin — bars
below are count-form with a pre-registered
INSUFFICIENT-DATA path; never GO on zero/thin exposure.

## 2. Build (frozen shape)

- **Pool:** 6 brief variants, 6 opening-line pairs, 6 stunt
  notes, 6 phone notes, 6 refuse notes. Variant 0 of each
  pool is the exact old verbatim line(s), so the old voice
  remains in rotation. Labels/subs/next/costs are NOT
  pooled — byte-identical to today in every variant.
- **Pick:** deterministic FNV-1a hash (doorbeat precedent)
  of `villagerId|day|count`, where day =
  `state.scholar.day` and count = completed summons airings
  read read-only from `state.cxAdapt.showStale.__summons`
  (verified: `_showEnd` increments it per landing; no
  `_cxAdapt()` call, so no state creation/mutation).
  Brief/opening/stunt/phone/refuse take different hash
  slices. **No Math.random consumption, no state writes** —
  trajectory cannot perturb.
- **Gate:** `SUMMONSVOICE=0` = exact old verbatim opening +
  brief + notes (read at call time; browser/no-process =
  ON, doorbeat pattern). Default ON only under the frozen
  enablement rule: GO, or INSUFFICIENT-DATA field exposure
  with staged proof + identity + guardrails green
  (arenafall/doorbeat precedents) ⇒ default-ON stands.
  NO-GO ⇒ flip to opt-in (`SUMMONSVOICE=1` required) in a
  final commit before landing, finding stays open.
- **Truthful-only claims (frozen copy law):** every brief
  says promo stunt, live, sixty seconds, for the ratings,
  and contains the anchors "sixty seconds" + "Your body is
  the budget."; a care package may be mentioned only as
  may/might (the engine attempt can whiff, said aloud).
  Opening pairs claim only the old facts in new words
  (numbers soft, System nervous/wants a moment, cameras
  rolling). Every stunt note contains "numbers tick"
  (engine: +2 viewership + recordMoment on delivery) and
  never guarantees a package. Every phone note contains
  "chat clocks it" (lands as a loss; numbers do not move
  up) and never claims zero favor (engine quietly files
  +1, said aloud in `_showEnd`). Every refuse note
  contains "say no" on camera and never claims no cost /
  no consequence (engine: −2 showbiz favor). No variant
  invents deeds, meters, village state, or scholar traits.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 172101–172108. Confirm: 8 fresh
  paired 172109–172116**, judged pooled 16. Frozen staging:
  confirm runs unless the pilot is a build-defect NO-GO
  (identity breach modulo strip, control-leg variety,
  untruthful-anchor miss, instrument errors) — those kill
  at pilot, §14a classified, no confirm spend. Thin pilot
  exposure (< 4 briefs) is NOT a kill: confirm runs and the
  pooled floor decides INSUFFICIENT vs GO. Naming reserves
  172101–172116 even if confirm never runs.
- **Freshness:** band 172101–172116 verified by this worker
  before prereg: whole-token grep `17210[1-9]|17211[0-6]`
  over all `evidence/*/sim-*-prereg.md` = **0 hits**,
  `scripts/*.js` = **0 hits**. Live bands 169101/170101/
  171101 are not this arm's.
- Legs paired identical seeds, **risk-aware** policy,
  **120d death-aware win-truncated** (arenafall/seqfix
  precedent; summons fire d42–86 in the arenafall corpus,
  inside the window; not fixed-200d).
- Substrate pins identical both legs, exactly
  seqfix/arenafall §3: `VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
  HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  default-ON unset list as the arenafall driver guards
  (incl. `CONTEST_NOADVANCE_GUARD` unset both legs — landed
  substrate now). **Sole variable: `SUMMONSVOICE=0` before
  vs unset after.**
- **Driver:** clone `arenafall-field-driver-b.js` →
  `scripts/summonsvoice-field-driver-b.js` (arm
  `summonsvoice-b`; inherits per-seed `rowSeq` reset).
  Changes vs clone source, exhaustive: sole variable =
  `SUMMONSVOICE` (before `=0` required, after unset
  required; `CONTEST_NOADVANCE_GUARD` unset both legs),
  output `summonsvoiceEnv`, and a record-only summons
  capture installed both legs (wrap `ratingsSummonsPhases`:
  day, completed-count, brief, per-choice
  label/sub/next/reqKcal/kcal/trauma/note; wrap
  `fireRatingsSummons`: opening lines = first two sysSays
  of the call when a phase event fired, castability-refusal
  calls recorded as refused events; `this`-preserving,
  return/throw passthrough, no RNG/state writes). Analyzer
  `scripts/analyze-summonsvoice-b.js` (+`--selftest`),
  panel builder `scripts/build-summonsvoice-b-panels.js`
  cloned from the arenafall pair. Arenafall/seqfix
  originals unedited.

## 4. Primary definition + identity strip (exact)

**Primary metric: summons voice variety at zero outcome
delta** — per leg: summons briefs (exposure), distinct
brief shapes, verbatim-repeat rate (max shape share),
distinct opening pairs, distinct chosen notes by choice;
paired before/after on identical seeds. Co-primary:
**identity modulo voice** and **truthful anchors**.
Guardrails: wins/national/wave-5/median/lost. Wall
reported both legs (national/table-where-observed/wins,
wave-4/5, median, lost, max standing).

**Strip (exact, analyzer-enforced):** deep-copy each
per-seed JSON; delete only `mode`/`leg`/`summonsvoiceEnv`;
in `summonsEvents`, replace `brief`, each choice `note`,
and `opening` lines with `<SUMMONSVOICE>` (day, count,
labels, subs, nexts, costs, refused flags must match
exactly); in `sysSays`, replace a line's text with
`<SUMMONSVOICE>` only for exact matches (multiset-counted
per seed, in order) of that seed's captured opening lines,
`📺 ` + brief, or `📺 ` + a captured choice note —
preserving day, order, and count. Everything else,
including `seq`, must be byte-identical. Unexposed seeds
(no summons event either leg) get no placeholders:
byte-identical incl seq.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Judged pooled 16 (pilot-only if killed at pilot, scaled
clauses noted):

- **INSUFFICIENT:** pooled before-leg briefs < 6 ⇒
  INSUFFICIENT-DATA, never GO (enablement per §2).
- **VARIETY:** after briefs == before briefs (total and per
  seed); before distinct brief shapes == 1 (verbatim
  control, when exposure > 0); after distinct brief shapes
  ≥ 4; after max brief-shape share ≤ 50%; after distinct
  opening pairs ≥ 3; distinct stunt notes ≥ 3 when stunt
  notes taken ≥ 4 (else reported, not judged). Pilot gate
  form: after distinct briefs ≥ 3 when pilot after briefs
  ≥ 4.
- **TRUTH:** 100% of after briefs carry both anchors; 100%
  of after stunt/phone/refuse notes carry their anchor;
  no after brief/note guarantees a care package or claims
  no-cost refusal (analyzer regex audit + sense-read);
  labels/subs/nexts/costs identical before/after on every
  captured event.
- **IDENTITY:** 16/16 seeds identical modulo the §4 strip
  (pilot 8/8). Any other diff = NO-GO + investigation.
- **GUARDRAILS:** wins/national/wave-5 after ≥ before − 1;
  median ≥ before − 5d; lost ≤ before + 1. (Identity makes
  these zero-delta by construction; reported anyway.)
- **SENSE:** read every distinct after brief/opening/note
  aloud-in-head; System/villager voice like people, no
  robotic repeat, no untruthful claim; village assessment
  (who thrived/died/why) from the corpus.
- **Validity:** exact seed sets, arm `summonsvoice-b`,
  policy `risk-aware`, `summonsvoiceEnv` `'0'` before /
  null after, capture completeness (`sysSays` ==
  `sysSayCalls`), substrate labels exact, 0 instrument
  errors, `allFights` every file. Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`summonsvoice-b-panel.md`), zero-delta expected on
  observed metrics; status is evidence, never judge.
  Telemetry vs scale-wall baseline attempted verbatim —
  recorder-refusal reported as-is, baseline not re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-summonsvoice-b.js`, encounter-gear fixture
(geared scholar + party — Steve 2026-11-13), real game load
(full src/js index order minus DOM-only, Math.random seeded
before eval, never stub `Game.save`):

(a) **Staged variety:** fire summons across staged
days/counts (≥ 24 stagings) — ≥ 5 distinct briefs, ≥ 4
distinct opening pairs, ≥ 4 distinct notes per choice;
same day/count/id re-fire = same variant (deterministic).
(b) **`SUMMONSVOICE=0` exact old:** opening + brief + all
three notes byte-for-byte the pre-arm strings, at several
days/counts.
(c) **Mechanics unchanged all variants:** labels/subs/next,
reqKcal 200 / kcal −200 / trauma 4-2-0 on every staged
variant; delivered stunt: kcal −200, trauma +4, favor +3
class, viewership tick; phone: trauma +2, favor +1 class;
refuse: favor −2 class, no kcal/trauma cost.
(d) **Blocked preserved:** empty-tank stunt refusal once
("don't have the body… 200 kcal… 0"), no advance, then
phone-it-in lands — voice on and off.
(e) **No RNG consumption:** Math.random sequence identical
across staged fires voice on vs off (counting wrapper /
seeded sequence compare); trajectory identity staged
(same fixture, strip voice lines, state deltas equal).
(f) **Truthful-claim checks:** anchors on every pool entry
(sweep staged variants), no package guarantee, no
no-cost-refusal claim, no digits beyond the true cost
truth in subs.
Analyzer `--selftest` on synthetic corpora (planted
identity breach, verbatim after-leg, untruthful note,
thin exposure ⇒ INSUFFICIENT). Inherited proof re-run:
arenafall 136/136. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-summonsvoice-b` if
needed.

## 7. Metric review placeholder

Filled in evidence: did distinct-shape count measure what
Steve cares about (summons moments reading as a person /
a System with more than one line), or only pool size?
Residuals named with counts (broadcast commentary pool,
`_showEnd` landing lines, other 1-line pools).

Convergence: converging | converged | parked |
killed-at-pilot, reported in evidence.
