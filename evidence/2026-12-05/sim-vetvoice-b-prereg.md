# sim-vetvoice-b — prereg (veterans-bind voice line)

Arm sim-vetvoice-b, Loop B run fleshout-loop-b-20261205T0330Z, axis
winnability-chain, tracker blank #2. Base master `a7994b839`.
Written and committed BEFORE any fixture or corpus run
(MEASUREMENT §§9–12, 14–15).

## Blank

Standing-199 pin census (evidence/2026-12-05/sim-standing199-b.md):
992 pin-days, 100% defer5, veterans-bound 990/992 — and
villager-silent: 1 gate-voice line in 992 days, firing only in the
rare veterans-held/armed-short shape by construction
(`_standingShortfallVoice` requires veterans ≥2, standing.js).
For the dominant bind — fewer than 2 living wave-4 veterans — no
villager ever says why the village is stuck. The System hold beat
(`_standingHoldBeat`, sysSay, weekly) exists but is System voice,
not people; no-silent-actions (Steve) + villagers-act-like-people
want the village itself to name its own bind, in-world, from
someone who could know.

Canon: docs/CANON.md ("No silent actions"; "If you don't know, it
doesn't show"); precedent sim-voiceless-a `_standingShortfallVoice`
(morning briefing, living roster speaker, firstRef names, numbered
drafts only — wave-5 title never named, dedicated mulberry32
speaker stream, 7-day cadence) and sim-sweetenvoice-a (voice in
live say() channel). No canon doc covers standing voice beyond
this; standing.js header rule `standing_no_silent_gates` is the
local contract this extends.

## Build (frozen shape)

New `_standingVeteranVoice()` in src/js/standing.js, hooked from
game.js `villageBriefing()` beside `_standingShortfallVoice()`
(mutually exclusive by construction: that voice needs veterans ≥2,
this one veterans < demand). Fires only when wave-5 standing is
deferred (defer5: capped ≥200, peak <5) AND veterans is a short
bar. Speaker: living non-scholar roster member, preferring a
non-veteran (perception: they live here, saw the kills on camera,
know who is still breathing). Line names, in plain in-world words:
how many living wave-4 veterans the village has (0: nobody; 1: the
named person), how many the fifth draft waits for (2), and what
changes it (another fighter kills a fourth-draft beast and lives;
both alive at once). Co-short bars (armor/weapons/tricks) named in
a trailing clause so the line never claims veterans are the sole
bind when they are not. Three phrasing shapes rotating via the
dedicated stream. Cadence: first firing at pin onset (first
briefing under the bind), then at most every 7 days. Default ON
(player-visible, [needs-eyes]); env opt-out `VETVOICE=0` (house
pattern, cf. EXPOSURE=0) exists for the paired corpus leg.
Voice-only: no gate/price/demand/behavior change; dedicated RNG
stream, never the main Math.random stream.

Scope note: defer5 only (the censused 199 pin). The defer4
veterans bind (standing 99, demand 1) is out of scope this arm;
if it matters it is a named next blank, not a silent widening.

## Corpus design (frozen)

- Fresh band 114501–114508 (8 seeds × 150d death-aware,
  reachability horizon §10), competent verbatim. Freshness:
  grepped 2026-12-05 by this worker — no hits over
  `evidence/*/sim-*-prereg.md`, nor tracker/sim-findings.
- Substrate both legs pinned as standing199-b after-leg (the
  pin-rich substrate): `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1
  TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1`. Sole leg variable:
  before `VETVOICE=0`, after default (on). Paired identical seeds.
- Why fresh band over reusing standing199 seeds: voice-only claim
  (bar C) is strongest on unseen seeds; pin incidence on this
  substrate was 11–12/16 seeds, ~30 pin-days/seed, so 8 seeds
  should carry ample pin-days. INSUFFICIENT contingency (frozen):
  if after-leg veterans-bound pin-days < 20, corpus verdict is
  INCONCLUSIVE and the deliberate-reuse leg runs instead:
  114201–114208 paired VETVOICE 0/on, same bars (pin reproduction
  by construction). No other re-runs, no seed shopping.
- Instruments: small driver `scripts/vetvoice-field-driver-b.js`
  (copy-extend pattern: say capture + daily pin snapshot from pure
  reads, classifyPin/pinSnapshot reused from standing199 driver by
  require; no villageStandingTotal call by recorder) + analyzer
  `scripts/analyze-vetvoice-b.js`. Proof
  `scripts/test-vetvoice-b.js` staged encounter-realistic fixture
  (standing199/voiceless staging pattern: ledger war 200, real
  roster, waveKillLog veterans, weapons stripped/handed).
- Balanced panel (§15): voice-only arm judged by bars A–D below;
  panel compare attached if the driver output supports it without
  new machinery — the panel is instrument, bars are judge. Wall
  numbers (national/table/wins, wave4/5, median survival) reported
  both legs regardless.

## Frozen bars

- **A (fires, sane cadence):** fixture fires under veterans-bound
  defer5; corpus after-leg vetvoice lines ≥1 on every seed with
  ≥7 veterans-bound pin-days, every line on-pin (pinDaily defer5
  + veterans-short on the line's day or the day before — briefing
  vs snapshot timing), per-seed gaps between lines ≥7 days, and
  per-seed line count ≤ ceil(vet-bound pin-days/7)+1 (no spam).
- **B (names the real bind):** every corpus + fixture line states
  the living-veteran count truthfully for its day (0: nobody/not
  one; 1: the named living veteran, cross-checked against
  pinDaily vetNames that day or day before), the demand (two),
  and the remedy (kill a fourth-draft beast and live / second
  blooded fighter alive at once). Verbatim samples sense-tested
  in evidence (§4): a person could say this; no wave-5 title, no
  numbers a villager couldn't know (no "199", no standing points).
- **C (voice-only, no behavior/RNG change):** paired per-seed
  identical — deaths list, final standing, peak wave, maxWave,
  scaleRank, villageLost, gameDays, and the full pinDaily array
  byte-identical JSON; sayCount difference per seed exactly
  equals that seed's vetvoice line count. Proof: main-stream
  Math.random draws identical with voice firing vs not (two fresh
  loads, same seed — voiceless-a pattern), i.e. say() + speaker
  pick consume no main-stream RNG.
- **D (silence elsewhere):** before-leg 0 vetvoice lines;
  fixture silent when (i) released/not deferred, (ii) veterans
  held but another bar short (armed-short shape — the existing
  voice's territory), (iii) early game (standing below t5, no
  deferral), (iv) inside 7-day cadence, (v) no living non-scholar
  speaker, (vi) VETVOICE=0.

GO = A+B+C+D all pass → default ON stands, [needs-eyes] commit.
Any bar fail = NO-GO: fix within arm only if the failure is a
wiring/cadence defect with the same frozen bars re-judged on a
re-run of the same band; otherwise lever ships OFF (env-gated)
or not at all, classified per §14a. Metric review in evidence
regardless. Convergence line in evidence.
