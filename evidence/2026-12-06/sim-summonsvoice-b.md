# sim-summonsvoice-b — evidence (ratings-summons voice variety)

**Verdict: GO on the frozen pooled bars** (prereg
`sim-summonsvoice-b-prereg.md` §5, pooled 16 paired) —
**default-ON stands** under the frozen enablement rule.
The summons no longer opens with the same two lines, reads
the same brief, and lands the same note every time:
**10 summons briefs per leg; before 1 distinct brief shape
(verbatim control), after 5 distinct briefs, 5 distinct
opening pairs, 5 distinct stunt notes taken, max
brief-shape share 30%**, truthful anchors 100%, mechanics
identical on every captured event, **identity 16/16 modulo
the exact voice strip (incl seq)**, guardrails zero-delta.
Pool: 6 variants each for opening pairs / briefs / stunt /
phone / refuse notes (variant 0 = old verbatim), FNV-1a
hash of scholar|day|completed-summons count, no RNG, no
state writes; `SUMMONSVOICE=0` exact old byte-for-byte.
Stunt note shares the brief's variant index so the note's
act matches the brief's act (sense fix, below).

Pilot 172101–172108: 4 briefs/leg, after distinct briefs 3
(pilot gate ≥ 3 at ≥ 4 briefs met), identity 8/8, truth/
mechanics/control clean → confirm 172109–172116 ran per
frozen staging (6 briefs); judged pooled. Substrate
seqfix/arenafall §3 both legs, risk-aware, capture both
legs, 120d death-aware win-truncated, sole variable
`SUMMONSVOICE=0` before vs unset after. Corpus anchor
`65748f811` (base `c2f581c7d` + prereg `11ab2f2bb` + build
`133a42cd6` + sense fix `65748f811`).

**Sense-fix disclosure:** the first after-leg corpus
(anchor `133a42cd6`) passed every bar, but the sense-read
caught stunt notes mismatching the brief's act (juggle
brief → "voice cracking" note; song brief → turnip-speech
note) because note and brief picks were independent. Fix
committed pre-landing (`65748f811`): stunt note shares the
brief variant index, juggle/speech notes rewritten
act-true. Both legs then re-run at the new anchor (before
leg copy is exact-old either way; re-run only so
`anchorCommit` matches inside the identity strip — the
intermediate pooled analysis read identity 0/16 on that
label alone, every other bar green). Bars unchanged, no
re-score; final corpus is the re-run pair.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before pooled briefs < 6 | **10** (pilot 4 + confirm 6) | not hit |
| VARIETY | after==before briefs; before distinct 1; after distinct ≥ 4; max share ≤ 50%; openings ≥ 3; stunt notes ≥ 3 if ≥ 4 taken | 10==10 per-seed equal; before 1; **after 5**; share **0.30**; openings **5**; stunt notes **5 distinct / 10 taken** | pass |
| TRUTH | anchors 100%, no package guarantee / no-cost refusal; labels/subs/next/costs identical | truthBad 0; mechanics shape identical 16/16 | pass |
| IDENTITY | 16/16 modulo §4 strip incl seq | **16/16** (pilot 8/8) | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta | pass |
| SENSE | distinct lines like people, act-true | below | pass |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors, allFights, summonsEvents | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-summonsvoice-b.js` **1180/1180** pre-
and post-corpus (encounter-gear fixture: geared scholar +
party; 36 staged fires days 14–49: ≥ 5 distinct briefs,
≥ 4 opening pairs, ≥ 4 notes/choice, old brief still in
rotation, deterministic re-stage, count varies pick;
`SUMMONSVOICE=0` opening/brief/notes byte-exact old at 4
stagings; labels/subs/next/reqKcal 200/kcal −200/trauma
4-2-0 + beat on every staged variant; truthful anchors +
no-guarantee/no-no-cost on every variant; zero
Math.random draws in phases, identical fire draw counts
on/off; landing: stunt kcal −200/trauma +4/favor +3/
viewership tick/WIN, phone trauma +2/favor +1/LOSE,
refuse favor −2/REFUSE; blocked empty-tank refusal once →
phone-it-in voice on and off; dead scholar not summoned,
said aloud). Inherited arenafall **136/136**; analyzer
`--selftest` **8/8** (verbatim-after NO-GO, thin-exposure
INSUFFICIENT, identity breach, package-guarantee,
cost-drift, control-variety all caught).

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 14/16), wins **14/16**, wave-4 16/16,
wave-5 7/16, median survival **90d**, villages lost 1/16,
max standing 840, deaths 1,604 pooled. Same wall shape as
the arenafall band: villages win the lesser road by ~d90
without reaching national — standing pins at exactly 199
on 7/16 seeds. The wall did not move between legs (it
cannot: identity), and this arm makes no wall claim
beyond reporting it.

## Sense-testing — summons transcripts (after leg, all 10)

Read aloud-in-head, act-matched end to end. 172103 d52:
old opening, "Juggle something. Anything. The System has
provided no props and total confidence… A care package
might shake loose if the numbers move." → "You juggle
like the village's honor is stapled to it — nothing
drops, somehow, not even your dignity." 172104 d70:
"the chat is quiet, and quiet is the one sound the System
fears" → speech brief ("thirty seconds of gratitude,
thirty of whatever you've been holding back") → "You say
the held-back part out loud, all of it, and stick the
landing out of pure spite." 172116 d56: "soft numbers
make the System itchy" → song-about-hunger brief →
"voice cracking, arms wide, no irony anywhere to hide."
172113/172114/172116 drew the old dance brief + turnip
note verbatim — variant 0 in rotation, not a repeat bug:
the same village (172114) got reenact-your-worst-day at
d40 and the dance at d71, different openings both times.
No robotic repeat remains in the summons beat itself;
the System sounds like a producer with more than one
line, and every claim stays inside engine truth (sixty
seconds, body-is-the-budget, numbers tick, package only
as might). Residual 1-line pools, not this blank:
`_showEnd` landing lines ("Stunt delivered…", phone/refuse
landings) and the broadcast commentary pool still repeat
verbatim — named for a future voice arm, not chased here.
Phone/refuse notes never fired in the field (risk-aware
took the stunt 10/10; no empty-tank block this band) —
their variety is staged-proof-only, stated plainly.

## Village assessment

These villages mostly win the lesser road fast: 14/16 won
d90–108, 1/16 lost (172104 d86, wave 4, standing 170 —
also the band's most-summoned village, twice, d70+d81,
as its numbers sagged), 1/16 survived unwon to the 120d
horizon (172102, standing 550, wave 5 — strong village,
no seat). Who thrived: 172108 (standing 840, wave 5, won
d108, 181 deaths — won expensive), 172107 (535, wave 5,
d98), 172110 (450, wave 5, d90). Who bled: deaths pooled
expedition 919, villager combat 439, combat 128, the wild
45 — the road and the fights, as ever; starvation 3,
contest 4. Summons exposure followed the dip logic:
villages whose numbers sagged mid-run got summoned
(d37–d85), runaway villages never did. Blank filled: the
summons opening/brief/notes vary truthfully at zero
outcome delta. Blank documented: `_showEnd` landing
lines + broadcast commentary (above).

## Panel + telemetry

Balanced panel (§15) pooled attached
(`summonsvoice-b-panel.md`): **zero delta on every
observed metric** (win rate 0.875=0.875, national 0=0,
village deaths/run 100.25=100.25, community loss
0.0625=0.0625), decision `review_required` on unobserved
metrics only — named, as prereg allowed. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus
input: all 8 --current rows carry top-level anchorCommit,
so they are sweep recorder rows, not runs." Baseline not
re-seeded.

## Metric review (§14)

Distinct-shape count measured the right thing at this
exposure: 10 briefs is enough to see the pool working
(5/6 shapes, max share 30%, old line still rotating) and
identity proves the variety is free. The metric's blind
spot is act-coherence — shape counts passed while
juggle→voice-cracking mismatched; only the sense-read
caught it, which is why §4 sense-testing is a bar and
not garnish. For future voice arms: pair note picks to
brief/act picks by construction, and stage phone/refuse
exposure by policy/fixture if field variety for those
choices ever needs judging (risk-aware never refuses).
Convergence: **converged for the summons beat surface** —
opening/brief/notes varied, truthful, identity exact,
default-ON per frozen rule. Residual: `_showEnd` landing
lines + broadcast commentary pool (named above).

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — contests / voice — ratings-summons
  voice variety (sim-summonsvoice-b): opening pairs, brief,
  and stunt/phone/refuse notes hash-picked from 6-variant
  pools (variant 0 = old verbatim; FNV-1a scholar|day|
  completed-summons count; no RNG/state writes; truthful
  anchors only; stunt note shares brief variant so acts
  match); default-ON, `SUMMONSVOICE=0` exact old; proof
  1180/1180, field GO pooled 16 (10 briefs, distinct
  briefs 1→5, openings 5, stunt notes 5, max share 30%),
  identity 16/16 modulo voice strip incl seq, panel
  zero-delta. Closes the arenafall summons-brief residual.
- [open] 2026-12-06 — contests / voice — `_showEnd`
  landing lines (stunt delivered / phoned in / refused)
  and the broadcast commentary pool are still 1-line
  verbatim pools; same class as sim-summonsvoice-b,
  untouched there. Future voice arm candidate.

## Files

Prereg `sim-summonsvoice-b-prereg.md`; corpora
`perseed-summonsvoice-b-{before,after}/` +
`perseed-summonsvoice-b-confirm-{before,after}/` (32
files); analyses `summonsvoice-b-{pilot,pooled}-
analysis.json`; panel `summonsvoice-b-panel.md` + `.json`
+ `-{before,after}.json.gz`. Code `src/js/contests.js`
(voice pool only); instruments
`scripts/summonsvoice-field-driver-b.js`,
`scripts/analyze-summonsvoice-b.js`,
`scripts/build-summonsvoice-b-panels.js`, proof
`scripts/test-summonsvoice-b.js` 1180/1180. Zero
`table.js`/`hierarchy.js`/`competent.js` changes. No
push/bump/live-verify — coordinator merges --ff-only,
merged locally pending ship.
