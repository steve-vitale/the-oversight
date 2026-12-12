# sim-organicpool2-b — evidence (organic staffing pooled confirm, pooled-only judging)

**Verdict: NO-GO pooled 16 under the frozen bars — the pooled
wall verdict is FINALLY JUDGED, and deliberate staffing does
not move ordinary villages on this band: composite 29 vs 33
(national 12 vs 14, wins 14 vs 16, full 1 vs 2, wave5-faced
2 vs 1), villages lost 2 vs 0 (guardrail cap +1). Mechanism
fired cleanly on every pooled bar (coherence 95.8%, healer
29.0%, medical conversion 162/168, offered 100%), people
deaths held (104 vs 103, cap 113.3), raise held (−1). No code
change (none was ever in scope).**
Prereg `sim-organicpool2-b-prereg.md` (committed `cec807066`
before corpus; instruments `e80948f28`). Band shifted
233→**235101–235116** (233 used by journey-landing-r357;
235 whole-token verified unused repo + findings/tracker/live
claims). Pilot 235101–108: **no catastrophic kill** (healer
26.4%, conversion 35/35, offered 100% both legs, people
44 vs 53, wins/national −2 not −3) → confirm 235109–116
spent as pre-registered. Risk-aware, 120d death-aware
win-truncated, **ORGANIC defaults-only both legs** (`env -i`,
allowlist, substrate pins absent, labels `null`), sole
variable control `ROLEFIT=0 ROLEVACANCY=0` vs treatment both
UNSET, residual 0, validity clean pooled.

Plainly: pooled-only judging worked as designed — the pilot
would have died under the old conjunction (lost +2, wins −2,
composite 12 vs 16 at pilot) and confirm would never have
spent, a fifth single-bar pilot kill. Instead pooled 16
judged: the mechanism is real and strong organically, lives
and raise are fine, but the wall moved *backwards* — two
treatment villages were lost outright (235103 d76, 235104
d83; control lost none and won 16/16). That is the answer
four bands of pilot kills never reached.

## Frozen bars (pooled 16) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Pilot catastrophic kill | healer<5% / conversion<80% / offered<90% / people>control+20 / wins-or-national ≥3 below | none fired (26.4% / 100% / 100% / 44 vs 53 / −2,−2) | confirm spent |
| Wall composite | C_t > C_c, components ≥ control−1 | **29 vs 33**; national −2, wins −2, full −1, wave5-faced +1 | **FAIL** |
| Variety | distinct ≥3, max ≤60%, count ≥100 | 5, 29.0% (healer 288/993), 993 | pass |
| Healer share (pooled) | ≥8% | **29.0% (288/993)**; control 0% | pass |
| Medical conversion | ≥70% | **162/168 (96.4%)**; control 0/163 | pass |
| Fit-coherence (pooled) | ≥70%, missing 0 | **95.8% (951/993)**; control 70.5% | pass |
| Offered census | ≥90% both legs, overall + medical | **993/993 + 168/168 treatment; 1327/1327 + 163/163 control** | pass |
| Filler | ≤ control +3pp | 12.55% vs 10.89%, +1.67pp | pass |
| Guardrails | lost ≤+1, median ≥−5d, second ≥−1, people ≤ max(×1.10,+5), raise ≥−6 | median 91.5 vs 91, second 16=16, people **104 vs 103 (cap 113.3)**, raise 47 vs 48 (−1) — but lost **2 vs 0** | **FAIL — lost** |
| Insufficient | C sum <4 / rolepicks <100 / medical <20 | 62 / 993 / 168 | no |
| Full-seat watch | flag if treatment full 0 or delta ≤−1 | full 1 vs 2, delta −1 | **flagged** (named, not a re-score) |
| Completeness/validity | residual 0, env labels exact, offeredIds, capture complete, 0 errors | clean | pass |
| Sense | sittings quoted, refusal ≤2/seed-day | below; refusal max 0 either leg | pass |

Deaths census (never guardrailed): total 1229 vs 1255,
per-run 76.8 vs 78.4, player-flagged 36 vs 47, monster
1125 vs 1152. Proof `scripts/test-organicpool2-b.js`
**39/39** pre- and post-corpus; analyzer `--selftest`
**67/67** incl. people-breach-within-+20 does-not-block,
>+20 blocks, healer 6.7% does-not-block / 3.3% blocks,
max-share/count/filler pilot misses do-not-block,
wins/national −3 blocks / −2 does-not, pooled
coherence/healer/raise/people breaches block GO,
monster-surge does-not-block, displacement exact. Heartbeat
registry lock skipped at start (>120s), noted, work not
blocked. Index clobber after each safe-commit; repaired via
`git ls-tree -r HEAD -- <paths> | git update-index --add
--index-info`, verified clean; commits correct.

## Staffing census (pooled, ORGANIC)

Treatment: healer 288 (29.0%), talker 223 (22.5%), carrier
213 (21.5%), scout 141 (14.2%), point 128 (12.9%); total 993.
Control: point 1327 (100%). Per-person modal share treatment
**89.2% (886/993)** across 83 persons. Medical conversion
162/168; 126 healer picks went to non-medical persons.
Sittings 4513 vs 4519; turns 10307 vs 10913. Healer-share
sequence across organic bands 34.0 → 17.6 → 10.4 → 18.8 →
**29.0%** and coherence 96.5 → 73.8 → 66.0 → 70.7 →
**95.8%** (separate-band context, never pooled): both
composition shares swung back to the top of their range at
pooled scale — the pooled-only design premise (shares track
sitting-pool composition, mechanism does not) is borne out;
what failed pooled is the wall, not the shares.

## Raise-displacement census (pooled, post-first, both legs)

| | Control | Treatment |
|---|---|---|
| Raise staged | 56 | 58 |
| Seated-raise sittings | 72 | 80 |
| Offered menus with `link:accept` | 103 | 101 |
| Accept turns / raise accepted | 48 / 48 | 47 / 47 |
| Decline turns / refused | 0 / 0 | 0 / 0 |
| Expired | 9 | 12 |
| Pending-raise turns | 130 | 193 |
| — `link:accept` | 48 (36.9%) | 47 (24.4%) |
| — `party_rolepick:*` | 3 (2.3%) | 11 (5.7%) |
| — filler (recap/silence/menu:more) | 30 (23.1%) | 50 (25.9%) |
| — other verbs | 49 (37.7%) | 85 (44.0%) |
| Pending-raise offer menus (with accept) | 264 (103) | 377 (101) |

Reading (pre-registered descriptive rule):
**displacement-consistent** by the letter (accepted −1 with
offered-with-accept −2; corr accepted~offered 0.98,
accepted~seated 0.71, accepted~pending-rolepick 0.14, n=16)
— but the raise guardrail held with room (−1 vs ≥−6), so
this is a census note, not a cost verdict. Pending-raise
rolepicks stay rare (11 vs 3).

## Wall numbers (pooled 16, risk-aware, ORGANIC defaults-only)

| | Control (`=0/=0`) | Treatment (unset) |
|---|---|---|
| National | 14/16 | 12/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 16/16 (2/14) | 16/16 / 14/16 (1/13) |
| Wins | 16/16 | 14/16 |
| Wave-4 / wave-5 unlock / wave-5 faced | 16/16 / 6/16 / 1/16 | 16/16 / 9/16 / 2/16 |
| Composite C (national+wins+full+wave5faced) | 33 | 29 |
| Full-seat watch | full 2 | full 1, delta −1, **watch flagged** |
| Median survival | 91d | 91.5d |
| Villages lost | 0/16 | 2/16 |
| Max standing / links | 775 / 7 | 596 / 6 |
| Raise accepted post-first | 48 | 47 |
| Deaths total (per run) | 1255 (78.4) | 1229 (76.8) |
| People deaths (per run) | 103 (6.44) | 104 (6.5) |
| Monster deaths (census) | 1152 | 1125 |
| Player-flagged deaths | 47 | 36 |

Pilot split for the record: pilot composite 12 vs 16
(treatment lost both its villages in the pilot half);
confirm half composite 17 vs 17 (national 6=6, wins 8=8,
full 1 vs 2, wave5-faced 2 vs 1) — the pooled deficit is
entirely the two pilot-half village losses, not a uniform
drag. Ordinary defaults-only villages reached national
12–14/16, wins 14–16/16, table sat 14–16/16 both legs;
full seats thin both legs (1 vs 2).

## Sense-testing

Paired same seed/person/day, identical offered menu:
235101 d16, plumber `david_kim` — control **point**,
treatment **healer** (non-medical healer pick: fit/vacancy
judgement). 235102 d15, hotel housekeeper `gen_njabn0p` —
point → talker. 235103 d20, journalist `ivy_wang` — point →
talker. 235104 d15, sailor `greta_hansen` — point → scout.
235105 d39, chimney sweep `onni_korhonen` — point → healer.
235106 d9, pottery instructor `gen_ytqqpfm` — point → talker.
Staffing reads as judgement with continuity (modal 89.2%);
control counterpoint unchanged: point 1327/1327. System
voice verbatim (235101 treatment): d3 "◈ The Records: The
village drew first blood: Flashbulb Moth is dead. It is
written."; d6 "📺 WAVE LEDGER — wave 1 is halfway there
(3/5 kills — the ledger counts kills only, not
near-misses)." — sensical, no incoherence found. Refusals
max 0/seed-day either leg; pending-raise sittings show no
robotic repetition beyond menu paging both legs share.

## Village assessment

Who thrived: control won 16/16, sat 16/16, lost none —
point-monoculture villages are, on this band, *more*
reliable ordinary villages than deliberately staffed ones.
Treatment thrived on mechanism (every staffing bar, wave-5
unlock 9 vs 6, faced 2 vs 1, player-flagged deaths 36 vs 47,
median equal) and bled on reliability: 235103 (d76,
national, people 13: starvation 5, sickness 4, thirst 2)
and 235104 (d83, regional, people 12: the wild 5, monster
4, arena 2) were lost where control won both seeds (d90/d91,
people 20/5 — control 235103 actually buried more people
and still won). Exposure is a wash pooled (1483 vs 1485
village-days; people per 100d 7.01 vs 6.94), so the 229
lives-cost signal did **not** replicate pooled (104 vs 103);
cause shift is mild (monster 29 vs 21, Gavel 6 vs 1,
starvation 8 vs 4 treatment-side; the wild 20 vs 28,
stranger 3 vs 8 control-side). Blank filled: the pooled
organic wall verdict itself — five bands in, judged at last.
Blank remaining: *why* staffed villages occasionally
collapse (235103/104 autopsy: staffing vs perturbation —
confirm half was composite-even, so a uniform staffing tax
is not supported; a tail-risk effect cannot be separated
from band noise at n=16), and full-seat thinness both legs.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`organicpool2-b-panel.md`): decision `review_required`
(compare exit 2 as expected); table win/entry/sitting rate
1→0.875, national 0.875→0.75, community loss 0→0.125
(`regression_watch`), village deaths/run 78.4→76.8
(`no_material_signal` — monster-inclusive total, definition
named). Panel is evidence, prereg bars are judge — and here
they agree in direction.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs.
Recorder corpora are compared with sweep-compare tables,
never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from
these files." Baseline not rolled/re-seeded; no LOUD lines
beyond the refusal.

## Metric review (§14)

Pooled-only judging did exactly its job: it separated
composition swing from mechanism failure (coherence 95.8%,
healer 29.0% pooled — both would have passed any pilot bar
this band too) and, more importantly, stopped the pilot
conjunction from killing a fifth band before the pooled
question was answered. The answer is NO-GO on the wall:
composite −4 with national/wins components −2 each and the
lost guardrail breached. Classification (§14a): **not
SUBSTRATE-MISSING** (offered 100%, medical cell 168);
**CONCEPT-DEAD as staged** for the claim "deliberate
staffing moves ordinary villages' wall" — mechanism fires
organically at full strength, pool is sufficient, metric is
the pre-registered wall, and the wall went backwards,
driven by two village losses in the pilot half with an even
confirm half. That shape (tail losses, even confirm) is
named honestly: it does not prove staffing *causes*
collapse, and a fresh-band replication could flip the sign;
what it does prove is that five bands of organic evidence
contain no pooled wall gain to claim, so further organic
confirm bands on this exact question would be re-rolling,
not measuring. The 229 people-deaths excess did not
replicate pooled (104 vs 103, exposure equal) — that pilot
kill was band noise/exposure, as its metric review
suspected. Proposed FOR THE NEXT RUN (never this one;
coordinator/Steve call): close the organic-staffing-confirm
question as judged NO-GO; if staffing is revisited, it needs
a new mechanism or a collapse-tail hypothesis (why 235103/
104 died) pre-registered on a fresh band — not another
pooled confirm of the same stack. Convergence:
**converged (negative)** for the organic confirm question —
mechanism firing organically is established five times, the
pooled wall verdict is judged, and ordinary villages
reaching national/wins/sat at 12–16 of 16 in both legs is
the standing convergence-relevant readout; staffing is not
the lever that moves it.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / organic confirm
  — sim-organicpool2-b pooled 16 (band 235101–235116,
  ORGANIC defaults-only): pooled-only judging finally judged
  the wall — **NO-GO, composite 29 vs 33** (national 12v14,
  wins 14v16, full 1v2 watch flagged, wave5-faced 2v1, lost
  2v0 guardrail breach; pilot half 12v16 with both losses
  235103 d76/235104 d83, confirm half 17v17). Mechanism
  clean pooled (coherence 95.8%, healer 29.0%, conversion
  162/168, offered 100%, modal 89.2%); people deaths held
  104v103 (229 excess did not replicate), raise 47v48,
  filler +1.67pp. Zero code change. Organic-staffing-confirm
  question converged negative; revisit only with new
  mechanism or collapse-tail hypothesis, not another confirm.
- [open] 2026-12-12 — scale wall / full seat — full seats
  1/16 treatment vs 2/16 control pooled organic (watch
  flagged, delta −1); full-seat access organically possible
  but thin both legs, staffing does not thicken it.

## Files

Prereg `sim-organicpool2-b-prereg.md`; corpora
`perseed-organicpool2-b-{before,after}/` (32 files);
`organicpool2-b-{pilot,pooled}-analysis.json`; panel
`organicpool2-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/organicpool2-field-driver-b.js`,
`scripts/analyze-organicpool2-b.js`,
`scripts/build-organicpool2-b-panels.js`, proof
`scripts/test-organicpool2-b.js` 39/39, analyzer selftest
67/67. Zero game/policy code change. Commits: prereg
`cec807066`, instruments `e80948f28`, corpus+evidence (this
commit). Base `b7111f377`; master movement not checked/
rebased by worker. No push/bump/live-verify/merge —
coordinator lands.
