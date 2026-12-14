# sim-acceptvoice-b — evidence (accept-reply voice widening)

**Verdict: GO (pooled 16 paired) — flipped default-ON**
(`acceptVoiceOn()` now `!== '0'`; unset/`=1` widened pools,
`ACCEPTVOICE=0` exact old) under the frozen enablement rule
(prereg `sim-acceptvoice-b-prereg.md` §1/§5), commit `[needs-eyes]`.
This closes the bondflip residual: `acceptBondProposal` reply
1→6 lines and `linkAcceptLine` pools 2→6 per lore `how`
(pre-existing lines keep their indices; first-unledgered pick with
rotation advancing past the last served index, 0 RNG). Pilot
193101–193108 extension met (link accepts 38/38, distinct templates
2→6, max share 55.3%→21.1%, truth 100%, wall identical); confirm
193109–193116 ran; judged pooled. Sole variable `ACCEPTVOICE=0`
vs `=1`, risk-aware, 120d death-aware win-truncated, BONDVOICE2
default-ON unset both legs.

**Pooled link variety:** link accepts **66 control / 66 treatment**
(ratio 1.0; all lore `how='told'` both legs — the field only ever
stages told raises on this substrate), distinct templates **2 → 6**,
max share **57.6% → 24.2%**, consecutive-verbatim **0**,
same-speaker consecutive **0**, truth audit **100%** (0 bad).
Identity modulo voice strip **16/16** — diagnostic only; here it
held outright because link-accept lines embed the village name, so
exact ledger repeats were already rare (the raisevoice escape,
unlike nameless bond openers). Wall numbers are byte-identical
both legs (below): variety at zero measured outcome cost.

**Bond-accept surface: staged-proof-only, stated plainly.**
Bond accepts **5 control / 5 treatment pooled**, below the frozen
8 floor, so no field-variety claim (prereg §3/§5 named this in
advance). All 5 treatment accepts served pool[0] ("Stick together,
then.") — each was the first bond accept of its run, where rotation
starts at index 0, and no run staged a second. The widened pool is
proven staged (proof: all 6 variants through the real
`acceptBondProposal` verb, consec-verbatim 0), but a player on this
substrate still hears the old line first; variety only appears
from a run's second bond accept. Not claimed as field variety.

## Frozen bars (pooled 16)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | link accepts ≥30/leg | 66 / 66 | not hit |
| LINK VARIETY | distinct ≥5 & > control; share ≤40% & < control; consec + same-speaker 0; count ratio [0.5,2] | 2→6; 57.6%→24.2%; 0/0; ratio 1.0 | pass |
| BOND VARIETY | ≥8 field or staged-proof-only | 5 treatment, all pool[0] | staged-proof-only |
| TRUTH | 100% audit | truthBad 0 | pass |
| GUARDRAILS | national/second/wins ≥ −1, lost ≤ +1, median ≥ −5d, wave5 ≥ −1, full ≥ −2, deaths ≤ +10% | every delta exactly 0 (below) | pass |
| IDENTITY | diagnostic only | 16/16 modulo strip | n/a |
| SENSE | distinct lines like people; refusal ≤2/seed-day | below; refusals 0 | pass |
| Validity | labels, capture cap 60000, 0 errors, allFights, table fields | clean all 32 | pass |

Proof `scripts/test-acceptvoice-b.js` **367/367** pre-corpus (gate
opt-in) and **366/366** post-flip (gate default-on; encounter-gear
fixture; bond pool 6/6 + link pools 6/6 per how incl. default
through real verbs, truth, mechanics, 0 RNG, `=0` exact old,
broken controls, confinement). Analyzer `--selftest` **9/9**
(incl. variety GO, verbatim/thin/truth NO-GO/INSUFFICIENT,
deaths/national guardrail breach NO-GO, bond-verbatim-at-floor).

## Wall numbers (pooled 16, both legs, risk-aware)

Identical both legs, every number:

| | Control (`=0`) | Treatment (`=1`) |
|---|---|---|
| National | 12/16 | 12/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 13/16 (4/9) | 16/16 / 13/16 (4/9) |
| Wins | 13/16 | 13/16 |
| Wave-4 / wave-5 | 16/16 / 11/16 | 16/16 / 11/16 |
| Median / max survival | 90.5d / 118d | 90.5d / 118d |
| Villages lost | 3/16 | 3/16 |
| Max standing / links | 695 / 6 | 695 / 6 |
| Deaths pooled (per run) | 1574 (98.4) | 1574 (98.4) |

This arm makes no wall claim; it removes a verbatim-repeat
surface at measured outcome equivalence (here, exact identity).
Organic convergence picture unchanged by this arm.

## Sense-testing — accept dialogue (treatment, all 6 distinct read)

Before, 66 link accepts rotated 2 sentences, one carrying 57.6%.
After, the same villager answering twice sounds like a person:
"Good. What I've heard of them, I believe. Go and ask." (16) /
"Good — the word on them is kind. Go and ask." (16) / "Good.
Every word I've heard of them is decent. Ask." (16) / "Then ask.
Their name travels well." (10) / "Good. People speak of them
with respect. Go." (6) / "Ask. What's said of them, I trust."
(2) — each with the carry naming the real pending village
(e.g. d10 Thornfield, d13 Emberhold, d84 The Hungry Road).
Every line claims only secondhand knowledge, which is exactly
the `told` lore that staged it; no name, numeral, or prior event
claimed beyond the carry. Bond-accept widened lines read clean
in staged proof ("Then we watch each other's backs. Properly."
/ "Bonded, then. Whatever comes, we answer together.") but were
never field-spoken beyond pool[0] — stated plainly above.

## Village assessment

13/16 won, 12/16 national, 3 villages lost (193113 d92 national
wave-4, 193114 d65, 193115 d61 regional) — identical both legs.
Link asking/answering is constant (66 accepts pooled, ~4/run);
bond answering rare (5 pooled). Who thrived: 193105 (standing
695, won d95), 193102 (636), 193116 (631). Blank filled:
accept-reply voice default-ON. Blanks documented: bond-accept
field variety unproven (first-accept always pool[0]); link-accept
visit/seen-nearby/default pools field-unspoken (only `told`
stages on this substrate) — staged-proof-only for those hows.

## Panel + telemetry

Balanced panel (§15) pooled attached (`acceptvoice-b-panel.md`):
win rate 0.8125=0.8125, national 0.75=0.75, village deaths/run
98.375=98.375, community loss 0.1875=0.1875 — all
`no_material_signal`, decision `review_required` on unobserved
metrics. Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing recorder-corpus
input: all 8 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Outcome-equivalence judged the right thing; identity (16/16)
agreed here because village-named lines rarely ledger-collide —
the bondflip caution was still correct to freeze, since the
bond-accept surface is nameless and could couple if it ever
staged twice in a run. Per-surface floors worked as designed:
link floor 30 judged a real field claim; bond floor 8 correctly
refused one at 5. Convergence: **converged** for the link-accept
surface; bond-accept + non-told hows parked staged-proof-only
until field frequency rises.

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-11 — accept voice — acceptBondProposal reply
  1→6 and linkAcceptLine pools 2→6 per how (sim-acceptvoice-b):
  pooled 16 GO, link distinct templates 2→6, share 57.6%→24.2%,
  consec-verbatim 0, truth 100%, wall identical both legs,
  identity 16/16; flipped default-ON (`ACCEPTVOICE=0` exact old)
  [needs-eyes]. Closes the bondflip accept-voice residual.
- [open] 2026-12-11 — accept voice — bond-accept pool still
  staged-proof-only in the field: 5 accepts pooled 16, all
  pool[0] (first accept of a run always rotates from index 0;
  no run staged a second). Field variety needs a substrate
  where bond accepts repeat within a run.
- [open] 2026-12-11 — accept voice — link-accept visit /
  seen-nearby / default pools field-unspoken: all 66 pooled
  accepts were lore how='told'. Those pools are staged-proof
  only until villagers raise villages they visited/saw.

## Files

Prereg `sim-acceptvoice-b-prereg.md`; corpora
`perseed-acceptvoice-b-{before,after}{,-confirm}/` (32 files);
analyses `acceptvoice-b-{pilot,pooled}-analysis.json`; panel
`acceptvoice-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code `src/js/bond-initiation.js` (pools + gate); instruments
`scripts/acceptvoice-field-driver-b.js`,
`scripts/analyze-acceptvoice-b.js`,
`scripts/build-acceptvoice-b-panels.js`, proof
`scripts/test-acceptvoice-b.js` 367/367 pre-flip, 366/366
post-flip. Zero policy/win-plan/hierarchy/competent changes.
Master advanced during the run (journey r346 evidence/scripts
only, no src); branch rebased onto it before landing, proof
re-run green. No push/bump/live-verify — coordinator merges
--ff-only, merged locally pending ship.
