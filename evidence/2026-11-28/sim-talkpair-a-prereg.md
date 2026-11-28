# Talk+counter pairing — PRE-REGISTRATION (arm sim-talkpair-a)

Run: fleshout-20261128T1315Z (Loop A). Axis: scale-onramp /
winnability chain (sim-talkturn-confirm-b blank 1: the landing
shape). Judges the PAIRING on current master: COMPETENT_TALK=1 +
COUNTER_ANSWER=1 vs COMPETENT_TALK=1 alone. Policy flags only,
zero src/js. Do NOT flip any default — if the pair GO's, the
landing is a report + recommendation and the default-flip
decision stays a coordinator/Steve call. Do NOT move readyDemand
numbers or any win price/deed gate.

Committed BEFORE any judged computation.

Base: worktree tip f18990a8b at prereg time. If master moves
before landing, rebase onto the explicit current master SHA and
re-run proof green.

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
  bow at 5,000 kcal/week; covenant/trade counter variants carry
  their own terms (2,500 pool share / 1,200 tariff).
- `docs/CONVERSATIONS.md` covers dialogue/talk generally (no
  link-raise section) — the talk behavior is grounded in
  `scripts/policies/competent.js` and `src/js/bond-initiation.js`,
  not in the canon doc.
- `docs/MEASUREMENT.md` §§9–12, 14–15 (staged seeds,
  death-aware horizons, pre-registration, convergence, metric
  binding, balanced panels). This run follows them as written.

## Grounding verified in code before this prereg (not assumed)

- `scripts/policies/competent.js`: `talkOn()` (line 694)
  returns `process.env.COMPETENT_TALK === '1'` — default OFF.
  `counterAnswerOn()` (line 712) returns
  `process.env.COUNTER_ANSWER === '1'` — default OFF.
- `deepTalk`: up to 2 held sittings/day, up to 5 real turns each;
  `pickTalkChoice` takes `link:accept` as the fallback first live
  choice; `talkScore` has NO pending-raise signal.
- `answerPendingCounter`: called once daily at the top of
  `daily()`, before any conversation can re-knock. Sweetens
  (1,500 kcal, keep Haven's terms) when the pantry holds >=
  12,000 kcal (`COUNTER_SWEETEN_PANTRY_MIN`); walks away when
  it can't; never 'accept' on the raise path (the counter asks
  Haven to bow at 5,000 kcal/week — a subordinate link does not
  build Haven's polity). A counter staged during day N's talks
  is answered at the start of day N+1.
- `RAISER_SEAT` is GONE from competent.js (grep: zero hits) —
  the counterconfirm-a +35 signal was reverted out after that
  confirm. This run sets no RAISER_SEAT on either leg; the pair
  is judged on the talkturn-confirm substrate, not the
  counterconfirm substrate.
- Precedents pinned: talkturn-confirm-b
  (evidence/2026-11-10/sim-talkturn-confirm-b.md): talk-only
  primary half (a) 15/16 second links vs 0/16 control, half (b)
  NO-GO — 2 seeds stalled at unanswered counters (150245 d17,
  150247 d10; 263 pending-counter days). Counterconfirm-a
  (evidence/2026-11-10/sim-counterconfirm-a.md): GO (a581b3778),
  primary met on all 16 seeds, 0 stalled with talk on both legs
  (RAISER_SEAT on both legs, since reverted — the counter-answer
  mechanism itself is unchanged).

## Band freshness (skill: local_seed_band_freshness)

- Band: **150249–150256 (8 seeds)**. Pilot only; confirm on a
  fresh 12–16-seed band ONLY if the pilot GO's.
- **150209–150216 NOT used — stays reserved for tendexact-a's
  confirm** (named in sim-talkturn-a-prereg.md,
  sim-talkturn-confirm-b-prereg.md, sim-answermail-drive-a-
  prereg.md, sim-raiserseat-a-prereg.md, sim-diplo-a-prereg.md,
  sim-cookfirst-a-prereg.md, sim-counterconfirm-a-prereg.md).
- **150201–150208 NOT used** (talkturn pilot band; sibling
  sim-raiserseat-a deliberately reuses it this run — not this
  arm's band).
- **150233–150248 NOT used** (talkturn-confirm-b band).
- **150217–150232 NOT used** (counterconfirm-a band).
- Freshness search for 150249–150256 (before this prereg was
  written):
  - `grep -rn` for each seed number over
    `evidence/*/sim-*-prereg.md` and `evidence/*/sim-*.md` —
    ZERO hits.
  - `find evidence -name "*150249*" ... "*150256*"` — ZERO
    corpus files.
  - `grep` over `hidden_files/*.md` +
    `hidden_files/lever-claims/*.json` — ZERO hits.
  - The 10 files naming a forbidden/contaminated band list
    (evidence/2026-10-25/sim-preserveact-b.md,
    evidence/2026-11-01/sim-fullseat-recheck-a-prereg.md,
    sim-scale-onramp-round-0615.md, sim-trajband-a-prereg.md,
    sim-vet2mfg-a-prereg.md, sim-vet2mfg-a.md,
    evidence/2026-11-04/sim-tendfloor-guard-b-prereg.md,
    evidence/2026-11-05/journey-deepening-r104-prereg.md,
    journey-deepening-r104.md, journey-deepening-r105-prereg.md)
    grepped for the same numbers — ZERO hits.
  - Broad `grep -rl` over ALL of `evidence/` for the 8 numbers
    returned 10 files; every hit dispositioned as a digit-
    substring false positive inside longer numbers, NOT a seed
    naming: pantry kcal 150255 (crumbdefault census), float
    tails 3.09575215025452 (spikechar sweep), 1701.1502549048514
    / 274.9685461502522 / 1830.5593015025374 (fullpantry +
    sharelean corpora), 804.2192150256471 (storageshed panel
    case). No file names any of 150249–150256 as a seed or band.
  - Range-style check: `grep -rh "1502[45][0-9]"` over all
    preregs/evidence, excluding the known spent bands
    (150201–150208, 150217–150232, 150233–150248) — ZERO other
    mentions.
- Band 150249–150256 is FRESH. This prereg names it, reserving
  it for this pilot.

## Primary metric (binds the run, §14)

Second links formed per 8 seeds (a second link = a link held
with a village other than the seed's first-formed link, formed
on that seed, any path; formed-via-raise reported separately),
plus the counter-stall halves.

- GO requires ALL of:
  (a) paired second links >= 7/8;
  (b) zero paired seeds stalled at unanswered counters at end
      (a seed counts as stalled if a `pendingCounter` is still
      open at the final snapshot — the counterconfirm-a class);
  (c) no paired seed with a counter pending > 30 days (longest
      single consecutive pending stretch, read off the daily
      snapshots; a counter answered within 30 days passes even
      if a second counter stages later);
  (d) paired second links >= talk-only second links.
- NO-GO: any clause fails. A miss is NO-GO, never re-scored
  against a friendlier metric mid-run. Metric problems go under
  "metric review" for the NEXT run.
- Cost bar (REVISED per-day form, talkturn-confirm-b precedent):
  deaths per 100 village-days paired <= talk-only + 10%;
  starvation deaths paired <= talk-only + 2; median survival
  paired >= 0.8x talk-only median. If the cost bar fails, a GO
  is HELD, not landed. Arm-only starvation is recorded as a
  diagnostic, not judged (the brief's cost bar names three
  clauses; the fourth clause from the confirm analyzer is not
  carried into this verdict).
- Secondary (record, don't judge): polities, wave-5 unlocks,
  national / table / wins (expect 0 on both legs).

## Method

- Policy: `scripts/policies/competent.js` `{competent}` verbatim.
  Paired leg: `COMPETENT_TALK=1` + `COUNTER_ANSWER=1`.
  Talk-only leg: `COMPETENT_TALK=1`, `COUNTER_ANSWER` unset.
  Identical seeds, identical code — the ONLY difference is the
  env flag, set explicitly by the driver per leg so ambient env
  cannot leak across legs. No RAISER_SEAT on either leg.
- Seeds: 150249–150256, FRESH band (see above). Pilot 8 seeds
  both legs. Confirm on a fresh 12–16-seed band ONLY if the
  pilot GO's.
- Horizon: 150 days, death-aware (dead villages stop
  simulating; harness runDays death handling), to match the
  pilot and both confirms (reachability lever: waves 4–5,
  national, table, wins).
- Pilot-legs reproduction check BEFORE spending the pilot band:
  `scripts/test-talkturn-a.js` and
  `scripts/test-talkturn-confirm-b.js` re-run on current master
  (11/11 each) — the legs reproduce on the code this pilot runs
  against.
- Instrument: the talkturn-confirm driver + the counterclose
  instrument, with ONLY these changes: new RUN (`talkpair`),
  new output directory (`evidence/2026-11-28/perseed-talkpair-a/`),
  new band, the pair legs (TALK on both, COUNTER on paired
  only), the counterclose instrument installed alongside the
  secondlink instrument + talk recorder, and the say-wrap regex
  extended with the counterconfirm addition
  (`counter|sweeten|table is set`) — the talkturn-confirm-b
  sense-test gap (its regex missed the counter stage line) is
  closed by carrying the counterconfirm say-wrap. The recorder,
  the talk-turn wraps, the snapshot cadence, and the second-link
  counting are UNCHANGED — the pair is measured the same way
  the talk flag and the counter flag were each measured.
  Files: `scripts/talkpair-driver-20261128.js`,
  `scripts/talkpair-analyze-20261128.js` (reuses
  `scripts/secondlink-instrument-20261110.js`,
  `scripts/secondlink-analyze-20261110.js`,
  `scripts/counterclose-instrument-20261110.js`, and the
  talkturn-confirm analyzer's `analyzeSeedTalkturnConfirm` +
  per-seed counting unchanged; adds max-consecutive-pending-days
  and the counter-answer summary).
- Proof: `scripts/test-talkpair-a.js` — (a) driver flag units:
  paired sets TALK=1 + COUNTER=1, talk-only sets TALK=1 and
  unsets COUNTER, both explicit per leg; (b) live harness
  miniatures (12d, seed 150299 — OUTSIDE the band, so the proof
  can never plant on a judged cell) on both legs: real held
  turns, zero instrument errors, deterministic; (c) real-engine
  counter-answer proof (fabricated pendingCounter on a loaded
  game, staged fixture: fat pantry >= 12,000 kcal — the average
  state of a village that has survived to the counter stage, not
  a fresh village — paired leg answers the counter, exactly
  1,500 kcal debited, counter cleared; talk-only leg leaves the
  counter pending and the next proposeLink still returns
  'counter' from its guard); (d) analyzer fixtures: max-
  pending-days computation, stall classification, the three-
  clause cost bar. The proof demonstrates the OBSERVABLE effect
  (a counter answered and the table cleared on the paired leg,
  still sitting on the talk-only leg), not just green
  assertions. These proof scripts are plain node scripts
  (`node scripts/test-*.js`); they are not jest suites.
- Balanced panel (§15): before/after through
  `scripts/balance-panel.js` on the 8 pilot seeds, 150d,
  competent policy, intervention flag COUNTER_ANSWER (before =
  talk-only leg, after = paired leg). Compare `.md` attached to
  the evidence file. The panel is the instrument, not the judge:
  it never overrides the pre-registered GO.
- Telemetry deviation check (body step 10): attempt
  `node scripts/telemetry-check.js` against the scale-wall
  baseline; record the outcome (talkturn-confirm-b found the
  tool refuses recorder corpora — if it refuses here, record
  that and do not force it). Do NOT roll the baseline without
  coordinator approval.
- Sense-test (SENSE-TESTING LAW): read at least one transcript
  where a counter is answered and a link follows, and judge
  whether the exchange reads like people, not just counts;
  quote the counter stage line, the answer, and the link that
  follows.
- Scale-wall numbers every run: national / table / wins, wave
  4–5 unlocks, median survival, seasoning count, polities.

## Convergence state

Talk-only is converged as a measurement (pilot 7/8, confirm
15/16 vs 0/0). Counter-answer is GO on its own confirm
(16 seeds, 0 stalled). This pilot judges the PAIR — the landing
shape — on a fresh band. Convergence line to be written in the
evidence: converging | converged | parked | killed-at-pilot,
as the verdict dictates.
