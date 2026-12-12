# sim-bondflip-b — evidence (bondvoice2 outcome-equivalence re-prereg)

**Verdict: GO (pooled 16 paired) — flipped default-ON**
(`bondVoice2On()` now `!== '0'`; unset/`=1` widened pools,
`BONDVOICE2=0` exact old) under the frozen enablement rule
(prereg `sim-bondflip-b-prereg.md` §1/§5), commit `[needs-eyes]`.
This closes the bondvoice2 finding: the voice widening that was
METRIC-BROKEN under byte identity passes cleanly under
outcome-equivalence bars on the talkflip base. Pilot 190101–190108
extension met (stagings 40 control / 34 treatment, distinct 3→6,
max share 40.0%→20.6%, consecutive-verbatim 6→0, national 8/8
both, deaths down); confirm 190109–190116 ran; judged pooled.
Sole variable `BONDVOICE2=0` vs `=1`, risk-aware, 120d
death-aware win-truncated, talk/raiser default-ON, turnpick
opt-in (exact old picker) substrate.

**Pooled variety:** bond stagings **60 control / 54 treatment**
(ratio 0.90, inside [0.5×, 2.0×]; not required equal — ledger
coupling), distinct lines **3 → 7** (6 fresh + 1 refused-memory),
max share **36.7% → 22.2%**, consecutive-verbatim **9 → 0**,
same-speaker consecutive **0**, truth audit **100%** (0 bad).
Identity modulo voice strip **10/16** — diagnostic only, exactly
the known ledger mechanism (6 seeds diverge after a fresh wording
is spoken where a verbatim repeat would have been ledger-blocked;
10 seeds byte-identical modulo strip). Under the old identity bar
this same corpus would read NO-GO; under outcome equivalence the
diverged seeds land inside every frozen delta (below).

**Field exposure (the talkflip question):** refused-memory
**staged in the field once** — seed 190116, prior refusal recorded
d29, re-ask d78: "I asked once and you said no. I'm asking again —
stick with me?" — truthful, memory-worded, the only
memory-eligible staging pooled (1/1). Bond accepts 3 control /
4 treatment; bond declines 0 both. **Link-decline replies staged
0 in both legs pooled** — not because talk is absent (scholar
holds conversations, raises answered, national 14/16) but because
the competent policy never chooses "Not them. Not now."; it
accepts raises. Decline pool remains **staged-proof-only**,
stated plainly, not claimed as field variety (prereg §5 scoped
this; a decline field claim needs a policy/player who sometimes
says no — a Steve-call surface, not this arm).

## Frozen bars (pooled 16)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | stagings ≥30/leg | 60 / 54 | not hit |
| VARIETY | distinct ≥5 & ≥1.5×; share ≤40% & < control; consec + same-speaker 0; stagings ratio [0.5,2] | 3→7; 36.7%→22.2%; 9→0, 0; ratio 0.90 | pass |
| DECLINE | ≥8 field or staged-proof-only | 0 both legs | staged-proof-only |
| TRUTH | 100% audit | truthBad 0; memory 1/1 truthful | pass |
| GUARDRAILS | national/second/wins ≥ −1, lost ≤ +1, median ≥ −5d, wave5 ≥ −1, full ≥ −2, deaths ≤ +10% | national 14=14, second 16=16, wins 15→16, lost 0=0, median 91.5=91.5, wave5 10→9 (−1 edge), full 2=2, deaths 1376→1384 (+0.6%) | pass |
| IDENTITY | diagnostic only | 10/16 modulo strip | n/a |
| SENSE | distinct lines like people; refusal ≤2/seed-day | below; refusals 0 | pass |
| Validity | labels, capture cap 60000, 0 errors, allFights, table fields | clean all 32 | pass |

Proof `scripts/test-bondflip-b.js` **137/137** pre-corpus (gate
opt-in) and post-flip (gate default-on; encounter-gear fixture;
pools 6/6/6 through real verbs, truth, mechanics, 0 RNG, `=0`
exact old, driver guard refusals, broken controls, confinement).
Inherited `test-bondvoice2-b.js` **132/132** post-flip (gate
assertions encoding opt-in updated — flip audit, nothing else).
Analyzer `--selftest` **8/8** (incl. identity-divergence-still-GO
and deaths/national breach NO-GO controls).

## Wall numbers (pooled 16, both legs, risk-aware)

| | Control (`=0`) | Treatment (`=1`) |
|---|---|---|
| National | 14/16 | 14/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 15/16 (2/13) | 16/16 / 16/16 (2/14) |
| Wins | 15/16 | 16/16 |
| Wave-4 / wave-5 | 16/16 / 10/16 | 16/16 / 9/16 |
| Median / max survival | 91.5d / 120d | 91.5d / 101d |
| Villages lost | 0/16 | 0/16 |
| Max standing / links | 686 / 7 | 775 / 7 |
| Deaths pooled (per run) | 1376 (86.0) | 1384 (86.5) |

Diverged-seed honesty: 190101 is the big mover (control unwon at
120d, standing 686, offered-not-sat, deaths 162; treatment won
d99 lesser, deaths 139) and 190112 trades lesser→full with deaths
68→97 — ledger resampling, both directions, net inside deltas.
This arm makes no wall claim; it removes a verbatim-repeat
surface at measured outcome equivalence. Organic convergence
picture unchanged by this arm (national 14/16 both legs is the
talkflip substrate, not a bond-voice effect).

## Sense-testing — bond dialogue (treatment, all 7 distinct read)

Before, 60 stagings rotated 3 sentences, one line carrying 36.7%
and back-to-back verbatim repeats 9 times. After, the ask sounds
like a person choosing words: "I keep thinking we look out for
each other anyway. Make it real? Stick with me." (12) / "When it
goes bad out there, I want us answering for each other. Bond with
me?" (9) / "No speeches. You're who I want at my back. Will you
be bonded with me?" (8), alongside the three originals — and
once, truthfully, "I asked once and you said no. I'm asking again
— stick with me?" No line claims a name, numeral, or prior ask it
cannot prove. Accept reply is still one verbatim line
("Stick together, then." ×4 treatment) — residual below.

## Village assessment

15–16/16 won, 14/16 national, nobody lost a village either leg;
the two regional-stall seeds (190110, 190113) stalled identically
both legs. Bond asking is constant (1–9 stagings/seed), answering
rare (3–4 accepts pooled) — proposals mostly expire and the same
villager re-asks, which is exactly the repetition now widened.
Who thrived: 190101 treatment (won d99 after control stalled),
190112 treatment (full seat). Blank filled: bond/decline voice
default-ON. Blanks documented: decline pool never field-spoken
(policy never declines a raise); accept-bond reply + link-accept
pools still verbatim.

## Panel + telemetry

Balanced panel (§15) pooled attached (`bondflip-b-panel.md`):
win rate 0.9375→1.0 (change_watch), national 0.875=0.875,
village deaths/run 86→86.5 (regression_watch, +0.6% — inside the
frozen +10% deaths bar; panel is evidence, prereg bars judge),
community loss 0=0, decision `review_required` on unobserved
metrics. Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing recorder-corpus
input: all 16 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Outcome-equivalence judged the right thing where identity could
not: variety + truth moved cleanly, guardrails (incl. the new
deaths ≤+10% bar, named from turnpick's +30% deaths cost signal)
held with margin except wave5 at the −1 edge. Identity as
diagnostic (10/16) correctly predicted divergence without
vetoing a benign voice change. Decline floor correctly refused a
field claim at 0 stagings. Convergence: **converged** for this
surface (bond-opener voice default-ON); decline surface parked
staged-proof-only until a decliner exists.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-11 — bond voice — bondvoice2 re-judged GO
  pooled 16 on talkflip base under outcome-equivalence bars
  (sim-bondflip-b): distinct 3→7, share 36.7%→22.2%,
  consec-verbatim 9→0, truth 100%, national 14/16 both, deaths
  +0.6%; flipped default-ON (`BONDVOICE2=0` exact old)
  [needs-eyes]. Refused-memory field-staged once truthfully
  (190116). Closes the bondvoice2 METRIC-BROKEN finding.
- [open] 2026-12-11 — bond voice — link-decline pool (6) still
  staged-proof-only: 0 field declines pooled 16 because the
  competent policy never declines a raise. Field claim needs a
  sometimes-says-no policy/player path (steve-call if decline
  variety should be player-visible-tested).
- [open] 2026-12-11 — bond voice — `acceptBondProposal` reply
  (1 verbatim line, ×4 treatment pooled) and `linkAcceptLine`
  pools (2/`how`) still verbatim; same ledger-coupling caution,
  judge any widening on outcome-equivalence bars, not identity.

## Files

Prereg `sim-bondflip-b-prereg.md`; corpora
`perseed-bondflip-b-{before,after}/` (32 files); analyses
`bondflip-b-{pilot,pooled}-analysis.json`; panel
`bondflip-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `src/js/bond-initiation.js` (gate flip only); instruments
`scripts/bondflip-field-driver-b.js`,
`scripts/analyze-bondflip-b.js`,
`scripts/build-bondflip-b-panels.js`, proof
`scripts/test-bondflip-b.js` 137/137, inherited
`test-bondvoice2-b.js` 132/132. Zero policy/win-plan/table/
hierarchy changes. No push/bump/live-verify — coordinator merges
--ff-only, merged locally pending ship.
