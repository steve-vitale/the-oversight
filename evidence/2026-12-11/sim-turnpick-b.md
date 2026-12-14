# sim-turnpick-b — evidence (conversation turn-pick variety)

**Verdict: NO-GO, killed-at-pilot — picker reverted to opt-in
(`TURNPICK=1`), default is exact old.** Prereg
`sim-turnpick-b-prereg.md` §5 pilot extension rule missed: treatment
recap+silence+menu:more share **35.3%** (2,544/7,202) vs control
**39.9%** (2,818/7,055) — bar was ≤30% AND ≤ control −8pp; got
−4.6pp. Confirm band 189109–189116 NOT run (frozen rule). Direction
was right and conversion was not starved (below), but ranking alone
cannot fix the share: recap barely moved (1,074 → 1,051) because in
most recap turns recap is the best *unseen* choice left — the
5-turn sitting outlives the substantive menu, and owned menus
(winding-down, question) offer silence/leave by design. The blank
is sitting length / menu composition, not pick order. Corpus anchor
`d114532bd` (base `6e1eb19c1` + prereg `876bbe72e` + build
`d114532bd`); pilot paired 8, risk-aware, 120d, band 189101–189108,
residual 0, validity clean.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | share ≤30% and ≤ control −8pp, guardrails hold | **35.3% vs 39.9% (−4.6pp)** | **fail → stop** |
| Entropy (GO co-bar, pilot read) | ≥ control +0.15 bits | 4.8515 vs 4.7985 (+0.053) | would fail |
| Distinct kinds | ≥ control | 202 vs 189 | pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3 | national 7 vs 6, second 8 vs 8, wins 7 vs 8 (−1 edge), lost 0 vs 0, median 93.5 vs 92, raise accepted 25 vs 20 | pass |
| INSUFFICIENT | treatment convoTurns ≥1,000 pilot | 7,202 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact, capture complete, 0 errors | all clean | pass |
| SENSE | dialogue quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, no confirm spend. Enablement rule
applied as frozen: `turnpickOn()` is now `=== '1'` (opt-in);
unset/`=0` = exact old picker + exact old paging. Proof
`scripts/test-turnpick-b.js` **44/44** pre-corpus and post-revert
(gate semantics; control identity ans>teach>gq>ask>live[0];
treatment ranking link>ans>substantive>recap>silence, filler only
when nothing substantive, rotation deterministic/varied/no-RNG;
paging shortcut + pending-raise full-paging guard + `=0` old paging
on fake Game; staged encounter-gear fixture geared scholar + party:
policy itself picked `link:accept` in held sitting
`link:accept,teach,dlg:more,ans:q_theory:a_aliens,recap`, second
proposal fired). Analyzer `--selftest` **22/22**.

## Turn census (pilot pooled)

Control top: recap 1,074 (15.2%), silence 1,058 (15.0%),
menu:more 686 (9.7%), party_role 407, dlg:react 402, dlg:more 317.
Treatment top: recap 1,051 (14.6%), silence 918 (12.7%),
menu:more 575 (8.0%), party_role 510, party_rolepick:scout 447,
dlg:react 442, dlg:more 347, dlg:cant 332. Silence and menu paging
fell as designed (shortcut + demotion work); recap did not — it is
offered late, after substantive ids are seen-spent, so demoting it
changes nothing. Party-role talk rose (407→510 + rolepick 447):
when only party/filler remain, the picker now chooses party talk
over filler — more people-like, but rolepick is always `scout`,
a new monotony the rotation band (floor 40) doesn't reach.

## Wall numbers (pilot 8, risk-aware)

| | Control (TURNPICK=0) | Treatment (unset, pre-revert) |
|---|---|---|
| National | 6/8 | 7/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (2/6) | 8/8 / 7/8 (4/3) |
| Wins | 8/8 | 7/8 |
| Wave-4 / wave-5 | 8/8 / 7/8 | 8/8 / 7/8 |
| Median survival | 92d | 93.5d |
| Villages lost | 0/8 | 0/8 |
| Max standing / links | 702 / 6 | 916 / 6 |
| Raises post-first staged/accepted/expired | 25/20/5 | 27/25/2 |
| Deaths pooled | 741 | 963 |

Conversion was NOT starved — raise acceptance and national both
rose; the `link:accept`-first + pending-raise paging guard did its
job. The cost signal is elsewhere: deaths 741 → 963, expedition
deaths 320 → 578, and seed 189106 (treatment) stalled regional,
unwon at 120d with 2 links while its control won d97 — the whole
wins guardrail edge. Varied talk that picks invites/agency/party
choices more often may send more people out; n=8, named not tuned.

## Sense-testing

Treatment sittings read more varied mid-conversation (dlg:react/
more/cant up, distinct kinds 202) but still end in recap/silence
tails — a scholar who engages, then asks "wait, what were we
talking about?" and sits silent, every sitting, because the
sitting runs 5 turns whether or not there's anything left to say.
Canon (CONVERSATIONS.md) says short real beats long loop and the
engine budget is 2–6 exchanges; the policy's fixed 5-turn cap
fights that. System voice sample (189101 treatment): `"We've been
counting: 18 words shared at the fire. Pick one."` — talk is
counted and rewarded; the filler tail is policy-made, not
engine-made. Refusals pooled 0.

## Village assessment

Both legs form polities (second link 8/8); treatment villages link
wider (max standing 916, four full seats vs two) and bleed more
doing it (expedition deaths +81%). Who thrived: 189101/189104/
189107/189108 treatment full-seat/national. Who bled: 189106
treatment regional unwon. Blank NOT filled: turn-pick variety.
Blank sharpened: (1) end the sitting when only filler remains
(leave instead of recap/silence) — directly cuts filler turns and
honors the canon short-conversation rule; needs its own prereg +
fresh band, and must keep the pending-raise guard; (2) rolepick
always-scout monotony; (3) expedition-death cost of varied picks
— watch in any successor arm's guardrails (add deaths/run).

## Panel + telemetry

Balanced panel (§15) pilot attached (`turnpick-b-panel.md`):
decision `review_required` (screen only); national 0.75→0.875,
table sitting 1→0.875, village deaths/run 92.6→120.4
(regression_watch), community loss flat 0. Panel is evidence,
prereg bars are judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs." Baseline not re-seeded.

## Metric review (§14)

Share+entropy measured the right blank and correctly killed the
arm: ranking moved silence/menu but not recap, proving the
mechanism is sitting-length/menu-exhaustion, not pick order —
a CONCEPT-DEAD result for ranking-as-fix, with the successor
lever (end-on-filler) named by the same data. Entropy +0.053
bits confirms variety rose only modestly. Deaths/run should be
a guardrail in the successor (this arm's guardrails passed while
deaths rose 30%). Convergence: **killed-at-pilot** for turnpick
ranking; conversation variety blank remains open, re-aimed.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-11 — conversation policy — turnpick ranking
  pilot NO-GO (sim-turnpick-b): filler share 35.3% vs 39.9%
  control (bar ≤30%/−8pp), entropy +0.053 bits, distinct 202 vs
  189; national 7/8 vs 6/8, raise accepted 25 vs 20 (conversion
  not starved), wins 7/8 vs 8/8, deaths 963 vs 741 (expedition
  578 vs 320). Picker reverted opt-in TURNPICK=1. Recap is
  menu-exhaustion, not pick order — successor: end sitting when
  only filler remains (own prereg/band, keep pending-raise
  guard, add deaths/run guardrail); rolepick always-scout.

## Files

Prereg `sim-turnpick-b-prereg.md`; corpora
`perseed-turnpick-b-{before,after}/` (16 files, pilot only);
`turnpick-b-pilot-analysis.json`; panel `turnpick-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Instruments
`scripts/turnpick-field-driver-b.js`,
`scripts/analyze-turnpick-b.js`, `scripts/build-turnpick-b-panels.js`,
proof `scripts/test-turnpick-b.js` 44/44. Policy change
`scripts/policies/competent.js` only (opt-in); zero `src/js`,
zero win-plan/table. Heartbeat attempt timed out (registry lock
contention, killed after ~80s); noted, not blocking. No
push/bump/live-verify/merge — coordinator lands. No [needs-eyes]:
policy opt-in, no phone surface changed.
