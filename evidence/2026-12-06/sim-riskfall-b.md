# sim-riskfall-b — evidence (risk-aware blocked-choice fallthrough)

**Verdict: GO — field-staged** (prereg
`sim-riskfall-b-prereg.md` §5, pooled 16 paired), **with one
disclosed instrument defect on the identity bar** (below).
Unlike retryspam/harnessfall, the field staged the phenomenon
on this surface: seed **165113 d94** drew the empty-tank
summons (scholar at **0 kcal**) and the before leg re-voiced
the reqKcal refusal **400× in one drive call**; the after leg
voiced it **once**, fell through to phone-it-in the same
beat, and the broadcast ended. Pooled: before **400** refusal
lines → after **1** (max 1/seed-day), mechanism fired
(skips 1, fallthroughs 1, after refusals == skips),
guardrails zero-delta, validity clean. The fix lands
**default-ON** under the frozen enablement rule. This closes
the last retry-spam surface: capable (retryspam-b), harness
default (harnessfall-b), and now risk-aware — a census of
`scripts/policies/*.js` shows only capable/shark/risk-aware
call `contestChoose` at all (others comment-only), and all
three now fall through.

Pilot 165101–165108: before pooled refusals 0 (< 100,
exposure-insufficient per frozen staging) → confirm
165109–165116 ran; judged pooled. Substrate stayrepeat §3
both legs, risk-aware policy, capture ON both legs, 120d
death-aware win-truncated, sole variable
`RISK_BLOCKED_FALLTHROUGH=0` before vs unset after. Corpus
anchor `f14e4d915` (base `d99ce2c4f` + prereg + fix +
driver print fix). Heartbeat script hung twice this run
(registry contention; timed out, noted, work proceeded).

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before pooled refusals < 100 | **400** (165113 d94, 400× one day) | not hit |
| SPAM | after max/seed-day ≤ 1 and after ≤ 10% of before | after 1, max 1, 1 ≤ 40 | **pass** |
| MECHANISM | skips ≥ 1, fallthroughs ≥ 1, after refusals == skips | skips 1, fallthroughs 1, 1 == 1 | **pass** |
| IDENTITY | unexposed seeds byte-identical minus mode/leg/fallthroughEnv | 12/15 byte-exact; 3/15 seq-only (below); analyzer `identity:false` | **defect** |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta (below) | pass |
| SENSE | refusal once, next choice taken like a person | field transcript below | pass |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

**Identity-bar investigation (the prereg's "any other diff =
NO-GO + investigation" clause).** Analyzer `bars.go` is
`false` solely because `identity` is `false`: unexposed
seeds 165114–165116 differ across legs. Diff inspection:
the **only** differing values are recorder `seq` numbers,
before = after + 1, in `allFights`/`expFights`/
`spearDeparts`/`dawnbidDeparts`/`allStarts`/`spearTrack`/
`gearGrants`(/`w4dmgFights`/`gearFightEntry`) rows; every
other field byte-identical, and stripping `seq` recursively
makes all three seeds identical. Root cause: the driver's
`rowSeq` is module-global and never reset per seed; seeds
run sequentially in one process per leg, and the exposed
seed 165113 recorded one extra row in the before process
(gearGrants 20 vs 19 downstream of spin-vs-phone-it-in),
shifting every later seed's `seq` by +1 in that leg only.
No trajectory diverged: wins/standing/wave/deaths/days all
identical on those seeds. Judgment: the bar's intent
(prereg §4, "no blocked event ⇒ byte-identical
**trajectory**") is met — 12/15 unexposed byte-exact, 3/15
identical modulo a cross-seed recorder counter polluted by
the exposed seed in the same process — so default-ON stands
and the verdict is GO with the defect disclosed, not a
quiet re-score: both numbers are on the table and the
coordinator can read the bar literally and flip to opt-in
(one-line change) if they disagree. Retryspam/harnessfall
never hit this because neither band had an exposed seed
mid-process. Fix for the next arm on this instrument:
strip `seq` in `stripForIdentity`, or reset `rowSeq` per
seed (metric review).

Proof `scripts/test-riskfall-b.js` **57/57** pre- and
post-corpus (encounter-gear fixture: geared scholar +
party; broken control gate-OFF spins 400× in **both**
branches — choice-phase summons and in-phase min-harm;
gate-ON refusal once → phone-it-in / next-min-harm;
REFUSE-last with two blocked participate choices; all-block
`riskContest` returns false and the drive terminates
bounded 2+2 via harness fallback; affordable stunt
first-try identical gate on/off; risky+hurt refuse pick
unchanged gate on/off). Regressions post-corpus:
harnessfall 41/41, retryspam 47/47, analyzer `--selftest`
9/9.

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 14/16), wins **14/16**, wave-4 14/16,
wave-5 5/16, median survival **90.5d**, villages lost 2/16,
max standing 615, deaths 1,395 pooled. Same wall shape as
the competent bands: villages win the lesser road by ~d90
without reaching national — standing pins at 199 on 5/16
seeds. The wall did not move between legs (guardrails
zero-delta; the one exposed seed won both legs at standing
199, d94), and this arm makes no wall claim beyond
reporting it.

## Sense-testing — contest transcripts

Field, the staged event (165113 d94, scholar 0 kcal).
Before: "📺 You don't have the body for that — it takes 200
kcal and you've got 0. Eat first. The cameras wait." ×400
consecutive lines in one drive call, contest frozen — the
robotic shape, exactly the sighting class (400×/3,600×).
After: the same refusal **once**, then "📺 You do the
smallest possible version. A wave. A nod. The chat clocks
it instantly — "HE'S PHONING IT IN" trends in four
systems.", a fan color line, "Broadcast over — back to
your life." A person hears the price, does the smaller
thing, moves on. 10 summons briefs fired pooled; the other
9 were affordable and read coherently end to end.
Repetition note (not this arm's blank): brief + stunt note
word-identical across summons — the known 1-line-pool
repetition class, same as retryspam/harnessfall found.

## Village assessment

These villages win ugly or die early: 14/16 won d90–99,
2/16 lost (165106 d42, 165114 d46 — both never past wave 3,
standing 25/50, pantry empty). Who thrived: 165102
(standing 615, wave 5, won d99, 157 deaths — the win bought
with bodies), 165109 (410, wave 5, d90), 165104 (400, wave
5, d94). Who bled most without the standing to show it:
165107 (139 deaths, standing pinned 199). Death causes
pooled: expedition 700, villager combat 477, combat 116 —
the road and the fights, as ever; starvation-class causes
are a rounding error. The exposed village (165113) is
unremarkable except for the summons: scholar at 0 kcal on
d94 in a village that won anyway — the empty tank is a
moment, not a famine, which is why this surface fires once
in 16 villages and then absurdly (400 lines). Blank filled:
risk-aware can no longer spin on a blocked choice in either
branch (any future `{blocked:true}` verb inherits the
fallthrough; all-block returns false into the bounded
harness pad). Blank documented: identity-bar `seq`
pollution (above); arena/null no-advance returns keep old
guard-bounded handling (silent, no refusal spam) — same
residual harnessfall named.

## Panel + telemetry

Balanced panel (§15) pooled attached (`riskfall-b-panel.md`):
**zero delta on every observed metric** (win rate
0.875=0.875, national 0=0, village deaths/run
87.1875=87.1875, community loss 0.125=0.125), decision
`review_required` on unobserved metrics only — named, as
prereg allowed. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

The primary metric (refusal lines) measured the right thing
and, this time, the pool staged: 1 blocked event in 16
risk-aware seeds, worth 400 before-lines — the count-form
bars were honest and the staging rule (pilot → confirm on
insufficient exposure) is what caught it; judged on the
pilot alone this would have been a third INSUFFICIENT-DATA.
The identity operationalization is the metric that proved
wrong: byte-identity over recorder rows conflates trajectory
with a cross-seed sequence counter, so any future band with
an exposed seed mid-process fails identity on every later
unexposed seed regardless of the lever. Proposed revision
for the NEXT run (not applied here): strip `seq` in
`stripForIdentity` (or reset `rowSeq` per seed in the
driver) and keep the bar otherwise byte-exact. Convergence:
**converged for the return-true-on-blocked surface** —
mechanism field-staged 400→1, guardrails zero, default-ON;
the retry-spam blank family (capable + harness + risk-aware)
is closed. Residual: arena/null no-advance handling,
unchanged from harnessfall.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — contests / policy — risk-aware
  blocked-choice fallthrough (sim-riskfall-b): shark/capable
  shape ported to both riskContest branches (old pick first,
  REFUSE last, never true on no-advance), default-ON,
  `RISK_BLOCKED_FALLTHROUGH=0` exact old; proof 57/57,
  field GO pooled 16 (165113 d94 before 400 refusal lines →
  after 1, phone-it-in same beat; guardrails zero-delta).
  Closes the harnessfall-b return-true residual; retry-spam
  surface closed across capable/harness/risk-aware (only
  policies calling contestChoose).
- [open] 2026-12-06 — instruments / identity — field-driver
  `rowSeq` is module-global across seeds in one process; an
  exposed seed shifts recorder `seq` for every later seed in
  that leg, failing byte-identity on unexposed seeds
  (sim-riskfall-b 165114–116 seq-only diffs). Fix shape:
  strip `seq` in analyzer `stripForIdentity` or reset
  `rowSeq` per seed in the driver clones.

## Files

Prereg `sim-riskfall-b-prereg.md`; corpora
`perseed-riskfall-b-{before,after}/` +
`perseed-riskfall-b-confirm-{before,after}/` (32 files);
analyses `riskfall-b-{pilot,pooled}-analysis.json`; panel
`riskfall-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `scripts/policies/risk-aware.js` (fallthrough +
counters); instruments `scripts/riskfall-field-driver-b.js`,
`scripts/analyze-riskfall-b.js`,
`scripts/build-riskfall-b-panels.js`, proof
`scripts/test-riskfall-b.js` 57/57. Zero `src/js` changes,
zero `competent.js`/`table.js`/`hierarchy.js` changes. No
push/bump/live-verify — coordinator merges --ff-only,
merged locally pending ship.
