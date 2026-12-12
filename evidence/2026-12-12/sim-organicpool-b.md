# sim-organicpool-b — evidence (coherence + healer-share pooled-only)

**Verdict: KILLED-AT-PILOT / NO-GO under the frozen bars —
pilot extension failed on exactly one guardrail: people
deaths 51 vs 40 (cap max(40×1.10, 40+5) = 45, breach +6).
No confirm spend, no code change (none was ever in scope).**
Prereg `sim-organicpool-b-prereg.md` (committed `9c8054114`
before corpus; instruments `7e9361c50` + `867b3423f`). Pilot
8 paired seeds 229101–229108 (band fresh: whole-token grep
zero hits across sim/journey preregs, sim-findings, tracker,
lever-claims except this run's own claim), risk-aware, 120d
death-aware win-truncated, **ORGANIC defaults-only substrate
both legs** (`env -i`, driver env allowlist, every substrate
pin absent, labels `null`), sole variable control
`ROLEFIT=0 ROLEVACANCY=0` vs treatment both UNSET (shipped
default-ON spelling), residual 0, validity clean.

Plainly: the key change was not even needed this band —
coherence 70.7% and healer share 18.8% would have passed the
old pilot bars too — mechanism fired cleanly on every
firing bar, pilot composite 20 vs 16 treatment's way, all
eight treatment villages national + won + sat, raise
accepted 26 vs 25 — but §14 binds and the lives guardrail
breached. Fourth consecutive organic band killed at pilot,
fourth different single bar (deaths-total 218, raise 221,
coherence 226, people-deaths 229); this one is a lives bar,
not a composition share, and is reported as a real cost
signal, not waved away (autopsy below). Confirm seeds
229109–229116 NOT run. Pooled organic wall verdict remains
**unresolved**.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Variety (extension) | distinct ≥3, max ≤60%, count ≥50 | 5, 30.8% (scout 159/516), 516 | pass |
| Medical conversion (extension) | ≥70% (0 picks = substrate-absent) | **27/27 (100%)**; control 0/40 | pass |
| Offered census (extension) | ≥90% both legs, overall + medical | **516/516 + 27/27 treatment; 511/511 + 40/40 control** | pass |
| Filler (extension) | ≤ control +3pp | 14.04% vs 14.07%, −0.03pp | pass |
| Healer share (POOLED-ONLY, reported) | ≥8% pooled; does not gate pilot | **18.8% (97/516)**; control 0% (511/511 point) | would pass |
| Fit-coherence (POOLED-ONLY, reported) | ≥70% pooled; does not gate pilot | **70.7% (365/516, missing 0)**; control 62.6% | would pass |
| GUARDRAILS (pilot) | lost ≤+1, median ≥−5d, second ≥−1, people deaths ≤ max(+10%, +5); raise pooled-only | lost 0 vs 1, median 92=92, second 8=8, raise accepted 26 vs 25 (delta +1, not gated) — but people deaths **51 vs 40 (cap 45)** | **FAIL — people deaths** |
| PILOT EXTENSION | firing bars + guardrails + validity | lives guardrail breach | **not met → no confirm** |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (stack `0`/`null`, substrate all `null`, envKeys allowlist), offeredIds on every rolepick, capture complete, 0 instrument errors | clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusal max 1 either leg | pass |

Deaths census (never guardrailed, prereg §5): total 632 vs
586, per-run 79 vs 73.25, player-flagged 20 vs 15, monster
581 vs 546. Proof `scripts/test-organicpool-b.js` **39/39**
pre- and post-corpus; analyzer `--selftest` **62/62** incl.
pilot coherence miss does-not-block, pilot healer miss
does-not-block, pooled coherence miss blocks GO, pooled
healer miss blocks GO, pilot raise drop does-not-block,
pooled raise breach blocks, monster-surge-does-not-block,
people-breach blocks, displacement census exact. Heartbeat
registry lock skipped twice (>120s, start + post-panel
retry), noted, work not blocked. Index clobber after every
safe-commit (incl. MM variant); repaired via `git ls-tree -r
HEAD -- <paths> | git update-index --add --index-info`,
verified clean each time; commits correct.

People-deaths autopsy: per-seed treatment−control deltas
+3, 0, +6, +4, −2, −2, +3, −1 (= +11) — not one seed:
229103 1→7 (contest 2, monster 3, the wild 2), 229104 5→9
(alien 4, contest 2), 229101 4→7, 229107 13→16 (control
village-lost d61 regional; treatment won d92 national —
31 more days at risk on that seed). Exposure: treatment
village-days 755 vs control 713 (all 8 treatment villages
survived to win; control lost one early); people deaths
per 100 village-days still higher treatment-side (6.75 vs
5.61), so exposure explains part, not all. Cause shift:
alien 5 vs 1, contest 7 vs 1, monster 11 vs 8, a stranger
3 vs 0, The Redactor 2 vs 0 — endgame-flavoured causes,
consistent with wave-5 faced 3 vs 1 and wins 8 vs 7;
starvation 0 vs 4 and arena 1 vs 4 moved treatment's way.
Whether deliberate staffing genuinely costs lives in
ordinary villages or this is band perturbation at n=8 with
an exposure confound cannot be separated at pilot scale —
that is exactly what pooled judging would have answered.

Coherence by chosen role (descriptive): carrier 86/86
(100%), scout 144/159 (90.6%), talker 41/71 (57.7%), point
55/103 (53.4%), healer 39/97 (40.2% — most healer picks are
non-medical fit/vacancy judgements the competence-argmax
rule scores incoherent; medical conversion is 27/27).
Modal share 96.1% (496/516, 56 persons): roles stick.

## Staffing census (pilot, ORGANIC)

Treatment: scout 159 (30.8%), point 103 (20.0%), healer 97
(18.8%), carrier 86 (16.7%), talker 71 (13.8%); total 516.
Control: point 511 (100%). Per-person modal share treatment
**96.1% (496/516)** across 56 persons. Medical conversion
27/27; 70 healer picks went to non-medical persons.
Sittings 2,322 vs 2,168; turns 5,492 vs 4,961. Healer
share sequence across organic bands 34.0% → 17.6% → 10.4%
→ 18.8% and coherence 96.5% → 73.8% → 66.0% → 70.7%
(separate-band context, never pooled): both swung back up
this band, conversion/offered/variety/modal held a fourth
time.

## Raise-displacement census (pilot, post-first, both legs)

| | Control | Treatment |
|---|---|---|
| Raise staged | 31 | 31 |
| Seated-raise sittings | 42 | 40 |
| Offered menus with `link:accept` | 54 | 56 |
| Accept turns / raise accepted | 25 / 25 | 26 / 26 |
| Decline turns / refused | 0 / 0 | 0 / 0 |
| Expired | 6 | 4 |
| Pending-raise turns | 119 | 89 |
| — `link:accept` | 25 (21.0%) | 26 (29.2%) |
| — `party_rolepick:*` | 5 (4.2%) | 6 (6.7%) |
| — filler (recap/silence/menu:more) | 41 (34.5%) | 23 (25.8%) |
| — other verbs | 48 (40.3%) | 34 (38.2%) |
| Pending-raise offer menus (with accept) | 213 (54) | 171 (56) |

Reading (pre-registered descriptive rule): **no-raise-drop**
— accepted delta +1. Per-seed accepted deltas: 0, 0, 0, +1,
+2, −2, 0, 0 (corr accepted~seated 0.85, accepted~offered
0.95, accepted~pending-rolepick 0.45, n=8, descriptive).
Pending-raise rolepicks remain rare (6 vs 5); the 221-band
displacement hypothesis again did not replicate at pilot
scale. The pending-raise bulk is one seed (229107: 61 of 89
treatment pending turns, the village that control lost).

## Wall numbers (pilot 8, risk-aware, ORGANIC defaults-only)

| | Control (`=0/=0`) | Treatment (unset) |
|---|---|---|
| National | 7/8 | 8/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 7/8 (1/6) | 8/8 / 8/8 (1/7) |
| Wins | 7/8 | 8/8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8/8 / 5/8 / 1/8 | 8/8 / 6/8 / 3/8 |
| Composite C (national+wins+full+wave5faced) | 16 | 20 |
| Full-seat watch | full 1 | full 1, delta 0, watch not flagged |
| Median survival | 92d | 92d |
| Villages lost | 1/8 | 0/8 |
| Max standing / links | 661 / 7 | 711 / 5 |
| Raise accepted post-first | 25 | 26 |
| Deaths total (per run) | 586 (73.25) | 632 (79) |
| People deaths (per run) | 40 (5) | 51 (6.375) |
| Monster deaths (census) | 546 | 581 |
| Player-flagged deaths | 15 | 20 |

Pilot only — composite 20 vs 16 is NOT the pooled judge:
national/wins/sat/wave-5-faced/lost moved treatment's way,
full seats equal, median equal, people deaths moved
control's way by enough to kill extension. Ordinary
defaults-only villages again reached national 7–8/8, wins
7–8/8, table sat 7–8/8 both legs; full seats 1/8 both legs
this band (treatment full-seat sequence 0/8, 0/8, 2/8, 1/8
across organic bands — separate-band context).

## Sense-testing

Paired same seed/person/day, identical offered menu:
229101 d16, esl teacher `adaeze_nwosu` — control **point**,
treatment **talker** (menu `recap, party_rolepick:point,
party_rolepick:healer, party_rolepick:carrier,
party_rolepick:talker, party_rolepick:scout, leave`).
229102 d15, musician `aria_thompson` — control point,
treatment talker, repeated d16 same person/role. 229105
d17, taxi driver `gen_o89jx60` — control point, treatment
scout, repeated d19. 229107 d13, appliance repair tech
`gen_dht0zqi` — control point, treatment **healer**
(non-medical healer pick: fit/vacancy judgement, not a
rubber stamp). 229108 d9, hvac tech `gen_hc9kz6v` — control
point, treatment carrier. Staffing reads as judgement with
continuity (modal 96.1%); control counterpoint unchanged:
point 511/511. System voice verbatim (229101 treatment):
d6 "◈ The Records: The village drew first blood: Lockpick
is dead. It is written."; d9 "📺 WAVE LEDGER — wave 1 is
halfway there (3/5 kills — the ledger counts kills only,
not near-misses)." — sensical, no incoherence found.
Pending-raise sittings: no robotic repetition beyond menu
paging both legs share; refusals max 1/seed-day either leg.

## Village assessment

No treatment village was lost; control lost 229107 (d61,
regional, 13 people deaths incl. starvation 4 + sickness 4
— same seed under treatment won d92, national, wave 5, but
bled 16 people deaths, the largest treatment contributor).
Who thrived: national 8/8, wins 8/8, sat 8/8, wave-5 faced
3, lost 0, raise throughput held. Who bled: people deaths
51 vs 40 across four seeds up, two down, causes shifted to
alien/contest/stranger/Redactor — the endgame treatment
villages reach more often. Blank filled: pooled-only
coherence/healer judging is instrumented and proven
(selftest broken controls), and this band shows those bars
swinging back above threshold organically. Blank remaining:
the pooled wall verdict, now blocked by a lives guardrail
at pilot; whether the people-deaths excess is a real
staffing cost, exposure (755 vs 713 village-days), or
band noise.

## Panel + telemetry

Balanced panel (§15) pilot attached (`organicpool-b-panel.md`):
decision `review_required` (screen only, compare exit 2 as
expected for review); table win rate 0.875→1, national
0.875→1, village deaths/run 73.25→79 (`regression_watch` —
monster-inclusive total, definition named), community loss
0.125→0. Panel is evidence, prereg bars are judge.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing
recorder-corpus input: all 8 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs.
Recorder corpora are compared with sweep-compare tables,
never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from
these files." Baseline not rolled/re-seeded; no LOUD lines
beyond the refusal.

## Metric review (§14)

Pooled-only coherence/healer judging was not stress-tested
this band (both pilot values passed the old bars: 70.7% /
18.8%) but the instrument now proves the gate shape, and
the four-band sequence (coherence 96.5→73.8→66.0→70.7,
healer 34.0→17.6→10.4→18.8, conversion/offered/variety/
modal holding throughout) confirms those shares swing with
pool composition while the mechanism itself does not. The
binding miss moved a fourth time, to people deaths — a
lives guardrail with an exposure confound (treatment
villages live longer and face more endgame: 755 vs 713
village-days, wave-5 faced 3 vs 1; per-100-days still
6.75 vs 5.61). Classification (§14a): **not
SUBSTRATE-MISSING** (offered 100%, medical cell 27); **not
clean CONCEPT-DEAD** (mechanism clean, pilot composite +4,
national/wins/sat 8/8, lost 0); closest is a
guardrail/lives-cost kill at pilot — deliberate staffing
may genuinely cost lives organically (contest/alien/
stranger causes), which is a real price if it replicates,
and n=8 cannot separate replication from exposure + band
noise. Proposed FOR THE NEXT RUN (never this one; coordinator/
Steve call): either (a) people-deaths guardrail judged
pooled-only at the same per-seed tolerance (cap
max(control×1.10, control+10) over 16; pilot extension on
mechanism-firing bars + lost/median/second/filler), keeping
the lives bar's teeth where exposure averages — the same
pooled-only treatment raise, coherence, and healer already
received; or (b) exposure-adjusted lives bar (people deaths
per 100 village-days) pre-registered as the guardrail
definition; or (c) accept the pilot lives gate as-is and
build on staffing safety before re-running. Convergence:
**killed-at-pilot** for the organic confirm, fourth
consecutive band; mechanism firing organically is
established four times, pooled wall convergence is still
unjudged, and ordinary villages reaching national/wins/sat
at 7–8 of 8 in both legs on every organic band is the
standing convergence-relevant readout — pilot only, never
pooled proof.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / organic confirm
  — sim-organicpool-b pilot (band 229101–229108, ORGANIC
  defaults-only): coherence+healer pooled-only judging
  instrumented/proven but not needed this band (coherence
  70.7%, healer 18.8%, medical 27/27, offered 100%;
  composite pilot 20 vs 16, national/wins/sat 8/8 treatment,
  full 1=1, raise 26 vs 25) — extension FAILED people-deaths
  guardrail (51 vs 40, cap 45; deltas +3,0,+6,+4,−2,−2,+3,−1;
  causes alien 5v1 contest 7v1 stranger 3v0; exposure 755 vs
  713 village-days, per-100d 6.75 vs 5.61) — killed-at-pilot,
  no confirm, no code change. Fourth band, fourth single-bar
  pilot kill. Next: pooled-only or exposure-adjusted lives
  guardrail pre-registered on a fresh band, or staffing-safety
  build; coordinator/Steve call.
- [open] 2026-12-12 — scale wall / full seat — full seats
  1/8 both legs on band 229101–108 (treatment sequence across
  organic bands 0/8, 0/8, 2/8, 1/8); full-seat access
  organically possible but thin, pooled replication still
  unjudged (pilot kills keep blocking confirm spend).

## Files

Prereg `sim-organicpool-b-prereg.md`; pilot corpora
`perseed-organicpool-b-{before,after}/` (16 files);
`organicpool-b-pilot-analysis.json`; panel
`organicpool-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/organicpool-field-driver-b.js`,
`scripts/analyze-organicpool-b.js`,
`scripts/build-organicpool-b-panels.js`, proof
`scripts/test-organicpool-b.js` 39/39, analyzer selftest
62/62. Zero game/policy code change. Commits: prereg
`9c8054114`, instruments `7e9361c50` + `867b3423f`, pilot
corpus+evidence (this commit). No push/bump/live-verify/
merge — coordinator lands.
