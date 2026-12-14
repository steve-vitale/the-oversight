# Raiser-seat re-probe, DIAG — PRE-REGISTRATION (arm sim-raisereprobe-a)

Run: fleshout-20261128T1615Z (Loop A). Axis: scale-onramp /
winnability chain. sim-findings #2079 (still [open]; round 2
recorded there). Committed BEFORE any judged computation.
DIAG only — measure, do not judge a landing, do not re-judge.

Base: worktree tip aec3732de at spawn (PARTYSTART default-ON,
sim-partystart-enable-b). Master did not move under this run
so far; re-verify at landing.

## Canon read before this prereg

- `docs/CANON.md` (manifest) and `docs/TABLE.md` (seat bars:
  full seat = national/global scale, all wave bars, 3+
  contests, 3+ crises, stage >= 2; lesser seat = regional+,
  waves 4/4/3, 2+ contests, 2+ crises, stage >= 2).
- No canon doc covers village-link raising, polity
  formation, or held-conversation target picking as a
  system; the mechanics below are grounded in code
  (`scripts/policies/competent.js`, `src/js/bond-initiation.js`,
  `src/js/hierarchy.js`), not invented canon.
  `docs/CONVERSATIONS.md` covers dialogue/talk generally (no
  link-raise section, no target-picker section).
  `docs/SCALE.md` is the scale-ladder canon: a polity is one
  primary with >= 3 SEASONED subordinates; seasoned = 30+
  days old AND trust 40+.

## The history this run starts from

Round 2 (arm sim-raiserseat-a, run fleshout-20261128T1315Z,
evidence/2026-11-28/sim-raiserseat-a.md, build f63c512d1,
base f18990a8b — pre-PARTYSTART substrate) measured
comparison R (talk + seat vs talk-only, COUNTER_ANSWER off
both legs) on band 150201–150208, 150d death-aware,
competent verbatim:

- Total links armed **34** vs control **29**; expiries
  armed **8** vs control **66**; second links 8/8 vs 8/8
  (saturated — the seat adds depth, not seeds).
- Pending-raise days armed **63** (54 answerable) vs
  control **208** (168 answerable).
- Counters (reconstructed, NOT split in the round-2
  analyzer): R-armed 150208 — 1 fresh counter + 9 blocked
  re-knocks, 2 links; control legs 0 fresh, 0 blocked.
- Cost bar FAILED (starvation 4 vs 1; arm-only 3 > 1);
  verdict GO CANDIDATE, HELD. No landing claim, no confirm
  band spent.

The re-judge arm (sim-raiserejudge-a, same run id, same
worktree) was STOPPED before any judged sims ran: its proof
gate failed — the live leg 17 (150206 30d paired
seat-on vs seat-off raiser-pending talks) shows NO paired
difference on the PARTYSTART default-ON substrate (5 vs 5
at 30d; at 60d/90d REVERSED 5 vs 7, i.e. seat-off sits with
raisers MORE). Proof 16/17; the 16 passing unit legs still
pass. This diag REPLACES that arm: the question is whether
the band-wide +35 depth/drainage signal round 2 measured
still moves on the new substrate, or whether the substrate
move that erased the 150206 fixture difference also erased
the band-wide signal.

## The question (one comparison only)

Comparison R ONLY — RAISER_SEAT=1 vs talk-only, identical
seeds, 150d death-aware, competent verbatim, COUNTER_ANSWER
off on BOTH legs (round 2's R legs verbatim, new substrate).
Does the +35 signal still move depth/drainage on the
PARTYSTART substrate?

## DELIBERATE BAND REUSE (recorded here, as the skill requires)

Band 150201–150208 is REUSED on purpose. This is a
substrate comparison (same seeds, new substrate), not a
fresh measurement — the reuse IS the comparison: round 2's
numbers on these exact seeds are the published baseline
this diag is re-probed against. A fresh band would measure
a different question (the signal on unseen seeds) and could
not say whether the PARTYSTART substrate moved the signal.
No confirm band is spent; no fresh band is claimed. The
confirm band, if a re-scoped re-judge ever earns it, is a
FRESH band checked at confirm time. 150209–150216 stays
reserved for tendexact-a.

## Mechanism, verified in current code before this prereg

- `talkScore` (scripts/policies/competent.js:697–721,
  820–829): RAISER_SEAT env gate (`raiserSeatOn()`),
  RAISER_SEAT_BONUS = 35, answerability-gated
  (`Game.pendingLinkRaise` + `Game.commLevel` not 'none'),
  fail-open on missing commLevel. Live on current master
  (landed 27455d629, still present at aec3732de). Default
  OFF — the control leg is the flag unset.
- PARTYSTART default-ON verified in code
  (src/js/villager-agency.js:742–760: `_partyStart = true`
  unless `process.env.PARTYSTART === '0'`). The driver sets
  no PARTYSTART value on either leg, so both legs run the
  default-ON substrate.
- The driver sets COMPETENT_TALK=1 on both legs and
  RAISER_SEAT=1 on the armed leg only, explicitly per leg,
  so ambient env cannot leak across legs. COUNTER_ANSWER is
  deleted on both legs (comparison R has it off, verbatim).

## DIAG bars (binding — judge only against this)

Report armed vs control on, separately: total links,
expiries, second-link seeds, pending-raise days, and
fresh-vs-blocked counters (counterclose analyzer's split,
ported into the re-probe analyzer).

- **DIAG-GO** if the signal still moves depth/drainage:
  armed expiries < control expiries AND armed total links
  > control total links (band-wide).
- **DIAG-NO-GO** if the paired differences are zero or
  reversed band-wide (expiries armed >= control, or total
  links armed <= control, or both).

Either way: NO landing claim and NO re-judge verdict —
this diag only decides whether a re-scoped re-judge is
worth doing. The cost bar (round-2 revised per-day form)
is REPORTED for context, not a gate: a DIAG-GO with a
failing cost bar still goes back to the coordinator as
"signal alive, cost unresolved", never as a landing
candidate. Do NOT flip any default regardless of outcome
— the flip is a coordinator/Steve call.

The live proof leg 17 is NOT a gate for this diag (the
band-wide paired difference is what is being measured);
the 16 passing unit legs must still pass. Do NOT edit the
proof's leg-17 assertion to force a pass — record its
result as a diag finding.

## Method

- Policy: `scripts/policies/competent.js` `{competent}`,
  unchanged (zero src/js, zero policy change — the signal
  is already on master, env-gated). Both legs
  COMPETENT_TALK=1. Armed: RAISER_SEAT=1. Control: flag
  unset. COUNTER_ANSWER unset both legs.
- Seeds: 150201–150208, IDENTICAL on both legs.
- Horizon: 150 days, death-aware (dead villages stop
  simulating), to match round 2 exactly.
- Instrument: `scripts/raisereprobe-driver-20261128.js`
  (copy of `scripts/raiserseat2-driver-20261128.js` with
  the counterclose instrument installed alongside the
  secondlink instrument, per-seed JSON to
  `evidence/2026-11-28/perseed-raisereprobe-a/`,
  RUN=raisereprobe-R, refuses to overwrite) and
  `scripts/raisereprobe-analyze-20261128.js` (copy of the
  raiserseat2 analyzer with the counterclose fresh-vs-
  blocked split ported in, summary
  `evidence/2026-11-28/raisereprobe-summary-raisereprobe-R.json`).
  Say-wrap regex keeps the counter|sweeten|table-is-set
  extension. The counterclose instrument is record-only
  (wraps proposeLink/judgeLink/answerCounter, returns
  values unchanged, never consumes RNG).
- Proof: `scripts/test-raisereprobe-a.js` — new legs
  proving the re-probe instrument (driver flag matrix for
  comparison R only: seat on/off, counter off both legs,
  talk on both legs; analyzer counter split on synthetic
  per-seed JSON; cost-bar reuse on synthetic data; new
  corpus directory + RUN naming). The existing
  `scripts/test-raiserseat-a.js` is re-run UNCHANGED to
  record 16/17 with leg 17 as a diag finding (see above).
- Sense-test (SENSE-TESTING LAW): read at least one
  transcript where a raise is now answered and judge
  whether the exchange reads like people; quote the
  answered raise. Also note whether the round-2 wrinkles
  persist (formation line crediting the wrong villager,
  verbatim repetition per link, zero refusals).
- Scale-wall numbers every run: national / table / wins,
  wave 4–5 unlocks, median survival, seasoning count,
  polities.
- Staging per docs/MEASUREMENT.md §§9–12, 14–15: pilot
  gate (this 8-seed run, two legs), death-aware horizons,
  pre-registration (this file), metric binding (§14 — the
  DIAG bars above bind this run), balanced panel (§15 —
  the armed-vs-control comparison on identical seeds is
  the instrument, the pre-registered threshold is the
  judge; a balance-panel compare .md is attached per the
  brief; the telemetry deviation check runs per body step
  10 and any LOUD lines are reported with a verdict — it
  may refuse recorder corpora; record the refusal, do not
  force it, never re-seed the baseline from recorder rows).

## Round-2 numbers this diag is re-probed against

| Metric | Round-2 armed (R) | Round-2 control (R) |
|---|---|---|
| Total links | 34 | 29 |
| Raises expired | 8 | 66 |
| Raises accepted | 39 | 24 |
| Second links | 8/8 | 8/8 |
| Pending-raise days | 63 (54 answerable) | 208 (168 answerable) |
| Fresh counters / blocked re-knocks | 1 / 9 (150208 only) | 0 / 0 |
| Link picks | 39 | 24 |
| Talks with raiser pending | 62 | 69 |
| Starvation deaths | 4 | 1 |
| Deaths / 100 village-days | 55.67 | 57.39 |
| Median survival | 150d | 150d |
| Polities (polityEver) | 7/8 | 6/8 |
| National / table / wins | 0/8 | 0/8 |
| Wave-4 / wave-5 unlocks | 8/8 / 7/8 | 8/8 / 7/8 |
