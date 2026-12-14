# sim-rolepick-b — evidence (party role-pick variety)

**Verdict: NO-GO, killed-at-pilot — lever stays opt-in
(`ROLEPICK=1`), default is exact old.** Prereg
`sim-rolepick-b-prereg.md` §5 pilot extension rule missed on
guardrails, not on variety: treatment rolepicks were genuinely
varied — **5 distinct roles, max share 36.0% (talker 125/347),
count 347** vs control **1 distinct, 100% scout (350/350)** — but
wins fell **6/8 vs 8/8** (bar ≥ control−1), villages lost rose
**2/8 vs 0/8** (bar ≤ control+1), and post-first raise accepted
fell **23 vs 27** (bar ≥ control−3). Confirm band 197109–197116
NOT run (frozen rule). Corpus anchor build `900d0f874` (base
`9a85c5723` + prereg `d8309849e` + build); pilot paired 8,
risk-aware, 120d death-aware, band 197101–197108,
`TURNPICK=0 ENDFILLER=0` both legs, sole variable `ROLEPICK=0`
vs `=1`, residual 0, validity clean.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | distinct ≥3, max share ≤60%, count ≥50, guardrails hold | **5 distinct, 36.0%, 347 — guardrails breached** | **fail → stop** |
| Variety (GO co-bar, pilot read) | distinct ≥3, max ≤60%, count ≥100 | 5, 36.0%, 347 | would pass |
| Filler share (GO co-bar, pilot read) | ≤ control +3pp | 42.8% (2,937/6,859) vs 41.8% (3,023/7,233), +1.0pp | would pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 6 vs 7 (edge), second 8=8, **wins 6 vs 8**, **lost 2 vs 0**, median 88.5 vs 93, **raise accepted 23 vs 27**, deaths 679 vs 636 (+6.8%) | **fail (3 breaches)** |
| INSUFFICIENT | treatment rolepick count ≥50 pilot | 347 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (rolepick 0/1, turnpick/endfiller '0' both), capture complete (cap 60,000), 0 errors | all clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, no confirm spend. Enablement rule
applied as frozen: `rolepickOn()` stays `=== '1'` (opt-in);
unset/`=0` = exact old picker. Proof `scripts/test-rolepick-b.js`
**93/93** pre- and post-corpus (gate semantics; all five roles
across 1,000 salts, max share <35% on proof salts; unset/`=0`
scout fallthrough 40/40 salts; ans/teach still win, non-rolepick
fallthrough untouched, single rolepick as-is, seen role excluded,
sitting staffs five distinct roles, fake-Game `=0` exact old
splice-order sequence, no RNG; staged encounter-gear fixture
geared scholar + party: `ROLEPICK=1` sitting
`link:accept,teach,dlg:more,ans:q_theory:a_aliens,recap` — raise
answered, second proposal fired). Analyzer `--selftest` **31/31**
(incl. max-share/count/filler/deaths broken controls). Inherited
`test-turnpick-b.js` **44/44**, `test-endfiller-b.js` **57/57**.

## Rolepick census (pilot pooled)

Control: scout 350 (100%) — monotony reproduced exactly on this
band. Treatment: talker 125 (36.0%), scout 108 (31.1%), point 66
(19.0%), carrier 34 (9.8%), healer 14 (4.0%); total 347,
party_role openers 518 vs 504 control. Rotation is varied but
**not uniform in the field**: talker+scout take 67% and healer
almost never comes up, although proof salts rotate near-uniformly
— the field salt (who+day+sitting counter) correlates with the
hash's low bits over the fixed offered-id list. Turn census:
distinct kinds 195 vs 176, entropy 4.8588 vs 4.7228 bits
(+0.136); sittings 2,089 vs 2,270, turns/sitting 3.28 vs 3.19.
Every rolepick sitting in both legs contains exactly one rolepick
(347/347 treatment, 350/350 control) — role talk is a
once-per-sitting beat, so variety accumulates across sittings and
people, not within one staffing conversation.

## Wall numbers (pilot 8, risk-aware)

| | Control (`ROLEPICK=0`) | Treatment (`ROLEPICK=1`) |
|---|---|---|
| National | 7/8 | 6/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (2/6) | 8/8 / 6/8 (0/6) |
| Wins | 8/8 | 6/8 |
| Wave-4 / wave-5 | 8/8 / 7/8 | 7/8 / 6/8 |
| Median survival | 93d | 88.5d |
| Villages lost | 0/8 | 2/8 |
| Max standing / links | 677 / 7 | 585 / 6 |
| Raise accepted post-first | 27 | 23 |
| Deaths pooled (per run) | 636 (79.5) | 679 (84.9) |

The two lost treatment villages are the whole wins/lost breach:
197102 lost d86 (regional, wave-4) and 197107 lost d60
(regional, wave-3); both controls won (national, wave-5). The
other six treatment villages won, five national. Whether varied
roles *caused* the losses (scout's road-warning replaced by
talker/point promises, handovers reshuffling holders) or n=8
divergence noise did, the frozen guardrails cannot tell — and
under metric binding they do not have to: variety bought at this
guardrail price is NO-GO (prereg §5 taxonomy).

## Sense-testing

Same seed, same early sittings, control vs treatment (197101):
control `nv:nod,party_name,party_namepick:2,party_role,
party_rolepick:scout`, then d17/d18 sittings ending
`party_role,party_rolepick:scout` again — every person made
scout, repeatedly. Treatment same sittings end
`party_rolepick:healer`, `party_rolepick:talker`,
`party_rolepick:carrier` — three different promises for three
people, which reads like staffing. Honestly, though: it is a
roulette wheel, not a staffing decision. The picker has no
person context (prereg §2, pure rotation stated plainly), the
same villagers get re-roled across 347 assignments, and healer —
the role a person would deliberately staff before a hard fight —
comes up 4% of the time. Varied, yes; people-like judgement, not
yet. Refusals pooled 0.

## Village assessment

Control villages all win, seven national, two full seats.
Treatment villages mostly win too (6/8, five national, six lesser
seats, no full seat) but bleed more (+43 deaths pooled) and lose
two villages outright. Who thrived: 197106 treatment (104d,
national, 86 rolepicks across all five roles). Who died: 197107
treatment village lost at d60 having faced only wave-3.
Blank NOT filled: rolepick variety at acceptable cost. Blank
sharpened: (1) person-fit staffing — pass party/person context
into the picker (who already holds what, who is hurt/strong/
persuasive) so assignment reads as judgement and healer/point
land where they matter; that is a new lever, own prereg/band —
not a bigger re-run of pure rotation; (2) salt/hash skew
(talker+scout 67%, healer 4%) — any successor should decorrelate
the rotation hash from structured salts; (3) the combo arm
(TURNPICK×ENDFILLER) still owns its combination; ROLEPICK stays
opt-in and isolated here.

## Panel + telemetry

Balanced panel (§15) pilot attached (`rolepick-b-panel.md`):
decision `review_required` (screen only); table win rate
1→0.75, national 0.875→0.75, community loss 0→0.25, village
deaths/run 79.5→84.9 — all `regression_watch`, consistent with
the guardrail breach. Panel is evidence, prereg bars are judge.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing recorder-corpus
input: all 8 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs." Baseline not re-seeded;
no LOUD lines to investigate beyond the refusal itself.

## Metric review (§14)

Distinct/max-share/count measured the variety blank correctly and
the guardrails did their job: the mechanism fired exactly as
designed (100% scout → 36% max) and the arm still died, because
the cost showed up in wins/lost/raise rather than filler
(+1.0pp, inside bar) or deaths (+6.8%, inside bar). That is a
**guardrail NO-GO for pure rotation**, not concept-dead variety:
the successor lever is person-fit assignment (context into the
picker), which addresses both the sense gap (roulette vs
judgement, healer 4%) and plausibly the cost surface. Convergence:
**killed-at-pilot** for ROLEPICK pure rotation; rolepick blank
remains open, re-aimed at person-fit staffing.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-11 — conversation policy — rolepick pilot
  NO-GO (sim-rolepick-b): rotation variety 5 distinct / max
  36.0% / count 347 vs control 100% scout 350, filler +1.0pp,
  but guardrails breached — wins 6/8 vs 8/8, lost 2 vs 0, raise
  accepted 23 vs 27 (national 6 vs 7, deaths +6.8% inside).
  Lever stays opt-in ROLEPICK=1, TURNPICK=0 ENDFILLER=0
  isolation. Field rotation skews talker+scout 67%, healer 4%
  (salt/hash correlation); pure rotation reads as roulette, not
  staffing judgement — successor: person-fit role assignment
  with party/person context in the picker (own prereg/band),
  not a bigger pure-rotation re-run.

## Files

Prereg `sim-rolepick-b-prereg.md`; corpora
`perseed-rolepick-b-{before,after}/` (16 files, pilot only);
`rolepick-b-pilot-analysis.json`; panel `rolepick-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Instruments
`scripts/rolepick-field-driver-b.js`,
`scripts/analyze-rolepick-b.js`,
`scripts/build-rolepick-b-panels.js`, proof
`scripts/test-rolepick-b.js` 93/93. Policy change
`scripts/policies/competent.js` pickTalkChoice/rolepick region
only (opt-in); zero `src/js`, zero party-formal menu order.
Heartbeat at start clean; mid-run heartbeat slow (~65s, registry
contention) but completed. Index clobber struck after both
safe-commits (staged-deleted/MM); repaired via
`ls-tree -r | update-index --add --index-info`, verified clean.
No push/bump/live-verify/merge — coordinator lands (expect
rebase vs sim-combofill-b defaults region). No [needs-eyes]:
policy opt-in, no phone surface changed.
