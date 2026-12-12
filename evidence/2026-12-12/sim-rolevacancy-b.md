# sim-rolevacancy-b — evidence (vacancy-aware staffing successor)

**Verdict: NO-GO, killed-at-pilot — lever stays opt-in
(`ROLEVACANCY=1` layered on `ROLEFIT=1`), defaults unchanged.**
Prereg `sim-rolevacancy-b-prereg.md` §5 pilot extension missed
on the healer bar again, but the autopsy overturns the
predecessor's mechanism: **the two legs are byte-identical**
(modulo env/mode labels) — treatment healer share **1.6%
(5/313)**, control 1.6% (5/313), every other number identical
too. The +60 vacancy term never fired in the field, not
because the cell was absent — medical persons were 27/313
rolepicks (8.6%), healer unheld in 308/313 picks — but
because **`party_rolepick:healer` was almost never among the
choices offered**: in a post-pilot diagnostic re-run of seed
205104 (the only seed with medical rolepicks; temporary
picker logging, reverted, diagnostic corpus deleted), healer
appeared in **3/40 rolepick menus and 0/27 medical-person
menus**, while scout appeared in 40/40 and talker 39/40. The
role sub-menu splices its five picks in at index 1 in
point/healer/carrier/talker/scout order (party-formal.js
`partyConvoChoices`), so the surviving order is
scout/talker/carrier/healer/point, and the menu trim
(MAXC bound, displacing from the end) eats healer and point
first whenever the sitting menu is long. A picker cannot
promote a choice it was never offered. Confirm band
205109–205116 NOT run (frozen rule). Corpus anchor build
`c9dfc25f3` (base `8ed70fe6b` + prereg `521497b13` + build);
pilot paired 8, risk-aware, 120d death-aware, band
205101–205108, `ROLEFIT=1` both legs, isolation
`TURNPICK=0 ENDFILLER=0 ROLEPICK=0 ACCEPTFLOOR=0
ACCEPTRATION=0` both legs (ACCEPTRATION inert on this base,
recorded pin per prereg §3), sole variable `ROLEVACANCY=0`
vs `=1`, residual 0, validity clean.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | distinct ≥3, max ≤60%, count ≥100, healer ≥8%, coherence ≥70%, guardrails, validity | **5 distinct, 40.9%, 313, coherence 72.2%, guardrails hold, validity clean — healer 1.6%** | **fail → stop** |
| Variety (GO co-bar, pilot read) | distinct ≥3, max ≤60%, count ≥100 | 5, 40.9% (scout 128/313), 313 | would pass |
| Healer (GO co-bar, pilot read) | share ≥8% | **1.6% (5/313), identical both legs** | **fail** |
| Fit-coherence (GO co-bar, pilot read) | ≥70% independent competence-argmax | 72.2% (226/313, missing 0), both legs | would pass |
| Filler share (GO co-bar, pilot read) | ≤ control +3pp | 43.4% (3,110/7,166) = control, +0.0pp | would pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 7=7, second 8=8, wins 8=8, lost 0=0, median 90=90, raise accepted 22=22, deaths 774=774 | pass (identical legs) |
| INSUFFICIENT | treatment rolepick count ≥100 pilot | 313 | not hit |
| COMPLETENESS/COVERAGE | residual 0, census contiguous, env labels exact (rolefit 1/1, rolevacancy 0/1, turnpick/endfiller/rolepick/acceptfloor/acceptration '0' both), 0 instrument errors | clean | pass |
| VALIDITY | capture complete (cap 250,000 per prereg §3) both legs | clean — max sysSayCalls 1,399/seed, no spam seed on this band; cap raise untested by this corpus | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, no confirm spend, no post-hoc
mechanism added on this band. Enablement rule applied as
frozen: `rolefitOn()` and `rolevacancyOn()` stay `=== '1'`
(opt-in); `ROLEVACANCY` inert without `ROLEFIT`
(proof-pinned); ROLEPICK gate untouched. Proof
`scripts/test-rolevacancy-b.js` **96/96** pre- and post-corpus
(gate semantics; continuity-lock pharmacist carrier→healer
under vacancy, dentist occupation-only, tend≥1.3 firefighter,
no-steal when healer held, non-medical not forced, hurt/sick
guard, ans/teach/link:accept never displaced, seen-exclusion,
no RNG, staged encounter-gear fixture geared scholar + party:
medical party member staffed healer in real context with
exactly +60 score effect, raise answered
`link:accept,teach,dlg:more,ans:q_theory:a_aliens,recap`).
Analyzer `--selftest` **36/36** (incl. healer/max-share/
coherence/count/filler/deaths broken controls + rolevacancy/
acceptration/rolefit validity labels). Inherited
`test-rolefit-b.js` **269/269** pre- and post-corpus.

## Role census + healer autopsy (pilot pooled, both legs identical)

Scout 128 (40.9%), carrier 75 (24.0%), point 61 (19.5%),
talker 44 (14.1%), healer 5 (1.6%); total 313. Turn census:
214 distinct kinds, entropy 4.894 bits, sittings 2,177,
turns/sitting 3.29 — identical both legs. Per-person modal
share **81.2% (254/313)** across 38 persons.

Why healer missed — menu trim, not continuity: all 27
medical-person rolepicks landed on one seed (205104: physical
therapy aide Ingrid Vik ×14, paramedic Daniyar Askarov ×13);
**0/27 got healer** (scout 11 / carrier 9 / point 7), healer
unheld in every one. Under ROLEFIT alone the paramedic's
healer score (tend 1.4 → +16, occupation +30, gentle +8 = 54)
already beats his point/carrier stacks (~0–23) decisively,
and the aide's (occupation +30, gentle +8 = 38) beats hers —
continuity was never the binding term for these picks. The
diagnostic re-run of 205104 with temporary picker logging
shows why: the offered choices at rolepick time were e.g.
`goon, party_rolepick:scout, party_rolepick:talker,
party_rolepick:carrier, recap, dlg:subject, leave` — healer
and point trimmed out of the menu before the picker ever saw
them. Across that seed's 40 rolepick menus, offered counts:
scout 40, talker 39, point 23, carrier 20, **healer 3**; in
the 27 medical-person menus, **healer offered 0 times**. The
five healer picks that did land were non-medical persons on
other seeds (mortician ×3, infantry soldier, crossing guard)
— sittings where the menu was short enough for healer to
survive the trim and fit/hash landed it. This also revises
the predecessor autopsy: rolefit's healer 2.9% was likely
trim-bound first and continuity-bound second; the offered-
choice gradient (scout > talker > carrier > point > healer
by splice+trim survival) matches both corpora's role shares
better than fit does. Taxonomy (§14a): **SUBSTRATE-MISSING**
— the engine does not stage the healer choice in the menus
where the lever acts; the vacancy mechanism is proof-verified
but field-untested, not concept-dead. The successor is a
menu fix, own prereg/band: protect the five role sub-menu
picks from trim (or splice them as a block that survives
MAXC) in `src/js/party-formal.js`, then re-test ROLEFIT +
ROLEVACANCY staffing on a fresh band. A policy-side
menu-waiting variant (delay staffing until healer appears)
was considered and rejected for this arm: not the frozen
mechanism, and adding it after seeing pilot numbers on the
same band would be re-scoring.

## Wall numbers (pilot 8, risk-aware, identical both legs)

| | Control (`ROLEFIT=1 ROLEVACANCY=0`) | Treatment (`ROLEFIT=1 ROLEVACANCY=1`) |
|---|---|---|
| National | 7/8 | 7/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (4/4) | 8/8 / 8/8 (4/4) |
| Wins | 8/8 | 8/8 |
| Wave-4 / wave-5 | 8/8 / 6/8 | 8/8 / 6/8 |
| Median survival | 90d | 90d |
| Villages lost | 0/8 | 0/8 |
| Max standing / links | 586 / 5 | 586 / 5 |
| Raise accepted post-first | 22 | 22 |
| Deaths pooled (per run) | 774 (96.8) | 774 (96.8) |

All eight villages won in both legs. Identical legs mean the
guardrails pass trivially and say nothing about vacancy
staffing's cost — that question remains open until healer is
actually offerable.

## Sense-testing

Treatment sitting, medical person, healer unheld (205104
d26, Ingrid Vik, physical therapy aide): `talkOpen "About
that question — What's the kindest thing someone's done for
you out here?"` → `ans:q_kindness:a_tell, recap, silence,
party_role, party_rolepick:carrier`. She is staffed carrier;
healer was not on the menu the picker saw (diagnostic log,
same seed/day shape). d30: `talkOpen Ingrid kicks a stone
along the path beside you. "Can we talk? I miss ordinary
conversation."` → `teach, party_role, dlg:more,
ans:q_first_memory:a_tell, party_rolepick:scout`. The
conversation reads like a person; the staffing does not read
like judgement — the medical aide cycles carrier→scout while
the healer promise sits unmade, because the menu never
offered it. Non-medical not forced: Aria Thompson (musician)
staffed talker d71/d74; Nathan Lee (hvac tech) carrier
d63–68 — vacancy never conscripted anyone, trivially, since
it never fired. Honest inverse: the only healer promises
made went to a mortician, an infantry soldier, and a
crossing guard — whoever happened to be talking when the
menu was short. Refusals pooled 0.

## Village assessment

Both legs: eight wins, eight second links, seven national,
no villages lost, wave-5 faced 6/8. Who thrived: the band
as a whole converted; role staffing was not the binding
constraint on winning here. Who bled: 774 deaths pooled,
identical legs. Blank NOT filled: deliberate healer
staffing. Blank sharpened and re-aimed: the binding
constraint is upstream of the picker — role sub-menu trim in
party-formal.js starves healer (and point) choices in long
menus. Fix that first (src/js arm), then vacancy-aware
staffing gets its first real field test. Registration note:
first worktree registration timed out mid-checkout, reaper
removed the partial tree, re-registered clean on `8ed70fe6b`
(coordinator note, prereg §header).

## Panel + telemetry

Balanced panel (§15) pilot attached (`rolevacancy-b-panel.md`):
decision `review_required` (screen only); every observed
metric delta 0 (identical legs) — table win rate 1→1,
national 0.875→0.875, village deaths/run 96.75→96.75.
Panel is evidence, prereg bars are judge. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus input:
all 8 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline not re-seeded; no
LOUD lines beyond the refusal itself.

## Metric review (§14)

Healer share did its job twice: it killed ROLEFIT, then it
killed this successor — but the second kill exposed that the
metric was measuring menu construction as much as staffing
judgement. Distinct/max-share/coherence again measured
varied, person-stable assignment (81.2% modal) while the
party's healer promise went unmade for a reason no picker
rule can fix. For the successor arm, add an offered-choice
census (rolepick choices offered per menu, by role) as a
co-primary substrate check (§14b contact): a staffing lever
whose target choice is offered <10% of menus cannot pass an
8% share bar regardless of scoring. Convergence:
**killed-at-pilot** for ROLEVACANCY as frozen; rolepick
blank remains open, re-aimed at role sub-menu trim
protection, then vacancy re-test.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / party menu —
  rolevacancy pilot NO-GO (sim-rolevacancy-b): legs
  byte-identical, healer 1.6% (5/313) both legs vs frozen
  ≥8%, variety/coherence/guardrails/validity all pass (5
  distinct, max 40.9%, coherence 72.2%, wins 8/8=8/8).
  Mechanism is menu trim, not continuity: diagnostic seed
  205104 healer offered in 3/40 rolepick menus, 0/27
  medical-person menus (scout 40/40); party-formal splice
  order + MAXC trim eats healer/point first in long menus.
  Medical persons 27/313 picks, 0 got healer, healer unheld
  308/313. ROLEVACANCY (+60 unheld+medical, hp/sick guard)
  proof-verified 96/96 but field-untested; stays opt-in
  layered on ROLEFIT. Successor: protect role sub-menu picks
  from trim in src/js/party-formal.js, then re-test vacancy
  staffing on fresh band; add offered-choice census as
  substrate co-primary. Also revises rolefit autopsy:
  healer miss was trim-bound first, continuity second.

## Files

Prereg `sim-rolevacancy-b-prereg.md`; corpora
`perseed-rolevacancy-b-{before,after}/` (16 files, pilot
only); `rolevacancy-b-pilot-analysis.json`; panel
`rolevacancy-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/rolevacancy-field-driver-b.js` (capture
cap 250,000 both legs per prereg §3),
`scripts/analyze-rolevacancy-b.js`,
`scripts/build-rolevacancy-b-panels.js`, proof
`scripts/test-rolevacancy-b.js` 96/96. Policy change
`scripts/policies/competent.js` ROLEFIT region only
(`rolevacancyOn`/`rolefitMedical`/vacancy term, opt-in);
zero `src/js`, ACCEPTFLOOR region untouched. Heartbeat
stalled >120s under registry-lock load before treatment leg
(noted per coordinator brief; work proceeded, tree
registered/clean). Index clobber struck after both
safe-commits (staged-deleted/MM); repaired via `ls-tree -r |
update-index --add --index-info`, verified clean. No
push/bump/live-verify/merge — coordinator lands. No
[needs-eyes]: policy opt-in, no phone surface changed.
