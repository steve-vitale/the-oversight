# sim-arenafall-b — prereg (arena/null no-advance contest return guard)

Run `fleshout-loop-b-20261206T0330Z`, Loop B, axis
winnability-chain, arm 2 of 2 (0230Z next blank 3, carried
from harnessfall/riskfall). Branch/worktree
`sim-arenafall-b`, base HEAD `4a14d28ff` (registration base
`48183288f` sim-seqfix-b GO + Loop A sim-fullseat-a landed
on master before this arm started; corpus substrate
disclosed in evidence). Canon read first (`docs/CANON.md`),
then `docs/CONTESTS.md`, `docs/MEASUREMENT.md` §§9–12,
14–15, and `evidence/2026-12-06/sim-harnessfall-b.md` +
`sim-riskfall-b.md` (+ retryspam/seqfix lineage via their
evidence/drivers). Canon covers contests played not RNG and
arena fights as real tactical fights with the modal
suspended (`arenaSuspended`, resume via `_contestArenaAfter`
on tbEnd). **No canon doc covers harness/policy retry
behavior on no-advance returns** — this arm invents no canon
and changes **zero `src/js`**, zero `competent.js`, zero
`table.js`, zero `hierarchy.js`; the fix is harness/policy-
side (`scripts/sim-harness.js`, `scripts/policies/capable.js`,
`risk-aware.js`, `shark.js`, plus cloned instruments, proof,
evidence). No field driver other than the new arenafall
clone is edited.

## 1. Blank + census (verified in code at prereg time)

Retry-spam family status: `{blocked:true}` fallthrough now
guards harness fallback (harnessfall-b), capable
(retryspam-b), risk-aware (riskfall-b), shark (r6). Open
residual: `contestChoose` (src/js/contests.js
`G.contestChoose`) also returns **null** (no active contest /
`phase==='done'` / no phase / bad idx) and **`{arena:true}`**
with no `log` (arenaSuspended re-entry guard — choice input
dead while the real arena fight runs; resume is tbEnd →
`_contestArenaAfter`, never a choice). Every fallthrough
loop treats null/arena as "advanced", so the drive loop
spins to its 400-guard silently (no refusal spam — the burn
is silent guard iterations + repeated `driveFights`).

**Discriminator (load-bearing):** a real arena START also
returns `{arena:true, log:[...]}` (`_contestArena` success
path, via `contestChoose` only when not already suspended).
Real advances otherwise return `{done,...}` / `{phase,log}`
(terminal helpers `_contestEnd/_showEnd/_contestDie/
_contestRefuse/_contestVerdict/_showVillagerEnd` all return
objects; verified at prereg time). So **no-advance =
`r == null` OR (`r.arena` AND no `r.log`)**. `{arena,log}`
is a real advance and must keep exact old handling
(counters included). `{blocked:true}` is choice-level
(try next); null/arena-no-log is state-level (every choice
returns the same — trying further choices is pointless and,
on arena, input is dead by design).

**Caller census** (`rg contestChoose scripts/policies/
scripts/sim-harness.js` — only capable/risk-aware/shark call
it; competent has no contest handler; arenadeath-diag and
competent-retention-killerdeath-b are comment-only):

| Surface | null / {arena} today | thrown today |
|---|---|---|
| harness `harnessFallbackChoose` | loop: not blocked ⇒ `'advanced'`; no-choices branch: `contestChoose(0)` ignored ⇒ `'advanced'` | `'threw'` ⇒ drive call terminates (already honest) |
| harness `driveContestsImpl` | policy handled=true ⇒ `continue` (spin); policy false + tbfight live ⇒ fallback skipped, loop repeats (spin, `driveFights` each iter); `HARNESS_BLOCKED_FALLTHROUGH=0` path: return ignored, loop | policy throw caught ⇒ handled=false; fallback throw ⇒ break |
| capable `capableContest` | early false on done/tbfight/no-phase, but in-loop null/arena ⇒ `return true`; fallthrough counter can fire on a no-advance landing | in-loop catch ⇒ `r=null` ⇒ `return true` (**throw conflated with no-advance, then claimed as advance**); old-env path throw ⇒ outer catch ⇒ false |
| risk-aware `riskContest` | **no tbfight guard**; null/arena ⇒ `return true` both branches | in-loop catch ⇒ `r=null` ⇒ true (conflated); old-env swallow ⇒ true |
| shark `sharkContest` | **no tbfight guard, no opt-out env**; null/arena ⇒ `return true` and Takes/Refusals counter increments on no-advance | catch ⇒ `r=null` ⇒ true + counter (conflated) |

Arena+tbfight path: `driveContestsImpl` runs `driveFights`
first each iteration; arena return only surfaces when the
fight is still live after `driveFights` (stuck/no-progress/
not-player-turn exits) or the contest is suspended with no
live fight. Capable already returns false with tbfight
active, but false + fallback-skipped still spins the guard;
risk/shark claim true and spin it directly. Handler-less
competent spins it via fallback-skipped. All three shapes
are in scope.

## 2. Build (frozen shape)

- **Guard, default-ON, one env across surfaces:**
  `CONTEST_NOADVANCE_GUARD=0` restores exact current-master
  behavior on every surface below (null/arena-no-log/thrown-
  as-null count as advanced, counters as today), read at
  call time. Unset/any other value = guard ON. One env, not
  per-surface mirroring of `*_BLOCKED_FALLTHROUGH`: this is
  one phenomenon with one paired before leg; per-surface
  envs would permit partial old/new mixes no measurement
  wants and quadruple the label surface. The blocked envs
  stay orthogonal: guard OFF + blocked ON (all unset) =
  current master exactly = the before leg.
- **Policies (capable/risk/shark):** in the fallthrough
  loop, blocked ⇒ skip (unchanged order: old pick first,
  REFUSE last, counters unchanged); no-advance or thrown
  with guard ON ⇒ count `<surface>ContestNoAdvance` /
  `<surface>ContestThrew` and **return false immediately**
  (never true on no-advance; do not try further choices —
  state-level, see §1; thrown: engine state unknown mid-
  choice, trying another choice risks double-grant, so
  terminate the handler claim like harness `'threw'`).
  Real advance (incl `{arena,log}`) ⇒ exact old return +
  counters. Old-blocked-env single-pick paths (capable/
  risk): guard ON applies the same no-advance/thrown ⇒
  false (capable throw already false via outer catch —
  preserved); guard OFF exact old. Shark counters: add
  `sharkContestNoAdvance`/`sharkContestThrew` to
  `SHARK_KEYS`.
- **Harness fallback:** no-advance in loop or no-choices
  branch ⇒ count `ctx.harnessContestNoAdvance`, return
  `'no-advance'` (drive call breaks, exactly like
  all-blocked/threw); blocked in no-choices branch ⇒
  `'all-blocked'`; thrown unchanged `'threw'`.
  `HARNESS_BLOCKED_FALLTHROUGH=0` path: guard ON captures
  the return and breaks on no-advance/thrown; guard OFF
  exact old.
- **Harness loop:** guard ON, after policy handling, if
  contest still up, tbfight live, and
  `activeContest.arenaSuspended` ⇒ count
  `ctx.harnessContestArenaBreaks` and **break** the drive
  call (choice input is dead; `driveFights` already had
  this call's chance; the bounded pad/day advance and the
  next drive call own resume; `_contestArenaAfter` via
  tbEnd is untouched, no double-grant — no choice is
  issued). Narrow to arenaSuspended only: a live wild fight
  with a non-suspended contest keeps old looping
  (`driveFights` progress + fallback after fight ends).
  Guard OFF: exact old loop.
- No RNG, no game-state writes beyond choices themselves;
  unexposed trajectories byte-identical incl `seq`
  (seqfix per-seed `rowSeq` reset inherited via driver
  clone).
- **Enablement rule (frozen, mirror harnessfall/riskfall):**
  GO, or INSUFFICIENT-DATA with staged proof + identity +
  guardrails green, ⇒ default-ON stands (deterministic
  termination fix; blocked-family precedents default-ON),
  finding closes. NO-GO ⇒ flip to opt-in (`=1` required) in
  a final commit before landing, finding stays open.

- **Driver:** clone `seqfix-field-driver-b.js` →
  `scripts/arenafall-field-driver-b.js` (arm `arenafall-b`,
  evidence `2026-12-06/`; inherits per-seed rowSeq reset).
  Changes vs clone source, exhaustive: sole variable =
  `CONTEST_NOADVANCE_GUARD` (before `=0` required, after
  unset required; `ROWSEQ_RESET`/`RISK_BLOCKED_FALLTHROUGH`
  unset both legs — landed defaults), output
  `noadvanceEnv`, `arenaSummary` (risk + harness no-advance/
  threw/arena-break counters off ctx, normalized zeros both
  legs), and an observation-neutral `contestChoose` return-
  class wrapper installed both legs (counts by class:
  calls/blocked/null/arenaNoLog/arenaLog/done/phase/other/
  threw, pooled + per-day no-advance rows; `this`-preserving,
  return/throw passthrough, no RNG/state writes) so field
  exposure is countable in the before leg too. Policy
  **risk-aware** both legs (mirror riskfall; risk has no
  tbfight guard so it is the most arena-exposed handler,
  and the harness fallback bounds its false landing pad;
  capable/shark/harness-only surfaces are covered by staged
  proof — one policy cannot stage all four). Analyzer
  `scripts/analyze-arenafall-b.js` (+`--selftest`), panel
  builder `scripts/build-arenafall-b-panels.js` cloned from
  riskfall pair. Seqfix/riskfall originals unedited.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 168101–168108.** Frozen staging:
  pilot before-leg pooled no-advance returns (null +
  arenaNoLog, wrapper-counted) ≥ 100 ⇒ exposure sufficient,
  pilot judged as-is, 8 seeds suffice (one spin is worth up
  to 400). Pilot before < 100 ⇒ confirm fresh 8 paired
  168109–168116, judged pooled 16; pooled before < 100 ⇒
  **INSUFFICIENT-DATA**, never GO. Pilot bar failure at
  before ≥ 100 ⇒ killed-at-pilot, §14a classified. Naming
  reserves 168101–168116 even if confirm never runs.
- **Freshness:** band 168101–168116 verified by this worker:
  `rg -w '16810[1-9]|16811[0-6]'` over evidence preregs and
  `scripts/*.js`: **0 hits** (two hash-substring hits for
  `168116` inside a commit SHA in transplant15e preregs are
  not seeds; goal hidden_files hits are inside copied
  evidence corpora, excluded per brief).
- Legs paired identical seeds, risk-aware, **120d death-
  aware win-truncated** (riskfall/harnessfall precedent).
- Substrate pins identical both legs, exactly seqfix/
  riskfall §3: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1
  LEADSHIELD=0`, `FLEESTAY=narrow`, default-ON unset list as
  seqfix driver guards. **Sole variable:
  `CONTEST_NOADVANCE_GUARD=0` before vs unset after.**
- Pool sizing (§14b): arena return requires a suspended
  contest whose fight survives `driveFights`, or a done/
  phaseless contest still up at drive time — expected rare
  to zero on 16 seeds (harnessfall drew 0 blocked events/16
  on a far wider pool). Bars are count-form with the
  explicit insufficient path; staged proof carries the
  mechanism verdict, field carries identity/guardrails/wall.

## 4. Primary definition

**Primary metric: no-advance spin count** — wrapper-counted
`contestChoose` null + arenaNoLog returns, pooled and max
per seed-day, paired before/after (drive-guard burns are
the same count: each spin iteration issues ≥1 no-advance
choice, except the handler-less arena-break shape which the
risk-aware field leg does not stage — proof covers it).
Co-primary: **mechanism** (after-leg guard counters fire;
after no-advance returns are terminated, not spun) and
**identity on unexposed seeds** (no no-advance return and
no guard counter in either leg ⇒ byte-identical incl seq).
Guardrails: wins/national/wave-5/median/lost. Sense-read:
contest transcripts + staged arena transcript. Wall
reported both legs (national/table-where-observed/wins,
wave-4/5, median, lost, max standing).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Judged pilot (before ≥ 100) or pooled 16, same bars:

- **INSUFFICIENT:** judged before pooled no-advance < 100
  ⇒ INSUFFICIENT-DATA, never GO.
- **SPIN:** after pooled no-advance ≤ 10% of before pooled
  AND after max per seed-day ≤ 2 (one terminated drive call
  per pad beat; a second same-day call may legitimately
  re-meet the suspended contest once — 400 is the spin
  shape, ≤2 is termination).
- **MECHANISM:** after guard counters (risk no-advance +
  harness no-advance + arena-breaks) ≥ 1, and after pooled
  no-advance returns ≤ after guard-counter terminations +
  after thrown (every after no-advance was terminated by
  the guard, none spun).
- **IDENTITY:** every seed with before no-advance == 0 and
  after guard counters == 0 is byte-identical across legs
  after removing only `mode`/`leg`/`noadvanceEnv` (incl
  seq — seqfix reset). Any other diff = NO-GO +
  investigation.
- **GUARDRAILS:** wins/national/wave-5 after ≥ before − 1;
  median ≥ before − 5d; lost ≤ before + 1.
- **SENSE:** staged + field contest transcripts read like
  people; no silent 400-burn shape in after leg; arena
  resume transcript coherent (fight → `_contestArenaAfter`
  → contest ends/continues, weapon granted once).
- **Validity:** exact seed sets, arm `arenafall-b`, policy
  `risk-aware`, `noadvanceEnv` `'0'` before / null after,
  capture completeness, substrate labels exact, 0 instrument
  errors, `allFights` every file. Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`arenafall-b-panel.md`), zero-delta expected on observed
  metrics; status is evidence, never judge. Telemetry vs
  scale-wall baseline attempted — recorder-refusal reported
  verbatim, baseline not re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-arenafall-b.js`, encounter-gear fixture
(geared scholar + party — Steve 2026-11-13), real game load
(full src/js index order minus DOM-only, Math.random seeded
before eval, never stub `Game.save`), observable counts per
surface, broken control = guard OFF spins/claims:

(a) **harness fallback null:** done/phaseless contest up,
handler-less policy — guard OFF one drive call burns
400-guard (count contestChoose calls); guard ON terminates
in 1 call, `harnessContestNoAdvance` counted.
(b) **harness arena:** arenaSuspended + live tbfight
(stubbed stuck fight surface via real staged contest +
fight state as fixture allows; choice calls counted) —
guard OFF spins; guard ON breaks drive call, arena-break
counted, no choice issued after break, contest still
suspended for tbEnd resume.
(c) **capable/risk/shark null + arena:** each handler direct
+ via driveContests — guard OFF returns true repeatedly
(counted, shark counter increments on no-advance); guard
ON returns false in one call, counters fire, no further
choices tried (call count == 1).
(d) **thrown:** contestChoose throws — guard ON each policy
returns false once, threw counted, no next choice; guard
OFF exact old (true; capable old-env false preserved).
(e) **real advance preserved:** affordable summons stunt +
`{arena,log}` arena-start choice — identical outcome,
approach, counters guard on/off; weapon grant exactly once.
(f) **blocked fallthrough preserved:** empty-tank summons
refusal once → phone-it-in, skips/fallthroughs counted,
guard on/off identical (blocked family regression in-arm).
(g) **arena resume:** suspended contest + fight end via
`_contestArenaAfter` path as fixture allows — contest
resumes/ends once, no double grant.
Analyzer `--selftest` on synthetic corpora. Inherited
proofs re-run: retryspam, harnessfall, riskfall, seqfix —
counts reported. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-arenafall-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did no-advance count measure the silent
guard burn Steve cares about (contest moments terminating
like a person leaving a dead modal), or only call volume?
Residuals named with counts (wild-fight non-suspended loop,
any other no-advance verb).

Convergence: converging | converged | parked |
killed-at-pilot, reported in evidence.
