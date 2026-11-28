# Raiser-seat arm, round 2 — PRE-REGISTRATION (arm sim-raiserseat-a)

Run: fleshout-20261128T1315Z (Loop A). Axis: scale-onramp /
winnability chain. sim-findings #2079 (claimed 2026-11-28 by this
arm). Committed BEFORE any judged computation. Policy-side change
only (`scripts/policies/competent.js` talkScore), zero src/js.
Do NOT move readyDemand numbers or any win price/deed gate. Do
NOT change the accept/decline picker.

Base: worktree tip f18990a8b at spawn (recorded here; re-verify
at landing — if master has moved, rebase onto the explicit
current master SHA and re-run proof green).

## Canon read before this prereg

- `docs/CANON.md` (manifest). No canon doc covers village-link
  raising, polity formation, or held-conversation target
  picking as a system; the mechanics below are grounded in
  code, not invented canon. `docs/CONVERSATIONS.md` covers
  dialogue/talk generally (no link-raise section, no target-
  picker section) — the talk behavior below is grounded in
  `scripts/policies/competent.js` and
  `src/js/bond-initiation.js`, not in the canon doc.
  `docs/SCALE.md` is the scale-ladder canon: a polity is one
  primary with >= 3 SEASONED subordinates; seasoned = 30+ days
  old AND trust 40+.

## The history this run starts from (why the brief's legs are not run alone)

The seat-the-raiser fix was ALREADY built, measured, and killed
— the run brief's "unbuilt" framing is wrong, and this prereg
corrects the record before any sim runs:

- 2026-11-10, run fleshout-20261110T1415Z/1815Z (arm
  sim-raiserseat-a, evidence/2026-11-10/sim-raiserseat-a.md,
  prereg 2a5d6b559, build 0561d4d25): the +35 pending-raise
  signal in `talkScore` (RAISER_SEAT=1, answerability-gated)
  was built and piloted on this same band 150201–150208, both
  legs COMPETENT_TALK=1. Verdict NO-GO: second links armed 6/8
  vs control 7/8 — the signal answered raises (80 vs 27
  accepted, expiries 65 → 2, 150206-class eliminated 0 vs 1)
  but 56 of the 80 accepts stalled at unanswered counters
  (150204: 29/29 counter, 150206: 27/27 counter), because
  `pendingCounter` never expires and `proposeLink` refuses
  every new propose while one sits. The signal was REVERTED
  (f5eeeec8d); the proof pins the revert. The evidence's metric
  review #5 says verbatim: "Do not spend the next run
  re-testing seat priority" — the residual failure was
  downstream of seating.
- The downstream blocker has since CLOSED. sim-counterclose-a
  (2026-11-10, GO) diagnosed the wall as ONE early fresh
  counter per seed + blocked re-knocks, and built
  COUNTER_ANSWER (sweeten when the pantry carries it, walk
  when it can't). sim-counterconfirm-a (GO a581b3778, fresh
  band 150217–150232, 16 seeds) confirmed it: second links
  armed 16/16 vs control 13/16, zero armed stalled (control
  4). COUNTER_ANSWER is on master now, env-gated, default OFF.
  sim-talkturn-confirm-b (Loop B, 2026-11-11) confirmed the
  talk flag itself (15/16 vs 0/16) and NO-GO'd only on the
  counter half — and named the pairing (talk + counter) as the
  landing shape, with "seat the raiser" as blank 2, wrongly
  described there as "NAMED not built". The coordinator's
  claim for this run repeats that error ("the unbuilt
  raiser-seat fix").
- The sibling arm in THIS run, sim-talkpair-a, measures
  COMPETENT_TALK=1 + COUNTER_ANSWER=1 vs COMPETENT_TALK=1
  alone on a fresh band — the pairing measurement. This arm
  measures the seat signal's marginal value on top of the
  pairing, which is the question #2079 actually leaves open
  now that counters close.

## The deviation, stated plainly (coordinator can overrule)

The brief prescribes ONE comparison: COMPETENT_TALK=1 +
raiser-seat vs COMPETENT_TALK=1 alone on 150201–150208. Run
alone, that re-proves the November 10 NO-GO: with
COUNTER_ANSWER off on both legs, the counter wall still
blocks 150204/150206 exactly as documented, and the prior
evidence explicitly forbids spending a run on it. This run
therefore runs TWO preregistered comparisons on the same band,
both judged, in one pilot:

- **Comparison R (replication — the brief's legs, verbatim):**
  COMPETENT_TALK=1 + RAISER_SEAT=1 vs COMPETENT_TALK=1 alone.
  Its value is a substrate-change re-verification, not a
  re-proof: the raise-answer substrate MOVED since Nov 10
  (journey-scale r132 raise-answer template — link:/bond:
  answers only once the ask is heard; r148 link-accept
  rotation; r243 raise-accept echo fix; funeral-mend in
  hierarchy.js). If R reproduces the NO-GO, the kill is
  confirmed on current master; if it does not, that is a
  major finding about the moved substrate. Judged by the
  brief's GO bars (below).
- **Comparison S (the corrected question — seat value once
  counters close):** COMPETENT_TALK=1 + COUNTER_ANSWER=1 +
  RAISER_SEAT=1 vs COMPETENT_TALK=1 + COUNTER_ANSWER=1.
  This isolates the seat signal's marginal value with the
  counter wall closed on both legs. The Nov 10 kill cannot
  apply here: its blocking mechanism is switched on for both
  legs. Judged by its own GO bars (below). If S GO's, the seat
  signal lands only as a component of the talk+counter pairing
  — the landing shape and any default flip are a
  coordinator/Steve call, not this arm's.

No other legs, no other seeds, no confirm band spent this run.
If both comparisons NO-GO, the arm is killed and #2079 stays
open with the new evidence attached.

## Mechanism, verified in current code before this prereg (not assumed)

- `talkScore` (scripts/policies/competent.js, read 2026-11-28)
  has NO pending-raise signal: unresolved want +100,
  grieving/scared +50, least-talked-to +10−count, stranger
  +20−bond (max 30). The Nov 10 signal was reverted cleanly;
  no RAISER/raiserSeat references remain in the policy.
- `Game.pendingLinkRaise(vid)` still exists
  (src/js/bond-initiation.js:889) and `Game.commLevel(vid)`
  still exists — the Nov 10 signal's two reads are live.
- The counter guard is unchanged in the engine
  (src/js/hierarchy.js:654 and :3242: `if
  (this.state.pendingCounter) { ...; return 'counter'; }`) —
  the wall that killed the Nov 10 arm is still the wall with
  COUNTER_ANSWER off, and still closed with it on.
- The Nov 10 sizing probe still bounds the bonus: on 150206
  the raiser needed at most +21 to make the top-2 on any
  pending-raise day (median +6); +35 covers the whole field
  with margin, stays below grief (+50) and wants (+100), and
  beats the whole stranger/count spread (max 30). The build
  re-applies the Nov 10 patch verbatim (answerability-gated,
  fail-open on missing commLevel), not a redesign.

## GO / NO-GO bars (binding — judge only against this)

### Comparison R (brief's legs)

Primary (conjunction):
(a) second links formed: armed >= 7/8 vs talk-only 7/8
    (the brief's bar — talkturn-a's armed count is the bar,
    not the control's 0/8; a miss here reproduces the Nov 10
    NO-GO shape);
(b) 150206 answers >= 1 raise (link picks on 150206 >= 1);
(c) accept rate holds: armed accepted/(accepted+refused)
    >= 0.9 (talkturn-a: 27/27 = 1.0; Nov 10 armed: 80/80).
Cost bar (per-day form, below) must pass. GO requires
(a)+(b)+(c)+cost bar. Any miss is NO-GO, reported as a
replication of the Nov 10 kill on current master, with the
counter counts (fresh vs blocked) named.

### Comparison S (seat + counter vs counter)

Primary (conjunction):
(a) second links formed: armed >= control (no regression
    against the counter-answered substrate; both legs are
    expected high — counterclose-a's armed leg got 8/8 on
    this band with seat+counter, so the bar bites on
    regression, not on a gap);
(b) 150206-class eliminated on the armed leg: 150206 answers
    >= 1 raise AND the expiry load is reproduced on the
    control leg (control raises expired >= 20), so the
    elimination is tested, not vacuous. (Nov 10 control: 65
    expiries; talkturn-a control: 65.)
Cost bar (per-day form, below) must pass. GO requires
(a)+(b)+cost bar. A miss is NO-GO, never re-scored against a
friendlier metric mid-run. Metric problems go under "metric
review" for the NEXT run.

### Cost bar (both comparisons, binding — the per-day revision)

Deaths per 100 village-days armed <= control + 10% AND
starvation deaths armed <= control + 2 AND arm-only
starvation (armed starvation on seeds where control
starvation = 0) <= control starvation total AND median
survival armed >= 0.8x control median. If the cost bar
fails, a GO candidate is HELD, not landed (same rule as
talkturn-a).

## Method

- Policy: `scripts/policies/competent.js` `{competent}` with
  the RAISER_SEAT gate re-applied (default OFF; Nov 10 patch
  verbatim). BOTH legs of each comparison run
  COMPETENT_TALK=1. R-armed: RAISER_SEAT=1. R-control: flag
  unset. S-armed: RAISER_SEAT=1 + COUNTER_ANSWER=1. S-control:
  COUNTER_ANSWER=1 only. Flags set explicitly by the driver
  per leg so ambient env cannot leak across legs.
- Seeds: 150201–150208, IDENTICAL on all four legs. Freshness
  check (this prereg, before any judged seed — full grep of
  dated preregs under `evidence/` for the band, per the
  seed-band-freshness skill): the band IS named — it is USED,
  not fresh. Namings found: `evidence/2026-11-10/
  sim-talkturn-a-prereg.md` (pilot band 150201–150208);
  `evidence/2026-11-10/sim-raiserseat-a-prereg.md` (same band,
  Nov 10 pilot); `evidence/2026-11-10/
  sim-counterclose-a-prereg.md` (same band, harness legs);
  run claim `hidden_files/lever-claims/
  fleshout-20261128T1315Z.json` (this run). No standalone
  forbidden/contaminated band list exists under `evidence/`.
  IDENTICAL-SEED REUSE JUSTIFICATION (recorded here, as the
  skill requires): both comparisons are before/after
  measurements on identical seeds against substrates whose
  numbers on this band are already published (talkturn-a,
  raiserseat-a Nov 10, counterclose-a) — the reuse IS the
  comparison, and the brief directs this band explicitly. The
  confirm band, if either pilot GOes, is a FRESH band checked
  at confirm time. 150209–150216 is RESERVED for tendexact-a's
  confirm — do NOT take it.
- Horizon: 150 days, death-aware (dead villages stop
  simulating; harness runDays death handling), to match
  talkturn-a / secondlink-a / raiserseat-a / counterclose-a.
- Instrument: reuse of the secondlink-a recorder, unchanged
  (`scripts/secondlink-instrument-20261110.js`) and the
  talkturn-a talk recorder (in the driver), plus the
  raiserseat-a daily pending-raise census. New driver
  (`scripts/raiserseat2-driver-20261128.js`, adapted from the
  raiserseat driver): per-seed JSON to
  `evidence/2026-11-28/perseed-raiserseat-a/` (refuses to
  overwrite); comparison R|S and leg armed|control from env;
  say-wrap regex extended with `counter|sweeten|table is set`
  (the counterconfirm say-wrap fix — the counter's own words
  were unquotable in the Nov 10 corpora). New analyzer
  (`scripts/raiserseat2-analyze-20261128.js`, adapted from the
  raiserseat analyzer): same per-seed analysis (150206-class,
  per-day cost bar, raise census) run once per comparison,
  writing `evidence/2026-11-28/raiserseat2-summary-<RUN>.json`.
- Proof: `scripts/test-raiserseat-a.js` — restored to pin the
  LIVE signal (the Nov 10 15/15 proof, recovered from commit
  0561d4d25, re-applied to current code) and EXTENDED with the
  observable-effect leg (local-proof-of-effect skill): a live
  harness run on seed 150206, COMPETENT_TALK=1 + RAISER_SEAT=1,
  bounded days, must show a held sitting with the raiser that
  picks `link:accept` while a raise is pending (the answered
  raise, quoted in the evidence); the same run with the flag
  off must show 0 link picks in the same window (the failure
  reproduced — old-code-fails / new-code-passes). Unit legs:
  raiserSeatOn gate on/off; +35 outranks a stranger from a
  zero base (150206-shaped case); no pending raise = picker
  unchanged; unanswerable raiser (commLevel 'none') = no
  bonus; a want-bearer still outranks a low-base raiser.
  Analyzer legs (150206-class detection, per-day cost bar)
  kept from the revert-pin version. A scratch probe of the
  150206 live leg (day bound only) may run before the proof is
  finalized — it sizes the fixture, it judges nothing; the
  judged pilot runs only after this prereg commits.
- Sense-test (SENSE-TESTING LAW): read at least one transcript
  where a raise is now answered (comparison S, 150206) and
  judge whether the exchange reads like people, not just
  counts; quote the answered raise.
- Scale-wall numbers every run: national / table / wins, wave
  4–5 unlocks, median survival, seasoning count, polities.
- Staging per docs/MEASUREMENT.md §§9–12, 14–15: pilot gate
  (this 8-seed run, four legs), death-aware horizons,
  pre-registration (this file), metric binding (§14), balanced
  panel (§15 — the armed-vs-control comparisons on identical
  seeds are the instrument, the pre-registered threshold is the
  judge; no panel file is fabricated for a policy-flag probe,
  per the talkturn-a precedent; the telemetry deviation check
  runs per body step 10 and any LOUD lines are reported with a
  verdict).

## Correction 1 (2026-11-28, BEFORE any judged sim — probe finding)

A scratch probe of the proof fixture (`/tmp/
raiserseat2-probe150206.js`, seed 150206, COMPETENT_TALK=1,
30 days, talk recorder only — NOT a judged sim) shows the Nov
10 failure mode does NOT reproduce on current master in the
first 30 days:

- Seat-off (the Nov 10 control leg, verbatim flags): 94 talks,
  330 turns, **2 link picks**, 7 talks with a raiser pending.
  Day 14: `link:accept` picked with gen_zwr9wzo while a raise
  was pending — the raiser got a seat and the ask got answered
  without the signal. devon_okafor was talked to with a raise
  pending on days 12 and 25.
- Seat-on (same window): 94 talks, 332 turns, 2 link picks, **9
  talks with a raiser pending** — devon_okafor seated days 12,
  13, 14 (vs day 12 only seat-off). The day-14 gen pick is
  identical on both legs (same vid, same day) — not
  signal-caused.
- Mode string is NOT a confound (sim-harness `mode` is a
  manifest label only). The difference from Nov 10 is the
  moved substrate (journey-scale raise-answer / want-bridge /
  heed changes since Nov 10 shifted the talk counts that
  decide seating).

Consequences, recorded here before any judged computation:

1. Comparison R half (b) (150206-class elimination) is now
   LIKELY VACUOUS: the Nov 10 prereg's contingency applies —
   if the control leg contains 0 150206-class seeds over the
   full 150d, the verdict rests on half (a) alone, and the
   evidence will state this plainly rather than claim an
   elimination that was never tested. The class may still
   appear on other seeds or later in the horizon; the pilot
   counts it, it does not assume it.
2. Comparison S half (b)'s expiry-load clause (control
   expiries >= 20) is now an OPEN QUESTION for the pilot, not
   an assumption: if the control leg answers raises more
   readily on current master, expiries will be lower than Nov
   10's 65. The bar stands as written; a miss is reported,
   not re-scored.
3. The proof's live 150206 leg is REDESIGNED (the prereg's
   proof plan said flag-off must show 0 link picks in the same
   window — that is now false on current master): the
   observable-effect leg asserts the PAIRED difference — over
   a 30d window on 150206, seat-on takes MORE talks with a
   raiser pending than seat-off (probe: 9 vs 7, deterministic
   across repeat runs) AND seat-on shows >= 1 link pick while
   a raise is pending (the answered raise). The unit legs
   (talkScore +35, ordering, answerability gate) are unchanged
   and carry the mechanism proof. The pilot — not the proof —
   judges whether the seating difference matters band-wide.
4. No GO bar changes. No seed or leg changes. The pilot runs
   as preregistered; this correction only records that the
   150206 exemplar is already partly answered on current
   master, so a replication that finds no class is a finding
   about the moved substrate, not a void pilot.
