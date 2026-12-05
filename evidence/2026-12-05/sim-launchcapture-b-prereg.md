# sim-launchcapture-b — prereg (launch-voice + System-voice corpus capture instrument)

Run `fleshout-b-20261205T2130Z`, Loop B, axis winnability-chain.
Branch `sim-launchcapture-b`, worktree
`~/workspace/worktrees/sim-launchcapture-b`, base master `64d4270f0`
(HEAD `d9bc79218` at start). Canon read first (`docs/CANON.md`),
then `docs/MEASUREMENT.md` §§9–12, 14–15,
`sim-stayrepeat-b-prereg.md` (substrate pins §3 + house shape),
`sim-holderlaunch-b.md`, sim-findings 2026-12-05 launch-voice /
sysSay-stub entries. **No canon doc covers corpus capture
instruments** (`docs/CONVERSATIONS.md` nearest for the voice being
captured); this arm invents no canon and changes **zero `src/js`**.

## 1. Blanks

(a) The holder-launch beat (`src/js/win-plan.js`
`winPlanDepartLaunchBeat`: launched party includes an equipped
tier>1 holder ⇒ holder speaks one of 3 lines naming holder+weapon,
`holderLaunchFires` counter, dedup per plan per day, deterministic
`day % 3` rotation) fired 260× in the holderlaunch corpus naming
holder+weapon, but the driver `vetSays` `SAY_RE` filter does not
retain the lines — corpus transcript sense-testing of launch voice
is impossible (sim-findings 2026-12-05, open). Verified at prereg
time on the stayrepeat corpus: `vetSays` launch lines 0/233 fires;
the newer `PIN_SAY_RE` happens to retain them inside `pinSays`
(165/165 pilot, 68/68 confirm) — but mixed with standing-pin lines,
capped at 600 shared with other pin voice, unparsed (no
speaker/weapon/shape), and with no completeness cross-check. That
is luck, not an instrument.
(b) `scripts/sim-harness.js` (~243) stubs `Game.sysSay` to a no-op
unless `opts.narration`/`captureSysSay`, so System hold/cap beats
are inaudible in field-driver corpora even though villager `say`
lines record fine (sim-findings 2026-12-05, open). The harness
already offers `captureSysSay` (array push, no day stamp); no
field driver passes it.

## 2. Build (frozen shape, instrument-only)

Clone-adapt the stayrepeat field driver (most recent B lineage)
into `scripts/launchcapture-field-driver-b.js` (arm
`launchcapture-b`, prefix `launchcapture-b-`), analyzer
`scripts/analyze-launchcapture-b.js` (+`--selftest`), panel builder
`scripts/build-launchcapture-b-panels.js`, proof
`scripts/test-launchcapture-b.js`. Old instruments unbroken.

- **Sole variable: capture ON vs OFF.** `MODE=before` = capture OFF
  (old shape: no `launchSays`/`sysSays` retention, `sysSay` stubbed
  by harness exactly as today). `MODE=after` = capture ON. Game
  code, substrate, policy identical both legs.
- **launchSays (after):** dedicated capture in the existing `say`
  wrap, matching exactly the 3 holder-launch templates, retaining
  **every** line uncapped-in-practice (overflow counter above
  10000, bar requires 0) as `{day, speaker, weapon, shape, line}`
  parsed from the spoken text. Cross-checked per seed against the
  engine's own `holderLaunchFires` counter.
- **sysSays (after):** driver passes `captureSysSay` to
  `loadGame` — an array subclass whose `push` stamps
  `{day, line}` (day read from live scholar state at call time;
  init-time beats stamp day 0/null honestly). A counting wrap on
  `Game.sysSay` after load cross-checks captured == called
  (pre-wrap captures + wrapped calls). No narration mode, no
  `say`/`log` revival — the stub's trajectory neutrality is the
  point, and identity is judged, not assumed.
- **Observation-only:** capture reads strings + day, draws no RNG,
  writes no game state. Identity proof (§5) is a frozen bar.
- Driver refusals exact (§3 pins both legs; wrong env label =
  loud stop, exit 2; refuse overwrite, exit 3).

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 125201–125208. Confirm: fresh 8 paired
  125209–125216, only on pilot pass. Judged pooled (16 paired)** —
  frozen here; confirm-only reported beside, never judged instead.
- **Freshness:** 125201–125216 re-verified 2026-12-05 by this
  worker before naming: 0 word-boundary hits for the band over
  `evidence/`, `scripts/`, `docs/` (`*.md`/`*.js` grep; the only
  substring hit anywhere is inside an unrelated `_cxSeed` number
  `2468125211` in a 2026-10-10 break note — not a seed-band use);
  coordinator grep 0 hits at claim time. Naming the band here
  reserves it, including if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon, win-truncated stated**
  (stayrepeat §3 substrate: games end ~d90 by win; exposure ends
  at win/loss in both legs alike).
- Substrate pins identical both legs, exactly stayrepeat §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`
  both legs, `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT` unset both
  legs (default-on-inside-narrow; disclosed deviation from
  stayrepeat, whose sole variable was STAYREPEAT — here capture is
  the sole variable), `CORPSEGEAR`/`GRANTVOICE`/`PRIZEORDER`/
  `GEARVOICE`/`SITVERB`/`COURT_ANSWER` unset both legs (default
  ON), `COUNTER_ANSWER` unset (recorded), off/unset list as
  stayrepeat (REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/ALLYSLOT3/
  DMGPIN/FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/FREESTRIKE/
  CHAMPRESTRAINT). **Sole variable: capture OFF before vs ON
  after (driver MODE only, no env lever).**
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures (equipped tier>1 holder in launched party, party
  ≥2), never fresh un-geared solo.

## 4. Primary definition

**Primary metric: capture completeness** — (a) launch lines
captured vs engine `holderLaunchFires`, per seed and pooled, with
speaker/weapon/shape parse truth; (b) System lines captured vs
`sysSay` calls, with day stamps. **Co-primary guardrail:
trajectory identity** — capture ON vs OFF byte-identical except
the captured arrays; an instrument that moves the game is NO-GO
however complete. Sense-read of the captured voice is the purpose
of the arm and a frozen bar (§5 P-SENSE), not garnish. Scale-wall
numbers reported both legs every stage (national / table / wins,
wave-4/5 unlocks, median survival, lost, max standing); identity
requires them byte-identical.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 125201–125208, judged before confirm spend.

- **INSUFFICIENT-DATA (pilot):** after-leg `holderLaunchFires`
  total < 20 OR after-leg `sysSays` total < 20 ⇒ verdict
  INSUFFICIENT-DATA, no confirm, denominators are the priced
  result. (Holderlaunch/stayrepeat corpora stage ~16–20
  fires/seed, so <20 over 8 seeds means the substrate stopped
  staging the phenomenon — stated as such.)
- **P-CAPTURE:** per seed after leg, `launchSays.length ==
  holderLaunchFires` exactly (delta 0, no explained-delta
  allowance — the counter increments immediately before the `say`
  the wrap observes); every row parses (speaker + weapon
  non-empty, shape ∈ {0,1,2}); every row's shape == `day % 3`
  (the engine's deterministic rotation, recomputed independently);
  overflow counters 0. Before leg: no `launchSays` rows retained
  (old shape) while fires > 0 — the broken control, in-corpus.
- **P-SYS:** per seed after leg, `sysSays.length == sysSayCalls`
  exactly (pre-wrap + wrapped); every row has numeric day +
  non-empty line; `sysSays` non-empty in ≥6/8 pilot seeds;
  overflow 0. Before leg: 0 retained.
- **P-IDENTITY:** legs byte-identical except capture: per seed
  every corpus field identical after removing only `mode`/`leg`,
  `launchSays`, `sysSays`, and capture counters
  (`captureOn`, `sysSayCalls`, overflow fields). Wall identical
  both legs. Any other diff = NO-GO + investigation, never a
  re-score.
- **P-SENSE:** captured launch lines read in corpus context as
  people: name/weapon truth vs party state where checkable,
  repetition across the 3-line `day % 3` pool named honestly
  (same speaker/weapon consecutive days, shape cycle audibility),
  register fit; captured System beats read for coherence
  (hold/cap/release beats present and intelligible where staged,
  robotic/repeated flags named). A capture that retains lines
  nobody can sense-test (truncated, misattributed, undated) fails
  here even if counts pass.
- **Validity:** exact seed sets, env labels exact (substrate pins
  §3, `fleestayEnv='narrow'`, stayvoice/stayseverity/stayrepeat
  null, corpsegear/grantvoice/prizeorder/gearvoice/sitverb/
  court-answer null, GEARACCESS/HOLDERLAUNCH 1/1, leadshield
  `0`), arm `launchcapture-b` exact, 0 instrument errors,
  `allFights` every file. Validity failure = INVALID, never a
  quiet NO-GO.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **INSUFFICIENT (pooled):** fires < 40 or sysSays < 40 pooled ⇒
  INSUFFICIENT-DATA, never GO.
- **CAPTURE / SYS / IDENTITY / SENSE:** as pilot bars, pooled
  (sysSays non-empty ≥12/16 seeds pooled).
- **PANEL:** balanced panel (§15) pooled attached; expect
  zero-delta rows (instrument-only); `review_required` screen
  acceptable and named, a nonzero trajectory delta is an identity
  investigation, not a re-score.
- Telemetry vs scale-wall baseline (`national,table,wins,
  exiled`) attempted — recorder-refusal is a known outcome,
  reported as-is, baseline never re-seeded.

**Enablement rule (frozen):** GO pooled ⇒ capture shape stands in
this driver as the launch/System voice instrument for future arms
to clone; findings (a)/(b) close for field-driver corpora.
NO-GO / INSUFFICIENT / killed-at-pilot ⇒ evidence lands either
way, capture does not become the house shape, kill taxonomy (§14a)
classified. Zero `src/js` change either way; if a `src/js` change
proves necessary mid-build, that part stops and is reported held
with reason instead of improvised.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-launchcapture-b.js`: staged encounter-gear fixture
(geared party, equipped tier>1 holder launched) proving the beat
fires and is captured with truthful speaker/weapon/shape, and the
**broken control**: the old `vetSays` `SAY_RE` filter retains 0 of
those lines (proof fails on old capture shape, passes on new);
capture OFF vs ON on identical staging — trajectories/summaries
identical except captured arrays, RNG draw count identical;
`sysSay` capture staged (System beat fired deliberately) with day
stamp, OFF leg retains 0; parse unit checks for all 3 templates
incl. multi-word weapons; overflow counter honesty. Analyzer
`--selftest` (completeness join, shape==day%3, identity diff,
repetition metrics: shape shares, same-speaker consecutive-day
repeats, distinct speakers/weapons). Balanced panel (§15) clone
builder on judged seeds, compare `.md` attached. Sense-test:
every captured launch line read in context + System beats read
whole per seed sample.

Convergence entering: converging — launch preference and voice
landed (holderlaunch), severity voice converged; this arm prices
whether the corpus can finally hear launch + System voice, then
closes or documents the residual.
