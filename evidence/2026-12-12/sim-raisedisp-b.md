# sim-raisedisp-b — evidence (raise-displacement + pooled-only raise guardrail)

**Verdict: KILLED-AT-PILOT / NO-GO under the frozen bars —
pilot extension failed on exactly one mechanism bar:
fit-coherence 66.0% (324/491) vs ≥70%. No confirm spend, no
code change (none was ever in scope).** Prereg
`sim-raisedisp-b-prereg.md` (committed `42d8d5929` before
corpus; instruments `4862891ac`). Pilot 8 paired seeds
226101–226108 (band fresh: whole-token grep zero hits across
sim/journey preregs, sim-findings, tracker, lever-claims
except this run's own claim; Loop A bands 223/225 untouched,
`win-plan.js` untouched), risk-aware, 120d death-aware
win-truncated, **ORGANIC defaults-only substrate both legs**
(`env -i`, driver env allowlist, every substrate pin absent,
labels `null`), sole variable control `ROLEFIT=0
ROLEVACANCY=0` vs treatment both UNSET (shipped default-ON
spelling), residual 0, validity clean.

Plainly: the two predecessor killers did not recur — people
deaths 40=40, raise accepted 22=22 (delta 0, and by the
pre-registered key change it could not have gated the pilot
anyway), pilot composite 20 vs 14 treatment's way, full
seats 2 vs 0 — but §14 binds and coherence missed by 4.0pp.
The pooled organic wall verdict remains **unresolved**, now
blocked by a coherence bar, third consecutive band killed at
pilot on a different single bar. Confirm seeds 226109–226116
NOT run.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Variety | distinct ≥3, max ≤60%, count ≥50 | 5, 33.2% (talker 163/491), 491 | pass |
| Healer | share ≥8% | **10.4% (51/491)**; control 0% (444/444 point) | pass |
| Medical conversion | ≥70% | **24/25 (96%)**; control 0/28 | pass |
| Fit-coherence | ≥70% | **66.0% (324/491, missing 0)**; control 57.4% | **FAIL** |
| Offered census | ≥90% both legs, overall + medical | **491/491 + 25/25 treatment; 444/444 + 28/28 control** | pass |
| Filler | ≤ control +3pp | 11.98% vs 13.55%, −1.57pp | pass |
| GUARDRAILS (pilot) | lost ≤+1, median ≥−5d, second ≥−1, people deaths ≤ max(+10%, +5); raise pooled-only, reported not gated | lost 0 vs 1, median 93 vs 95, second 8=8, people deaths **40 vs 40** (cap 45), raise accepted 22 vs 22 (delta 0) | pass |
| PILOT EXTENSION | all above + validity | coherence miss | **not met → no confirm** |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (stack `0`/`null`, substrate all `null`, envKeys allowlist), offeredIds on every rolepick, capture complete, 0 instrument errors | clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusal max ≤1 either leg | pass |

Deaths census (never guardrailed, prereg §5): total 654 vs
656, per-run 81.75 vs 82, player-flagged 16 vs 24, monster
614 vs 616. Proof `scripts/test-raisedisp-b.js` **39/39**
pre- and post-corpus; analyzer `--selftest` **58/58** incl.
pilot-raise-drop-does-not-block, pooled-raise-breach-blocks,
pooled −6 exact-edge passes, displacement census exact,
monster-surge-does-not-block, people-breach blocks. Index
clobber after safe-commits repaired via `git ls-tree -r HEAD
-- <paths> | git update-index --add --index-info`, verified
clean; commits correct.

Coherence autopsy: by chosen role, coherent/total — point
38/51 (74.5%), talker 115/163 (70.6%), carrier 81/130
(62.3%), scout 57/96 (59.4%), healer 33/51 (64.7%). The
analyzer rule is competence-argmax within 0.2, deliberately
not the picker's formula (no occupation/temper/vacancy/
continuity terms); modal share 98.6% (484/491, 51 persons)
says roles stick hard once picked. Predecessor coherence:
96.5% (218 band, healer-heavy pool) and 73.8% (221 band);
this band's pool is talker/carrier-heavy with healer only
10.4% — coherence swings with sitting-pool composition
band to band, same pattern as healer share before it.

## Staffing census (pilot, ORGANIC)

Treatment: talker 163 (33.2%), carrier 130 (26.5%), scout 96
(19.6%), point 51 (10.4%), healer 51 (10.4%); total 491.
Control: point 444 (100%). Per-person modal share treatment
**98.6% (484/491)** across 51 persons. Medical conversion
24/25; 27 healer picks went to non-medical persons.
Sittings 2,354 vs 2,279; turns 5,125 vs 5,070.

## Raise-displacement census (pilot, post-first, both legs)

| | Control | Treatment |
|---|---|---|
| Raise staged | 25 | 24 |
| Seated-raise sittings | 31 | 29 |
| Offered menus with `link:accept` | 47 | 47 |
| Accept turns / raise accepted | 22 / 22 | 22 / 22 |
| Decline turns / refused | 0 / 0 | 0 / 0 |
| Expired | 2 | 2 |
| Pending-raise turns | 80 | 66 |
| — `link:accept` | 22 (27.5%) | 22 (33.3%) |
| — `party_rolepick:*` | 5 (6.3%) | 3 (4.5%) |
| — filler (recap/silence/menu:more) | 34 (42.5%) | 30 (45.5%) |
| — other verbs | 19 (23.8%) | 11 (16.7%) |
| Pending-raise offer menus (with accept) | 137 (47) | 113 (47) |

Reading (pre-registered descriptive rule): **no-raise-drop**
— accepted delta 0, so displacement vs perturbation does not
arise on this band. Per-seed accepted deltas: +1, +1, −1, −1,
0, 0, 0, 0 (226102/226107 up; 226104/226106 down), seated
deltas track them (corr accepted~seated 0.86, accepted~
offered 0.98, accepted~pending-rolepick 0.53, n=8,
descriptive). Rolepicks taken while a raise was pending are
rare both legs (3 vs 5) and did not rise under treatment —
on this band staffing conversations did not eat raise
answers; the dominant pending-raise non-answer is filler/
paging (menu:more 24 of 30 treatment filler), identical in
kind both legs. Predecessor 221 band's −5 did not replicate
at pilot scale here; pooled replication is still unjudged
because coherence killed extension first.

Per-seed (accepted / seated / offered-with-accept):
226101 2/2/4=2/2/4; 226102 2/2/4→3/4/7; 226103 2/2/4=2/2/4;
226104 4/7/9→3/3/6; 226105 3/3/6=3/3/6; 226106 4/8/9→3/7/7;
226107 2/2/4→3/3/6; 226108 3/5/7=3/5/7 (control→treatment).

## Wall numbers (pilot 8, risk-aware, ORGANIC defaults-only)

| | Control (`=0/=0`) | Treatment (unset) |
|---|---|---|
| National | 6/8 | 8/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 7/8 (0/7) | 7/8 / 7/8 (2/5) |
| Wins | 7/8 | 7/8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8/8 / 4/8 / 1/8 | 8/8 / 7/8 / 3/8 |
| Composite C (national+wins+full+wave5faced) | 14 | 20 |
| Full-seat watch | full 0 | full 2, delta +2, watch not flagged |
| Median survival | 95d | 93d |
| Villages lost | 1/8 | 0/8 |
| Max standing / links | 616 / 6 | 577 / 5 |
| Raise accepted post-first | 22 | 22 |
| Deaths total (per run) | 656 (82) | 654 (81.75) |
| People deaths (per run) | 40 (5) | 40 (5) |
| Monster deaths (census) | 616 | 614 |
| Player-flagged deaths | 24 | 16 |

Pilot only — composite 20 vs 14 is NOT the pooled judge:
national/full/wave-5/lost moved treatment's way, wins equal,
median −2d. Ordinary defaults-only villages again reached
wins 7/8 and table sat 7/8 both legs; full seats appeared
organically under treatment (2/8, first treatment full seats
in three organic bands: 0/8, 0/8, now 2/8 — separate-band
context, not pooled).

## Sense-testing

Paired same seed/person/day, identical offered menu:
226101 d19, florist `ines_duarte` — control **point**,
treatment **talker**. 226101 d19, electrician `gen_wzgbn4a`
— control point, treatment **healer** (non-medical healer
pick: fit/vacancy judgement, not a rubber stamp). 226102
d13, pottery instructor `gen_3ib2vlg` — control point,
treatment **carrier**, repeated d16 same person/role.
226102 d15, chef `hannah_kim` — control point, treatment
scout. Staffing reads as judgement with continuity (modal
98.6%); control counterpoint unchanged: point 444/444.
Pending-raise sittings: no robotic repetition beyond menu
paging both legs share; refusals ≤1/seed-day either leg.
System voice samples read sensically (standing/breadth
notices, first-blood records) — no incoherence found.

## Village assessment

No treatment village was lost; control lost 226105 (d63,
regional, 10 people deaths — same seed under treatment won
d93, national, wave 5, 6 people deaths). Treatment's one
non-win, 226108, survived to the 120d horizon national with
3 people deaths (control won d95 but bled 9). Who thrived:
national 8/8, wave-5 unlock 7/8, faced 3, full seats 2,
player-flagged deaths 16 vs 24. Who bled: people deaths
equal at 40, causes monster 12 vs 10, the wild 7 vs 15,
a stranger 5 vs 2. Blank filled: raise displacement is now
instrumented and, on this band, absent — accepted/seated/
offered separable per seed, pending-raise rolepicks rare.
Blanks remaining: pooled wall verdict (third pilot kill,
third different bar); whether coherence ≥70% is a mechanism
bar or a sitting-pool composition readout; full-seat
replication pooled.

## Panel + telemetry

Balanced panel (§15) pilot attached (`raisedisp-b-panel.md`):
decision `review_required` (screen only, compare exit 2 as
expected for review); table win rate 0.875→0.875, national
0.75→1, village deaths/run 82→81.75, community loss
0.125→0. Panel is evidence, prereg bars are judge. Telemetry
vs scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus input:
all 8 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline not rolled/re-seeded;
no LOUD lines beyond the refusal.

## Metric review (§14)

Pooled-only raise judging was not stress-tested this band
(delta 0 at pilot) but the displacement census did its job:
it separated the channels (staged/seated/offered/accepted/
pending-verb split) and showed no drop to explain, with
pending-raise rolepicks rare and not rising — the 221-band
displacement hypothesis neither replicated nor was refuted
pooled. People-only deaths again measured lives cleanly
(40=40, monster census flat). The binding miss moved again:
coherence 66.0% vs 70%, after deaths-total (218) and raise
(221). Three bands, three different single-bar pilot kills,
mechanism otherwise firing and pilot composite treatment's
way twice — the pilot gate as a conjunction of
composition-sensitive bars is now itself the suspect metric:
healer share swung 34.0%→17.6%→10.4% and coherence
96.5%→73.8%→66.0% across bands as the sitting pool's
composition swung, while conversion (100/100/96%), offered
(100% throughout), variety, and modal stickiness held.
Classification (§14a): **not SUBSTRATE-MISSING** (offered
100%, medical cell 25); **not clean CONCEPT-DEAD** (pilot
composite +6, national 8/8, full 2, lost 0); mechanism
share/coherence miss with offered ≥90% = stack mechanism
bar miss in ordinary villages, named as such — with the
composition caveat above. Proposed FOR THE NEXT RUN (never
this one): pre-register coherence as pooled-only or
composition-adjusted (e.g. judged pooled 16, or against the
pool's achievable argmax share), keeping pilot extension on
conversion/offered/variety/healer + lives guardrails — the
same pooled-only treatment raise just received, for the
same two-seed/composition-swing reason; or accept coherence
as a real mechanism defect and build on picker fit. That is
a coordinator/Steve call, not re-scored here. Convergence:
**killed-at-pilot** for the organic confirm, third
consecutive band; mechanism firing organically is
established three times, pooled wall convergence is still
unjudged, and this pilot's wall (national 8/8, full 2/8,
composite 20 vs 14) is the strongest organic pilot yet —
pilot only, never pooled proof.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / organic confirm
  — sim-raisedisp-b pilot (band 226101–226108, ORGANIC
  defaults-only): raise displacement instrumented and absent
  (accepted 22=22, seated 29 vs 31, offered 47=47,
  pending-raise rolepicks 3 vs 5; people deaths 40=40;
  composite pilot 20 vs 14, national 8 vs 6, full 2 vs 0)
  but extension FAILED fit-coherence (66.0% vs ≥70%; healer
  10.4%, medical 24/25, offered 100%) — killed-at-pilot, no
  confirm, no code change. Third band, third single-bar
  pilot kill (deaths-total 218, raise 221, coherence 226);
  coherence/healer share track sitting-pool composition.
  Next: pooled-only or composition-adjusted coherence
  pre-registered on a fresh band, or picker-fit build.
- [open] 2026-12-12 — scale wall / full seat — treatment
  full seats 2/8 on band 226101–108 after 0/8 on both prior
  organic bands; full-seat access organically possible,
  pooled replication still unjudged (pilot kills keep
  blocking confirm spend).

## Files

Prereg `sim-raisedisp-b-prereg.md`; pilot corpora
`perseed-raisedisp-b-{before,after}/` (16 files);
`raisedisp-b-pilot-analysis.json`; panel
`raisedisp-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/raisedisp-field-driver-b.js`,
`scripts/analyze-raisedisp-b.js`,
`scripts/build-raisedisp-b-panels.js`, proof
`scripts/test-raisedisp-b.js` 39/39, analyzer selftest
58/58. Zero game/policy code change. Commits: prereg
`42d8d5929`, instruments `4862891ac`, pilot corpus+evidence
(this commit). No push/bump/live-verify/merge — coordinator
lands.
