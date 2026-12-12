# sim-endfiller-b — evidence (end sitting when only filler remains)

**Verdict: NO-GO, killed-at-pilot — lever stays opt-in
(`ENDFILLER=1`), default is exact old.** Prereg
`sim-endfiller-b-prereg.md` §5 pilot extension rule missed:
treatment filler share **30.7%** (1,858/6,052) vs control
**42.0%** (2,948/7,025) — bar was ≤20% AND ≤ control −12pp; got
−11.3pp. Confirm band 192109–192116 NOT run (frozen rule).
Direction was right, conversion was not starved, deaths stayed
inside the new guardrail — but ending on filler-only menus cuts
only the sitting *tail*. Recap/silence fell 2,250 → 1,153, yet
983 of the treatment's remaining 1,153 recap/silence turns were
followed by a substantive turn later in the same sitting: the
default picker's `live[0]` fallthrough chooses filler mid-sitting
while substance remains, and end-on-filler by construction never
fires there. Neither lever alone reaches the bar (turnpick
ranking 35.3%, endfiller 30.7%, both vs ~40–42% control); the
successor blank is the combination, under its own prereg.
Corpus anchor build `896cc3f46` (base `5474e86c9` + prereg
`6e24680a6` + build; branch later rebased onto master
`578106ea5`, journey evidence/instruments only, proof re-run
green — corpus itself ran pre-rebase on the frozen substrate);
pilot paired 8, risk-aware, 120d, band 192101–192108, residual
0, validity clean. A VM restart killed the pilot after control
seed 192107 (uptime 1 min on recovery); seed 192108 control and
the full treatment leg were re-run on the same substrate, no
seed overwritten.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | share ≤20% and ≤ control −12pp, guardrails hold | **30.7% vs 42.0% (−11.3pp)** | **fail → stop** |
| Entropy (GO co-bar, pilot read) | ≥ control +0.10 bits | 5.0422 vs 4.7533 (+0.289) | would pass |
| Distinct kinds | ≥ control −5 | 182 vs 181 | pass |
| Mechanism (GO co-bar, pilot read) | recap+silence ≤50% control, ends >0 | 1,153 vs 2,250 (51.2%), ends 650, guarded 11 | would fail (edge) |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 6=6, second 8=8, wins 8=8, lost 0=0, median 90.5 vs 89.5, raise accepted 26 vs 21, deaths 700 vs 667 (+5.0%) | pass |
| INSUFFICIENT | treatment convoTurns ≥1,000 pilot | 6,052 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact, capture complete (cap 60,000), 0 errors | all clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, no confirm spend. Enablement rule
applied as frozen: `endfillerOn()` stays `=== '1'` (opt-in);
unset/`=0` = exact old sitting. Proof
`scripts/test-endfiller-b.js` **57/57** pre-corpus, post-corpus,
and post-rebase (gate semantics; filler truth table incl. `nv:*`
not filler; fake-Game: filler-only ends at zero turns,
substantive behind `menu:more` not cut, pending-raise filler-only
does NOT end early, pending-check error fails open, unset/`=0`
exact old, no RNG; staged encounter-gear fixture geared scholar
+ party: `ENDFILLER=1` sitting
`link:accept,teach,dlg:more,ans:q_theory:a_aliens` then ends —
raise answered, second proposal fired; ordinary sitting
`ans:q_useful:a_hunger` then leaves). Analyzer `--selftest`
**28/28** (incl. deaths-breach and mechanism-absent broken
controls). Inherited `test-turnpick-b.js` **44/44**.

## Turn census (pilot pooled)

Control top: recap 1,126 (16.0%), silence 1,124 (16.0%),
menu:more 698 (9.9%), party_role 445, party_rolepick:scout 282.
Treatment top: menu:more 705 (11.7%), recap 644 (10.6%),
silence 509 (8.4%), party_role 507, party_rolepick:scout 332.
Ends fired 650× (guarded by pending raise 11×); turns/sitting
3.16 → 2.68. Menu paging did not fall (698 → 705): paging still
runs to prove the menu is filler-only, and shorter sittings mean
more sittings reach a paged menu. **Rolepick census (document
only): party_rolepick is 100% scout in both legs (282/282
control, 332/332 treatment)** — always-scout monotony confirmed
in this corpus, separate blank, not fixed here.

## Wall numbers (pilot 8, risk-aware)

| | Control (ENDFILLER unset) | Treatment (`=1`) |
|---|---|---|
| National | 6/8 | 6/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (0/8) | 8/8 / 8/8 (1/7) |
| Wins | 8/8 | 8/8 |
| Wave-4 / wave-5 | 8/8 / 4/8 | 8/8 / 6/8 |
| Median survival | 89.5d | 90.5d |
| Villages lost | 0/8 | 0/8 |
| Max standing / links | 511 / 6 | 662 / 7 |
| Raises post-first staged/accepted/expired | 25/21/5 | 31/26/6 |
| Deaths pooled (per run) | 667 (83.4) | 700 (87.5) |

Conversion was NOT starved — raise acceptance rose (26 vs 21)
and national/wins held; the pending-raise guard did its job.
Deaths +5.0% is inside the frozen +10% guardrail (turnpick's
+30% did not repeat; n=8, named not tuned). The named trust-
stipend cost surface did not show up in conversion this pilot.

## Sense-testing

Treatment sittings read like a person who says the substantive
thing and leaves: seed 192101 treatment `ans:q_dream:a_before`
(one turn, gone), `teach,dlg:react`, `ans:q_skill:a_tell` —
against control same-seed `ans:q_laugh_memory:a_tell,recap,
silence` and `betrayal:accept,dlg:more,dlg:react,recap,silence`
tails. The residue is mid-sitting: control-style
`ans:q_useful:a_hunger,recap,dlg:invite,silence,party_name`
recaps *between* substantive turns — that is picker fallthrough,
not sitting length, and it is most of what remains (983/1,153).
System voice unchanged: `"We've been counting: 18 words shared
at the fire. Pick one."` Refusals pooled 0.

## Village assessment

Both legs form polities and win 8/8; treatment villages link
wider (max standing 662, one full seat vs none, wave-5 6/8 vs
4/8) on shorter sittings, at +33 deaths pooled. Nobody lost a
village either leg; the two non-national seeds stall the same
in both legs. Blank NOT filled: filler share. Blank sharpened:
(1) combine ranked picker + end-on-filler (each alone misses;
together they address mid-sitting fallthrough AND the tail) —
own prereg/band, keep pending-raise guard + deaths guardrail;
(2) rolepick always-scout (100% both legs); (3) menu:more
residue (~11.7% treatment) needs the paging shortcut or a
page-1-filler early-exit that still protects hidden substance.

## Panel + telemetry

Balanced panel (§15) pilot attached (`endfiller-b-panel.md`):
decision `review_required` (screen only); national 0.75=0.75,
table sitting 1=1, village deaths/run 83.4→87.5
(regression_watch, inside the frozen +10% deaths bar).
Panel is evidence, prereg bars are judge. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Share+entropy measured the right blank and correctly killed the
arm: entropy +0.289 bits (variety genuinely rose) while share
missed, proving the remaining filler is mid-sitting picker
fallthrough, not tail length — a CONCEPT-DEAD result for
end-on-filler *alone*, with the combined successor named by the
same data. The deaths guardrail earned its place (it would have
caught turnpick's +30%; here +5.0% passes honestly).
Convergence: **killed-at-pilot** for end-on-filler alone;
conversation variety blank remains open, re-aimed at the
combination.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-11 — conversation policy — endfiller pilot
  NO-GO (sim-endfiller-b): filler share 30.7% vs 42.0% control
  (bar ≤20%/−12pp), entropy +0.289 bits, distinct 182 vs 181,
  ends 650/guarded 11; national 6/8=6/8, raise accepted 26 vs
  21 (conversion not starved), wins 8/8=8/8, deaths 700 vs 667
  (+5.0%, inside +10% guardrail). Lever stays opt-in
  ENDFILLER=1. Remaining filler is mid-sitting live[0]
  fallthrough (983/1,153 recap/silence followed by substantive
  later in sitting) — successor: ranked picker + end-on-filler
  combined (own prereg/band, keep pending-raise + deaths
  guardrails); rolepick 100% scout both legs (282/282,
  332/332).

## Files

Prereg `sim-endfiller-b-prereg.md`; corpora
`perseed-endfiller-b-{before,after}/` (16 files, pilot only);
`endfiller-b-pilot-analysis.json`; panel `endfiller-b-panel.md`
+ `.json` + `-{before,after}.json.gz`. Instruments
`scripts/endfiller-field-driver-b.js`,
`scripts/analyze-endfiller-b.js`,
`scripts/build-endfiller-b-panels.js`, proof
`scripts/test-endfiller-b.js` 57/57. Policy change
`scripts/policies/competent.js` only (opt-in); zero `src/js`,
zero win-plan/hierarchy/bond-initiation. Heartbeat attempt timed
out (registry lock contention, killed after ~90s); noted, not
blocking. VM restart mid-pilot noted above; no seed lost or
overwritten. No push/bump/live-verify/merge — coordinator
lands. No [needs-eyes]: policy opt-in, no phone surface changed.
