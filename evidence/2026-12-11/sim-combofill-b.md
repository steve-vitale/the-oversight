# sim-combofill-b — evidence (TURNPICK + ENDFILLER combined)

**Verdict: NO-GO pooled 16 — both levers stay opt-in
(`TURNPICK=1`, `ENDFILLER=1`), defaults exact old, no
`competent.js` change in this branch.** Prereg
`sim-combofill-b-prereg.md`. The combination did what each
lever alone could not: filler share **9.9%** (987/9,994) vs
control **42.3%** (6,300/14,905), **−32.4pp** (bar ≤20% and
≤ control −12pp — pass by a wide margin; ranking alone was
35.3%, end-on-filler alone 30.7%). Entropy +0.388 bits,
recap+silence 6 vs 4,442, every guardrail held. **The single
missed bar is distinct kinds: 239 vs 257 (−18; bar ≥ control
−5).** Metric binding (§14): a miss is NO-GO, never re-scored
— enablement flip NOT applied. Pilot extension was met
(9.3% vs 40.8%, guardrails held), confirm ran, judged pooled.
Corpus anchor build `760a46303` (base `9a85c5723` + prereg
`1409e368a` + build); paired 16, risk-aware, 120d, band
196101–196116, residual 0, validity clean, 0 instrument
errors. Heartbeat attempts stalled under load twice (timed
out ~120s/~60s); noted, not blocking.

## Frozen bars (pooled 16; pilot in brackets) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | share ≤20% and ≤ control −12pp, guardrails hold | pilot **9.3%** (479/5,163) vs **40.8%** (3,107/7,617), −31.5pp, guardrails held | **pass → confirm ran** |
| SHARE (GO) | ≤20% and ≤ control −12pp | **9.9% vs 42.3% (−32.4pp)** | pass |
| Entropy | ≥ control +0.10 bits | 5.1539 vs 4.7659 (+0.388) | pass |
| Distinct kinds | ≥ control −5 | **239 vs 257 (−18)** | **fail → NO-GO** |
| Mechanism | recap+silence ≤50% control, ends >0 | 6 vs 4,442 (0.14%), ends 2,210, guarded 6 | pass |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 13=13, second 16=16, wins 15 vs 16 (−1 edge), lost 1 vs 0 (+1 edge), median 90=90, raise accepted 51=51, deaths 1,534 vs 1,556 (−1.4%) | pass |
| INSUFFICIENT | treatment convoTurns ≥2,000 pooled | 9,994 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (`0/0` vs `1/1`), capture complete (cap 60,000), 0 errors | all clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

Pilot guardrails for the record: national 6=6, second 8=8,
wins 7 vs 8, lost 1 vs 0, median 90 vs 90.5, raise accepted
24 vs 21, deaths 820 vs 766 (+7.0%, inside +10%; pooled
deaths ended −1.4%). No bar amended. Proof
`scripts/test-combofill-b.js` **47/47** pre- and post-corpus
(gates; fake-Game combined sitting on
`recap,silence,dlg:more,dlg:react` takes only the two dlg
turns then ends on filler-only — ranking skips mid-sitting
filler, end-on-filler cuts the tail; each-lever-alone contrasts
leave the other half; both `=0` exact old
`recap,silence,dlg:more,dlg:react`; pending-raise guards;
hidden substantive behind `menu:more` not cut; no RNG; staged
encounter-gear fixture geared scholar + party: combined raiser
sitting `link:accept,teach,dlg:more,ans:q_theory:a_aliens`
then ends, second proposal fired; ordinary sitting
`ans:q_useful:a_hunger` then leaves, no recap/silence).
Analyzer `--selftest` **28/28**. Inherited
`test-turnpick-b.js` **44/44**, `test-endfiller-b.js`
**57/57**, both unchanged (no default flip to adjust for).

## Turn census (pooled 16)

Control top: recap 2,267 (15.2%), silence 2,175 (14.6%),
menu:more 1,858 (12.5%), party_role 1,034,
party_rolepick:scout 640. Treatment top: party_role 1,149
(11.5%), party_rolepick:scout 1,022 (10.2%), menu:more 981
(9.8%), dlg:react 807, dlg:more 652, dlg:cant 572; recap 3,
silence 3. Turns/sitting 3.31 → 2.24; sittings ~flat
(4,504 → 4,465). Remaining filler is almost entirely
menu:more (981 of 987): paging still runs to prove menus
filler-only / find substance. **Rolepick census (document
only): party_rolepick is 1,022/1,023 scout treatment
(99.9%; one `point`), 640/640 control** — and party_role +
rolepick:scout together are now 21.7% of treatment turns,
the new top monotony, separate blank, not fixed here.
Distinct-kind anatomy: 127 control kinds absent in treatment
(825 control turns; 111 of them ≤3 turns) vs 109 treatment-only
kinds. The three big absences are consequential accepts the
ranking demotes (score 34) and the sitting now ends before
reaching: `dlg:commit` 277 → 0, `betrayal:accept` 255 → 0,
`secret:promise` 42 → 0 — while `betrayal:decline` goes
0 → 199. The combined scholar declines betrayals and never
commits/promises in talk. Deliberate reads people-like;
never-ever is its own monotony (successor blank).

## Wall numbers (pooled 16, risk-aware)

| | Control (`=0/=0`) | Treatment (`=1/=1`) |
|---|---|---|
| National | 13/16 | 13/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 16/16 (3/13) | 16/16 / 15/16 (1/14) |
| Wins | 16/16 | 15/16 |
| Wave-4 / wave-5 | 16/16 / 13/16 | 16/16 / 10/16 |
| Median survival | 90d | 90d |
| Villages lost | 0/16 | 1/16 |
| Max standing / links | 821 / 8 | 697 / 7 |
| Raises post-first staged/accepted/expired | 57/51/6 | 55/51/4 |
| Deaths pooled (per run) | 1,556 (97.3) | 1,534 (95.9) |

Conversion was NOT starved — raise acceptance identical
(51=51), national identical, deaths slightly down. Cost
signals inside the guardrail edges, named not tuned: wins
−1 and lost +1 are the same seed (196108 treatment regional,
unwon, village lost d82; its control won d94), full seats
1 vs 3, wave-5 10 vs 13, max standing 697 vs 821. Shorter
sittings may trade a little trust/standing depth; n=16,
inside frozen bars.

## Sense-testing

Seed 196101 control sittings end in the old tail —
`ans:q_origin:a_tell,recap,silence`,
`dlg:react,dlg:cant,recap,silence`,
`teach,dlg:more,silence,dlg:react,recap` (107 of 178 sittings
exactly 5 turns). Same seed treatment: `ans:q_origin:a_tell`
(one turn, gone), `dlg:favor_requirements,dlg:cant`,
`teach,dlg:help,dlg:cant`, `ans:q_name_day:a_count`,
`teach,dlg:more,dlg:react` — say the substantive thing and
leave, canon short-real-beats-long-loop. No recap/silence
anywhere in that seed's treatment sittings. The robotic
residue moved, it did not vanish: party_role/rolepick:scout
at 21.7% and menu:more at 9.8% are the new repeated beats,
and a scholar who declines every betrayal (199×) and never
commits is a character, but a fixed one. Refusals pooled 0.

## Village assessment

Both legs form polities (second link 16/16) and mostly win;
treatment villages reach national at the same rate on
one-third fewer conversation turns, with one village lost
(196108) and fewer full seats/wave-5 facings. Who thrived:
196105/196106 treatment national where control stalled
regional. Blank filled mechanically (filler share) but NOT
enabled: the distinct-kinds bar blocks the flip. Blanks
sharpened: (1) distinct-kinds metric revision + consequential-
accept floor (below) as its own prereg — the only thing
between this result and default-ON; (2) party_role/
rolepick:scout monotony (21.7%, scout 99.9%); (3) menu:more
residue (9.8%) paging shortcut / page-1-filler early-exit
protecting hidden substance + pending raises.

## Panel + telemetry

Balanced panel (§15) pooled attached (`combofill-b-panel.md`):
decision `review_required` (screen only); national
0.8125=0.8125, table sitting 1→0.9375 (regression_watch, the
196108 loss), village deaths/run 97.25→95.875
(no_material_signal), community loss 0→0.0625
(regression_watch). Panel is evidence, prereg bars are judge.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs."
Baseline not re-seeded, not rolled.

## Metric review (§14)

Share+entropy measured the right blank and the combination
crushed both. The distinct-kinds co-bar is the problem, in
two named ways. (a) Raw distinct count is confounded by turn
volume: treatment takes 9,994 turns vs control 14,905 by
design (shorter sittings), so rare kinds mechanically
vanish — rarefying control to 9,994 turns, expected distinct
is ~222, *below* treatment's 239; per-turn variety rose
(entropy +0.388 confirms) while the raw count fell. (b) Part
of the drop is real behavior the bar was meant to catch:
consequential accepts (`dlg:commit`/`betrayal:accept`/
`secret:promise`, 574 control turns) go to exactly zero.
Proposed revision for the NEXT run's prereg (not applied
here): distinct kinds rarefied to equal turn volume (or
distinct per 1,000 turns) PLUS a consequential-accept floor
(commit/accept/promise > 0, or a deliberate-accept path in
the ranking) so variety-by-declining-everything can't pass
silently. Convergence: **parked** — share blank solved
mechanically, enablement blocked on the distinct bar;
successor is a metric-revision + accept-floor arm under its
own prereg/band, not a re-score of this corpus.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-11 — conversation policy — combofill pooled
  NO-GO on distinct kinds only (sim-combofill-b): filler share
  9.9% vs 42.3% control (−32.4pp, bar ≤20%/−12pp), entropy
  +0.388 bits, recap+silence 6 vs 4,442, ends 2,210; distinct
  239 vs 257 (−18, bar ≥−5) is the sole miss; national 13/16=
  13/16, raise accepted 51=51, wins 15/16 vs 16/16, lost 1,
  deaths 1,534 vs 1,556. Both levers stay opt-in. Successor:
  prereg with rarefied distinct (control rarefied to treatment
  turns ≈222 < 239) + consequential-accept floor
  (dlg:commit/betrayal:accept/secret:promise 574→0,
  betrayal:decline 0→199); party_role+rolepick:scout now
  21.7% of turns (scout 1,022/1,023); menu:more residue 9.8%.

## Files

Prereg `sim-combofill-b-prereg.md`; corpora
`perseed-combofill-b-{before,after}/` (32 files, pilot+confirm);
`combofill-b-pilot-analysis.json`,
`combofill-b-pooled-analysis.json`; panel
`combofill-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/combofill-field-driver-b.js`,
`scripts/analyze-combofill-b.js`,
`scripts/build-combofill-b-panels.js`, proof
`scripts/test-combofill-b.js` 47/47. Zero `competent.js`,
zero `src/js` changes (NO-GO: no default flip). No
push/bump/live-verify/merge — coordinator lands. No
[needs-eyes]: policy opt-in, no phone surface changed.
