# sim-organicconfirm-b — evidence (organic confirm successor)

**Verdict: KILLED-AT-PILOT / NO-GO under the frozen bars —
pilot extension failed on exactly one guardrail: post-first
raise accepted 26 vs 31 (−5, bar ≥ control −3). No confirm
spend, no code change (none was ever in scope).** Prereg
`sim-organicconfirm-b-prereg.md` (committed `12c895fbb`
before corpus; instruments `725fddd0a`; pilot corpus
`5f982cfb2`). Pilot 8 paired seeds 221101–221108 (band fresh:
whole-token grep zero hits across sim/journey preregs,
sim-findings, tracker, lever-claims except this run's own
claim), risk-aware, 120d death-aware win-truncated,
**ORGANIC defaults-only substrate both legs** (`env -i`,
driver env allowlist, every substrate pin absent, labels
`null`), sole variable control `ROLEFIT=0 ROLEVACANCY=0` vs
treatment both UNSET (shipped default-ON spelling), residual
0, validity clean.

Plainly: the people-only deaths revision worked as designed
(people 44 vs 39 passes exactly at the frozen cap; monster
deaths 506 vs 525 census-only, total 550 vs 564), mechanism
fired organically again, pilot composite moved treatment's
way (15 vs 13) — but §14 binds and the raise-accepted
guardrail missed by 2. The pooled organic wall verdict
remains **unresolved**, now blocked by a raise-throughput
guardrail, not by staffing silence or the deaths definition.
Confirm seeds 221109–221116 NOT run.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Variety | distinct ≥3, max ≤60%, count ≥50 | 5, 25.71% (scout 191/743), 743 | pass |
| Healer | share ≥8% | **17.63% (131/743)**; control 0% (523/523 point) | pass |
| Medical conversion | ≥70% | **84/84 (100%)**; control 0/43 | pass |
| Fit-coherence | ≥70% | **73.76% (548/743, missing 0)**; control 60.8% | pass |
| Offered census | ≥90% both legs, overall + medical | **743/743 + 84/84 treatment; 523/523 + 43/43 control** | pass |
| Filler | ≤ control +3pp | 12.53% vs 12.88%, −0.36pp | pass |
| GUARDRAILS | lost ≤+1, median ≥−5d, raise ≥−3, second ≥−1, people deaths ≤ max(+10%, +5) | lost 0 vs 1, median 94.5 vs 91.5, second 8=8, people deaths **44 vs 39** (cap max(42.9, 44)=44, exact pass) — but raise accepted **26 vs 31 (−5)** | **FAIL — raise** |
| PILOT EXTENSION | all above + validity | mechanism/filler/validity clean, guardrail breach | **not met → no confirm** |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (stack `0`/`null`, substrate all `null`, envKeys allowlist), offeredIds on every rolepick, capture complete, 0 instrument errors | clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusal max 0 treatment / 1 control | pass |

Deaths census (never guardrailed, prereg §5): total 550 vs
564, per-run 68.75 vs 70.5, player-flagged 19=19, monster
506 vs 525. Proof `scripts/test-organicconfirm-b.js`
**39/39** pre- and post-corpus; analyzer `--selftest`
**53/53** incl. monster-surge-does-not-block (pilot +
pooled GO controls) and people-deaths-breach blocks.
Heartbeat registry lock skipped twice (>120s, start +
mid-run retry), noted, work not blocked. Index clobber after
every safe-commit; repaired via `git ls-tree -r HEAD --
<paths> | git update-index --add --index-info`, verified
clean each time; commits correct.

## Staffing census (pilot, ORGANIC)

Treatment: scout 191 (25.7%), point 186 (25.0%), talker 135
(18.2%), healer 131 (17.6%), carrier 100 (13.5%); total 743.
Control: point 523 (100%). Per-person modal share treatment
**91.5% (680/743)** across 52 persons — roles stick.
Medical conversion 84/84; 47 healer picks went to
non-medical persons (fit/continuity, not conscription).
Sittings 2,324 vs 2,155; turns 5,715 vs 4,983. Healer share
(17.6%) matches the shaped stackflip figure (17.7%) and is
half the predecessor organic pilot's 34.0% — separate-band
context only: medical picks were 84/743 (11%) here vs
163/576 (28%) there; the sitting pool's composition swings
band to band, the conversion (100% both) does not.

## Wall numbers (pilot 8, risk-aware, ORGANIC defaults-only)

| | Control (`=0/=0`) | Treatment (unset) |
|---|---|---|
| National | 6/8 | 5/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 7/8 (0/7) | 8/8 / 8/8 (0/8) |
| Wins | 7/8 | 8/8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8/8 / 1/8 / 0/8 | 8/8 / 6/8 / 2/8 |
| Composite C (national+wins+full+wave5faced) | 13 | 15 |
| Full-seat watch | full 0 | full 0, delta 0, watch not flagged (frozen rule); scarcity both legs named below |
| Median survival | 91.5d | 94.5d |
| Villages lost | 1/8 | 0/8 |
| Max standing / links | 550 / 6 | 485 / 6 |
| Raise accepted post-first | 31 | 26 |
| Deaths total (per run) | 564 (70.5) | 550 (68.75) |
| People deaths (per run) | 39 (4.875) | 44 (5.5) |
| Monster deaths (census) | 525 | 506 |
| Player-flagged deaths | 19 | 19 |

Pilot only — composite 15 vs 13 is NOT the pooled judge:
wins/sat/wave-5/lost moved treatment's way, national
(5 vs 6) moved control's way, full seats 0=0. Ordinary
defaults-only villages again reached wins 7–8/8 and table
sat 7–8/8 both legs; lesser seats dominate entirely
(full 0/16 leg-seeds) — full-seat scarcity organically is
now seen on two bands (predecessor treatment 0/8, control
2/8; here 0/8 both), the wall component to watch. Raise
autopsy: accepted drop concentrates in 221108 (0 vs 3,
staged 0 vs 3, max links 2 vs 5) and 221102 (2 vs 5,
staged 2 vs 6); staged overall 32 vs 34, expired 6 vs 3,
seated-raise sittings 39 vs 47 despite more treatment
sittings (2,082 vs 1,913 post-first), offers-with-accept
55 vs 65. Pattern is consistent with staffing conversations
displacing raise seating/acceptance on some seeds, but n=8
divergence cannot prove displacement vs perturbation.

## Sense-testing

Paired same seed/person/day, identical offered menu:
221103 d18, paramedic `fatima_hassan` — control staffed
**point**, treatment **healer** (menu `dlg:react,
party_rolepick:point, party_rolepick:healer,
party_rolepick:carrier, party_rolepick:talker,
party_rolepick:scout, leave`). 221104 d11, physical therapy
aide `gen_200epkh` — control point, treatment healer.
221102 d16, programmer `gen_zvyr83w` — control point,
treatment healer (non-medical healer pick: fit/vacancy
judgement, not a medical rubber stamp). Staffing reads as
judgement: medical 84/84 healer, modal 91.5%, five roles in
real proportions. Control counterpoint unchanged: point
523/523. Refusals: treatment max 0/seed-day, control max 1.

## Village assessment

All eight treatment villages won and sat (lesser seats);
control lost one (221103, village-lost d54, regional, 8
people deaths — same seed under treatment won d89 but bled
14 people deaths, the largest people-deaths contributor and
why that guardrail passed only exactly). Who thrived:
wave-5 unlock 6/8 vs 1/8, faced 2 vs 0, median +3d, lost
0. Who bled: people deaths 44 vs 39, causes mostly
monster (13 vs 9) and the wild (9 vs 11) both legs.
Blank filled: people-only deaths guardrail behaves (monster
activity no longer reads as harm; here it would not have
blocked anyway, total fell). Blank remaining: pooled wall
verdict; whether raise throughput genuinely trades against
staffing conversations; full seats organically (0/8 both).

## Panel + telemetry

Balanced panel (§15) pilot attached
(`organicconfirm-b-panel.md`): decision `review_required`
(screen only, compare exit 2 as expected for review);
table win rate 0.875→1, national 0.75→0.625
(`regression_watch`), village deaths/run 70.5→68.75,
community loss 0.125→0. Panel is evidence, prereg bars are
judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are compared
with sweep-compare tables, never against a run baseline
here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline not rolled/re-seeded;
no LOUD lines beyond the refusal.

## Metric review (§14)

People-only deaths measured lives without counting
monster-kill success as harm, and the exact-cap pass
(44 vs cap 44) shows it still has teeth. The binding miss
moved to raise-accepted: a ±3 guardrail on an n=8 pilot
where two seeds contribute −5 of the −5 (221108 −3, 221102
−3, others net +1) is perturbation-sensitive, yet the
seated-raise/offer counts move the same direction, so
displacement is a live mechanism hypothesis, not pure
noise to wave away. Classification (§14a): **not
SUBSTRATE-MISSING** (offered 100%, medical cell 84);
**not clean CONCEPT-DEAD** (mechanism fires, pilot
composite +2, wins/wave-5/lost treatment's way); closest is
a guardrail/throughput trade-off kill at pilot — the stack
as shipped may tax raise throughput organically, which is a
real cost if it replicates, and this pilot cannot separate
replication from band noise. Proposed FOR THE NEXT RUN
(never this one): either (a) a raise-displacement arm
instrumenting why seated raises fall (menu competition vs
divergence), or (b) a fresh-band pooled-first design with
the raise guardrail judged pooled-only (pilot extension on
mechanism + lives guardrails), pre-registered as such.
Convergence: **killed-at-pilot** for the organic confirm,
second consecutive band; mechanism convergence organically
is established twice, pooled wall convergence is still
unjudged, and full-seat scarcity (0/8 treatment twice) is
the component most likely to cap any future composite.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / organic confirm
  — sim-organicconfirm-b pilot (band 221101–221108, ORGANIC
  defaults-only): mechanism fires again (healer 17.6%,
  medical 84/84, coherence 73.8%, offered 100%; wins 8 vs 7,
  wave-5 unlock 6 vs 1, composite pilot 15 vs 13, people
  deaths 44 vs 39 exact-cap pass, monster 506 vs 525 census)
  but extension FAILED raise-accepted guardrail (26 vs 31,
  bar ≥−3; concentrated 221108 0 vs 3 + 221102 2 vs 5;
  seated raises 39 vs 47 despite more sittings) —
  killed-at-pilot, no confirm, no code change. Next: raise-
  displacement instrumentation or pooled-only raise guardrail
  pre-registered on a fresh band.
- [open] 2026-12-12 — scale wall / full seat — full seats
  0/8 both legs on band 221101–108 and 0/8 treatment on
  218101–108: ordinary villages win lesser seats, full seat
  organically scarce; composite gains must come from
  national/wins/wave-5-faced unless full-seat access moves.

## Files

Prereg `sim-organicconfirm-b-prereg.md`; pilot corpora
`perseed-organicconfirm-b-{before,after}/` (16 files);
`organicconfirm-b-pilot-analysis.json`; panel
`organicconfirm-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/organicconfirm-field-driver-b.js`,
`scripts/analyze-organicconfirm-b.js`,
`scripts/build-organicconfirm-b-panels.js`, proof
`scripts/test-organicconfirm-b.js` 39/39, analyzer selftest
53/53. Zero game/policy code change. Commits: prereg
`12c895fbb`, instruments `725fddd0a`, pilot corpus
`5f982cfb2`. No push/bump/live-verify/merge — coordinator
lands.
