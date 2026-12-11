# sim-bondflip-b — prereg (bondvoice2 re-prereg, outcome-equivalence)

Run `fleshout-loop-b-20261211T2230Z`, Loop B arm sim-bondflip-b, axis
winnability-chain (2030Z blank 3). Worktree `sim-turnpick-b` reused
sequentially, branch `sim-bondflip-b`, base HEAD `475970f7f` (= master
at start, turnpick NO-GO opt-in landed). Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (replies belong to the
spoken exchange; no repeats ever; short real beats long loop), substrate
`evidence/2026-12-11/sim-bondvoice2-b{,-prereg}.md` (the arm being
re-judged), `sim-talkflip-b.md` (talk default-ON base), `sim-turnpick-b.md`
(picker NO-GO opt-in; deaths signal). No canon doc covers bond/decline
wording; this arm invents no canon and builds no new voice — the pools
already exist opt-in. NOT touched: win-plan.js/table.js (Loop A),
any policy, any acceptance/price/timing/cooldown/trust/staging mechanic.

## 1. Question + enablement rule (frozen)

bondvoice2 built bond-opener pool 3→6 + refused-memory pool (6) +
link-decline pool 1→6 in `src/js/bond-initiation.js`, then pilot
NO-GO **METRIC-BROKEN**: variety worked (distinct 3→6, max share
41.2%→21.9%, consecutive-verbatim 6→0, truth 100%) but byte identity
failed 7/8 because nameless bond lines repeat into the conversation
run-ledger (`convoWouldBlock`), so variety changes ledger-block
frequency and diverges outcomes. Gate flipped to opt-in
(`BONDVOICE2=1` required; unset/`=0` exact old). Its evidence
prescribed exactly this re-prereg: outcome-equivalence bars
(variety + truth + guardrails), identity dropped/scoped, on the
talkflip base where declines/refusals may actually stage (pre-talkflip
field declines 0, refused-memory 0 — staged-proof-only).

Question: **on current master (talkflip default-ON, turnpick opt-in
= exact old picker), does `BONDVOICE2=1` vs `=0` (exact old) deliver
the variety + truth with outcome equivalence inside frozen deltas?**

Enablement (frozen): **GO pooled ⇒ flip default ON** in this branch
(`bondVoice2On()` reads `!== '0'`; unset/`=1` widened, `=0` exact
old), commit `[needs-eyes]`, inherited `test-bondvoice2-b.js` gate
assertions encoding the opt-in default updated (flip audit, nothing
else). **NO-GO / INSUFFICIENT ⇒ stays opt-in** (`=== '1'`), zero
`src/js` change, evidence still lands. No re-score either way.

## 2. Instrument (frozen shape)

- Driver: clone `scripts/turnpick-field-driver-b.js` →
  `scripts/bondflip-field-driver-b.js` (talkflip base: talk/raiser
  UNSET both legs, table observation, talk funnel, census ON,
  capture ON). Changes vs clone, exhaustive: arm/mode/run labels +
  file prefix; sole variable `BONDVOICE2` (before/control `=0`
  exact old, after/treatment `=1` widened; guards refuse other
  combos); `TURNPICK` UNSET both legs (opt-in default = exact old
  picker is substrate), `RAISEVOICE` UNSET both; sysSay capture cap
  **60000** (bondvoice2 instrument-repair lesson: 10000 overflowed
  at 20,495 calls); bondvoice capture wrappers ported verbatim from
  `bondvoice2-field-driver-b.js` (`bondvoiceEvents`: npcBondTick
  pre/post bondRequests {vid,day,line,prior}, stageBondProposal,
  declineLinkRaise return + pending village, bond accept/decline
  outcomes; pure reads, both legs). Originals unedited.
- Analyzer `scripts/analyze-bondflip-b.js` (+`--selftest`):
  bondvoice2 variety/truth/decline machinery + outcome-equivalence
  bars (§5), wall both legs incl. second-link (maxLinks≥2),
  table offered/sat/full/lesser (turnpick classifier shape),
  deaths pooled + per run, decline/refused-memory field exposure,
  identity modulo voice strip as **diagnostic only, not a bar**.
- Panel builder clone of bondvoice2 pattern
  (`scripts/build-bondflip-b-panels.js`); proof
  `scripts/test-bondflip-b.js` (§6).

## 3. Design + sizing + substrate

- **Pilot 8 paired seeds 190101–190108; confirm 190109–190116 only
  if pilot extension rule (§5) met; judged pooled 16, else
  pilot-only NO-GO/INSUFFICIENT, no flip.** Freshness: whole-token
  grep of every seed 190101–190116 over `evidence/*/sim-*-prereg.md`
  + `scripts` + `docs` → **0 hits** (checked 2026-12-11 before
  sims); no forbidden/contaminated list names this band; live
  claims checked (only this run's claim + a stale playtest claim;
  Loop A launchpool/signlaunch bands not this band; turnpick used
  189101–189108). Suggested band stands, no collision.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (bondvoice2/talkflip horizon: contains bond
  re-ask cycles (14d cooldown), first/second link, national, seat
  window; §10). Substrate pins identical both legs, exactly
  talkflip §4: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
  PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`,
  `FLEESTAY=narrow`, `SECONDLINK_CENSUS=1` both, default-ON unset
  list as driver guards. **Sole variable: `BONDVOICE2=0` vs `=1`.**
- Pool sizing (§14b): bondvoice2 pilot staged 34/32 bond openers
  per 8 seeds pre-talkflip (~4/run); talkflip answering may cut
  re-asks (proposals answered instead of expiring) or raise
  staging (more trust) — rate on this base unmeasured. Pooled
  floor 30/leg judges variety; below that INSUFFICIENT by
  construction, never a silent bar edit. Decline floor 8 for a
  field claim; below that staged-proof-only.

## 4. Primary definition

Primary: **bond-opener variety + truth at outcome equivalence** —
per leg bond stagings, distinct exact lines, max line share,
consecutive + same-speaker verbatim; decline count/distinct
templates/same-pair verbatim; memory-eligible (prior refused)
stagings and memory-worded share; truth-audit pass rate; wall both
legs (national, second-link, table offered/sat/full, wins, wave4/5,
median/max survival, lost, deaths pooled/per-run, max standing/
links). Identity modulo voice strip reported per seed as
diagnostic (ledger coupling predicts <16/16; that alone is not a
failure — it is the known mechanism this prereg replaces).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

- **PILOT EXTENSION (frozen):** confirm iff pilot validity clean
  AND truth 100% AND treatment stagings ≥10 (pooled 30 reachable)
  AND variety direction (treatment distinct > control distinct OR
  treatment max share < control max share) AND no catastrophic
  guardrail breach at pilot (national/wins ≥ control−2, lost ≤
  control+2, median ≥ control−10d, deaths/run ≤ control×1.25).
  Instrument validity failure ⇒ STOP, fix, re-run pilot same seeds,
  bars unchanged. Extension miss ⇒ pilot-only verdict, no flip.
- **INSUFFICIENT:** pooled bond stagings <30 on either leg ⇒
  INSUFFICIENT-DATA, never GO, no flip.
- **VARIETY (pooled):** distinct treatment ≥5 AND ≥1.5× control;
  max share treatment ≤40% AND < control; consecutive-verbatim
  treatment ==0 AND same-speaker consecutive ==0 (guard
  construction — strict bar justified: bondvoice2 pilot hit 0/0,
  the guards make repeats impossible unless staging order itself
  changes; a nonzero count is a real finding, not noise).
  Stagings NOT required equal (ledger coupling, bondvoice2
  mechanism) but pooled treatment stagings within [0.5×, 2.0×]
  control (sanity band against degenerate staging collapse/
  explosion bought by wording).
- **DECLINE:** if treatment declines ≥8 pooled: distinct
  templates (village normalized) ≥3, max template share ≤60%,
  same-pair consecutive verbatim ==0. Counts not required equal.
  If <8: staged-proof-only, stated plainly, not blocking GO,
  never claimed as field variety.
- **TRUTH (100% audit):** every memory-worded bond line's pair
  prior truly `refused`; every prior-refused treatment staging
  memory-worded; no fresh line claims a prior ask; every decline
  line naming a village names the pending village (pool-shape
  audit); no numeral in any bond/decline line. Control leg: all
  bond lines old 3-pool, all declines old verbatim.
- **GUARDRAILS (pooled):** national ≥ control−1, second-link ≥
  control−1, wins ≥ control−1, lost ≤ control+1, median survival
  ≥ control−5d, wave5 ≥ control−1, table-full ≥ control−2, and
  **deaths pooled treatment ≤ control × 1.10** (deaths bar named
  because turnpick's picker passed conversion guardrails while
  deaths rose 741→963, +30% — a cost channel guardrails missed.
  Voice-only ledger coupling should be near-neutral, bondvoice2
  deaths 831→830; +10% ≈ +9–10 deaths/run tolerates resampling
  divergence on diverged seeds while sitting far below the
  turnpick cost signal. Breach ⇒ NO-GO even if variety GO.)
- **VALIDITY:** exact seed sets, arm `bondflip-b`, policy
  risk-aware, censusEnv '1', control bondvoice2Env '0' / treatment
  '1', talk/raiser/turnpick/raisevoice env null both legs, capture
  complete (sysSays == sysSayCalls, cap 60000), 0 instrument
  errors, allFights every file, table fields present.
- **SENSE:** every distinct treatment bond/decline/memory line
  read verbatim; asks like a person, memory acknowledges the no
  without nagging, decline reads as acceptance of the bearer's
  answer; refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  reported verbatim if so, baseline not re-seeded.
- **GO** = not insufficient + variety + decline-if-staged + truth
  + guardrails + sense + validity, pooled 16. GO pilot-only not
  claimable. **NO-GO taxonomy (§14a):** CONCEPT-DEAD if variety
  doesn't move despite stagings; SUBSTRATE-MISSING if stagings/
  declines never fire on talkflip base; METRIC-BROKEN only with
  named mechanism; guardrail breach with variety GO = NO-GO
  (variety bought with outcomes).

## 6. Proof plan

`scripts/test-bondflip-b.js`, encounter-gear fixture (geared
scholar + party, Steve 2026-11-13), sim-harness `loadGame({seed})`,
Math.random seeded before eval, never stub Game.save: gate exact-old
(`=0` old pools/pick/verbatim; pre-verdict unset old, post-GO-flip
unset widened — assertion reads the landed gate state and the
evidence verdict must match it), pools 6/6/6 staged through real
verbs, truth (memory only under prior refused, decline village
exact, no numerals), 0 RNG draws, guards, broken controls (audit
catches memory-without-prior + wrong-village decline;
`BONDVOICE2` grep-confined to bond-initiation.js). Inherited
`test-bondvoice2-b.js` re-run green (gate assertions updated only
if GO flip lands). Analyzer `--selftest`. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-bondflip-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did outcome-equivalence judge the right thing
where identity could not? Did declines/refused-memory stage in the
field under talkflip? Convergence: converging | converged | parked
| killed-at-pilot.
