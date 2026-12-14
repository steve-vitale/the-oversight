# Counter-stall screen — PRE-REGISTRATION (arm sim-stallscreen-a)

Run: fleshout-20261128T1615Z (oversight-flesh-out-loop). Axis:
scale-onramp / winnability chain. SCREEN, measure only — do not
judge a landing, do not flip any default regardless of outcome.

Committed BEFORE any judged computation. (The instrument proof,
`scripts/test-stallscreen-a.js` 9/9, ran on this same base before
this prereg on seed 150299, OUTSIDE the screen band; it is not a
judged computation. It is re-run after this commit as a
belt-and-braces check.)

Base: worktree tip aec3732de at prereg time (PARTYSTART default-ON;
commit `sim-partystart-enable-b`). If master moves before landing,
rebase onto the explicit current master SHA and re-run proof green.

## Substrate (read this before comparing any number)

This screen measures the counter rate ON the PARTYSTART substrate,
and its numbers are NOT comparable to pre-PARTYSTART bands. The
stopped sim-pairconfirm-a arm is why this screen exists: its
enrichment seeds 150245/150247 no longer counter on current master
— every propose scores in the accept band under PARTYSTART
default-ON (coordinator's claim file,
`hidden_files/lever-claims/fleshout-20261128T1615Z.json`). The old
2/16 counter rate (talkturn-confirm-b, pre-PARTYSTART) is a
historical rate, not a prediction for this substrate. The question
this screen answers is only: on THIS substrate, under talk-only,
does a fresh counter still stage often enough to enrich a confirm
with?

## Canon read before this prereg

- `docs/CANON.md` (manifest). No canon doc covers village-link
  raising or polity formation as a system; the mechanics are
  grounded in code, not invented canon.
- `docs/SCALE.md` is the scale-ladder canon: a polity is one
  primary with >= 3 SEASONED subordinates; seasoned = 30+ days
  old AND trust 40+ (links form at trust 30 — tending required);
  LEAD is the built realm road; national is one rung per season
  (VILLAGE 1–30, REGIONAL 31–60, NATIONAL 61–90). Counter terms
  are canon-priced: sweeten 1,500 kcal, counter asks Haven to
  bow at 5,000 kcal/week.
- `docs/TABLE.md` for the seat bars (full seat: national/global
  scale, wave bars 5/5/4/3/2, 3+ contests, 3+ crises, stage >= 2;
  lesser seat: regional+, waves 4/4/3, 2+ contests, 2+ crises).
- `docs/CONVERSATIONS.md` covers dialogue/talk generally (no
  link-raise section) — the talk behavior is grounded in
  `scripts/policies/competent.js` and `src/js/bond-initiation.js`,
  not in the canon doc.
- `docs/MEASUREMENT.md` §§9–12, 14–15 (staged seeds,
  death-aware horizons, pre-registration, convergence, metric
  binding, balanced panels). This run follows them as written,
  with the §15 exception recorded below: a screen is a
  single-leg measurement with no before/after, so no balanced
  panel is built — stated here, not skipped silently.

## Grounding verified in code before this prereg (not assumed)

- `scripts/policies/competent.js`: `talkOn()` (line 694)
  returns `process.env.COMPETENT_TALK === '1'` — default OFF.
  `counterAnswerOn()` (line 739) returns
  `process.env.COUNTER_ANSWER === '1'` — default OFF.
- `src/js/villager-agency.js`: PARTYSTART is ENABLED BY
  DEFAULT (line 742 comment); `PARTYSTART=0` opts out (line
  760). This screen runs with PARTYSTART on (the default) —
  the substrate under test.
- `src/js/hierarchy.js`: `judgeLink` (line 591) scores the
  negotiation; the counter-offer band is 35–54 (base 38, header
  comment line 71). The propose-judgment bands in this screen
  are those engine bands: accept >= 55 / counter 35–54 /
  decline < 35.
- `deepTalk`: up to 2 held sittings/day, up to 5 real turns each;
  `pickTalkChoice` takes `link:accept` as the fallback first live
  choice; `talkScore` has NO pending-raise signal.
- Precedents pinned: talkturn-confirm-b
  (evidence/2026-11-10/sim-talkturn-confirm-b.md): talk-only, 2
  fresh counters on 16 armed seeds (150245 d17, 150247 d10; 263
  pending-counter days) — pre-PARTYSTART. Counterconfirm-a
  (evidence/2026-11-10/sim-counterconfirm-a.md): GO, 0 stalled
  on 16 seeds with talk + COUNTER_ANSWER on both legs —
  pre-PARTYSTART. Talkpair-a
  (evidence/2026-11-28/sim-talkpair-a.md): pilot GO, VACUOUS on
  the counter half — 0 counters staged on 16 cells, 62/62
  proposes formed, every judgment >= 55 — pre-PARTYSTART
  (base f18990a8b, PARTYSTART not yet default). Metric review
  #1/#2 of the talkpair pilot is why this screen exists instead
  of a blind fresh-band confirm: a blind band would likely
  repeat the vacuity (P(0 counters on 8 fresh seeds) ≈ 0.27 at
  the old 2/16 rate, higher if the rate is lower on this
  substrate).

## Band freshness (skill: local_seed_band_freshness)

- Band: **150257–150280 (24 seeds)**. Screen only; the confirm
  that follows (if GO) is counter-ENRICHED, not this band.
- **150209–150216 NOT used — stays reserved for tendexact-a's
  confirm** (named in sim-talkturn-a-prereg.md,
  sim-talkturn-confirm-b-prereg.md, sim-answermail-drive-a-
  prereg.md, sim-raiserseat-a-prereg.md, sim-diplo-a-prereg.md,
  sim-cookfirst-a-prereg.md, sim-counterconfirm-a-prereg.md,
  sim-talkpair-a-prereg.md).
- **150201–150208 NOT used** (talkturn pilot band; sibling
  sim-raisereprobe-a deliberately reuses it this run as a
  substrate comparison — not this arm's band).
- **150233–150248 NOT used** (talkturn-confirm-b band).
- **150249–150256 NOT used** (talkpair pilot band).
- Freshness search for 150257–150280 (before this prereg was
  written):
  - Standalone-token grep
    (`(^|[^0-9.])15025[7-9]([^0-9]|$)|...15026[0-9]...|...15027[0-9]...|...15028[0-9]...`)
    over all `evidence/*/sim-*-prereg.md` and
    `evidence/*/sim-*.md` — ZERO hits.
  - `find evidence` for filenames containing any of
    150257–150280 — ZERO corpus files.
  - Standalone-token grep over
    `hidden_files/` (including `lever-claims/*.json`) — hits in
    12 files, EVERY ONE dispositioned as a pantry-kcal number,
    NOT a seed naming: `pantryFreshAfter` 150266 / 150282 /
    150258 / 150279 / 150270 (crumbdefault + crumbguard census
    files, Oct 16, plus their armc-b-partial copies),
    `"hcKept":150270` (sim-pooledblock-b sweep log),
    `"pantryKcal":150265` (leadfeast-s66-full.json copy).
    One further hit, 150286 in a prodrebound file, is OUTSIDE
    the band (150286 > 150280).
  - The per-seed `grep -rl` over all of `evidence/` (killed
    mid-run as too slow; only seed 150257 completed) hit 3
    files — all dispositioned as digit-substring false
    positives inside float tails: `1877.8150257272646`
    (prodstore-a corpus, twice) and `0.9044134191502573`
    (deathcleanup panel case). No file names 150257 as a seed.
  - Lever-claims checked live: this run's claim
    (`fleshout-20261128T1615Z.json`) names this arm and the
    sibling raisereprobe-a band 150201–150208 (deliberate
    reuse); the live sibling-loop claim
    (`fleshout-loop-b-20261128T1530Z.json`) names no 1502xx
    band. No claim file names any of 150257–150280.
  - Range-style check: no prereg or evidence file names a band
    overlapping 150257–150280.
- Band 150257–150280 is FRESH. This prereg names it, reserving
  it for this screen.

## Primary metric (binds the run, §14)

The screen counts, per seed: fresh counters staged, pending-
counter days, blocked re-knocks, and propose-judgment band
shares (accept >= 55 / counter 35–54 / decline < 35, proposeLink-
caller judgments only; sweeten re-judgments counted separately).

- **GO** iff >= 2 seeds stage a fresh counter — a new stall
  class exists to enrich the confirm with; the evidence names
  the seeds.
- **Exactly 1 seed** staging a fresh counter is reported as a
  single-seed class with the same caution — NOT a GO.
- **0/24** staging a fresh counter is **INSUFFICIENT-DATA**
  (the counter is rarer than the old 2/16 rate on this
  substrate) — STOP there; do NOT chase with a bigger blind
  screen and do NOT silently extend the band.
- Also report the propose-judgment distribution band-wide:
  whether the counter band ever fires at all on this substrate
  (the talkpair pilot's 62/62 accepts, every judgment >= 55,
  is the comparison shape).
- A miss is the verdict as written, never re-scored against a
  friendlier metric mid-run. Metric problems go under "metric
  review" for the NEXT run.
- No cost bar: a screen has one leg, nothing to cost against.
  Deaths/starvation/median are recorded as diagnostics.
- Secondary (record, don't judge): second links, polities,
  wave-5 unlocks, national / table / wins (expect 0).

## Method

- Policy: `scripts/policies/competent.js` `{competent}` verbatim.
  Talk-only leg: `COMPETENT_TALK=1`, `COUNTER_ANSWER` unset
  (set explicitly by the driver per run, so ambient env cannot
  leak a counter answer into the screen). No RAISER_SEAT.
  No default flipped regardless of outcome.
- Seeds: 150257–150280, FRESH band (see above). 24 seeds,
  single leg.
- Horizon: 150 days, death-aware (dead villages stop
  simulating; harness runDays death handling), to match the
  pilot and both confirms.
- Instrument: the talkpair driver + the counterclose instrument,
  reduced to the talk-only leg, with ONLY these changes: new
  RUN (`stallscreen`), new output directory
  (`evidence/2026-11-28/perseed-stallscreen-a/`), new band, the
  driver refuses any mode but talkonly, the analyzer is
  single-leg and adds the propose-judgment distribution +
  the frozen screen verdict. The recorder, the talk-turn wraps,
  the snapshot cadence, the second-link counting, and the
  counter classification (fresh vs blocked, stall at end) are
  UNCHANGED — the screen is measured the same way the talk flag
  and the counter flag were each measured. The #2809 say-wrap
  fix is deliberately NOT applied (capturing raise-ask lines is
  the confirm's need, not the screen's); the say-wrap regex is
  the talkpair one, unchanged.
  Files: `scripts/stallscreen-driver-20261128.js`,
  `scripts/stallscreen-analyze-20261128.js` (reuses
  `scripts/secondlink-instrument-20261110.js`,
  `scripts/secondlink-analyze-20261110.js`,
  `scripts/counterclose-instrument-20261110.js`, and the
  talkturn-confirm analyzer's `analyzeSeedTalkturnConfirm` +
  per-seed counting unchanged; adds max-consecutive-pending-days
  and the judgment-band distribution).
- Proof: `scripts/test-stallscreen-a.js` — (a) driver flag units:
  talk-only sets TALK=1 and unsets COUNTER even with an ambient
  COUNTER_ANSWER=1, and the driver refuses paired mode without
  running any seed; (b) live harness miniature (12d, seed
  150299 — OUTSIDE the band, so the proof can never plant on a
  judged cell): real held turns, zero instrument errors,
  deterministic, zero counter answers; (c) analyzer fixtures:
  judgment banding incl. the 55/54 and 35/34 boundaries and
  sweeten separation, max-pending-days computation, stall
  classification, and the frozen verdict thresholds
  (0 -> INSUFFICIENT-DATA, 1 -> SINGLE-SEED-CLASS, 2+ -> GO).
  The proof demonstrates the OBSERVABLE effect (a talk-only
  village holds real conversations and answers no counter),
  not just green assertions. These proof scripts are plain node
  scripts (`node scripts/test-*.js`); they are not jest suites.
- Balanced panel (§15): NOT built — a screen is a single-leg
  measurement with no before/after, so §15 does not apply.
  Stated in the evidence, not skipped silently.
- Telemetry deviation check (body step 10): attempt
  `node scripts/telemetry-check.js` against the scale-wall
  baseline; record the outcome (talkturn-confirm-b and
  talkpair-a both found the tool refuses recorder corpora — if
  it refuses here, record that and do not force it). Do NOT
  roll the baseline without coordinator approval.
- Sense-test (SENSE-TESTING LAW): read at least one transcript
  where a counter stages (if any does) and judge whether the
  exchange reads like people, not just counts; quote the counter
  stage line and the stall that follows. If none stages, say so
  plainly and read the raise-ask lines that did fire instead.
- Scale-wall numbers every run: national / table / wins, wave
  4–5 unlocks, median survival, seasoning count, polities.

## Convergence state

The talk half is converged (three bands agree: pilot 7/8,
confirm 15/16, pair 8/8 vs 0/0). The counter half is
unmeasured on the PARTYSTART substrate — this screen is the
measurement that decides whether a counter-enriched confirm
has anything to enrich with. Convergence line to be written in
the evidence: GO | SINGLE-SEED-CLASS | INSUFFICIENT-DATA, as
the verdict dictates.
