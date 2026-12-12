# sim-rolefit-b — evidence (person-fit party role assignment)

**Verdict: NO-GO, killed-at-pilot — lever stays opt-in
(`ROLEFIT=1`), default is exact old.** Prereg
`sim-rolefit-b-prereg.md` §5 pilot extension rule missed on the
healer bar, not on variety/coherence/guardrails: treatment
assignment was varied and person-coherent — **5 distinct roles,
max share 40.2% (talker 125/311), count 311, fit-coherence
73.6% (229/311)** vs control **1 distinct, 100% scout (360/360)**
— and every guardrail held (wins 8/8 = 8/8, lost 0 = 0, raise
accepted 29 vs 25), unlike ROLEPICK roulette which breached all
three. But **healer share was 2.9% (9/311), bar ≥8%** — worse
than roulette's 4.0%. Confirm band 201109–201116 NOT run (frozen
rule). Corpus anchor build `1000d4838` (base `9c3cf0f77` + prereg
`7a4ab6f25` + build); pilot paired 8, risk-aware, 120d
death-aware, band 201101–201108,
`TURNPICK=0 ENDFILLER=0 ROLEPICK=0 ACCEPTFLOOR=0` both legs,
sole variable `ROLEFIT=0` vs `=1`, residual 0. One validity
blemish, named below (capture cap on a control seed).

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | distinct ≥3, max ≤60%, count ≥100, healer ≥8%, coherence ≥70%, guardrails hold | **5 distinct, 40.2%, 311, coherence 73.6%, guardrails hold — healer 2.9%** | **fail → stop** |
| Variety (GO co-bar, pilot read) | distinct ≥3, max ≤60%, count ≥100 | 5, 40.2%, 311 | would pass |
| Healer (GO co-bar, pilot read) | share ≥8% | **2.9% (9/311)** | **fail** |
| Fit-coherence (GO co-bar, pilot read) | ≥70% independent competence-argmax | 73.6% (229/311, missing 0) | would pass |
| Filler share (GO co-bar, pilot read) | ≤ control +3pp | 40.3% (2,992/7,418) vs 39.2% (2,858/7,293), +1.1pp | would pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 5 vs 6 (edge), second 8=8, wins 8=8, lost 0=0, median 94 vs 91.5, raise accepted 29 vs 25, deaths 832 vs 807 (+3.1%) | pass |
| INSUFFICIENT | treatment rolepick count ≥100 pilot | 311 | not hit |
| COMPLETENESS/COVERAGE | residual 0, census contiguous, env labels exact (rolefit 0/1, turnpick/endfiller/rolepick/acceptfloor '0' both), 0 instrument errors | clean | pass |
| VALIDITY | capture complete (cap 60,000) both legs | **control seed 201106 sysSay completeness fail**: 150,953 sysSay calls vs 60,000 cap — fight-turn spam ("Kieran's turn" ×11,857 etc., four fighters ~11.8k each) in the control leg; treatment leg complete. Census/events complete both legs; the cap hit is substrate spam, not instrument failure, and re-running the same seed reproduces it deterministically, so no re-run was spent. Validity bar as frozen is NOT clean — recorded, not waived; extension already failed on healer. | **fail (named)** |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, no confirm spend. Enablement rule
applied as frozen: `rolefitOn()` stays `=== '1'` (opt-in);
unset/`=0` = exact old picker; `ROLEFIT=1` supersedes ROLEPICK
rotation when both set (proof-pinned). Proof
`scripts/test-rolefit-b.js` **269/269** pre- and post-corpus
(gate semantics; five staged persons → five fitting roles, stable
30/30 salts each; flat persons stable per vid, diverge within
near-top band; continuity/handover; hurt fighter not point;
ans/teach/link:accept never displaced; seen-exclusion; no-`__fit`
base pick; `=0` exact old splice-order sequence; no RNG; staged
encounter-gear fixture geared scholar + party: `ROLEFIT=1`
sitting `link:accept,teach,dlg:more,ans:q_theory:a_aliens,recap`
— raise answered, second proposal fired — plus real-context
medical person staffed healer). Analyzer `--selftest` **34/34**
(incl. healer-share/coherence/max-share/count/filler/deaths
broken controls). Inherited `test-rolepick-b.js` **93/93**,
`test-acceptfloor-b.js` **1033/1033**, both pre- and post-corpus.
Prereg scoring amended twice pre-corpus at proof stage, recorded
in the prereg itself (continuity +12→+18; critical-hp point
penalty −40→−60) — before any sim ran, bars untouched.

## Role census + healer autopsy (pilot pooled)

Control: scout 360 (100%) — monotony reproduced exactly on this
band. Treatment: talker 125 (40.2%), scout 76 (24.4%), point 59
(19.0%), carrier 42 (13.5%), healer 9 (2.9%); total 311.
Turn census: distinct kinds 183 vs 172, entropy 4.8356 vs
4.7942 bits (+0.041); sittings 2,287 vs 2,281, turns/sitting
3.24 vs 3.20. Per-person modal-role share **85.9% (267/311)** —
the same person usually keeps the same fitting role across
sittings (judgement, not roulette; roulette had no such
stability by construction).

Why healer missed — mechanism, not pool: medical-occupation
persons (paramedic/pharmacist/dentist/veterinarian) accounted
for **30/311 treatment rolepicks (9.6%)** but only **8** of
those picks assigned healer (the 9th healer pick was a tattoo
artist, tend 0.9). The other 22 went scout 7 / point 7 / talker
6 / carrier 2. Two scoring facts explain it: (1) promise terms
dominate marginal fit — a paramedic already holding scout
(+18 continuity) with healer held by another (−18 handover)
needs healer fit to beat scout by >36, and medical fit
(tend 1.4 → +16, occupation +30) does not clear that once the
first assignment lands elsewhere; the first assignment is
sticky and healer is rarely first. (2) `villagerCompetence`
tend does not recognize pharmacist/dentist (tend 1.0), so their
healer score is occupation-only +30 against talker/carrier
stacks. Talker at 40.2% is the mirror: talker occupations
(musician 43 picks) plus warm-temperament flat persons land
talker and continuity locks it in (one person, gen_cogmv51,
talker 43/43 picks). The picker staffs *a* fitting role
coherently; it does not staff *the party's missing* role —
there is no vacancy term ("nobody holds healer, and you are
the medical one") in the frozen rule. That is the successor
lever, own prereg/band: healer-vacancy priority (unheld healer
+ medical fit overrides continuity), not a bigger re-run and
not a bar edit. Taxonomy (§14a): **mechanism failure on the
healer co-bar** — not concept-dead (variety, coherence, and
all guardrails passed, the exact surfaces roulette failed),
not substrate-missing (medical pool present at 9.6% of picks),
not metric-broken (8% was inside the medical pool share).

## Wall numbers (pilot 8, risk-aware)

| | Control (`ROLEFIT=0`) | Treatment (`ROLEFIT=1`) |
|---|---|---|
| National | 6/8 | 5/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (1/7) | 8/8 / 8/8 (0/8) |
| Wins | 8/8 | 8/8 |
| Wave-4 / wave-5 | 8/8 / 6/8 | 8/8 / 6/8 |
| Median survival | 91.5d | 94d |
| Villages lost | 0/8 | 0/8 |
| Max standing / links | 652 / 6 | 705 / 6 |
| Raise accepted post-first | 25 | 29 |
| Deaths pooled (per run) | 807 (100.9) | 832 (104.0) |

All eight villages won in both legs, all second-link-formed;
national −1 is at the guardrail edge (201106/201107-class
regional wins shift), deaths +3.1% inside bar. Fitted staffing
did not cost conversion or lives at pilot scale — the
roulette arm's breaches (wins −2, lost +2, raise −4) did not
recur. That is a pilot read, not a GO: the healer bar killed
the arm before confirm, per frozen rule.

## Sense-testing

Same seed, same person, control vs treatment (201101): control
staffs Elena Petrova (baker) `party_rolepick:scout` on d34,
d35, d36 … every sitting. Treatment staffs her
`party_rolepick:talker` on the same days, every sitting —
warm temperament, flat competences; talker is her fitting
promise and she keeps it. That reads as judgement with a
person in mind. Honestly, though, the repetition itself is
the remaining robotic note: role talk fires nearly every
sitting with the same party member (35 talker picks for one
person on one seed; 43/43 on another), so "staffing" becomes
a daily re-promise of the same promise. The picker fixed
*which* role; *how often* role talk recurs is menu/policy
cadence, a different blank. Healer sense: when healer lands
it lands right — paramedic d69/d71 (201101), pharmacist
d22/d23/d26 (201103), veterinarian d52 (201105) — it just
lands 2.9% of the time while medical people are talked to
9.6% of the time. Refusals pooled 0.

## Village assessment

Both legs: eight wins, eight second links, no villages lost,
wave-5 faced 6/8. Who thrived: treatment 201102 (99d, raise
accepted 5, dentist/pharmacist-class medical picks present).
Who bled: treatment deaths 832 vs 807 pooled (+25) with no
lost village — divergence cost, inside bar. Blank NOT filled:
deliberate healer staffing. Blank sharpened: (1) healer-
vacancy priority successor (above); (2) role-talk cadence —
same promise re-made daily; (3) control-seed fight-turn
sysSay spam (201106, ~47k turn lines) is a substrate finding
for whoever owns fight narration — it caps capture and would
fail any arm's validity bar on this band.

## Panel + telemetry

Balanced panel (§15) pilot attached (`rolefit-b-panel.md`):
decision `review_required` (screen only); table win rate
1→1, national 0.75→0.625, community loss 0→0, village
deaths/run 100.9→104.0 — national/deaths `regression_watch`,
consistent with guardrail-edge reads. Panel is evidence,
prereg bars are judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare tables,
never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." Baseline not re-seeded; no LOUD lines beyond the
refusal itself.

## Metric review (§14)

Distinct/max-share/coherence measured people-like staffing
correctly and the guardrails distinguished fit from roulette:
same variety class as ROLEPICK (40.2% vs 36.0% max) with none
of roulette's guardrail breaches, plus 85.9% per-person modal
stability roulette could not produce. The healer bar did its
job too — it caught that coherent-per-person assignment does
not add up to a staffed party (medical people present, healer
promise mostly unmade or held elsewhere). Coherence at 73.6%
against an independent competence-argmax rule is honest but
not roomy; occupation/temper/promise terms pull ~26% of picks
off competence-top, which is the design working as stated,
not noise. Convergence: **killed-at-pilot** for ROLEFIT as
frozen; rolepick blank remains open, re-aimed at vacancy-aware
staffing (healer first).

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy — rolefit pilot
  NO-GO (sim-rolefit-b): person-fit assignment varied +
  coherent (5 distinct / max 40.2% talker / count 311 /
  coherence 73.6% / per-person modal 85.9% vs control 100%
  scout 360), filler +1.1pp, ALL guardrails held (wins 8/8=8/8,
  lost 0=0, raise 29 vs 25, national 5 vs 6 edge, deaths
  +3.1%) — roulette's breaches did not recur — but healer
  share 2.9% (9/311) vs frozen ≥8% (roulette got 4.0%):
  medical persons were 9.6% of rolepicks yet only 8/30 got
  healer; promise continuity/handover terms (+18/−18) lock
  the first assignment and there is no vacancy term. Lever
  stays opt-in ROLEFIT=1 (supersedes ROLEPICK), isolation
  TURNPICK=0 ENDFILLER=0 ROLEPICK=0 ACCEPTFLOOR=0. Successor:
  vacancy-aware staffing (unheld healer + medical fit overrides
  continuity), own prereg/band. Also: control seed 201106
  fight-turn sysSay spam (~151k calls, cap 60k) fails capture
  validity on this band; role-talk cadence re-promises the
  same role daily (43/43 picks one person).

## Files

Prereg `sim-rolefit-b-prereg.md`; corpora
`perseed-rolefit-b-{before,after}/` (16 files, pilot only);
`rolefit-b-pilot-analysis.json`; panel `rolefit-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Instruments
`scripts/rolefit-field-driver-b.js`,
`scripts/analyze-rolefit-b.js`,
`scripts/build-rolefit-b-panels.js`, proof
`scripts/test-rolefit-b.js` 269/269. Policy change
`scripts/policies/competent.js` rolefit region +
holdConversation `seen.__fit` plumbing only (opt-in); zero
`src/js`, zero party-formal menu order, ACCEPTFLOOR region
untouched. Heartbeat stalled >15–20s under registry-lock load
at start, mid-run, and post-corpus (noted per coordinator
brief; work proceeded, tree registered/clean throughout).
Index clobber struck after both safe-commits (staged-deleted/
MM); repaired via `ls-tree -r | update-index --add
--index-info`, verified clean. No push/bump/live-verify/merge
— coordinator lands. No [needs-eyes]: policy opt-in, no phone
surface changed.
