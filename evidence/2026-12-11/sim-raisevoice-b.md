# sim-raisevoice-b — evidence (link-raise memory/escalation voice)

**Verdict: GO on the frozen pooled bars** (prereg
`sim-raisevoice-b-prereg.md` §5, pooled 16 paired) —
**default-ON stands** under the frozen enablement rule.
Closes the secondlink raise-repetition blank (204 stagings /
19 distinct / no memory of being ignored). Villagers whose
link-raise expires unanswered now remember it: **201
stagings/leg; distinct lines 20 → 94, max share 16.9% →
4.5%; 93 memory-eligible re-raises, 93/93 memory-worded**
(58 tier-1 after one expiry, 35 tier-2 escalation after ≥2),
truth audit 100%, consecutive-verbatim 0, same-raiser
verbatim repeat 0, **identity 16/16 modulo the voice strip
(incl seq)**, guardrails zero-delta. Pools: memory tier-1 /
tier-2 / refused 6 variants each keyed on the pair's real
`linkRaiseState` record; fresh opener pools widened to 6 per
`how` (variant 0 = old verbatim). One counter added
(`expiredCount`, consecutive expiries since last
accept/refuse; read only by `linkRaiseLine`, grep-confined
to bond-initiation.js). Hash pick, no RNG draws;
`RAISEVOICE=0` exact old pools/pick/state shape.

Pilot 184101–184108: 95 stagings/leg, distinct 17 → 62,
identity 8/8, truth 100% → confirm 184109–184116 ran per
frozen extension rule; judged pooled. Substrate secondlink
§3 both legs, risk-aware, 120d death-aware win-truncated,
sole variable `RAISEVOICE=0` before vs unset after. Base
`60f7b555e`, prereg `91a512bec`, build `6c7f8a93b`
[needs-eyes], instrument repair `d875690c3`, pilot repair
`3f5f44df2` [needs-eyes].

**Instrument-repair disclosure:** first pilot analysis read
0 stagings / identity 0/8 — `npcLinkRaiseTick` stages
internally, bypassing the `Game.stageLinkRaise` wrapper, and
the daily census `pendingRaises` carries the line outside the
prereg strip. Fix (`d875690c3`): stagings derive from tick
pre/post pending sets (prior record + `how` captured in the
tick snapshot; staging writes no record, so the read is the
true prior), strip extended to the daily `pendingRaises`
line (same voice surface), `maxLinks` int fix. Bars
unchanged; pilot corpora discarded and re-run on the same
seeds. **Pilot-repair disclosure:** that pilot was green on
every bar except same-raiser-same-village verbatim repeats
= 2 (global consecutive guard did not cover a villager
repeating their own words after intervening raises) — the
exact blank this arm exists to close. Fix (`3f5f44df2`):
per-pair last-line guard. Bars unchanged, pilot corpora
discarded, pilot re-run GO-shaped (above) before confirm
spend.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | before stagings <40 or memory-eligible <8 | **201 / 93** | not hit |
| VARIETY | stagings equal total+per-seed; distinct ≥1.5×; max share ≤12% and < before; consecutive + same-pair verbatim 0 | 201==201 per-seed equal; **20 → 94**; share **16.9% → 4.5%**; **0 / 0** | pass |
| MEMORY/TRUTH | 100% audit; ≥80% eligible memory-worded; memory lines ≥8; before all fresh | truthBad 0; **93/93 = 100%**; 93; before 201/201 fresh | pass |
| IDENTITY | 16/16 modulo §4 strip incl seq | **16/16** (pilot 8/8) | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | all zero-delta | pass |
| SENSE | distinct lines like people, memory true | below | pass |
| Validity | seed sets, env labels, arm/policy, capture completeness, 0 errors, allFights | clean, sysSays==sysSayCalls all 32 files | pass |

Field exposure honesty: fresh field lines were rumor-pool
only (villagers learn villages by rumor on this substrate,
as secondlink found) and refused-prior re-raises were 0 in
the field (risk-aware never answers, so nothing is ever
refused). Visit / seen-nearby / default widened pools and
the refused-memory pool are staged-proof-only (6/6 variants
each in proof) — stated plainly, same class as
showendvoice's staged-only surfaces.

Proof `scripts/test-raisevoice-b.js` **198/198** pre- and
post-corpus (encounter-gear fixture; staged raises fire all
7 pools until 6/6 variants each, variant 0 old verbatim in
fresh pools, tier numerals exact, legacy no-count record =
tier-1; counter through real verbs — expire→1, expire→2,
decline/accept reset, cooldown still binds, accept still
proposes; `RAISEVOICE=0` exact old pool + no counter write;
0 RNG draws; broken controls — audit catches
memory-without-prior + wrong numeral, `expiredCount`
grep-confined to bond-initiation.js). Analyzer `--selftest`
**6/6** (GO-shaped, verbatim NO-GO, thin INSUFFICIENT,
identity breach, untruthful numeral, memory-without-prior).

## Wall numbers (both legs identical, risk-aware)

National **0/16**, table — (sitting not observed; wins
15/16 lesser road), wins **15/16**, wave-4 16/16, wave-5
5/16, median survival **92.5d**, max 117d, villages lost
1/16, max standing 585, max active links **1**, deaths
1,419 pooled. Same wall shape as secondlink: lesser road
won ~d89–117 at regional scale, national never approached,
link count caps at the one gifted link — 201 raises staged,
0 answered on this surface, final pair records 103 expired
/ 0 accepted / 0 refused. This arm makes no wall claim
beyond reporting it (identity ⇒ cannot move); the
answer-channel blank is arm1's axis, not chased here.

## Sense-testing — raise dialogue (after leg, all 94 distinct read)

Before, the top two lines were 65/201 stagings verbatim:
"Word is Thornfield holds together…" (34), "I've heard good
things about Thornfield…" (31) — and a villager ignored for
the fourth time said them again, word for word. After, the
same history sounds like a person: tier-1 "I raised
Thornfield a while back and never heard back. We should
link with them — we'd be stronger together." / "You never
answered me on Thornfield. I'll say it plain…" / "Weeks ago
I said Stonebridge, and nothing came of it…"; tier-2 "I keep
asking about Thornfield, and it keeps going quiet…" (7) /
"This isn't the first time I've said Thornfield. Or the
second." / "I've raised Stonebridge 4 times now and heard
nothing back." / "Ask me how many times I've raised
Thornfield. Go on." Escalation is pointed but not a nag
script — each variant keeps the proposal itself, names the
village, and claims only the prior asks the record proves
(numerals audited exact, incl. the 3- and 4-time lines).
Fresh rumor openers now rotate through six wordings ("The
word on Ashford is good, and it keeps being good.", "People
say Thornfield shares when it can.") instead of two. No
line claims a visit the lore doesn't support; memory
wording is `how`-neutral. The one sour note is inherited,
not new: the tail sentence is identical on every line by
design (classifier + proposal clarity), so variety lives in
the opener — acceptable, and the opener is where the person
is.

## Village assessment

15/16 won the lesser road d89–117; 1 lost (184114 d88,
standing 190, wave 4, 18 unanswered raises). Who thrived:
184109 (standing 585, wave 5, won d89, 112 deaths — won
expensive), 184115 (460, w5, d100, 21 raises), 184111
(435, w5, d94). Standing pins at exactly 199 on 7/16 seeds
— lesser road wins without national, as ever. Deaths
pooled: expedition 706, villager combat 488, combat 131,
the wild 44. Raises staged 0–28/seed (184112 staged none
and still won d90; 184107 staged 28 and won at 199) —
asking is constant, answering absent on this surface.
Blank filled: raise repetition without memory. Blanks
documented: bond-proposal opener voice, link-decline reply
(one verbatim line), village-link idea lines — untouched,
filed below.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`raisevoice-b-panel.md`): **zero delta on every observed
metric** (win rate 0.9375=0.9375, national 0=0, village
deaths/run 88.6875=88.6875, community loss
0.0625=0.0625), decision `review_required` on unobserved
metrics only. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Distinct + max-share + same-pair-verbatim measured the
right thing, and the same-pair sub-bar earned its keep: it
caught the one defect the global consecutive count hid
(pilot repeats 2 vs global 0) — a villager repeating
themselves is the robotic read, not two villagers coinciding.
Memory-eligible share (93/93) plus the 100% truth audit
kept "sounds like memory" honest against the record. One
limit: distinct counts village-name variants as distinct
lines, so 94 overstates template variety (18 templates in
the field: 6 fresh rumor + 6 tier-1 + 6 tier-2); max-share
(4.5%) is the number that carries the player-facing claim.
Convergence: **converged for the link-raise opener
surface** — varied, remembering, truthful, identity exact,
default-ON per frozen rule.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-11 — bond voice — link raises repeat
  without memory (sim-raisevoice-b): memory/escalation pools
  keyed on the pair's real prior record (tier-1 one expiry,
  tier-2 ≥2 with exact numerals, refused acknowledges the
  no) + fresh opener pools widened to 6/`how` (variant 0
  old), per-pair + global verbatim guards, hash pick no RNG,
  `expiredCount` counter read only by voice; default-ON,
  `RAISEVOICE=0` exact old; proof 198/198, field GO pooled
  16 (201 stagings distinct 20→94, max share 16.9%→4.5%,
  memory 93/93 truth-audited, identity 16/16 modulo voice
  strip incl seq, panel zero-delta). Closes secondlink
  blank 3.
- [open] 2026-12-11 — bond voice — bond-proposal opener,
  link-decline reply ("Not them. Not now." one verbatim
  line), village-link idea lines still verbatim pools; same
  class, untouched here. Future voice arm candidate.

## Files

Prereg `sim-raisevoice-b-prereg.md`; corpora
`perseed-raisevoice-b-{before,after}/` +
`perseed-raisevoice-b-confirm-{before,after}/` (32 files);
analyses `raisevoice-b-{pilot,pooled}-analysis.json`; panel
`raisevoice-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `src/js/bond-initiation.js` (voice only); instruments
`scripts/raisevoice-field-driver-b.js`,
`scripts/analyze-raisevoice-b.js`,
`scripts/build-raisevoice-b-panels.js`, proof
`scripts/test-raisevoice-b.js` 198/198. Zero plan/hunt/
table/hierarchy/competent changes. No push/bump/live-verify
— coordinator merges --ff-only, merged locally pending ship.
