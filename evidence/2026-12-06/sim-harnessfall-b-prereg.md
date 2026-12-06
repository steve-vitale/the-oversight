# sim-harnessfall-b — prereg (harness-default blocked-choice fallthrough)

Run `fleshout-loop-b-20261206T0030Z`, Loop B, axis
winnability-chain, arm 1 of 2. Branch/worktree
`sim-harnessfall-b`, base HEAD `a98a321be`. Canon read first
(`docs/CANON.md`), then `docs/MEASUREMENT.md` §§9–12, 14–15,
`docs/CONTESTS.md` ratings-summons section, and
`evidence/2026-12-06/sim-retryspam-b.md` (the blank). Canon
covers the summons and its 200-kcal stunt cost (CONTESTS.md
ratings summons; honest-cost refusal in `src/js/contests.js`
~4456, `{blocked:true}`, no phase advance). **No canon doc
covers harness/policy retry behavior** — this arm invents no
canon and changes **zero `src/js`**, zero `competent.js`, zero
`hierarchy.js`; the fix is harness-side
(`scripts/sim-harness.js` fallback only, plus cloned
instruments, proof, evidence).

## 1. Blank + root cause (verified in code at prereg time)

Sightings (competent verbatim): seed 125214 d81 promo contest,
unaffordable 200-kcal stunt retried **3,600× in one day**;
seed 125104 d73 summons choice-0 blocked **400×** same day.
Root cause, verified: competent has **no** `contest` handler,
so `driveContestsImpl` (`scripts/sim-harness.js` ~785) falls
back to `Game.contestChoose(0)`, **ignores the
`{blocked:true}` return**, and the `while (activeContest &&
guard++ < 400)` loop re-calls it — each retry re-voices the
identical reqKcal refusal sysSay, phase never advances, until
the 400-guard burns out (×9 drive calls/day ⇒ 3,600×). The
same landing pad catches **any policy returning false on
all-block** (capable/shark fallthroughs return false honestly,
then the harness fallback re-tries choice 0 into the same
spin). Precedent fixes already in-tree: `sharkContest`
(shark r6) and `capableContest` (sim-retryspam-b) — preference
order, skip blocked, REFUSE last, never claim a no-advance.
The only `reqKcal` choice in the game is the stunt
(`contests.js:1710`); its phase also offers Phone-it-in (LOSE,
no gate) and Refuse-on-camera (REFUSE, no gate), so
fallthrough always terminates on a real choice in-game.
Harness surface is the right surface: it is the actual owner
of both sightings and of the all-block landing pad; fixing
competent.js would leave every other handler-less/false-
returning policy spinning, and competent.js is Loop A surface
regardless.

## 2. Build (frozen shape)

- **Harness fallback fallthrough, default-ON with opt-out.**
  In `driveContestsImpl`, when no policy handler handled the
  phase and no live fight owns the beat: preference order =
  old pick **0 first**, then remaining choices in index order,
  **REFUSE last** (unless REFUSE is choice 0, where it stays
  first — the old pick). Try in order; on `{blocked:true}`
  count `ctx.harnessContestBlockedSkips` and try the next; on
  advance after ≥1 skip count
  `ctx.harnessContestFallthroughs` (and
  `ctx.harnessContestFallthroughRefusals` if the landing
  choice is REFUSE). If **every** choice blocks, count
  `ctx.harnessContestAllBlocked` and **break the drive loop**
  (terminate this drive call — never spin the 400-guard; the
  contest stays up for the next drive call, refusal voiced
  once per blocked choice per drive call, bounded). If the
  phase/choices cannot be read, exact old single
  `contestChoose(0)`. Only `{blocked:true}` is a skip signal
  (shark shape); arena/null returns keep old handling. No
  affordability pre-check: the refusal is voiced once by the
  engine (no silent actions), then the next choice is taken —
  a person hears "eat first" and phones it in. No RNG, no
  game-state writes beyond the choices themselves; unexposed
  trajectories must be byte-identical.
- **Gate:** `HARNESS_BLOCKED_FALLTHROUGH=0` restores exact old
  behavior (single `contestChoose(0)`, return ignored, loop
  to the 400-guard), read at call time. Unset (or any other
  value) = fallthrough ON. **Enablement rule (frozen):** GO,
  or INSUFFICIENT-DATA with proof + identity + guardrails
  green, ⇒ default-ON stands (bug-fix class; shark/capable
  precedents are default-ON), finding closes. NO-GO ⇒ flip to
  opt-in (`=1` required) in a final commit before landing,
  finding stays open with the miss priced.
- **Driver:** clone `retryspam-field-driver-b.js` →
  `scripts/harnessfall-field-driver-b.js` (arm
  `harnessfall-b`, evidence `2026-12-06/`). Changes vs clone
  source, exhaustive: policy capable→**competent** (require,
  `policy:'competent'`, policySha over competent.js — read
  only, never edited), sole variable =
  `HARNESS_BLOCKED_FALLTHROUGH` (before leg `=0` required,
  after leg unset required; wrong label = loud stop exit 2),
  output `capSummary`→`harnessSummary` (the four harness
  counters off the run ctx, normalized zeros both legs).
  Substrate pins, guards, recorders, capture ON both legs
  otherwise identical to retryspam/launchcapture §3.
  Analyzer `scripts/analyze-harnessfall-b.js` (+`--selftest`),
  panel builder `scripts/build-harnessfall-b-panels.js`
  cloned from the retryspam pair. Retryspam originals
  unedited.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 125517–125524.** **Frozen staging
  rule:** pilot before-leg pooled refusal lines ≥ 100 ⇒
  exposure sufficient, pilot is judged as-is and **8 seeds
  suffice** (competent exposure is high: both sightings ran
  this exact surface; each blocked event is worth 400–3,600
  before-lines, so ≥100 means the phenomenon staged).
  Pilot before < 100 ⇒ exposure-insufficient, **confirm runs**
  (fresh 8 paired 125525–125532) and judgment is pooled 16;
  pooled before < 100 ⇒ verdict **INSUFFICIENT-DATA**, never
  GO. Pilot spam/mechanism/identity/guardrail failure at
  before ≥ 100 ⇒ killed-at-pilot, confirm unrun, taxonomy
  §14a classified. Naming reserves 125517–125532 even if
  confirm never runs.
- **Freshness (verified by this worker before naming):**
  word-boundary grep `12551[7-9]|12552[0-9]|12553[0-2]` over
  `evidence/`, `scripts/`, `docs/` (`*.md`/`*.js`): **0
  hits**. (Per-seed JSON corpora excluded: numeric field
  values false-positive; retryspam used 125501–125516.)
- Legs paired, identical seeds, **competent policy**
  (single-policy disclosed; competent is the sighting surface
  and has no contest handler, so the harness fallback is the
  sole contest driver — the lever is isolated by
  construction), **120d death-aware horizon, win-truncated**
  (120d precedent: substrate games resolve ~d90; summons
  exposure accrues until win/loss in both legs alike; dead
  villages stop via the harness stop rule).
- Substrate pins identical both legs, exactly
  launchcapture/retryspam §3: `VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
  HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT`/`CORPSEGEAR`/
  `GRANTVOICE`/`PRIZEORDER`/`GEARVOICE`/`SITVERB`/
  `COURT_ANSWER`/`COUNTER_ANSWER` unset (default ON /
  recorded), off-list as launchcapture. **Sole variable:
  `HARNESS_BLOCKED_FALLTHROUGH=0` before vs unset after.**
- Pool sizing (§14b): 2 spam events / 16 competent seeds in
  the sighting corpora, each 400–3,600 lines. Pilot 8
  competent seeds: expect ~1 blocked event; bars are
  count-form against that pool with the explicit
  insufficient-exposure path above instead of a fake kill.

## 4. Primary definition

**Primary metric: reqKcal-refusal sysSay lines** ("don't have
the body for that") — pooled total and max per seed-day,
paired before/after. Co-primary: **mechanism** (harness
blocked skips / fallthroughs fire in the after leg; after-leg
refusal lines equal blocked skips — each blocked attempt
voices exactly once, no other source under competent) and
**identity on unexposed seeds** (no blocked event ⇒
byte-identical trajectory). Guardrails: wins / national /
wave-5 / median survival / villages lost. Sense-read of the
refusal→next-choice transcript is a frozen bar. Scale-wall
numbers reported both legs every stage (national /
table-sitting where observed / wins, wave-4/5 unlocks, median
survival, lost, max standing).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Judged on the pilot (before ≥ 100) or pooled 16 (confirm
ran), same bars either way:

- **INSUFFICIENT:** judged before-leg pooled refusal lines
  < 100 ⇒ INSUFFICIENT-DATA, never GO (staging per §3).
- **SPAM:** after-leg max refusal lines in any seed-day
  **≤ 1** AND after pooled **≤ 10%** of before pooled.
- **MECHANISM:** after `harnessContestBlockedSkips` ≥ 1 and
  `harnessContestFallthroughs` ≥ 1; after pooled refusal
  lines **==** after pooled blocked skips.
- **IDENTITY:** every seed with before refusal lines == 0 and
  after blocked skips == 0 is byte-identical across legs
  after removing only `mode`/`leg`/`fallthroughEnv`. Any
  other diff = NO-GO + investigation.
- **GUARDRAILS:** wins after ≥ before − 1; national after ≥
  before − 1; wave-5 unlocks after ≥ before − 1; median
  survival after ≥ before − 5d; lost after ≤ before + 1.
  A GO with a guardrail breached is NO-GO (§14).
- **SENSE:** on every after-leg blocked event, the transcript
  reads like a person: refusal voiced **once**, next choice
  (phone-it-in or refuse) taken the same beat, contest
  advances/ends; no repeated identical refusal lines anywhere
  in the after leg. Before-leg spam context read and quoted.
- **Validity:** exact seed sets, arm `harnessfall-b`, policy
  `competent`, `fallthroughEnv` `'0'` before / null after,
  capture completeness `sysSays.length == sysSayCalls` both
  legs, substrate env labels exact (launchcapture §5 list),
  0 instrument errors, `allFights` every file. Validity
  failure = INVALID, never a quiet NO-GO.
- **PANEL:** balanced panel (§15) attached
  (`harnessfall-b-panel.md`); panel status is evidence, never
  the judge. Telemetry vs scale-wall baseline
  (`national,table,wins,exiled`) attempted — recorder-refusal
  is a known outcome, reported verbatim, baseline not
  re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-harnessfall-b.js`, staged encounter-gear
fixture (geared scholar + party, never fresh un-geared solo
— Steve 2026-11-13): real game load (full `src/js/*.js` in
index.html order minus DOM-only files, `Math.random` seeded
before eval, never stub `Game.save`), real ratings summons
staged, real `driveContests` driving it with a handler-less
policy (competent shape): (a) **broken control** gate OFF —
one drive call spins the 400-guard, refusal re-voiced 400×,
contest never advances (old spam shape, counted); (b) gate ON
(default) — refusal voiced exactly once, fallthrough takes
phone-it-in, contest advances/ends, counters fire; (c)
REFUSE-last termination: both participate choices block ⇒
REFUSE taken, each refusal once; (d) all-choices-block (no
REFUSE) terminates the drive call after one try per choice,
contest still up, allBlocked counted — including behind a
policy whose `contest` returns false on all-block (the
capable/shark landing pad); (e) affordable stunt (kcal ≥ 200)
taken first try, zero skips, identical outcome gate on/off.
Analyzer `--selftest` (refusal counting, per-seed-day max,
identity diff, guardrail math) on synthetic corpora.

## 7. Metric review placeholder

Filled in evidence: did refusal-line count measure what Steve
cares about (contest moments reading like people, no robotic
repetition), or only line volume? Residual surfaces (policies
returning true on blocked — risk-aware shape; arena/null
no-advance spins; any other `{blocked:true}` verb) named with
counts.

Convergence line reported in evidence:
converging | converged | parked | killed-at-pilot.
