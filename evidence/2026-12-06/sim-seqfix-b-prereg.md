# sim-seqfix-b — prereg (driver rowSeq seq-pollution instrument fix)

Run `fleshout-loop-b-20261206T0330Z`, Loop B, axis
winnability-chain, arm 1 of 2 (0230Z next blank 2). Branch/
worktree `sim-seqfix-b`, base HEAD `33f4eec25`. Canon read
first (`docs/CANON.md`), then `docs/MEASUREMENT.md`
§§9–12, 14–15, and `evidence/2026-12-06/sim-riskfall-b.md`
+ `sim-riskfall-b-prereg.md`. **No canon doc covers sim
instruments/recorders** — this arm invents no canon and
changes **zero `src/js`**, zero `scripts/policies/*`, zero
`scripts/sim-harness.js`, zero `table.js`/`hierarchy.js`/
`competent.js` (Loop A live there; arm 2 owns
policies/sim-harness arena guard). Instrument-only fix.

## 1. Blank + root cause (verified in code + corpus at prereg)

Riskfall identity defect: field-driver `rowSeq` is
module-global, never reset per seed; seeds run sequentially
in one process per leg, so an exposed seed recording one
extra row shifts recorder `seq` for every later seed in
that leg (riskfall 165114–116 seq-only diffs, strip-seq
identical, trajectories identical). Verified at prereg:
`let rowSeq = 0; function nextSeq() { return ++rowSeq; }`
with no reset in riskfall/harnessfall/retryspam/
narrowstay drivers; riskfall confirm-before corpus seq
union per seed is contiguous but offset (165109 min 1,
165110 min 1058 = 1 + 165109's 1057 unique seqs). A
pre-prereg probe (existing riskfall driver, `oneRun` seed
8 → 7 → 8 in one process, 12d) reproduced it: seed 8
seq-min 1 first, 41 third, strip-seq byte-identical.

**Call (frozen): root fix, not strip-seq.** Riskfall metric
review offered strip-`seq` in analyzer `stripForIdentity`
OR reset `rowSeq` per seed. This arm takes the reset:
analyzer identity stays **byte-exact including seq** —
weakening the bar to strip-seq would blind identity to
real recorder-row reordering/duplication. Strip-seq is
used in this arm only as the trajectory-identity check
across the fix boundary (seq numbering changes by design),
never as the standing identity bar.

## 2. Census + scope (frozen)

`grep -l rowSeq scripts/*.js` at base: 111 driver files
carry the pattern (all clone lineage). **LIVE lineage —
fixed by this arm** (clone sources / live successors,
the drivers the next arm would clone or re-run):

- `scripts/riskfall-field-driver-b.js` — newest clone
  source (0230Z), parent of this arm's clone.
- `scripts/harnessfall-field-driver-b.js` — its parent,
  still the harness-fallback instrument of record.
- `scripts/retryspam-field-driver-b.js` — grandparent,
  capable-fallthrough instrument of record.
- `scripts/narrowstay-field-driver-b.js` — live successor
  named by pointertruth/drivertruth (2026-12-06).
- `scripts/corpseflip-field-driver-b.js` — live successor
  named by pointertruth/drivertruth (2026-12-06).

Plus the new clone `scripts/seqfix-field-driver-b.js`
(this arm's measurement instrument, cloned from riskfall).

**Historical frozen — untouched:** every other rowSeq
driver (incl. stayrepeat/stayseverity/stayvoice,
launchcapture, flipconfirm/fliprejudge/narrowflip
retired, all `-a` and dated drivers). Their corpora and
analyzer bars are frozen evidence; editing them would
rewrite the instrument under published numbers for zero
future use. Future arms must clone from the fixed live
lineage, never from a historical driver (next-blank note
if clone discipline needs a pointertruth-style pass).
Landed analyzers' frozen bars unedited; this arm clones
its own analyzer/panel builder.

## 3. Build (frozen shape)

- **Reset per seed, default-ON, exact-old opt-out.** In
  each live driver + the seqfix clone: `resetRowSeq()`
  beside `nextSeq()` — `if (process.env.ROWSEQ_RESET
  !== '0') rowSeq = 0;` read at call time — called as
  the first statement of `oneRun(seed)`, before any
  recorder can fire. `ROWSEQ_RESET=0` restores exact old
  behavior (module-global counter, cross-seed pollution).
  Unset or any other value = reset ON. No RNG, no
  game-state writes; trajectories must be unchanged.
  Live five get reset + opt-out + header note only (no
  output-schema change under their frozen analyzers);
  the seqfix clone additionally records `rowseqEnv`
  per file and guards leg labels (below).
- **Enablement rule (frozen, retryspam/riskfall shape):**
  GO, or INSUFFICIENT-DATA with proof + identity +
  guardrails green, ⇒ default-ON stands (bug-fix class),
  finding closes. NO-GO ⇒ flip to opt-in
  (`ROWSEQ_RESET=1` required) in all six drivers in a
  final commit before landing, finding stays open with
  the miss priced. Killed-at-pilot ⇒ same flip, confirm
  unrun.
- **Driver clone:** riskfall → `seqfix-field-driver-b.js`
  (arm `seqfix-b`, evidence `2026-12-06/`, files
  `seqfix-b-s<seed>-field.json`). Changes vs clone
  source, exhaustive: header/arm/run/outdir/file prefix;
  sole variable `ROWSEQ_RESET` (before leg `=0` required,
  after leg unset required; wrong label = loud stop
  exit 2); `RISK_BLOCKED_FALLTHROUGH` must be **unset
  both legs** (riskfall fix landed default-ON; it is
  substrate now, not the variable); output adds
  `rowseqEnv`, drops `fallthroughEnv`; console line
  swaps `fallthroughEnv`→`rowseqEnv`; `resetRowSeq`/
  `nextSeq`/`getRowSeq` exported for proof. Policy
  **risk-aware both legs** (mirror riskfall), capture ON
  both legs, substrate pins + all other guards identical
  to riskfall §3. Analyzer `scripts/analyze-seqfix-b.js`
  (+`--selftest`), panel builder
  `scripts/build-seqfix-b-panels.js` cloned from the
  riskfall pair, residue renamed.

## 4. Design + sizing + substrate

- **Pilot: 8 paired seeds 167101–167108**, before
  (`ROWSEQ_RESET=0`) vs after (unset), identical seeds,
  **plus a reverse-order after re-run** (same 8 seeds,
  reversed process order, `MODE=after`, unset) for the
  byte-exact-incl-seq identity bar. **Frozen staging:**
  pilot all bars pass ⇒ **confirm runs** (fresh 8 paired
  167109–167116 + reverse re-run) and judgment is pooled
  16. Pilot exposure-insufficient (§5) ⇒ confirm runs,
  pooled judged; pooled insufficient ⇒
  INSUFFICIENT-DATA, never GO. Pilot bar failure with
  exposure sufficient ⇒ killed-at-pilot, confirm unrun,
  §14a classified. Naming reserves 167101–167116 even
  if confirm never runs.
- **Freshness:** band verified by this worker before
  naming: `git grep -E '\b1671(0[1-9]|1[0-6])\b'` over
  `evidence/**/*.md`, `scripts/*.js`, `docs/*.md`:
  **0 hits**; goal `hidden_files/*.md` + lever-claims:
  no seed-band hit (one `1671 → 1677` findings count in
  the tracker, not a seed). Per-seed JSON corpora
  excluded (numeric false positives). 166101–108 already
  used (pointertruth proof) — not reused.
- Legs paired, identical seeds, **risk-aware policy**
  (single-policy disclosed; mirror riskfall so the
  identity comparison is against the defect's own
  surface), **120d death-aware horizon, win-truncated**
  (riskfall precedent: substrate games resolve ~d90;
  recorder rows accrue until win/loss alike; dead
  villages stop via the harness stop rule).
- Substrate pins identical both legs, exactly riskfall
  §3: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
  HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT`/`CORPSEGEAR`/
  `GRANTVOICE`/`PRIZEORDER`/`GEARVOICE`/`SITVERB`/
  `COURT_ANSWER`/`COUNTER_ANSWER`/
  `RISK_BLOCKED_FALLTHROUGH` unset. **Sole variable:
  `ROWSEQ_RESET=0` before vs unset after** (reverse
  re-run = after conditions, reversed seed order).
- Pool sizing (§14b): exposure is structural, not
  stochastic — every seed records hundreds of seq rows
  (riskfall: 349–1057 unique seqs/seed), so pollution
  (before) and determinism (after) stage on every seed
  after the first. Bars are exact-form against that
  pool, with the insufficient path only for a recorder
  that somehow records nothing.

## 5. Primary definition + frozen bars (§14 — miss = NO-GO)

**Primary metric: per-seed seq determinism** — after-leg
seq union per seed and reverse-order byte-identity
including seq. Co-primary: **pollution reproduced in the
before leg** (exact offset formula) and **trajectory
identity** across the fix. Guardrails: wins / national /
wave-5 / median survival / villages lost. Sense-read
frozen. Scale-wall numbers reported both legs every
stage (national / table-sitting where observed / wins,
wave-4/5 unlocks, median survival, lost, max standing).

Judged on pilot (failure/insufficient paths per §4) or
pooled 16, same bars either way. Seq union = set of all
integer `seq` values anywhere in the per-seed file
(spearTrack copies depart seqs, so rows > unique).

- **INSUFFICIENT:** judged set has < 8 seeds with
  seq-union size > 0 in either leg, or < 7 before-leg
  seeds after the first with prior-seed rows > 0 ⇒
  INSUFFICIENT-DATA, never GO (staging per §4).
- **POLLUTION (broken control, field):** every before-leg
  seed after the first (in process order) has seq-min
  **== 1 + sum of unique-seq counts of all prior
  before-leg seeds**, and seq union contiguous. First
  seed seq-min == 1. (Exact old behavior, priced.)
- **DETERMINISM:** every after-leg seed seq union
  **== 1..N contiguous** (seq-min 1), N = its unique
  count, regardless of process position.
- **IDENTITY-INCL-SEQ:** every seed's reverse-order
  after file is byte-identical to its after file after
  removing only `mode`/`leg`/`rowseqEnv` — **seq
  included, no strip**. Any other diff = NO-GO +
  investigation.
- **TRAJECTORY IDENTITY:** every seed before vs after
  byte-identical after removing only
  `mode`/`leg`/`rowseqEnv` and recursively stripping
  `seq` (numbering changes by design; nothing else may).
- **GUARDRAILS:** wins after ≥ before − 1; national
  after ≥ before − 1; wave-5 after ≥ before − 1; median
  survival after ≥ before − 5d; lost after ≤ before + 1.
  (Trajectory identity implies exact zero-delta; a
  breach is NO-GO regardless, §14.)
- **SENSE:** transcripts read like people — contest/
  village lines coherent, no repeated identical refusal
  spam in either leg (riskfall fix is substrate; any
  400× shape = NO-GO + investigation), deaths/standing
  story matches the numbers.
- **Validity:** exact seed sets + process order, arm
  `seqfix-b`, policy `risk-aware`, `rowseqEnv` `'0'`
  before / null after+reverse, capture completeness
  `sysSays.length == sysSayCalls` all legs, substrate
  labels exact (riskfall §5 list as recorded in-file),
  0 instrument errors, `allFights` every file. Validity
  failure = INVALID, never a quiet NO-GO.
- **PANEL:** balanced panel (§15) attached
  (`seqfix-b-panel.md`), zero-delta expected; panel is
  evidence, never the judge; `review_required` on
  unobserved metrics named, as riskfall allowed.
  Telemetry vs scale-wall baseline
  (`national,table,wins,exiled`) attempted —
  recorder-refusal is a known outcome, reported
  verbatim, baseline not re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-seqfix-b.js`: (a) **source pins** — all six
drivers carry `resetRowSeq` + `ROWSEQ_RESET` opt-out +
call at `oneRun` start; a historical driver sample
(stayrepeat) carries neither (scope pin); (b) **unit
broken control** — exported `nextSeq`/`resetRowSeq`:
`ROWSEQ_RESET=0` ⇒ reset is a no-op, seq keeps climbing
(pollution shape); unset ⇒ reset restarts at 1;
(c) **staged order-invariance** — real game via the
seqfix driver `oneRun` (full `src/js` list in index.html
order minus DOM-only via sim-harness, `Math.random`
seeded before eval by the harness, `Game.save` never
stubbed; risk-aware policy, full village with party —
instrument proof, no staged solo fixture), 12d horizon,
substrate pins set in-process: default legs seed B →
seed A → seed B again in one process ⇒ both B outputs
byte-identical **including seq** (strip only
mode/leg/rowseqEnv/anchor), seq-min 1 both times;
then `ROWSEQ_RESET=0`: seed A → seed B ⇒ B seq-min
> 1 by exactly A's unique count, strip-seq identical
to default B (broken control must fail determinism).
Analyzer `--selftest` (seq union/contiguity/offset
formula, identity incl-seq diff, trajectory strip,
guardrail math) on synthetic corpora.

## 7. Metric review placeholder

Filled in evidence: did seq determinism measure what
Steve cares about (identity bars that mean trajectory,
future arms not failing on recorder arithmetic), or only
counter hygiene? Residual surfaces named with counts:
historical drivers still polluting if cloned from,
any other module-global recorder state across seeds
found while in there.

Convergence line reported in evidence:
converging | converged | parked | killed-at-pilot.
