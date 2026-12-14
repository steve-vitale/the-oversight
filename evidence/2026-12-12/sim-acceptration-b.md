# sim-acceptration-b — evidence (rationed accept successor)

**Verdict: pooled GO — all four levers flipped default-ON
(`TURNPICK`, `ENDFILLER`, `ACCEPTFLOOR`, `ACCEPTRATION`:
`!== '0'`, `=0` exact old for each), per frozen enablement.**
Prereg `sim-acceptration-b-prereg.md`. Rationing kept the
sometimes-yes and brought the guardrail that killed the
predecessor back inside its bar: pooled 16 (band
204101–204116, risk-aware, 120d) consequential accepts
**137** (commit 61 / betrayal:accept 62 / secret:promise
14; ratio 137/(137+620) = **18.1%**) vs unrationed control
232 (136/74/22, ratio 28.8%) and vs the combo's zero;
**raise accepted 46 vs 49 (−3, bar ≥ control−3 — on the
edge, exactly)**; filler share 11.8% vs 10.4% (+1.4pp,
inside ≤20%/+3pp); rarefied distinct **303 vs 284.39**;
entropy 5.2351 vs 5.2272 (+0.008); national 12=12, second
16=16, wins 16=16, lost 0=0, median 90=90, deaths 1,514 vs
1,448 (+4.6%, bar ≤+10%). Residual 0, validity clean, 0
instrument errors both legs. Corpus anchor build
`daa16bece` (base `8ed70fe6b` + prereg `76307dcb1` +
build); pilot corpus `024da8161`, confirm `22724a8de`.
Heartbeat attempts stalled on registry lock three times
(30s/30s/20s timeouts, hb=124); noted, not blocking.
Index-clobber struck after every safe-commit (staged-deleted
+ untracked copies; one MM) — repaired each time via
`git ls-tree -r HEAD -- <paths> | git update-index --add
--index-info`, verified clean; commits themselves correct.

## Frozen bars (pilot 8 → confirm → pooled 16)

Pilot (204101–108): share **10.9%** (548/5,027) vs 9.8%
(523/5,363), +1.2pp; accepts **66** (30/31/5), ratio
**18.8%**; raise accepted **25 vs 26** (−1); national 7 vs
6, second 8=8, wins 8=8, lost 0, median 89.5 vs 90, deaths
794 vs 769 (+3.3%); validity clean ⇒ **pilot extension
MET**, confirm 204109–116 run.

| Bar (pooled 16) | Rule | Result | Pass |
|---|---|---|---|
| Share | ≤20% and ≤ control +3pp | **11.8%** (1,212/10,283) vs **10.4%** (1,083/10,421), +1.4pp | pass |
| Rarefied distinct | ≥ control-rarefied −5 | **303 vs 284.39** (m=10,283; raw 303 vs 286) | pass |
| Accepts | ≥80, ratio ≥10%, each kind >0 | **137** (61/62/14), ratio **18.1%** | pass |
| Entropy | ≥ control −0.05 | 5.2351 vs 5.2272 (+0.008) | pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, **raise accepted ≥ control−3**, deaths ≤ +10% | national 12=12, second 16=16, wins 16=16, lost 0=0, median 90=90, **raise 46 vs 49 (−3, edge)**, deaths +4.6% | pass |
| INSUFFICIENT | treatment convoTurns ≥2,000 | 10,283 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (`1/1/1/0` vs `1/1/1/1`), capture complete, 0 errors | all clean | pass |
| SENSE | sittings quoted incl. accept taken + declined + pending-raise answered, refusal ≤2/seed-day | below; refusals pooled 1 treatment / 0 control | pass |

Proof `scripts/test-acceptration-b.js` **6352/6352**
post-flip (6351 pre-flip; +1 default-equivalence assertion):
gate semantics (unset == `=1` default-ON, `=0` exact
acceptfloor sequence, sequences differ); commit fraction
over 600 salts unrationed 192/600=0.320 → rationed
90/600=0.150, both outcomes, neither 100%, rationed salts
⊆ unrationed; betrayal 151/600 and promise unchanged under
ration; pending-raise sitting never promotes (all 3 kinds,
600 salts each; ration-off ignores flag); fail-open on
throwing `pendingLinkRaise`; ans/link:accept/teach/ask/
comfort never displaced; trade_yes never promoted; seen
accept not re-taken; no RNG; staged encounter-gear fixture
(geared scholar + party): raiser sitting
`link:accept,teach,dlg:more,ans:q_theory:a_aliens` then
ends, second proposal fired; fake sittings take commit/
promise with no raise pending and deflect first with one
pending. Analyzer `--selftest` **39/39** (rarefied known
values + broken controls incl. pilot-accepts-under-floor
and raise-breach). Inherited proofs re-run post-flip with
gate-semantics assertions updated and predecessor substrate
pinned (`ACCEPTRATION=0` etc., said here per prereg):
`test-acceptfloor-b.js` **1033/1033**,
`test-turnpick-b.js` **44/44**, `test-endfiller-b.js`
**57/57**, `test-combofill-b.js` **47/47**.

## Turn census (pooled 16)

Control top: party_role 1,352 (13.0%), party_rolepick:scout
1,245 (12.0%), menu:more 1,060 (10.2%), dlg:react 763,
dlg:more 604, teach 412, dlg:cant 405; accepts 136/74/22,
betrayal:decline 157, recap+silence 23. Treatment top:
party_role 1,236 (12.0%), menu:more 1,188 (11.6%),
rolepick:scout 1,124 (10.9%), dlg:react 799, dlg:more 624,
teach 434, dlg:cant 430; **commit 61, betrayal:accept 62,
promise 14**, betrayal:decline 175, recap+silence 24.
Turns 10,421 → 10,283 (−1.3%: fewer obligation follow-on
beats); sittings 4,498 → 4,439; endfiller ends 2,214 →
2,166. The ration cut commit by 75 (136→61, more than half
— pending-raise exclusion compounds the 1/6), betrayal by
12 (74→62, exclusion only), promise by 8 (22→14,
exclusion only). Remaining monotony unchanged:
party_role+rolepick:scout ~23–25% both legs (rolevacancy
arm's blank, not this one). trade_yes/hawker_yes 0 both
legs (excluded by prereg; price-aware picker blank stands).

## Why raise acceptance recovered (mechanism)

Raise funnel post-first pooled: staged 57 → 55, accepted
49 → 46, expired 10 → 11; seated-raise sittings 73 → 76,
offer-with-accept sittings 104 → 99. Against the
predecessor's pilot wound (accepted −6 on base 27,
seated 41→32), rationing held seated sittings up and kept
the accepted delta at the −3 edge on a base of 49. The
pending-raise exclusion is visibly doing its half:
treatment pending-at-open sittings 88, 62 take
`link:accept`, and the only 5 that also take a
consequential accept do so **after** the raise answer
(pending cleared, per-turn refresh) — never ahead of it.
Honest edge: −3 is the bar, not inside it; deaths +4.6%
(expedition 682→686, villager combat 436→462, combat
235→263, monster 26→33) is the other cost that moved the
wrong way, inside its +10% guardrail. Wins/national/table
do not thin: table full 5 vs 3, wave-5 14 vs 13, max
standing 838 vs 770.

## Wall numbers (pooled 16, risk-aware)

| | Control (`1/1/1/0`) | Treatment (`1/1/1/1`) |
|---|---|---|
| National | 12/16 | 12/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 16/16 (3/13) | 16/16 / 16/16 (5/11) |
| Wins | 16/16 | 16/16 |
| Wave-4 / wave-5 | 16/16 / 13/16 | 16/16 / 14/16 |
| Median survival | 90d | 90d |
| Villages lost | 0/16 | 0/16 |
| Max standing / links | 770 / 7 | 838 / 7 |
| Raises post-first staged/accepted/expired | 57/49/10 | 55/46/11 |
| Deaths pooled (per run) | 1,448 (90.5) | 1,514 (94.6) |

Pilot wall (for the record): national 6/8 → 7/8, table
8/8 sat (0/8 full → 4/4), wins 8=8, wave-5 6/8 → 8/8,
median 90 → 89.5, lost 0, raise 26 → 25, deaths 769 →
794. Organic-substrate note: these are shaped-substrate
risk-aware villages (substrate pins on), not ordinary
unshaped play; the flip changes the competent policy's
talk, and convergence in ordinary play is the coordinator's
fresh-confirm question, not claimed here.

## Sense-testing

Treatment accept sittings, verbatim (seed 204101):
`dlg:commit,dlg:favor_requirements` (commit, hear the
terms), `betrayal:accept,teach,dlg:react,party_role,
party_rolepick:scout` (goes along, still teaches and
staffs). Declines in the same seed: `dlg:favor_requirements,
dlg:details,dlg:cant`, `dlg:details,dlg:cant`.
Pending-raise sittings answered first: `link:accept,teach,
dlg:react,dlg:more,ans:q_dream:a_before`;
`link:accept,betrayal:decline,teach,dlg:react,dlg:more`
(raise answered, invitation then declined — ordering
people-like); pooled, all 5 pending sittings that take an
accept take it after `link:accept` (e.g. 204103 d54
`link:accept,betrayal:accept,teach,dlg:help,
dlg:favor_action`). One honest wart, both legs (204101
d12, pending): `dlg:help,dlg:favor_requirements,dlg:cant,
recap,silence` — a pending raise with no `link:accept`
offered that sitting, filler tail guarded by ENDFILLER's
pending guard; pre-existing shape, not ration-made.
Control same seed takes commits the ration refuses
(d26 `dlg:commit,confront:…`, d30 `secret:promise,…`).
The scholar reads as a person with a sometimes-yes that
now yields to the raise in front of them. Refusals pooled
1 treatment / 0 control.

## Village assessment

All 32 pooled villages win and sit; treatment villages sit
full more often (5 vs 3), face wave-5 more (14 vs 13),
reach the same national count with thinner obligation
calendars. Who paid: 204109 treatment (accepted 3→1,
regional, maxLinks 2, still won lesser) and 204115
(5→3); who gained: 204114 (1→3, national), 204103 (3→4,
maxLinks 6). Blank filled and **enabled**: accepts
restored at a rationed sometimes-rate (18.1% vs combo 0%)
without giving back filler, variety, or conversion beyond
the frozen edge. Blanks standing: trade_yes/hawker_yes
price-aware picker; party_role/rolepick monotony
(sibling arm); deaths +4.6% trend to watch on the
coordinator's default-equivalence fresh confirm.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`acceptration-b-panel.md`): decision `review_required`
(screen only, 16 paired); national 0.75=0.75, table
sitting 1=1, village deaths/run 90.5 → 94.625
(regression_watch, the +4.6% above), community loss 0=0.
Panel is evidence, prereg bars are judge. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus
input: all 16 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs."
Baseline not re-seeded, not rolled.

## Metric review (§14)

The ration measured the right blank: accepts stayed
restored (137, ratio 18.1%) while the calendar guardrail
recovered from −6/27 (predecessor pilot) to −3/49 pooled.
Keeping raise-accepted binding at pilot (vs the
predecessor's offered pooled-only alternative) judged
fairly here — pilot read −1 and pooled landed exactly on
the −3 edge, so the pilot gate neither waved through a
breach nor killed a pass; but the edge landing says the
guardrail is measuring real calendar pressure, not noise,
and any future accept-rate increase should expect to pay
it. One metric note: deaths +4.6% with wins/national flat
is the cost the bars tolerate; if the fresh confirm shows
deaths drifting further, that is a new prereg, not a
re-score. Convergence: **converged** for this axis step
(combo + floor + ration default-ON; coordinator
fresh-confirms default equivalence before ship).

## Findings (for coordinator to append to sim-findings.md)

- [fixed] 2026-12-12 — conversation policy — acceptration
  pooled GO (sim-acceptration-b): rationed accepts 137
  (commit 61/betrayal 62/promise 14, ratio 18.1%) vs
  unrationed 232, raise accepted 46 vs 49 (−3 edge, bar
  ≥−3; predecessor pilot was −6), filler 11.8% vs 10.4%,
  rarefied distinct 303 vs 284.39, entropy +0.008,
  national 12=12, wins 16=16, deaths +4.6%.
  TURNPICK+ENDFILLER+ACCEPTFLOOR+ACCEPTRATION flipped
  default-ON (!=='0'); coordinator fresh-confirm of
  default equivalence owed before ship. trade_yes/
  hawker_yes still 0 both legs (price-aware picker blank).

## Files

Prereg `sim-acceptration-b-prereg.md`; corpora
`perseed-acceptration-b-{before,after}/` (32 files, pilot
+ confirm); `acceptration-b-pilot-analysis.json`,
`acceptration-b-pooled-analysis.json`; panel
`acceptration-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/acceptration-field-driver-b.js`,
`scripts/analyze-acceptration-b.js`,
`scripts/build-acceptration-b-panels.js`, proof
`scripts/test-acceptration-b.js` 6352/6352.
`competent.js` four gates default-ON; zero `src/js`.
