# sim-riskfall-b — prereg (risk-aware blocked-choice fallthrough)

Run `fleshout-loop-b-20261206T0230Z`, Loop B, axis
winnability-chain, arm 1 of 2 (adoption of dead 0130Z arm 1,
0030Z blank 1). Branch/worktree `sim-riskfall-b`, base HEAD
`d99ce2c4f`. Canon read first (`docs/CANON.md`), then
`docs/CONTESTS.md` ratings-summons section,
`docs/MEASUREMENT.md` §§9–12, 14–15, and
`evidence/2026-12-06/sim-harnessfall-b.md` +
`sim-retryspam-b.md` (the two prior fallthrough arms whose
shape this mirrors). Canon covers the summons and its
200-kcal stunt cost (CONTESTS.md ratings summons; honest-cost
refusal in `src/js/contests.js`, `{blocked:true}`, no phase
advance). **No canon doc covers harness/policy retry
behavior** — this arm invents no canon and changes **zero
`src/js`**, zero `competent.js`, zero `table.js`, zero
`hierarchy.js`; the fix is policy-side
(`scripts/policies/risk-aware.js` only, plus cloned
instruments, proof, evidence).

## 1. Blank + root cause (verified in code at prereg time)

Residual named by harnessfall-b: policies returning **true**
on a blocked choice still spin via their own handler; the
harness fallthrough (default ON) never gets the beat. This is
the last retry-spam surface (capable fixed by retryspam-b,
harness-default fixed by harnessfall-b). Root cause verified
in `scripts/policies/risk-aware.js` `riskContest` — the true
shape matches the residual description exactly, both
branches:

- **Choice phase** (a `next:'REFUSE'` choice exists — the
  ratings summons phase qualifies: stunt WIN / phone-it-in
  LOSE / refuse-on-camera REFUSE): risky+hurt → refuse pick,
  else participate pick 0. Either way
  `try { Game.contestChoose(pick); } catch (e) {}` — return
  ignored — then `return true`. On the summons, base risk
  reads `medium` (no contestId), so pick 0 = the stunt; on an
  empty tank (<200 kcal) `contestChoose(0)` returns
  `{blocked:true}`, voices the reqKcal refusal, phase never
  advances, handler returns true, `driveContestsImpl` loops
  to its 400-guard re-voicing the identical refusal.
- **In-phase** (no REFUSE choice): min-harm pick by
  `harmScore`, same ignored return, same `return true`. A
  blocked min-harm pick (any future `{blocked:true}` verb)
  spins identically.

Precedent fixes already in-tree: `sharkContest` (shark r6),
`capableContest` (sim-retryspam-b), harness fallback
(sim-harnessfall-b) — preference order, skip blocked, REFUSE
last, never claim a no-advance. Policy-side port is the right
surface (root-cause first): the handler owns the beat and
claims it with `return true`; a harness-side no-advance
detection would have to second-guess every policy's claimed
beat and risks breaking harnessfall identity — rejected,
documented here per brief. The only `reqKcal` choice in the
game is the stunt; its phase also offers Phone-it-in (LOSE,
no gate) and Refuse-on-camera (REFUSE, no gate), so
fallthrough always terminates on a real choice in-game.

## 2. Build (frozen shape)

- **Risk-aware fallthrough, default-ON with exact opt-out.**
  In `riskContest`, compute the old pick and a preference
  order, then try in order; on `{blocked:true}` count
  `ctx.riskContestBlockedSkips` and try the next; on advance
  after ≥1 skip count `ctx.riskContestFallthroughs` (and
  `ctx.riskContestFallthroughRefusals` if the landing choice
  is REFUSE). If **every** choice blocks, count
  `ctx.riskContestAllBlocked` and **return false** (never
  true on no-advance; the harness fallback then gets the
  beat and terminates bounded per harnessfall-b). Only
  `{blocked:true}` is a skip signal (shark shape); arena/null
  returns and throws keep old handling (claim the beat). No
  affordability pre-check: the refusal is voiced once by the
  engine (no silent actions), then the next choice is taken.
  No RNG, no game-state writes beyond the choices themselves;
  unexposed trajectories must be byte-identical.
  - Choice-phase order: old pick first (refuse pick when
    risky+hurt, else 0 — exactly the old pick, including
    REFUSE-at-0 staying first), then remaining choices in
    index order, **REFUSE last** unless it is the old pick.
  - In-phase order: `harmScore` ascending, ties to lowest
    index (stable) — order[0] is exactly the old min-harm
    pick. `ctx.contestChoices` / `contestRefusals` /
    `contestHedges` counting unchanged from old code.
- **Gate:** `RISK_BLOCKED_FALLTHROUGH=0` restores exact old
  behavior (single `contestChoose(pick)`, return ignored,
  `return true` regardless), read at call time. Unset (or any
  other value) = fallthrough ON. **Enablement rule (frozen,
  same as retryspam/harnessfall):** GO, or INSUFFICIENT-DATA
  with proof + identity + guardrails green, ⇒ default-ON
  stands (bug-fix class; shark/capable/harness precedents are
  default-ON), finding closes. NO-GO ⇒ flip to opt-in (`=1`
  required) in a final commit before landing, finding stays
  open with the miss priced.
- **Driver:** clone `harnessfall-field-driver-b.js` →
  `scripts/riskfall-field-driver-b.js` (arm `riskfall-b`,
  evidence `2026-12-06/`). Changes vs clone source,
  exhaustive: policy competent→**risk-aware** (require
  `riskAware`, `policy:'risk-aware'`, policySha over
  risk-aware.js), sole variable =
  `RISK_BLOCKED_FALLTHROUGH` (before leg `=0` required, after
  leg unset required; wrong label = loud stop exit 2),
  output `harnessSummary`→`riskSummary` (the four risk
  counters off the run ctx, normalized zeros both legs).
  Substrate pins, guards, recorders, capture ON both legs
  otherwise identical to harnessfall/retryspam §3. Analyzer
  `scripts/analyze-riskfall-b.js` (+`--selftest`), panel
  builder `scripts/build-riskfall-b-panels.js` cloned from
  the harnessfall pair. Harnessfall originals unedited.
  Note: risk-aware requires competent.js (read only, never
  edited); harness fallback stays default-ON both legs (it
  never gets the beat while riskContest returns true, and
  bounds the all-block landing pad in the after leg).

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 165101–165108.** **Frozen staging
  rule:** pilot before-leg pooled refusal lines ≥ 100 ⇒
  exposure sufficient, pilot is judged as-is and **8 seeds
  suffice** (each blocked event is worth up to 400–3,600
  before-lines, so ≥100 means the phenomenon staged). Pilot
  before < 100 ⇒ exposure-insufficient, **confirm runs**
  (fresh 8 paired 165109–165116) and judgment is pooled 16;
  pooled before < 100 ⇒ verdict **INSUFFICIENT-DATA**, never
  GO. Pilot spam/mechanism/identity/guardrail failure at
  before ≥ 100 ⇒ killed-at-pilot, confirm unrun, taxonomy
  §14a classified. Naming reserves 165101–165116 even if
  confirm never runs.
- **Freshness:** band verified unused by coordinator
  (evidence grep 2026-12-06); re-verified by this worker
  before naming: `git grep -E '\b1651(0[1-9]|1[0-6])\b'` over
  `evidence/**/*.md`, `scripts/*.js`, `docs/*.md`: **0 hits**
  (per-seed JSON corpora excluded: numeric field values
  false-positive).
- Legs paired, identical seeds, **risk-aware policy**
  (single-policy disclosed; risk-aware is the residual
  surface and its handler is the sole contest driver — the
  lever is isolated by construction), **120d death-aware
  horizon, win-truncated** (120d precedent: substrate games
  resolve ~d90; summons exposure accrues until win/loss in
  both legs alike; dead villages stop via the harness stop
  rule).
- Substrate pins identical both legs, exactly
  harnessfall/retryspam §3: `VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
  HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT`/`CORPSEGEAR`/
  `GRANTVOICE`/`PRIZEORDER`/`GEARVOICE`/`SITVERB`/
  `COURT_ANSWER`/`COUNTER_ANSWER` unset (default ON /
  recorded), off-list as harnessfall. **Sole variable:
  `RISK_BLOCKED_FALLTHROUGH=0` before vs unset after.**
- Pool sizing (§14b): competent surface drew 8 summons/16
  seeds, 0 blocked (harnessfall band); sightings prove the
  blocked pool is nonzero over longer horizons (2 events/16
  sighting seeds, 400–3,600 lines each). Risk-aware rides the
  competent base, so expect a similar summons rate with an
  empty-tank filter on top; bars are count-form against that
  pool with the explicit insufficient-exposure path above
  instead of a fake kill.

## 4. Primary definition

**Primary metric: reqKcal-refusal sysSay lines** ("don't have
the body for that") — pooled total and max per seed-day,
paired before/after. Co-primary: **mechanism** (risk blocked
skips / fallthroughs fire in the after leg; after-leg refusal
lines equal blocked skips — each blocked attempt voices
exactly once, no other source under risk-aware) and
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
- **MECHANISM:** after `riskContestBlockedSkips` ≥ 1 and
  `riskContestFallthroughs` ≥ 1; after pooled refusal lines
  **==** after pooled blocked skips.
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
- **Validity:** exact seed sets, arm `riskfall-b`, policy
  `risk-aware`, `fallthroughEnv` `'0'` before / null after,
  capture completeness `sysSays.length == sysSayCalls` both
  legs, substrate env labels exact (harnessfall §5 list),
  0 instrument errors, `allFights` every file. Validity
  failure = INVALID, never a quiet NO-GO.
- **PANEL:** balanced panel (§15) attached
  (`riskfall-b-panel.md`); panel status is evidence, never
  the judge. Telemetry vs scale-wall baseline
  (`national,table,wins,exiled`) attempted — recorder-refusal
  is a known outcome, reported verbatim, baseline not
  re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-riskfall-b.js`, staged encounter-gear fixture
(geared scholar + party, never fresh un-geared solo — Steve
2026-11-13): real game load (full `src/js/*.js` in
index.html order minus DOM-only files, `Math.random` seeded
before eval, never stub `Game.save`), real ratings summons
staged, real `driveContests` driving it with the risk-aware
policy: (a) **broken control** gate OFF — one drive call
spins the 400-guard, refusal re-voiced 400×, contest never
advances (old spam shape, counted); (b) gate ON (default) —
refusal voiced exactly once, fallthrough takes phone-it-in,
contest advances/ends, counters fire; (c) REFUSE-last
termination: both participate choices block ⇒ REFUSE taken,
each refusal once; (d) all-choices-block (no REFUSE)
`riskContest` returns false (never true on no-advance) and
the drive call terminates bounded via the harness fallback,
contest still up; (e) affordable stunt (kcal ≥ 200) taken
first try, zero skips, identical outcome gate on/off;
(f) in-phase min-harm blocked pick falls through to
next-min-harm; (g) risky+hurt refuse pick unchanged gate
on/off. Analyzer `--selftest` (refusal counting, per-seed-day
max, identity diff, guardrail math) on synthetic corpora.

## 7. Metric review placeholder

Filled in evidence: did refusal-line count measure what Steve
cares about (contest moments reading like people, no robotic
repetition), or only line volume? Residual surfaces (any
other return-true-on-blocked policy shape; arena/null
no-advance spins; any other `{blocked:true}` verb) named with
counts.

Convergence line reported in evidence:
converging | converged | parked | killed-at-pilot.
