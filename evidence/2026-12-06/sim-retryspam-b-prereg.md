# sim-retryspam-b — prereg (unaffordable-action retry spam, capableContest)

Run `fleshout-loop-b-20261205T2330Z`, Loop B, axis
winnability-chain. Branch/worktree `sim-retryspam-b`, base HEAD
`1aaccb6f6`. Canon read first (`docs/CANON.md`), then
`docs/MEASUREMENT.md` §§9–12, 14–15, `docs/CONTESTS.md`
ratings-summons section, `evidence/2026-12-05/
sim-launchcapture-b.md` + `sim-scholarshow-b.md` (the sightings).
Canon covers the summons and its 200-kcal stunt cost
(CONTESTS.md:148–156; honest-cost refusal in
`src/js/contests.js` ~4456, `{blocked:true}`, no phase advance).
**No canon doc covers policy retry behavior** — this arm invents
no canon and changes **zero `src/js`**; the fix is policy-side
(`scripts/policies/capable.js` only, plus cloned instruments,
proof, evidence). Loop A owns `competent.js`/`hierarchy.js` —
untouched here.

## 1. Blank + root cause (verified in code at prereg time)

Sightings: seed 125214 d81 promo contest, unaffordable 200-kcal
stunt retried **3,600× in one day** at 0–37 kcal, each retry
voicing the reqKcal refusal sysSay (launchcapture-b); seed
125104 d73 summons choice-0 blocked **400×** same day
(scholarshow-b). Both sightings ran competent verbatim, which
has **no** contest handler, so the harness default
(`sim-harness.js` driveContestsImpl: `contestChoose(0)` to its
400-guard) owns those two loops. The same bug shape lives in
capable: `capableContest` (~651) picks a choice, calls
`Game.contestChoose(pick)`, **ignores a `{blocked:true}`
return, and returns true** — the driver re-calls it, it re-picks
the same unaffordable choice (deterministically in the
REFUSE-branch), spinning to the 400-guard per drive call.
Precedent fix already in-tree: `scripts/policies/shark.js`
sharkContest blocked-choice fallthrough (preference order, skip
blocked, never return true on a no-advance, REFUSE last).
The only `reqKcal` choice in the game is the stunt
(`contests.js:1710`); its phase also offers Phone-it-in (LOSE,
no gate) and Refuse-on-camera (REFUSE, no gate), so fallthrough
always terminates on a real choice. This arm ports the shark
shape to capableContest and measures it under the capable
policy. The competent/harness-default loop is a **named
residual** (Loop A / harness surface), not fixed here.

## 2. Build (frozen shape)

- **capableContest fallthrough, default-ON with opt-out.**
  Preference order preserves the old pick first (REFUSE-branch:
  old pick, then remaining choices in index order with REFUSE
  last unless it is the pick; scored branch: choices by the
  existing score descending, stable — first element is exactly
  the old argmax pick, same `rnd()` consumption in the same
  order). Try in order; on `{blocked:true}` count
  `capContestBlockedSkips` and try the next; on advance after
  ≥1 skip count `capContestFallthroughs` (and
  `capContestFallthroughRefusals` if the landing choice is
  REFUSE). Never return true on a no-advance: if every choice
  blocks, return false. Old counters (`capContestChoices`,
  `capContestNotFirst`, `capContestRefusals`) keep old
  semantics, bumped from the first pick exactly as before.
  No affordability pre-check: the refusal is voiced once by the
  engine (no silent actions), then the next choice is taken —
  a person hears "eat first" and phones it in.
- **Gate:** `CAPABLE_BLOCKED_FALLTHROUGH=0` restores exact old
  behavior (single `contestChoose(pick)`, return true
  regardless). Unset (or any other value) = fallthrough ON.
  **Enablement rule (frozen):** GO, or INSUFFICIENT-DATA with
  proof + identity + guardrails green, ⇒ default-ON stands
  (bug-fix class, shark precedent is ungated), finding closes
  for the capable surface. NO-GO ⇒ flip to opt-in
  (`=1` required) in a final commit before landing, finding
  stays open with the miss priced.
- **Driver:** clone `launchcapture-field-driver-b.js` →
  `scripts/retryspam-field-driver-b.js` (arm `retryspam-b`,
  evidence `2026-12-06/`). Changes vs clone source, exhaustive:
  policy competent→**capable** (require, `policy:'capable'`,
  policySha over capable.js), sysSay/launch capture **ON both
  legs** (refusal lines must be countable in the before leg),
  sole variable = `CAPABLE_BLOCKED_FALLTHROUGH` (before leg
  `=0` required, after leg unset required; wrong label = loud
  stop exit 2), output gains `fallthroughEnv` + `capSummary`
  (capableSummary of the run ctx). Substrate pins, guards,
  recorders otherwise identical to launchcapture §3.
  Analyzer `scripts/analyze-retryspam-b.js` (+`--selftest`),
  panel builder `scripts/build-retryspam-b-panels.js` cloned
  from the launchcapture pair. Launchcapture originals unedited.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 125501–125508. Confirm: fresh 8
  paired 125509–125516.** Judged pooled (16 paired) when
  confirm runs; confirm-only reported beside, never instead.
- **Freshness (verified by this worker before naming):**
  word-boundary grep `12550[1-9]|12551[0-6]` over `evidence/`,
  `scripts/`, `docs/` (`*.md`/`*.js`): **0 files**. Prereg-only
  grep `1255` over `evidence/*/sim-*-prereg.md`: only
  sim-blockscreen2-b's 5-digit band 12200–12559 — not this
  band. (Per-seed JSON corpora excluded from the word grep:
  numeric field values false-positive; a named band in any
  prereg would have counted as used.) Naming reserves the band
  even if confirm never runs.
- Legs paired, identical seeds, **capable policy** (single-policy
  disclosed; the lever lives in capable), **120d death-aware
  horizon, win-truncated** (substrate games win ~d90; summons
  exposure accrues until win/loss in both legs alike).
- Substrate pins identical both legs, exactly launchcapture §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT`/`CORPSEGEAR`/
  `GRANTVOICE`/`PRIZEORDER`/`GEARVOICE`/`SITVERB`/
  `COURT_ANSWER`/`COUNTER_ANSWER` unset (default ON / recorded),
  off-list as launchcapture. **Sole variable:
  `CAPABLE_BLOCKED_FALLTHROUGH=0` before vs unset after.**
- Pool sizing (§14b): 2 spam events / 16 competent seeds in the
  sighting corpora; capable picks the stunt whenever healthy
  (hp ≥ 0.4) at a summons, so exposure should be comparable —
  expect ~1–3 blocked events pooled 16, each worth 400–3,600
  refusal lines before, 1 after. Bars below are count-form
  against that pool, with an explicit insufficient-exposure
  path instead of a fake kill.

## 4. Primary definition

**Primary metric: reqKcal-refusal sysSay lines** ("don't have
the body for that") — pooled total and max per seed-day, paired
before/after. Co-primary: **mechanism** (blocked skips /
fallthroughs fire in the after leg; after-leg refusal lines
equal blocked skips — each blocked attempt voices exactly
once, no other source) and **identity on unexposed seeds**
(no blocked event ⇒ byte-identical trajectory). Guardrails:
wins / national / wave-5 / median survival / villages lost.
Sense-read of the refusal→next-choice transcript is a frozen
bar. Scale-wall numbers reported both legs every stage
(national / table-sitting where observed / wins, wave-4/5
unlocks, median survival, lost, max standing).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 125501–125508 judged before confirm spend:

- **P-INSUFFICIENT-EXPOSURE (pilot):** before-leg pooled
  refusal lines < 100 (no spam staged) ⇒ pilot is
  exposure-insufficient, **confirm runs** and judgment is
  pooled; this is pre-registered staging, not a re-score.
  Pooled before < 100 ⇒ verdict **INSUFFICIENT-DATA**, never GO.
- **P-SPAM (pilot, when before ≥ 100):** after-leg max refusal
  lines in any seed-day **≤ 1** AND after pooled **≤ 10%** of
  before pooled. Fail ⇒ **killed-at-pilot**, confirm unrun,
  taxonomy §14a classified.
- **P-MECHANISM (pilot):** after `capContestBlockedSkips` ≥ 1
  and `capContestFallthroughs` ≥ 1 when before ≥ 100; after
  pooled refusal lines **==** after pooled blocked skips.
- **P-IDENTITY (pilot):** every seed with before refusal lines
  == 0 and after blocked skips == 0 is byte-identical across
  legs after removing only `mode`/`leg`/`fallthroughEnv`.
  Any other diff = NO-GO + investigation.
- **P-GUARDRAIL (pilot):** wins after ≥ before − 1; lost after
  ≤ before + 1; median survival after ≥ before − 5d.
- **P-SENSE (pilot):** on every after-leg blocked event, the
  transcript reads like a person: refusal voiced **once**, next
  choice (phone-it-in or refuse) taken the same beat, contest
  advances/ends; no repeated identical refusal lines anywhere
  in the after leg. Before-leg spam context read and quoted.
- **Validity:** exact seed sets, arm `retryspam-b`, policy
  `capable`, `fallthroughEnv` `'0'` before / null after,
  capture completeness `sysSays.length == sysSayCalls` both
  legs, substrate env labels exact (launchcapture §5 list),
  0 instrument errors, `allFights` every file. Validity
  failure = INVALID, never a quiet NO-GO.

Pilot pass (or exposure-insufficient) → confirm; judged pooled:

- **SPAM:** as P-SPAM, pooled. **MECHANISM / IDENTITY /
  SENSE / Validity:** as pilot, pooled.
- **GUARDRAILS (pooled):** wins after ≥ before − 1; national
  after ≥ before − 1; wave-5 unlocks after ≥ before − 1;
  median survival after ≥ before − 5d; lost after ≤ before + 1.
  A GO with a guardrail breached is NO-GO (§14).
- **PANEL:** balanced panel (§15) pooled attached
  (`retryspam-b-panel.md`); panel status is evidence, never
  the judge. Telemetry vs scale-wall baseline
  (`national,table,wins,exiled`) attempted — recorder-refusal
  is a known outcome, reported verbatim, baseline not re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-retryspam-b.js`, staged encounter-gear fixture
(geared scholar + party, never fresh un-geared solo — Steve
2026-11-13): real game load (full `src/js/*.js` in index.html
order minus DOM-only files, `Math.random` seeded before eval,
never stub `Game.save`), ratings summons staged with scholar
kcal < 200: (a) **broken control** gate OFF — capableContest
returns true on the blocked stunt, phase does not advance,
repeated calls re-voice the refusal (old spam shape, counted);
(b) gate ON (default) — refusal voiced exactly once,
fallthrough takes phone-it-in, contest advances/ends,
counters fire; (c) REFUSE-last termination: phase where every
participate choice blocks ⇒ REFUSE taken; all-choices-block
synthetic phase ⇒ returns false, never true; (d) affordable
stunt (kcal ≥ 200) taken first try, zero skips, identical pick
gate on/off; (e) scored-branch (no REFUSE choice) blocked best
choice falls through to next-best. Analyzer `--selftest`
(refusal counting, per-seed-day max, identity diff, guardrail
math) on synthetic corpora.

## 7. Metric review placeholder

Filled in evidence: did refusal-line count measure what Steve
cares about (villagers/contest moments reading like people, no
robotic repetition), or only line volume? Residual surfaces
(competent/harness-default loop, any other `{blocked:true}`
verb) named with counts.

Convergence line reported in evidence:
converging | converged | parked | killed-at-pilot.
