# sim-roletrim-b — evidence (role sub-menu trim protection + vacancy re-test)

**Verdict: pooled GO — `ROLETRIM` flipped default-ON
(`!== '0'`; `=0` exact old; browser unset = on).
`ROLEFIT`/`ROLEVACANCY` defaults do NOT flip — both stay
opt-in (`=== '1'`), per frozen enablement rule: this arm
judged menu construction, and the staffing stack's
enablement needs its own pooled verdict as a stack.**
Prereg `sim-roletrim-b-prereg.md`. Pilot extension met
(offered 311/311 + medical 45/45, healer 13.8%), confirm run,
judged pooled 16, band 209101–209116 (fresh: whole-token
grep zero hits across sim/journey preregs, sim-findings,
tracker, lever-claims; 208 journey r349, 206/207 Loop A).
Corpus anchor `0ae207dcc` (base `d0636fe03` + prereg
`0eed49a50` + build `fe9d8f64e` + instrument prefix fix),
paired risk-aware, 120d death-aware, `ROLEFIT=1
ROLEVACANCY=1` both legs, isolation `TURNPICK=0 ENDFILLER=0
ROLEPICK=0 ACCEPTFLOOR=0 ACCEPTRATION=0` both legs, sole
variable `ROLETRIM=0` vs `=1`, residual 0, validity clean.
The menu substrate that starved ROLEVACANCY is fixed:
**healer offered in 544/544 treatment rolepick menus
(100%) and 66/66 medical-person menus, vs 98/611 (16.0%)
and 9/43 (20.9%) control** — and with healer actually
offerable, vacancy staffing finally fired in the field:
healer share **14.2% (77/544)** vs control 3.4% (21/611),
medical-person picks staffed healer **61/66 (92%)** vs
8/43 (19%) control.

## Frozen bars (pooled 16) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | offered ≥90%/≥90% med, distinct ≥3, max ≤60%, count ≥100, healer ≥8%, coherence ≥70%, guardrails, validity | **311/311, 45/45, 5, 29.9%, 311, healer 13.8% (43/311), coherence 79.1%, guardrails hold, validity clean** | **met → confirm** |
| Offered census (GO co-primary) | healer-offered ≥90% menus AND ≥90% medical menus | **544/544 (100%), 66/66 (100%)**; control 98/611 (16.0%), 9/43 (20.9%) | pass |
| Variety | distinct ≥3, max ≤60%, count ≥200 | 5, 32.9% (talker 179/544), 544 | pass |
| Healer | share ≥8% | **14.2% (77/544)**; control 3.4% | pass |
| Fit-coherence | ≥70% independent competence-argmax | **83.3% (453/544, missing 0)**; control 69.2% | pass |
| Filler share | ≤ control +3pp | 43.1% (6,265/14,542) vs 41.2% control, +1.9pp | pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 14=14, second 16=16, wins 15=15, lost 1=1, median 90.5 vs 93.5 (−3d), raise accepted 47 vs 44, deaths 1,353 vs 1,305 (+3.7%) | pass |
| INSUFFICIENT | treatment count ≥200 pooled | 544 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (rolefit 1/1, rolevacancy 1/1, roletrim 0/1, isolation '0' both), offeredIds on every rolepick containing the pick, capture complete cap 250,000, 0 instrument errors | clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring. Proof
`scripts/test-roletrim-b.js` **67/67** pre-corpus (opt-in),
post-corpus, and post-flip (default-ON semantics: unset =
on, `=0` exact old byte-for-byte incl. diagnostic menu
`goon,scout,talker,carrier,recap,dlg:subject,leave` with
healer+point eaten; gate-on block in PARTY_ROLES order;
consequential fixture ans/teach/link:accept/link:decline/
invite_party/ask:others/menu:more/leave none displaced,
menu exceeds MAXC instead; namepick/opener exact old;
nonverbal guard; no RNG; staged encounter-gear fixture
geared scholar + party: pharmacist member staffed healer
on gate-on menu, unofferable gate-off, link:accept answered
first, non-medical not forced). Analyzer `--selftest`
**39/39** (incl. offered-share broken control). Inherited
`test-rolevacancy-b.js` 96/96, `test-rolefit-b.js` 269/269.
[needs-eyes] on build commit: player-visible menu change
(all five roles now show when the role sub-menu is open).

## Role census + offered census (pooled)

Treatment: talker 179 (32.9%), carrier 123 (22.6%), scout
110 (20.2%), healer 77 (14.2%), point 55 (10.1%); total 544.
Control: talker 249 (40.8%), scout 168 (27.5%), point 95
(15.5%), carrier 78 (12.8%), healer 21 (3.4%); total 611.
Offered per role, treatment: all five 544/544. Control:
scout 611, talker 610, point 397, carrier 261, **healer
98** — the splice+trim survival gradient, now measured
directly instead of diagnosed. Per-person modal share
treatment **96.5% (525/544)** across 71 persons vs control
82.2% (502/611): with the full menu staged, people keep
their promise role almost every sitting — staffing reads
as judgement, not roulette. Medical conversion 61/66
treatment; 16 healer picks went to non-medical persons
(continuity/fit, not conscription — vacancy term only
fires medical+unheld). Turn census: sittings 4,444 vs
4,376, entropy 4.756 vs 4.765 bits.

## Wall numbers (pooled 16, risk-aware)

| | Control (`ROLETRIM=0`) | Treatment (`ROLETRIM=1`) |
|---|---|---|
| National | 14/16 | 14/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 15/16 / 15/16 (1/14) | 16/16 / 15/16 (1/14) |
| Wins | 15/16 | 15/16 |
| Wave-4 / wave-5 | 15/16 / 12/16 | 15/16 / 12/16 |
| Median survival | 93.5d | 90.5d |
| Villages lost | 1/16 | 1/16 |
| Max standing / links | 701 / 6 | 845 / 7 |
| Raise accepted post-first | 44 | 47 |
| Deaths pooled (per run) | 1,305 (81.6) | 1,353 (84.6) |

Ordinary villages on this band mostly convert either way;
trim protection did not move the wall (national/wins
identical) and was never priced to — it removes a menu
defect that made a whole role unofferable. Deaths +3.7%
and median −3d sit inside frozen guardrails; panel flags
deaths regression_watch (below), named honestly.

## Sense-testing

Paired same seed/person/day (209101 d33, `meera_reddy`,
dentist): control menu offered `recap, party_rolepick:scout,
party_rolepick:talker, dlg:subject, leave, silence,
party_rolepick:point` → staffed **point**, healer never on
the menu. Treatment menu offered `recap, party_rolepick:point,
party_rolepick:healer, party_rolepick:carrier,
party_rolepick:talker, party_rolepick:scout, leave` →
staffed **healer**. That is the whole arm in one sitting:
the dentist gets the healer promise when the menu shows it.
209102 d83+d86, midwife `gen_ujblz95`: staffed healer both
sittings, all five roles offered both times (one menu
paged, union captured). Control counterpoint 209103 d37,
paramedic `fatima_hassan`: offered scout/talker/point only
→ staffed talker. Non-medical not forced: 16/77 healer
picks non-medical via fit/continuity, modal share 96.5%
says roles stick to people. Refusals pooled 0.

## Village assessment

Fifteen of sixteen villages won in both legs; the lost
seed (209116) lost in both (d32 control, d75 treatment —
treatment village lived 43 days longer before falling).
Who thrived: medical party members finally hold the healer
promise (61/66 medical picks), and role assignment
stabilized (modal 82% → 97%). Who bled: deaths +48 pooled
(+3.7%, inside guardrail, panel regression_watch) — no
mechanism ties menu construction to mortality directly;
trajectory divergence after different staffing is the
honest read, and the frozen guardrail priced exactly this
noise. Blank filled: role sub-menu trim protection.
Blank remaining: ROLEFIT/ROLEVACANCY staffing stack is
still sim-policy opt-in — human players now see all five
roles (default-ON menu), but whether the competent policy
should staff by fit+vacancy by default needs its own
stack enablement verdict. Registration/heartbeat note:
heartbeat stalled on registry lock >120s at prereg time;
a VM restart killed the first control-leg driver at 6/8
seeds — partial leg discarded, corpus re-run from scratch
on the instrument-fix anchor (filename prefix), no seed
judged twice.

## Panel + telemetry

Balanced panel (§15) pooled attached (`roletrim-b-panel.md`):
decision `review_required` (screen only); table win rate
0.9375→0.9375, national 0.875→0.875, village deaths/run
81.6→84.6 (`regression_watch`, interval −3.4 to +8.7 —
named, inside the frozen +10% guardrail). Panel is
evidence, prereg bars are judge. Telemetry vs scale-wall
baseline: **recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 16
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
Baseline not re-seeded; no LOUD lines beyond the refusal.

## Metric review (§14)

Offered-share did exactly the job the rolevacancy metric
review asked for: it separated menu construction (16% →
100% healer-offered) from staffing judgement (healer share
3.4% → 14.2%, medical conversion 19% → 92%), and both
moved together only when the substrate was fixed. Healer
share at 14.2% now sits above the medical pool share
(66/544 = 12.1%) because continuity keeps a medical healer
staffed across sittings — deliberate staffing, not the +60
term firing blindly (modal 96.5%). Filler +1.9pp is the
real cost surface: protecting five role rows displaces
small talk, sittings run slightly longer; inside the +3pp
bar but worth watching if more menu protections stack.
Convergence: **converged** for the trim blank (mechanism
staged 100%, bars pooled GO, default flipped); rolepick
staffing stack enablement remains open as its own arm.

## Findings (for coordinator to append to sim-findings.md)

- [fixed] 2026-12-12 — conversation policy / party menu —
  roletrim pooled GO (sim-roletrim-b, band 209101–209116):
  protecting the five role sub-menu picks from MAXC trim
  stages healer in 544/544 rolepick menus + 66/66 medical
  menus (control 98/611, 9/43); with ROLEFIT+ROLEVACANCY
  both legs healer share 14.2% vs 3.4% control, medical
  conversion 61/66, coherence 83.3%, filler +1.9pp,
  guardrails hold (national 14=14, wins 15=15, deaths
  +3.7%). ROLETRIM flipped default-ON [needs-eyes];
  ROLEFIT/ROLEVACANCY stay opt-in — stack enablement is
  the successor arm. Closes the rolevacancy substrate
  blank; vacancy mechanism field-verified at last.

## Files

Prereg `sim-roletrim-b-prereg.md`; corpora
`perseed-roletrim-b-{before,after}/` (32 files, pooled);
`roletrim-b-pilot-analysis.json`,
`roletrim-b-pooled-analysis.json`; panel
`roletrim-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/roletrim-field-driver-b.js` (offered-
choice census recorder, capture cap 250,000),
`scripts/analyze-roletrim-b.js`,
`scripts/build-roletrim-b-panels.js`, proof
`scripts/test-roletrim-b.js` 67/67. Game change
`src/js/party-formal.js` only (ROLETRIM gate, default-ON
post-GO); zero policy change, `win-plan.js` untouched.
Index clobber struck after safe-commits (staged-deleted/MM);
repaired via `ls-tree -r | update-index --add
--index-info`, verified clean. No push/bump/live-verify/
merge — coordinator lands.
