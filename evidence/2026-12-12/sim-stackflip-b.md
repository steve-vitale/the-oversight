# sim-stackflip-b — evidence (ROLEFIT+ROLEVACANCY stack enablement confirm)

**Verdict: pooled GO — `ROLEFIT` + `ROLEVACANCY` flipped
default-ON (`!== '0'`; `=0` exact old) in
`scripts/policies/competent.js`, and the flip STANDS:
default-equivalence leg PASS 8/8 (unset ≡ `=1` deep-identical
dropping only env-label keys).** Prereg
`sim-stackflip-b-prereg.md` (committed `d04db0bd1` before
corpus; instruments `6ab8af086`). Pilot extension met,
confirm run, judged pooled 16, band 213101–213116 (fresh:
whole-token grep zero hits across sim/journey preregs,
sim-findings, tracker, lever-claims except this run's own
claim). Paired risk-aware, 120d death-aware, shipped-default
substrate both legs (ROLETRIM/TURNPICK/ENDFILLER/ACCEPTFLOOR/
ACCEPTRATION/ROLEPICK UNSET, labels `null`, `env -i`
discipline), sole variable stack `ROLEFIT=0 ROLEVACANCY=0`
vs `=1/=1`, residual 0, validity clean. The shipped-default
point monoculture (defaulteq 1,184/1,184 point) is gone when
the stack fires: **control 1,046/1,046 point vs treatment
five roles, healer 17.7% (198/1,118), medical-person healer
conversion 115/115 (100%), coherence 91.4%** — with deaths
exactly equal (1,341 = 1,341), wins 16 vs 14, lost 0 vs 2.
Policy-only flip: `competent.js` is not loaded by
`index.html`, no player-visible change, **no `[needs-eyes]`**.

## Frozen bars (pooled 16) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | distinct ≥3, max ≤60%, count ≥100, healer ≥8%, medical conversion ≥70%, coherence ≥70%, offered ≥90% both legs, filler ≤ ctl+3pp, guardrails, validity | **5, 28.2%, 479, healer 12.3% (59/479), conversion 11/11, coherence 85.2%, offered 479/479 + 403/403 (medical 11/11 + 29/29), filler 10.0% vs 12.7%, guardrails hold, validity clean** | **met → confirm** |
| Variety | distinct ≥3, max ≤60%, count ≥200 | 5, 22.5% (scout 251/1,118), 1,118 | pass |
| Healer | share ≥8% | **17.7% (198/1,118)**; control 0% | pass |
| Medical conversion | ≥70% medical picks staffed healer | **115/115 (100%)**; control 0/125 | pass |
| Fit-coherence | ≥70% independent competence-argmax | **91.4% (1,022/1,118, missing 0)**; control 80.8% | pass |
| Offered census (substrate sanity) | healer-offered ≥90% menus + ≥90% medical, BOTH legs | **treatment 1,118/1,118 + 115/115; control 1,046/1,046 + 125/125** (all five roles every menu) | pass |
| Filler share | ≤ control +3pp | 12.6% (1,337/10,619) vs 12.7% (1,269/10,000), −0.1pp | pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 14=14, second 16=16, wins 16 vs 14, lost 0 vs 2, median 91 vs 90 (+1d), raise accepted 53 vs 51, deaths **1,341 vs 1,341 (0.0%)**; village-deaths/run 83.8125 = 83.8125 both definitions, scholar deaths 39 vs 36 reported | pass |
| INSUFFICIENT | treatment count ≥200 pooled | 1,118 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (stack 0/0 vs 1/1, substrate six `null` both), offeredIds on every rolepick containing the pick, capture complete cap 250,000, 0 instrument errors | clean | pass |
| EQUIVALENCE (enablement) | post-flip unset vs `=1` pilot 8 deep-identical dropping only {mode, leg, rolefitEnv, rolevacancyEnv} | **8/8 identical, 0 divergences** (same anchor `a3a0d531d`, no commit between legs) | pass — flip stands |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring. Corpus anchors: pilot
`6ab8af086`, confirm `2e909f180` (pilot-corpus commit;
game/policy code identical between anchors, both legs share
an anchor per seed — named because anchorCommit is inside
the records). A VM restart killed the pilot control leg at
7/8 seeds (uptime 1 min tell); saved seeds verified, seed
213108 re-run alone (deterministic, driver refuses
overwrite), no seed judged twice. Heartbeat registry lock
skipped once (>120s), retried OK. Index clobber struck
after every safe-commit (staged-deleted/MM); repaired via
`git ls-tree -r HEAD -- <paths> | git update-index --add
--index-info`, verified clean each time; commits correct.

Proof `scripts/test-stackflip-b.js` **51/51** pre-corpus
(opt-in spelling), post-corpus, and post-flip (default-ON
spelling detected and pinned: unset/`=1`/`=yes`/`=''` on,
`=0` exact old point monoculture incl. medical fit context;
split-stack inert/locked; no RNG; staged encounter-gear
fixture geared scholar + party on shipped-default substrate:
medical member healer stack-on, point stack-`=0`, raise
answered first). Analyzer `--selftest` **44/44** (incl.
medical-conversion miss, offered miss on control leg,
equivalence divergence with path). Inherited:
`test-roletrim-b.js` 67/67; `test-rolevacancy-b.js`
96/96 pre-flip → **92/92 post-flip** and
`test-rolefit-b.js` 269/269 → **264/264** (gate assertions
updated to default-ON in flip commit `a3a0d531d`; count drop
is the removed unset-equals-old loop cases, `=0` exact-old
cases retained).

## Role census (pooled)

Treatment: scout 251 (22.5%), carrier 249 (22.3%), talker
249 (22.3%), healer 198 (17.7%), point 171 (15.3%); total
1,118. Control: point 1,046 (100%). Per-person modal share
treatment **96.2% (1,076/1,118)** across 114 persons —
people keep their promise role; staffing reads as judgement,
not roulette. Medical conversion 115/115; 83 healer picks
went to non-medical persons (fit/continuity, not
conscription — vacancy term only fires medical+unheld).
Turn census: sittings 4,480 vs 4,277, entropy 5.280 vs
5.041 bits. Note the pilot medical cell was small (11
treatment picks vs 29 control — seating/trajectory
divergence); pooled cell is 115 vs 125, conversion verdict
does not rest on the pilot cell.

## Wall numbers (pooled 16, risk-aware)

| | Control (stack `=0/=0`) | Treatment (stack `=1/=1`) |
|---|---|---|
| National | 14/16 | 14/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 14/16 (2/12) | 16/16 / 16/16 (6/10) |
| Wins | 14/16 | 16/16 |
| Wave-4 / wave-5 | 15/16 / 6/16 | 16/16 / 9/16 |
| Median survival | 90d | 91d |
| Villages lost | 2/16 | 0/16 |
| Max standing / links | 585 / 7 | 732 / 7 |
| Raise accepted post-first | 51 | 53 |
| Deaths pooled (per run) | 1,341 (83.8125) | 1,341 (83.8125) |

Shaped-substrate risk-aware villages (substrate pins on),
not ordinary unshaped play; no organic-convergence claim.
Within that substrate the stack did not merely avoid harm:
the two control losses (213102 d39 regional, 213107 d63)
both won under treatment (d93, d99), table sat 16/16 vs
14/16, full seats 6 vs 2 — named as paired-band movement,
not proof ordinary villages now converge (national flat
14=14 is the honest headline there).

## Sense-testing

Paired same seed/person/day, identical offered menu
(`recap, party_rolepick:point, party_rolepick:healer,
party_rolepick:carrier, party_rolepick:talker,
party_rolepick:scout, leave`): 213101 d13, midwife
`amina_diallo` — control staffed **point**, treatment
staffed **healer** (sitting `ans:q_read:a_honest, party_name,
party_namepick:1, party_role, party_rolepick:healer`).
213104 d25, er nurse `gen_pjra9vb` — control point,
treatment healer, and d26 she keeps healer
(`link:accept, dlg:react, party_role, party_rolepick:healer`,
raise answered inside the same sitting). 213102 d81,
veterinarian `visjoin_74` joins late (`dlg:invite,
party_role, party_rolepick:healer`) with point/carrier/
talker already held — vacancy staffing, no steal.
Non-medical not forced: 83/198 healer picks non-medical via
fit/continuity, modal 96.2% says roles stick to people.
Control counterpoint is the wart defaulteq named: every
sitting reads people-like until the role pick, which is a
point rubber stamp (1,046/1,046). Refusals pooled 0.

## Village assessment

All sixteen treatment villages won and sat; control lost
two. Who thrived: medical party members hold the healer
promise every time they are seated (115/115), and role
assignment stabilized into five staffed promises instead of
one. Who bled: deaths identical in total (1,341 both;
scholar deaths 39 vs 36 — trajectory divergence, inside
every frozen guardrail, panel village-deaths/run delta
exactly 0). Blank filled: ROLEFIT+ROLEVACANCY stack
enablement — the roletrim successor arm. Blank remaining:
none in this chain; default role staffing is now judgement
by default in the competent policy (human players already
saw all five roles via ROLETRIM default-ON). Next blanks
belong to the coordinator's queue (guardform audit was the
sibling arm this run).

## Panel + telemetry

Balanced panel (§15) pooled attached (`stackflip-b-panel.md`):
decision `review_required` (screen only); table win rate
0.875→1 (`change_watch`, interval 0 to 0.3125), national
0.875→0.875, village deaths/run 83.8125→83.8125 (delta 0),
community loss 0.125→0. Panel is evidence, prereg bars are
judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from
these files." Baseline not rolled/re-seeded; no LOUD lines
beyond the refusal.

## Metric review (§14)

Healer share + medical conversion measured deliberate
staffing on the shipped-default substrate, not seating-order
artefacts: offered was 100% both legs (substrate sanity
held — ROLETRIM default really stages all five), so the
only difference between 0/125 and 115/115 medical conversion
is the stack itself, under TURNPICK/ACCEPT/ENDFILLER
defaults roletrim never faced. Conversion at 100% beat the
70% bar discounted from roletrim's 92% — the feared
fit-first non-medical healer lock did not materialize at
pooled scale (continuity keeps a medical healer once
seated, and vacancy fires before a non-medical fit pick
locks the role in these villages). Filler did not move
(−0.1pp; roletrim's +1.9pp was menu displacement, not
staffing). Deaths exactly equal is the cleanest guardrail
read this chain has produced. Convergence: **converged**
for the staffing-stack blank (pooled GO + equivalence 8/8,
default flipped); organic convergence unclaimed — national
flat, shaped substrate.

## Findings (for coordinator to append to sim-findings.md)

- [fixed] 2026-12-12 — conversation policy / role staffing —
  stackflip pooled GO (sim-stackflip-b, band 213101–213116):
  ROLEFIT+ROLEVACANCY on the shipped-default substrate
  (ROLETRIM/TURNPICK/ENDFILLER/ACCEPTFLOOR/ACCEPTRATION
  unset) staffs five roles (healer 17.7%, medical conversion
  115/115, coherence 91.4%, offered 100% both legs, filler
  −0.1pp) vs control 1,046/1,046 point; guardrails hold
  (national 14=14, wins 16 vs 14, lost 0 vs 2, deaths
  1,341=1,341). Both gates flipped default-ON in
  competent.js (policy-only, no needs-eyes), equivalence
  unset≡=1 8/8. Closes the roletrim/defaulteq successor
  blank: default role staffing is judgement, not monoculture.

## Files

Prereg `sim-stackflip-b-prereg.md`; corpora
`perseed-stackflip-b-{before,after}/` (32 files, pooled),
`perseed-stackflip-b-{equiv,equivref}/` (16 files);
`stackflip-b-{pilot,pooled,equiv}-analysis.json`; panel
`stackflip-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/stackflip-field-driver-b.js`,
`scripts/analyze-stackflip-b.js`,
`scripts/build-stackflip-b-panels.js`, proof
`scripts/test-stackflip-b.js` 51/51. Code change
`scripts/policies/competent.js` only (two gate spellings +
comments) plus inherited proof gate assertions; zero
`src/js`, `win-plan.js` untouched. Commits: prereg
`d04db0bd1`, instruments `6ab8af086`, pilot `2e909f180`,
confirm+pooled `c9788787c`, panel `185023120`, flip
`a3a0d531d`, equivalence `4e6036c27`. No push/bump/
live-verify/merge — coordinator lands.
