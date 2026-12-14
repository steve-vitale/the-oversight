# sim-defervoice-b — prereg (defer4 veterans-bind voice + speaker rotation)

Arm sim-defervoice-b, Loop B run fleshout-loop-b-20261205T0430Z, axis
winnability-chain, tracker blank #4. Base master `c7528af98`.
Written and committed BEFORE any fixture or corpus run
(MEASUREMENT §§9–12, 14–15).

## Blanks

(a) Defer4 veterans bind villager-silent (sim-findings 2026-12-05,
sim-vetvoice-b scope note): standing held at 99, demand 1 living
wave-3 veteran (`readyDemand[4].veterans=1`), and no villager ever
says so — vetvoice scoped defer5 only (standing 199, demand 2
living wave-4 veterans). The System hold beat names it in System
voice; the village itself is silent, same blank vetvoice filled
one draft up.

(b) Speaker repetition on long pins (sim-findings 2026-12-05):
114506 Everton 4/4 vetvoice lines; 114501 Valeria 5 of last 6 as
the roster shrinks. Cadence sane (7d), voice variety not — the
speaker pick has no memory.

Canon: docs/CANON.md ("No silent actions"; "If you don't know, it
doesn't show"); precedent sim-vetvoice-b `_standingVeteranVoice`
(morning briefing, living roster speaker preferring non-veteran,
firstRef names, numbered drafts only — wave titles never named,
dedicated mulberry32 stream, 7-day cadence, default ON,
`VETVOICE=0` opt-out) and sim-voiceless-a `_standingShortfallVoice`.
No canon doc covers standing voice beyond this; standing.js header
rule `standing_no_silent_gates` is the local contract this extends.
One voice family, not a seventh system.

## Build (frozen shape)

New `_standingDeferVoice()` in src/js/standing.js, hooked from
game.js `villageBriefing()` beside the existing voices. Fires only
when wave-4 standing is deferred (defer4: raw ≥100, peak <4) AND
veterans is a short bar (have 0 of demand 1 by construction).
Speaker: living non-scholar roster member (perception: they live
here, saw the kills on camera, know who is still breathing). Line
names, in plain in-world words: nobody living has killed a
third-draft beast, the fourth draft waits for one blooded fighter,
and what changes it (somebody kills a third-draft beast and comes
home breathing). Co-short bars (armor/weapons/tricks) named in a
trailing clause so the line never claims veterans are the sole
bind when they are not. Three phrasing shapes, every shape
carrying the marker phrase `blooded fighter the fourth draft
waits for` (pinned in proof against all shapes — vetvoice metric
review lesson). Cadence: first briefing under the bind, then at
most every 7 days (`state._vetVoice[4]`, same cadence store as
vetvoice's `[5]`). Default ON (player-visible, [needs-eyes]).

Speaker-rotation memory, shared by the two veteran voices
(defer4 + defer5; shortfall voice unchanged — out of scope):
`state._standingVoiceSpeakers = {last, counts}` (plain JSON in
state, same persistence as the cadence store — survives save/load
with the rest of state). Pick = least-spoken among the eligible
pool (existing preference: non-veteran pool, else all living
non-scholar), never the previous speaker when the pool has ≥2,
tie-break via the dedicated stream. Voice-only: no
gate/price/demand/behavior change; dedicated RNG stream, never
the main Math.random stream.

Opt-out / before-leg identity (frozen): env `DEFERVOICE=0`
disables BOTH the defer4 voice AND rotation, so the before leg is
current-master behavior exactly (vetvoice legacy pick untouched).
`VETVOICE=0` keeps its existing meaning (defer5 voice off) and
does not disable defer4/rotation.

Precedence when both binds hold (frozen): defer4 is the binding
hold (gated 99 < 199), so the defer4 voice speaks first; if it
fires, the defer5 veteran voice does not speak that same briefing
(no double-speak) and its cadence is NOT consumed — it may speak
at a later briefing. If defer4 voice is cadence-blocked or
silent, defer5 voice proceeds as today. Shortfall voice cannot
co-hold with defer4-veterans-short (its pair of wave-4 veterans
satisfies the wave-4 veterans bar), order unchanged.

## Corpus design (frozen)

- Fresh band 114701–114708 (8 seeds × 150d death-aware,
  reachability horizon §10), competent verbatim. Freshness
  re-verified 2026-12-05 by this worker: zero hits for
  `\b11470[1-8]\b` over all 1228 `evidence/*/sim-*-prereg.md`
  plus convergence-tracker.md and sim-findings.md.
- Substrate both legs pinned as vetvoice-b (standing199-b
  after-leg, disclosed): `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1
  TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1`. Sole leg variable:
  before `DEFERVOICE=0`, after default (on). Paired identical
  seeds. No band extension, no seed shopping.
- Instruments: driver `scripts/defervoice-field-driver-b.js`
  (copy-extend vetvoice driver: say capture for both voice
  markers + daily pin snapshot — standing199 pinSnapshot reused
  by require, extended with rd4/defer4 pure reads; no
  villageStandingTotal call by recorder) + analyzer
  `scripts/analyze-defervoice-b.js`. Proof
  `scripts/test-defervoice-b.js` staged encounter-gear fixture
  (geared scholar + party, veterans sole bind; 0-vet shape,
  1-vet released shape, co-bind clause, cadence, silence legs,
  briefing hook, co-bind precedence, rotation memory incl.
  save/load-shaped state round-trip, RNG neutrality), passing
  pre- AND post-corpus. `test-vetvoice-b.js` +
  `test-standing199-b.js` re-run green.
- Balanced panel (§15): voice-only arm judged by bars A–E below;
  panel attached only if driver output supports it without new
  machinery (vetvoice precedent) — panel is instrument, bars are
  judge. Telemetry check vs scale-wall baseline at closeout,
  recorder-refusal expected, reported exactly. Wall numbers
  (national/table/wins, wave4/5, median survival) both legs.

## Frozen bars

- **A (fires, sane cadence):** fixture fires under veterans-bound
  defer4; corpus after-leg defer4 lines ≥1 on every seed with ≥7
  defer4 pin-days (defer4 deferred + veterans short in daily
  snapshot), every line on-pin (snapshot defer4-veterans-short on
  the line's day ±1 — briefing vs snapshot timing, frozen per
  vetvoice metric review), per-seed gaps ≥7 days, per-seed count
  ≤ ceil(pinDays/7)+1. If fewer than 2 seeds have ≥7 defer4
  pin-days, A verdict is INSUFFICIENT-DATA (not GO); staged proof
  must still pass; band not extended.
- **B (names the real bind):** every corpus + fixture defer4 line
  states nobody living has killed a third-draft beast (truthful:
  rd4 veterans = 0 in snapshot ±1d, or intra-day corroboration as
  vetvoice analyzer defined), demand one blooded fighter, remedy
  kill a third-draft beast and live/come home; co-short clause
  honest when present. No wave titles (no Mirror Draft / Final
  Draft / Producers), no "99", no standing points. Verbatim
  samples sense-tested in evidence.
- **C (voice-only):** paired per-seed identical — deaths,
  standing, peakWave, maxWave, scaleRank, villageLost, gameDays,
  won, endReason, pinDaily byte-identical JSON all 8 seeds;
  sayDiff per seed exactly equals defer4 lines + (defer5 vetvoice
  lines after − before) (precedence may shift a defer5 line,
  count delta reported, expected 0). Proof: main-stream
  Math.random draws identical with both voices + rotation firing
  vs not (dedicated stream only).
- **D (silence elsewhere):** before-leg 0 defer4 lines; fixture
  silent when (i) released/veteran held, (ii) armed-short shape
  with veteran held (not this voice), (iii) early game (no
  deferral), (iv) inside 7-day cadence, (v) no living non-scholar
  speaker, (vi) `DEFERVOICE=0`; co-bind fixture: both binds hold
  → exactly one voice line that briefing (defer4), defer5
  cadence unconsumed.
- **E (rotation):** corpus: on any seed pin (defer4 or defer5
  voice lines, judged per voice) with ≥3 lines and ≥3 eligible
  speakers at those briefings (conservative snapshot bound:
  rosterAlive−1−vetCount ≥3 for defer5, rosterAlive−1 ≥3 for
  defer4, ±1d), no speaker speaks > ceil(lines/2) times and no
  speaker speaks 3 consecutive lines. If corpus has no such pin,
  E is staged-proof-only and the verdict notes it (frozen
  fallback). Staged proof always: same speaker not re-picked
  while others eligible; least-spoken balancing over ≥6 firings;
  memory survives JSON state round-trip.

GO = A+B+C+D+E all pass (A INSUFFICIENT-DATA caps verdict at
INSUFFICIENT-DATA, never GO) → default ON stands, [needs-eyes]
commit. Any bar fail = NO-GO: fix within arm only if wiring/
cadence defect with same frozen bars re-judged on same band;
otherwise lever ships OFF (env-gated) or not at all, classified
per §14a. Metric review + convergence line in evidence regardless.
