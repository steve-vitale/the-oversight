# sim-showendvoice-b — evidence (_showEnd landing + broadcast voice)

**Verdict: GO on the frozen pooled bars** (prereg
`sim-showendvoice-b-prereg.md` §5, pooled 16 paired) —
**default-ON stands** under the frozen enablement rule.
Closes the summonsvoice residual. Landing lines and broadcast
commentary no longer repeat verbatim: **64 landings/leg, 130
broadcasts/leg, 339 commentary beats/leg; landing distinct
shapes 4 → 9, max share 40% → 20%; broadcast first-line max
share 30.2% → 10.1%, distinct commentary lines 45 → 62**,
truthful anchors 100%, **identity 16/16 modulo the exact voice
strip (incl seq)**, guardrails zero-delta. Pools: 6 variants
per landing surface (summonsWon/Lost+paired note/refused/
won/lost/mixed fallbacks/noPackage; variant 0 = old verbatim),
broadcast short pools padded to 6 + hash-picked starting
offset (rotation previously reset to pool[0] every broadcast).
FNV-1a hash on villagerId|day|completed-airings anchors, no
RNG draws, no state writes beyond lineIdx's initial value;
`SHOWENDVOICE=0` exact old byte-for-byte (landing variant 0,
broadcast offset 0 + old pool lengths).

Pilot 177101–177108: 32 landings, 66 broadcasts, distinct
landing shapes 6 (gate ≥3), identity 8/8 → confirm
177109–177116 ran; judged pooled. Substrate summonsvoice §3
both legs, risk-aware, 120d death-aware win-truncated, sole
variable `SHOWENDVOICE=0` before vs unset after. Corpus
anchors `ddef21be8` (pilot) / `ab052c9ee` (confirm, after
instrument fix below); base `da6b3b6e9`, prereg `ca0b26f82`,
build `4b5b6d8bf` [needs-eyes].

**Instrument-fix disclosure:** first pilot analysis read
NO-GO variety/truth because favor-announcement lines
("📈 your showbiz fans +3 — ratings stunt (favor: N)",
apAdjustFavor |n|≥3) were captured as landing lines — they
are not a pooled surface and their favor total varies. Fix
(`ab052c9ee`): analyzer + driver exclude 📈/📉 lines from
landing shapes/truth; bars unchanged, no re-score. Pilot
re-analysis GO-shaped; confirm corpus captured with the fix.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before landings <8 or broadcasts <12 | **64 / 130** | not hit |
| VARIETY | landings equal; control per-surface 1; after distinct ≥4; max share ≤50%; first-lines distinct ≥4, share ≤50% | 64==64 per-seed equal; control summonsWon 2 shapes (main+noPackage) summonsLost 2 (main+note); **distinct 9**; share **0.20**; first distinct **32**, share **0.101** | pass |
| TRUTH | anchors 100%, no package guarantee / no-cost refusal / act claim | truthBad 0 | pass |
| IDENTITY | 16/16 modulo §4 strip incl seq | **16/16** (pilot 8/8) | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta | pass |
| SENSE | distinct lines like people, act-true | below | pass |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors | clean, sysSays==sysSayCalls all 32 files | pass |

Field exposure honesty: pooled-surface landings in the field
were summons only (4 won / 2 lost; 53 show-won + 3 mixed + 2
lost landed on per-show beat copy, untouched). Refused and
won/lost/mixed fallback variety is staged-proof-only (risk-
aware never refuses; every pool show carries beat copy) —
stated plainly, same class as summonsvoice phone/refuse.

Proof `scripts/test-showendvoice-b.js` **379/379** pre- and
post-corpus (encounter-gear fixture; staged `_showEnd` fires
every surface until all 6 variants seen per surface + 6 paired
notes, ≥3 noPackage variants, variant 0 old in rotation,
deterministic re-stage; truth anchors + act-generic stunt
copy on every variant; mechanics favor +3/+1/−2/+2/+1/+2,
viewership tick + dip cleared, beat copy still wins;
`SHOWENDVOICE=0` byte-exact old all surfaces; RNG draws
identical on/off; broadcast pools ≥6, first lines vary ≥4
across staged broadcasts, =0 pool[0] verbatim + summons pool
truncated to old 3 vs 6 on). Analyzer `--selftest` **6/6**
(GO-shaped, verbatim NO-GO, thin INSUFFICIENT, identity
breach, package guarantee, control variety).

## Wall numbers (both legs identical, risk-aware)

National **0/16**, table — (sitting not observed; wins
13/16), wins **13/16**, wave-4 16/16, wave-5 6/16, median
survival **91.5d**, villages lost 3/16, max standing 560,
deaths 1,536 pooled. Standing pins at exactly 199 on 9/16
seeds — the lesser road wins by ~d90 without national, same
wall shape as summonsvoice/arenafall bands. This arm makes
no wall claim beyond reporting it (identity ⇒ cannot move).

## Sense-testing — landing + commentary lines (after leg)

Before, every summons landing was the same two sentences.
After (all distinct field lines read): "Full send, no safety
net. The numbers tick up before you've caught your breath.
The promo cuts itself." / "The stunt lands. The numbers tick
up, the dip forgets itself, and the System starts saying
'again' in a hopeful voice." / "Stunt delivered, full
commitment, no winking…" — act-generic, numbers-tick true
(+2 viewership + recordMoment). Phone landings: "You give
them the smallest possible version and keep the change. The
numbers don't move up; the chat clocks it in caps." paired
with "Attendance counts for something. (+1 showbiz favor,
quietly.)" — note matches main, favor truth said aloud.
No-package: "Nothing drops from the sky. No care package —
but the stunt landed, and that was the job." Broadcast
first lines: before, 30% of broadcasts opened on the same
declare line (show name aside); after, openings rotate
through declare/tension/feast pools (max 10.1%) and total
distinct commentary rose 45 → 62 as padded pools entered
rotation. No robotic repeat remains on these surfaces;
commentators still sound like aliens misunderstanding
humans, every claim inside beat-type truth.

## Village assessment

13/16 won the lesser road d90–106; 3/16 lost (177116 d80
standing 199 wave 4; 177101 d86 199 w4; 177102 d85 standing
425 wave 5 — strong village, still lost, also summoned).
Who thrived: 177114 (560, wave 5, won d90, 135 deaths — won
expensive), 177106 (460, w5, d90), 177104 (390, w5, d97).
Deaths pooled: expedition 828, villager combat 446, combat
134, the wild 39 — the road and the fights, as ever;
contest 8. Shows aired constantly (64 landings, 130
broadcasts); summons fired only 6×/16 seeds — numbers stayed
healthy in winning villages. Blank filled: landing +
commentary variety at zero outcome delta. Blanks documented:
prize/vault lines, broadcastStart LIVE/watching + broadcastEnd
lines, guest titles, `_showVillagerEnd` comfort line.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`showendvoice-b-panel.md`): **zero delta on every observed
metric** (win rate 0.8125=0.8125, national 0=0, deaths/run
96=96, community loss 0.1875=0.1875), decision
`review_required` on unobserved metrics only. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus input:
all 8 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Distinct-shape + max-share measured the right thing, but the
broadcast first-line distinct count (32 → 32) alone would
have hidden the win — show names already varied the declare
line; max-share (30% → 10%) and distinct commentary lines
(45 → 62) carried the signal. For future voice arms on
templated lines, judge share, not just distinct count. The
favor-line capture bug is the second lesson: capture slices
must classify every sysSay in the window, or mechanics
announcements pollute voice shapes. Convergence:
**converged for the _showEnd landing + broadcast commentary
surfaces** — varied, truthful, identity exact, default-ON
per frozen rule.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — contests / voice — `_showEnd`
  landing + broadcast commentary voice variety
  (sim-showendvoice-b): 6-variant hash-picked pools per
  landing surface (variant 0 old; truthful anchors;
  act-generic stunt copy; paired phone note), broadcast
  short pools padded to 6 + hash first-line offset (rotation
  reset was the verbatim repeat); default-ON,
  `SHOWENDVOICE=0` exact old; proof 379/379, field GO pooled
  16 (64 landings distinct 4→9 max share 40%→20%; 130
  broadcasts first-line share 30.2%→10.1%, commentary
  distinct 45→62), identity 16/16 modulo voice strip incl
  seq, panel zero-delta. Closes the summonsvoice residual.
- [open] 2026-12-06 — contests / voice — prize/vault-shy
  lines, broadcastStart LIVE/watching lines, broadcastEnd
  line, guest titles, `_showVillagerEnd` comfort line still
  1-line verbatim; same class, untouched here. Future voice
  arm candidate (low exposure).

## Files

Prereg `sim-showendvoice-b-prereg.md`; corpora
`perseed-showendvoice-b-{before,after}/` +
`perseed-showendvoice-b-confirm-{before,after}/` (32 files);
analyses `showendvoice-b-{pilot,pooled}-analysis.json`; panel
`showendvoice-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `src/js/contests.js` + `src/js/broadcast.js` (voice
only); instruments `scripts/showendvoice-field-driver-b.js`,
`scripts/analyze-showendvoice-b.js`,
`scripts/build-showendvoice-b-panels.js`, proof
`scripts/test-showendvoice-b.js` 379/379. Zero plan/hunt/
table/hierarchy/competent changes. No push/bump/live-verify
— coordinator merges --ff-only, merged locally pending ship.
