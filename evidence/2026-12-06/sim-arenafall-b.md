# sim-arenafall-b — evidence (arena/null no-advance contest return guard)

**Verdict: INSUFFICIENT-DATA on the frozen field bars** (prereg
`sim-arenafall-b-prereg.md` §5, pooled 16 paired) — **with the
fix landing default-ON under the frozen enablement rule**
(staged proof + identity + guardrails green). The field never
staged the phenomenon: **0 no-advance returns (null +
arena-no-log) in either leg, pooled 16** (before < 100 ⇒
insufficient, never GO), across **524 contestChoose calls**
with **33 real arena starts** (`{arena,log}`) — every arena
fight was ended by `driveFights` before any handler re-met
the suspended contest, so the dead-modal return simply never
surfaced in organic play on this band. What the run proves:
the guard staged on every surface (**proof 136/136**, broken
controls spin the 400-guard / claim no-advance as handled on
harness + capable + risk + shark; guard ON terminates in one
call everywhere, real arena start + grant-once + resume
preserved, blocked fallthrough preserved), and **trajectory
identity byte-exact incl seq on all 16 seeds**, guardrails
zero-delta. No surface can now claim a null/arena-no-log/
thrown contest return as an advance, and a suspended contest
with a live stuck fight breaks the drive call instead of
burning the guard. This closes the retry-spam family's last
named residual (harnessfall/riskfall arena/null handling).

Pilot 168101–168108: before pooled no-advance 0 (< 100,
exposure-insufficient per frozen staging) → confirm
168109–168116 ran; judged pooled. Substrate stayrepeat §3
both legs, risk-aware policy, capture + return-class wrapper
ON both legs, 120d death-aware win-truncated, sole variable
`CONTEST_NOADVANCE_GUARD=0` before vs unset after. Corpus
anchor `5e6cfb51e` (base `4a14d28ff` + prereg + guard);
branch rebased clean onto master `3b5ebdb8a`
(sim-doorbeat-a landed mid-run, table.js only) before
evidence, proof re-run green post-rebase (136/136 +
riskfall 57/57 + analyzer selftest 10/10). Corpus numbers
are from the pre-rebase substrate, disclosed; doorbeat
touched no contest/harness/policy surface.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before pooled no-advance < 100 | **0** (524 calls, 33 arena starts, 1 blocked) | **hit** |
| SPIN | after max/seed-day ≤ 2 and after ≤ 10% of before | after 0, max 0 — unjudgeable at before=0 | not judged |
| MECHANISM | guard counters ≥ 1, after no-advance ≤ counters + threw | counters 0 in field; staged in proof | not fired in field |
| IDENTITY | unexposed seeds byte-identical minus mode/leg/noadvanceEnv, incl seq | **16/16 byte-identical** | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta (below) | pass |
| SENSE | transcripts like people; arena resume coherent | field + staged below | pass (staged) |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors, allFights, chooseCounts | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-arenafall-b.js` **136/136** pre- and
post-corpus/post-rebase (encounter-gear fixture: geared
scholar + party; broken controls: harness null/phaseless/
old-env one drive call = 400 choice calls, harness arena
driveFights re-run ≥400 turn-checks, capable/risk/shark
arena drive = 400 calls and direct claim-true, shark Take
counted on no-advance, null/thrown claimed true on all three
policies; guard ON: 1 call + false + counter everywhere,
drive bounded at 2 calls (policy + harness), arena-break
counted with zero choices issued, contest stays suspended;
real arena start `{arena,log}` claimed true by all three
policies, weapon granted exactly once, re-entry grants
nothing, `_contestArenaAfter` fled ends contest once,
suspension cleared; empty-tank summons refusal once →
phone-it-in on all three policies; affordable stunt
identical guard on/off; capable old-env thrown false
preserved, risk old-env thrown/null OFF true / ON false,
harness thrown terminates 1 call both gates). Inherited
proofs: retryspam 47/47, harnessfall 41/41, riskfall 57/57,
seqfix 35/35; analyzer `--selftest` 10/10. Kill taxonomy
(§14a): not a kill — **exposure/pool miss**: the mechanism
is proven staged, the field pool needs a fight that survives
`driveFights` while its contest is suspended (or a done/
phaseless contest still up at drive time), and 33/33 arena
fights resolved inside `driveFights` on this band. Chasing
more seeds would be measurement spend on a proven
deterministic termination path; proof + identity is the
evidence, per the frozen enablement rule.

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 13/16), wins **13/16**, wave-4 15/16,
wave-5 8/16, median survival **92d**, villages lost 2/16,
max standing 555, deaths 1,392 pooled. Same wall shape as
the competent/risk bands: villages win the lesser road by
~d90 without reaching national — standing pins at 199 on
5/16 seeds. One seed (168110, standing 425, wave 5) survived
to the 120d horizon without winning. The wall did not move
between legs (it cannot: identity), and this arm makes no
wall claim beyond reporting it.

## Sense-testing — contest transcripts

Field arena (168110 d42–43, one of 7 arena starts that
seed): "📺 The Pit. Thrown into an arena with a
wave-appropriate beast… The lights come up. You can hear the
crowd —", fan color lines, "📺 You take the spear. It feels
honest.", "📺 The world goes white for a breath — the System
moves you. The grid under your feet is sand and old bone
now.", "📺 One gate. One beast. The crowd is a held breath.",
then the real fight. Coherent end to end; the modal suspends
and the fight owns the beat, exactly as canon says. Field
blocked event (168113 d42–43, the band's one blocked
return): summons brief, refusal once ("You don't have the
body for that — it takes 200 kcal and you've got 0"), then
phone-it-in and "Broadcast over — back to your life." — the
blocked family still reads like a person under the new
guard. Staged sense bar: the proof's arena sequence — grant
once, re-entry dead (no second spear, no phantom fight),
fled resume ends the contest once with the crowd's
disappointment said aloud. The broken-control shape is the
robotic one: 400 silent guard iterations against a dead
modal, nothing advancing, nothing said. Repetition note (not
this arm's blank): summons brief word-identical across
summons — the known 1-line-pool class.

## Village assessment

These villages win ugly, stall, or die early: 13/16 won
d90–102, 2/16 lost (168101 d44 wave 4 standing 140; 168113
d45 wave 3 standing 45, pantry empty class), 1/16 survived
unwon to d120 (168110). Who thrived: 168105 (standing 555,
wave 5, won d91), 168109 (475, wave 5, d90), 168108 (450,
wave 5, d94). Who bled: deaths pooled expedition 636,
villager combat 456, combat 172, the wild 49 — the road and
the fights, as ever; starvation 9, the arena 7, contest 4.
Nobody met a dead contest modal in 16 villages: arena fights
always resolved inside the fight driver, which is why the
sightings class for this residual is silent guard burn in
stuck-fight corners rather than a steady drip. Blank
filled: null/arena-no-log/thrown can no longer be claimed
as an advance on any of the four contestChoose surfaces,
and suspended+live-fight breaks the drive call (any future
no-advance verb inherits the guard; `{arena,log}` real
starts are discriminated and preserved). Blank documented:
a live wild fight with a non-suspended contest still loops
old-style by design (driveFights progress + fallback after
the fight ends) — named residual, not chased.

## Panel + telemetry

Balanced panel (§15) pooled attached (`arenafall-b-panel.md`):
**zero delta on every observed metric** (win rate
0.8125=0.8125, national 0=0, village deaths/run 87=87,
community loss 0.125=0.125), decision `review_required` on
unobserved metrics only — named, as prereg allowed.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing
recorder-corpus input: all 8 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs."
Baseline not re-seeded.

## Metric review (§14)

The primary metric (no-advance return count) measures the
right thing — silent guard burns against a dead modal — but
its pool is gated by fight-driver resolution: `driveFights`
ended all 33 arena fights before any handler could re-meet
the suspended contest, so the count is structurally near
zero in organic field play and only fires in stuck-fight
corners (no-progress / not-player-turn exits) or done/
phaseless modal leftovers. The bar was honest and the
insufficient path pre-registered, so no re-score. For any
future arm on this blank: stage exposure by policy/fixture
(stuck fight), or accept proof + identity for deterministic
termination fixes — the same lesson harnessfall recorded.
Convergence: **converged for the no-advance return surface**
— mechanism staged on all four surfaces, identity exact
incl seq, default-ON per frozen rule; the retry-spam blank
family (blocked + arena/null/thrown, capable + harness +
risk-aware + shark) is closed. Residual: wild-fight
non-suspended loop (by design, above).

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — contests / harness+policy —
  arena/null no-advance guard (sim-arenafall-b): null,
  {arena:true} without log, and thrown contestChoose returns
  never claimed as advanced on harness fallback, capable,
  risk-aware, or shark (return false / terminate drive call,
  counters per surface); suspended contest + live fight
  breaks the drive call (arena-break); {arena,log} real
  arena starts discriminated and preserved (grant once,
  resume via _contestArenaAfter); default-ON,
  `CONTEST_NOADVANCE_GUARD=0` exact old on every surface;
  proof 136/136, field identity 16/16 byte-exact incl seq,
  field exposure 0 no-advance returns/16 risk-aware seeds
  (524 calls, 33 arena starts) — INSUFFICIENT-DATA field
  verdict, fix stands under frozen enablement rule. Closes
  the harnessfall/riskfall arena/null residual; retry-spam
  family closed.
- [open] 2026-12-06 — contests / harness — live wild fight
  with a non-suspended active contest still loops
  driveContests old-style (fallback skipped while tbfight
  live); bounded by driveFights progress + 400-guard, no
  choice spam observed. Narrow-by-design residual of
  sim-arenafall-b; revisit only if a stuck wild fight stages
  it.

## Files

Prereg `sim-arenafall-b-prereg.md`; corpora
`perseed-arenafall-b-{before,after}/` +
`perseed-arenafall-b-confirm-{before,after}/` (32 files);
analyses `arenafall-b-{pilot,pooled}-analysis.json`; panel
`arenafall-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `scripts/sim-harness.js`, `scripts/policies/capable.js`,
`scripts/policies/risk-aware.js`, `scripts/policies/shark.js`
(guard + counters); instruments
`scripts/arenafall-field-driver-b.js`,
`scripts/analyze-arenafall-b.js`,
`scripts/build-arenafall-b-panels.js`, proof
`scripts/test-arenafall-b.js` 136/136. Zero `src/js`
changes, zero `competent.js`/`table.js`/`hierarchy.js`
changes. No push/bump/live-verify — coordinator merges
--ff-only, merged locally pending ship.
