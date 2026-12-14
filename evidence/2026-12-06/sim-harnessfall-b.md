# sim-harnessfall-b — evidence (harness-default blocked-choice fallthrough)

**Verdict: INSUFFICIENT-DATA on the frozen field bars** (prereg
`sim-harnessfall-b-prereg.md` §5, pooled 16 paired) — **with the
fix landing default-ON under the frozen enablement rule**
(proof + identity + guardrails green). The field never staged
the phenomenon even on the sighting surface: **0 reqKcal-
refusal lines in either leg, pooled** (before < 100 ⇒
insufficient, never GO). Only **8 ratings summons fired in 16
competent seeds** and the scholar could afford the stunt every
time (8/8 stunt delivered) — the empty-tank summons the
sightings caught (400×, 3,600×) did not recur on this band.
What the run does prove: the fallthrough mechanism staged
(**proof 41/41**, broken control spins the 400-guard voicing
the refusal 400× in one drive call, gate-ON voices once and
phones it in, all-block terminates), and **trajectory identity
byte-exact on all 16 seeds** (no blocked event ⇒ the new code
is invisible, RNG and counters included), guardrails
zero-delta. The harness fallback — the actual owner of both
sightings and the landing pad for any policy returning false
on all-block — can no longer spin on a blocked choice.

Pilot 125517–125524: before pooled refusals 0 (< 100,
exposure-insufficient per frozen staging) → confirm
125525–125532 ran; judged pooled. Substrate stayrepeat §3 both
legs, competent policy (no contest handler), capture ON both
legs, 120d death-aware win-truncated, sole variable
`HARNESS_BLOCKED_FALLTHROUGH=0` before vs unset after. Corpus
substrate: base `a98a321be`, build/corpus anchor `a2379e763`;
branch rebased clean onto master `71faabd6c` (sim-drivertruth-b
landed mid-run) before evidence, proof re-run green
post-rebase (41/41 + retryspam 47/47 + analyzer selftest 9/9).
Corpus numbers are from the pre-rebase substrate, disclosed;
drivertruth touched no contest/harness-fallback surface.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before pooled refusals < 100 | **0** (8 summons/16 seeds, all affordable) | **hit** |
| SPAM | after max/seed-day ≤ 1 and after ≤ 10% of before | after 0, max 0 — unjudgeable at before=0 | not judged |
| MECHANISM | skips ≥ 1, fallthroughs ≥ 1, after refusals == skips | skips 0, fallthroughs 0, 0 == 0 | not fired in field |
| IDENTITY | unexposed seeds byte-identical minus mode/leg/fallthroughEnv | **16/16 byte-identical** | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta (below) | pass |
| SENSE | refusal once, next choice taken like a person | staged in proof; field summons read below | pass (staged) |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-harnessfall-b.js` **41/41** pre- and
post-corpus/post-rebase (encounter-gear fixture: geared
scholar + party; broken control gate-OFF one drive call = 400
refusal lines, phase never advances; gate-ON refusal once →
phone-it-in, contest ends; REFUSE-last with two blocked
participate choices; all-block terminates after one try per
choice; policy returning false on all-block: bounded voicing
2+2, policy called once, no spin; affordable stunt first-try
identical gate on/off). Analyzer `--selftest` 9/9. Kill
taxonomy (§14a): not a kill — **exposure/pool miss**: the
mechanism is proven staged, the field pool is ~0.5
summons/seed with an affordability filter on top, so 16 seeds
cannot price the field rate. The sightings prove the pool is
nonzero over longer horizons; re-running more seeds to chase a
blocked event would be measurement spend on a proven
constraint; the deterministic code path + identity is the
evidence.

## Wall numbers (both legs identical, competent policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 12/16), wins **12/16**, wave-4 15/16, wave-5
5/16, median survival **90d**, villages lost 4/16, max
standing 665, deaths 1,472 pooled. The scale wall is exactly
where competent bands always put it: villages win the lesser
road (12/16 by ~d90) without ever reaching national — standing
pins at 199 on 7/16 seeds. The wall did not move between legs
(it cannot: identity), and this arm makes no wall claim
beyond reporting it.

## Sense-testing — contest transcripts

Field: the 8 summons read coherently end to end — summons
beat, brief ("interpretive dance about the food supply… Your
body is the budget"), stunt delivered ("dance, pratfall, a
speech about turnips"), fans +3. No refusal lines anywhere in
12,111 captured System lines pooled before leg. Repetition
note (not this arm's blank): brief + stunt note are
word-identical across all 8 summons — the known 1-line-pool
repetition class, same as retryspam found. Staged: the proof
transcript is the sense bar — refusal voiced once ("You don't
have the body for that — it takes 200 kcal and you've got 37.
Eat first. The cameras wait."), then phone-it-in taken the
same beat and the contest ends. A person hears the price, does
the smaller thing, moves on. The broken control is the robotic
shape: same line, 400 times in one drive call, nothing
advances — exactly the sighting shape.

## Village assessment

These villages win ugly or die trying: 12/16 won by d90–116,
4/16 lost (125518 d61, 125526 d74, 125529 d47, 125530 d41 —
the last never past wave 3, standing 50). Who thrived: 125520
(standing 665, wave 5, won d116, 168 deaths — the win bought
with bodies), 125521 (375, wave 5, d94). Who bled most
without winning: the lost four, 55–70 deaths each. Death
causes pooled: expedition 722, villager combat 440, combat
188 — the road and the fights, as ever; starvation only 8.
Nobody was caught under 200 kcal at a summons in 16 villages:
competent's scholar is rarely that empty when the System
calls, which is why the sightings are rare events with absurd
line counts rather than a steady drip. Blank filled: the
harness fallback can no longer spin on a blocked choice (any
future `{blocked:true}` verb inherits the fallthrough, and
all-block terminates the drive call). Blank documented, not
chased: policies that return **true** on a blocked choice
(risk-aware shape) still spin via their own handler — the
harness never gets the beat; arena/null no-advance returns
keep old guard-bounded handling (silent, no refusal spam).

## Panel + telemetry

Balanced panel (§15) pooled attached (`harnessfall-b-panel.md`):
**zero delta on every observed metric** (win rate 0.75=0.75,
national 0=0, village deaths/run 92=92, community loss
0.25=0.25), decision `review_required` on unobserved metrics
only — named, as prereg allowed. Telemetry vs scale-wall
baseline: **recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

The primary metric (refusal lines) measures the right thing —
robotic repetition a player would hear — but its pool is
gated twice (summons rate × empty-tank rate) and both gates
are near-closed on a 16-seed band even on the sighting
surface; the bar was honest and the insufficient path was
pre-registered, so no re-score. Pool correction vs prereg:
competent exposure is NOT high — 2 events/16 sighting seeds
was the rate, and this band drew 0; the pilot-suffices staging
rule was still correct to freeze (it cost one confirm band,
not a verdict). For any future arm on this blank: stage
exposure by policy (a hungry-scholar variant) or accept
proof + identity as the evidence for deterministic
termination fixes. Convergence: **converged for the
harness-default surface** (mechanism staged, identity exact,
default-ON per frozen rule); the return-true-on-blocked
policy shape is the open residual.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — contests / harness — harness-default
  blocked-choice fallthrough (sim-harnessfall-b): fallback
  skips `{blocked:true}` choices (old pick 0 first, REFUSE
  last), all-block terminates the drive call; default-ON,
  `HARNESS_BLOCKED_FALLTHROUGH=0` exact old; proof 41/41,
  field identity 16/16 byte-exact, field exposure 0 blocked
  events/16 competent seeds (8 summons, all affordable) —
  INSUFFICIENT-DATA field verdict, fix stands under frozen
  enablement rule. Closes the retryspam-b competent/harness
  residual (sightings 125214 3,600×, 125104 400×).
- [open] 2026-12-06 — contests / policy — policies returning
  TRUE on a blocked choice still spin the driver via their own
  handler (risk-aware contest shape: contestChoose return
  ignored, return true); harness fallthrough never gets the
  beat. Fix shape: port shark/capable fallthrough to
  risk-aware, or harness-side no-advance detection.

## Files

Prereg `sim-harnessfall-b-prereg.md`; corpora
`perseed-harnessfall-b-{before,after}/` +
`perseed-harnessfall-b-confirm-{before,after}/` (32 files);
analyses `harnessfall-b-{pilot,pooled}-analysis.json`; panel
`harnessfall-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `scripts/sim-harness.js` (fallback fallthrough +
counters); instruments `scripts/harnessfall-field-driver-b.js`,
`scripts/analyze-harnessfall-b.js`,
`scripts/build-harnessfall-b-panels.js`, proof
`scripts/test-harnessfall-b.js` 41/41. Zero `src/js` changes,
zero `competent.js`/`hierarchy.js` changes. No
push/bump/live-verify — coordinator merges --ff-only, merged
locally pending ship.
